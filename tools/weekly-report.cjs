// 访问统计周报排版：读入 tools/weekly-report.sql 的查询结果（JSON），输出中文 Markdown
// 用法：node tools/weekly-report.cjs < data.json > 周报.md   （一般由 tools/weekly-report.sh 调用）
// 模块、快速入门课程、案例的 id 会换成站内的中文标题，名称表从 data/ 下的数据文件读取
const path = require("path");

const ROOT = path.join(__dirname, "..");
const TOPICS = ["5g", "lte", "ims"];

const PAGE_NAMES = {
  "/": "首页", "/index.html": "首页", "/pathway.html": "学习路线", "/quickstart.html": "快速入门",
  "/exam.html": "模拟考试", "/cases.html": "案例库", "/tools.html": "工具箱", "/glossary.html": "术语表",
  "/search.html": "站内搜索", "/notes.html": "笔记与错题本"
};
const DEVICE_NAMES = { mobile: "手机", desktop: "电脑", tablet: "平板", laptop: "笔记本" };
const COUNTRY_NAMES = { CN: "中国大陆", HK: "中国香港", MO: "中国澳门", TW: "中国台湾", US: "美国", JP: "日本", SG: "新加坡", KR: "韩国", DE: "德国", GB: "英国" };

function loadNames() {
  global.window = global.window || {};
  const names = { topics: {}, modules: {}, lessons: {}, cases: {} };
  require(path.join(ROOT, "data/topics.js"));
  (window.TOPICS || []).forEach((t) => { names.topics[t.id] = t.title; });
  TOPICS.forEach((t) => {
    require(path.join(ROOT, `data/pathways/${t}.js`));
    require(path.join(ROOT, `data/quickstart/${t}.js`));
    require(path.join(ROOT, `data/cases/${t}.js`));
    window.PATHWAYS[t].stages.forEach((s) => s.modules.forEach((m) => { names.modules[m.id] = m.title; }));
    ((window.QUICKSTART || {})[t] || { lessons: [] }).lessons.forEach((l) => { names.lessons[l.id] = l.title; });
    ((window.CASES || {})[t] || []).forEach((c) => { names.cases[c.id] = c.title; });
  });
  return names;
}

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function change(cur, prev) {
  if (!prev) return cur ? "新增" : "持平";
  const d = Math.round(((cur - prev) / prev) * 100);
  return d === 0 ? "持平" : `${d > 0 ? "+" : ""}${d}%`;
}

function table(head, rows) {
  if (!rows.length) return "_本周暂无数据_\n";
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [line(head), line(head.map(() => "---")), ...rows.map(line)].join("\n") + "\n";
}

const cell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");

function render(data, names = loadNames()) {
  const topic = (id) => names.topics[id] || id || "—";
  const label = (map, id) => (id ? (map[id] ? `${map[id]}（${id}）` : id) : "—");
  const { range, summary: s } = data;
  const out = [];

  out.push(`# 通途 · 访问统计周报（${range.start} 至 ${range.end}）\n`);
  out.push(`数据来源：自建 Umami（stats.promptso.top），只统计 learn.promptso.top；时间按北京时间。只含聚合数字，不含任何个人信息。\n`);

  if (!s.pv) {
    out.push("> 本周还没有访问数据。统计脚本已在全站上线，等有访问后再生成。\n");
  }

  out.push("## 一、概览\n");
  out.push(table(["指标", "本周", `上周（前 ${range.days} 天）`, "变化"], [
    ["浏览量", s.pv, s.prev_pv, change(s.pv, s.prev_pv)],
    ["访客", s.visitors, s.prev_visitors, change(s.visitors, s.prev_visitors)],
    ["访问次数", s.visits, s.prev_visits, change(s.visits, s.prev_visits)],
    ["学习行为事件", s.events, s.prev_events, change(s.events, s.prev_events)]
  ]));
  if (s.visits) out.push(`平均每次访问看 ${(s.pv / s.visits).toFixed(1)} 页。\n`);

  out.push("## 二、每日趋势\n");
  const maxPv = Math.max(1, ...data.daily.map((d) => d.pv));
  out.push(table(["日期", "浏览量", "访客", ""], data.daily.map((d) => [d.day, d.pv, d.visitors, "█".repeat(Math.max(1, Math.round((d.pv / maxPv) * 20)))])));

  out.push("## 三、热门页面\n");
  out.push(table(["页面", "浏览量", "访客"], data.pages.map((p) => [
    `${PAGE_NAMES[p.path] || p.path}${p.topic ? ` · ${topic(p.topic)}` : ""}`, p.pv, p.visitors
  ])));

  out.push("## 四、访客从哪来、用什么看\n");
  out.push("**来源网站**（直接访问不计入）\n");
  out.push(table(["来源", "访问次数"], data.referrers.map((r) => [cell(r.domain), r.visits])));
  const dev = data.devices || {};
  const total = (dev.device || []).reduce((a, x) => a + x.n, 0);
  const share = (list, rename = {}) => (list || []).map((x) => `${rename[x.name] || x.name} ${pct(x.n, total)}%`).join("、") || "—";
  out.push(`- 设备：${share(dev.device, DEVICE_NAMES)}`);
  out.push(`- 系统：${share(dev.os)}`);
  out.push(`- 浏览器：${share(dev.browser)}`);
  out.push(`- 地区：${share(dev.country, COUNTRY_NAMES)}\n`);

  out.push("## 五、学习行为\n");
  out.push(table(["事件", "本周", "上周", "变化"], data.events.map((e) => [cell(e.name), e.n, e.prev, change(e.n, e.prev)])));

  out.push("**模拟考试成绩**\n");
  out.push(table(["主题", "交卷次数", "平均得分", "平均题数", "平均用时"], data.exams.map((x) => [
    topic(x.topic), x.n, `${x.avg_percent}%`, x.avg_count, `${x.avg_minutes} 分钟`
  ])));

  const t = data.top;
  out.push("**完成最多的模块**\n");
  out.push(table(["主题", "模块", "次数"], t.modules.map((x) => [topic(x.topic), label(names.modules, x.name), x.n])));
  out.push("**点视频最多的模块**\n");
  out.push(table(["主题", "模块", "次数"], t.videos.map((x) => [topic(x.topic), x.name ? label(names.modules, x.name) : "（模块外）", x.n])));
  out.push("**快速入门完成最多的课**\n");
  out.push(table(["主题", "课程", "次数"], t.lessons.map((x) => [topic(x.topic), label(names.lessons, x.name), x.n])));
  out.push("**作答最多的案例**\n");
  out.push(table(["主题", "案例", "次数"], t.cases.map((x) => [topic(x.topic), cell(label(names.cases, x.name)), x.n])));
  out.push("**计算工具使用**\n");
  out.push(table(["工具", "次数"], t.tools.map((x) => [cell(x.name), x.n])));
  out.push("**打开最多的外部网站**（B 站视频单独统计，不在这里）\n");
  out.push(table(["网站", "次数"], t.hosts.map((x) => [cell(x.name), x.n])));

  out.push("## 六、站内搜索\n");
  out.push(table(["关键词", "次数", "结果"], t.searches.map((x) => [cell(x.name), x.n, x.zero ? "**无结果**" : "有"])));
  const zero = t.searches.filter((x) => x.zero).map((x) => x.name);
  if (zero.length) out.push(`> 搜不到结果的词：${zero.map(cell).join("、")}。可以考虑补进术语表或讲解。\n`);

  return out.join("\n");
}

module.exports = { render, change, loadNames };

if (require.main === module) {
  let input = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (c) => { input += c; });
  process.stdin.on("end", () => {
    try {
      process.stdout.write(render(JSON.parse(input)));
    } catch (e) {
      console.error("周报生成失败：查询结果不是合法 JSON，或格式不对。", e.message);
      process.exit(1);
    }
  });
}
