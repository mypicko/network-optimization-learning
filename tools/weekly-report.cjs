// 访问统计周报排版：读入 tools/weekly-report.sql 的查询结果（JSON），输出中文 HTML（默认）或 Markdown
// 用法：node tools/weekly-report.cjs < data.json > 周报.html          （一般由 tools/weekly-report.sh 调用）
//       node tools/weekly-report.cjs --md < data.json > 周报.md
//       加 --links tools/out/links-latest.json 时附上链接巡检结果（3 天内的才用）
// 先把数据整理成「内容块」列表（标题、指标卡、表格、列表、提示），再分别输出成 HTML 或 Markdown，两种格式内容一致
// 模块、快速入门课程、案例的 id 会换成站内的中文标题，名称表从 data/ 下的数据文件读取
const fs = require("fs");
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
const EMPTY_TEXT = "本周暂无数据";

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

// ---------- 内容模型 ----------
// 块类型：h1 / p / note / h2 / h3 / kpis{items} / table{head, rows} / list{items}
// 表格单元格可以是普通值，也可以是 { text, bad:true }（标红强调）或 { bar: 0–1 }（横向条）

function buildReport(data, names = loadNames()) {
  const topic = (id) => names.topics[id] || id || "—";
  const label = (map, id) => (id ? (map[id] ? `${map[id]}（${id}）` : id) : "—");
  const { range, summary: s } = data;
  const b = [];
  const table = (head, rows) => b.push({ type: "table", head, rows });

  b.push({ type: "h1", text: `通途 · 访问统计周报（${range.start} 至 ${range.end}）` });
  b.push({ type: "p", text: `数据来源：自建 Umami（stats.promptso.top），${data.main ? "正文统计学习站 learn.promptso.top，第七节是主站 promptso.top 的概况" : "只统计 learn.promptso.top"}；时间按北京时间。只含聚合数字，不含任何个人信息。` });
  if (!s.pv) b.push({ type: "note", text: "本周还没有访问数据。统计脚本已在全站上线，等有访问后再生成。" });

  b.push({ type: "h2", text: "一、概览" });
  b.push({ type: "kpis", prevLabel: `上周（前 ${range.days} 天）`, items: [
    ["浏览量", s.pv, s.prev_pv], ["访客", s.visitors, s.prev_visitors],
    ["访问次数", s.visits, s.prev_visits], ["学习行为事件", s.events, s.prev_events]
  ].map(([name, cur, prev]) => ({ label: name, cur, prev, change: change(cur, prev) })) });
  if (s.visits) b.push({ type: "p", text: `平均每次访问看 ${(s.pv / s.visits).toFixed(1)} 页。` });

  b.push({ type: "h2", text: "二、每日趋势" });
  const maxPv = Math.max(1, ...data.daily.map((d) => d.pv));
  table(["日期", "浏览量", "访客", ""], data.daily.map((d) => [d.day, d.pv, d.visitors, { bar: d.pv / maxPv }]));

  b.push({ type: "h2", text: "三、热门页面" });
  table(["页面", "浏览量", "访客"], data.pages.map((p) => [
    `${PAGE_NAMES[p.path] || p.path}${p.topic ? ` · ${topic(p.topic)}` : ""}`, p.pv, p.visitors
  ]));

  b.push({ type: "h2", text: "四、访客从哪来、用什么看" });
  b.push({ type: "h3", text: "来源网站（直接访问不计入）" });
  table(["来源", "访问次数"], data.referrers.map((r) => [r.domain, r.visits]));
  aiTable(b, data.ai_referrers);
  const dev = data.devices || {};
  const total = (dev.device || []).reduce((a, x) => a + x.n, 0);
  const share = (list, rename = {}) => (list || []).map((x) => `${rename[x.name] || x.name} ${pct(x.n, total)}%`).join("、") || "—";
  b.push({ type: "list", items: [
    `设备：${share(dev.device, DEVICE_NAMES)}`, `系统：${share(dev.os)}`,
    `浏览器：${share(dev.browser)}`, `地区：${share(dev.country, COUNTRY_NAMES)}`
  ] });

  b.push({ type: "h2", text: "五、学习行为" });
  table(["事件", "本周", "上周", "变化"], data.events.map((e) => [e.name, e.n, e.prev, change(e.n, e.prev)]));
  b.push({ type: "h3", text: "模拟考试成绩" });
  table(["主题", "交卷次数", "平均得分", "平均题数", "平均用时"], data.exams.map((x) => [
    topic(x.topic), x.n, `${x.avg_percent}%`, x.avg_count, `${x.avg_minutes} 分钟`
  ]));
  const t = data.top;
  const topTable = (title, col, list, map) => {
    b.push({ type: "h3", text: title });
    table(["主题", col, "次数"], list.map((x) => [topic(x.topic), map(x), x.n]));
  };
  topTable("完成最多的模块", "模块", t.modules, (x) => label(names.modules, x.name));
  topTable("点视频最多的模块", "模块", t.videos, (x) => (x.name ? label(names.modules, x.name) : "（模块外）"));
  topTable("快速入门完成最多的课", "课程", t.lessons, (x) => label(names.lessons, x.name));
  topTable("作答最多的案例", "案例", t.cases, (x) => label(names.cases, x.name));
  b.push({ type: "h3", text: "计算工具使用" });
  table(["工具", "次数"], t.tools.map((x) => [x.name, x.n]));
  b.push({ type: "h3", text: "打开最多的外部网站（B 站视频单独统计，不在这里）" });
  table(["网站", "次数"], t.hosts.map((x) => [x.name, x.n]));

  b.push({ type: "h2", text: "六、站内搜索" });
  const ss = t.search_stats;
  if (ss && ss.n) {
    const pct = Math.round((ss.zero / ss.n) * 100);
    b.push({ type: "p", text: `本周搜索 ${ss.n} 次，其中 ${ss.zero} 次没有搜到结果（${pct}%）。` });
  }
  b.push({ type: "note", text: "为保护隐私，只记录术语表里的术语；其他搜索内容只记命中条数，不记原文。" });
  table(["术语", "次数", "结果"], t.searches.map((x) => [x.name, x.n, x.zero ? { text: "无结果", bad: true } : "有"]));
  const zero = t.searches.filter((x) => x.zero).map((x) => x.name);
  if (zero.length) b.push({ type: "note", text: `搜不到结果的术语：${zero.join("、")}。可以检查讲解里是否漏了这些词。` });

  if (data.main) mainSection(b, data.main, range);
  if (data.links) linkSection(b, data.links, data.main ? "八" : "七");
  return b;
}

// 主站 promptso.top（AI API 价格榜）：同一个 Umami 里的另一个网站，只看访问量、页面和来源
function mainSection(b, m, range) {
  const s = m.summary || {};
  b.push({ type: "h2", text: "七、主站 promptso.top" });
  b.push({ type: "p", text: "主站（AI API 价格榜）的访问概况，和学习站分开统计；时间范围同上。" });
  if (!s.pv) {
    b.push({ type: "note", text: "主站本周还没有访问数据（2026-12-10 才接入 Umami）。" });
    return;
  }
  b.push({ type: "kpis", prevLabel: `上周（前 ${range.days} 天）`, items: [
    ["浏览量", s.pv, s.prev_pv], ["访客", s.visitors, s.prev_visitors], ["访问次数", s.visits, s.prev_visits]
  ].map(([name, cur, prev]) => ({ label: name, cur, prev, change: change(cur, prev) })) });
  const daily = m.daily || [];
  const maxPv = Math.max(1, ...daily.map((d) => d.pv));
  b.push({ type: "h3", text: "每日趋势" });
  b.push({ type: "table", head: ["日期", "浏览量", "访客", ""], rows: daily.map((d) => [d.day, d.pv, d.visitors, { bar: d.pv / maxPv }]) });
  b.push({ type: "h3", text: "热门页面" });
  b.push({ type: "table", head: ["页面", "浏览量", "访客"], rows: (m.pages || []).map((p) => [p.path, p.pv, p.visitors]) });
  b.push({ type: "h3", text: "来源网站（直接访问不计入）" });
  b.push({ type: "table", head: ["来源", "访问次数"], rows: (m.referrers || []).map((r) => [r.domain, r.visits]) });
  aiTable(b, m.ai_referrers);
}

// AI 助手（ChatGPT、Perplexity、豆包、Kimi 等）带来的访问，用来看 GEO 有没有效果
function aiTable(b, list) {
  if (!list) return;
  b.push({ type: "h3", text: "AI 助手带来的访问（ChatGPT、Perplexity、豆包、Kimi、元宝等）" });
  if (!list.length) {
    b.push({ type: "p", text: "本周没有来自 AI 助手的访问。" });
    return;
  }
  b.push({ type: "table", head: ["AI 来源", "访问次数"], rows: list.map((r) => [r.name, r.visits]) });
}

// 链接巡检结果（tools/check-links.cjs 生成的 links-latest.json）
function linkSection(b, L, no = "七") {
  const when = new Date(L.checked_at).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
  const broken = L.broken || [];
  const unknown = L.unknown || [];
  const rows = (list, bad) => list.map((x) => [x.url, bad ? { text: x.reason, bad: true } : x.reason, (x.where || []).join("；")]);
  b.push({ type: "h2", text: `${no}、链接巡检` });
  b.push({ type: "p", text: `巡检时间 ${when}，共检查 ${L.total} 个外部链接：正常 ${L.ok}，失效 ${broken.length}，未能确认 ${unknown.length}。${L.skipped_bili ? "本次跳过了 B 站视频。" : ""}` });
  if (!broken.length && !unknown.length) {
    b.push({ type: "p", text: "所有链接都能正常打开。" });
    return;
  }
  if (broken.length) {
    b.push({ type: "h3", text: "失效链接（需要替换或删除）" });
    b.push({ type: "table", head: ["链接", "原因", "所在位置"], rows: rows(broken, true) });
  }
  if (unknown.length) {
    b.push({ type: "h3", text: "未能确认" });
    b.push({ type: "note", text: "多为网站拦截脚本访问或临时网络问题，不一定失效，下次巡检会再查；可以用浏览器打开确认。" });
    b.push({ type: "table", head: ["链接", "原因", "所在位置"], rows: rows(unknown, false) });
  }
}

// 读取链接巡检结果；文件不存在或超过 maxDays 天没更新就不放进周报
function loadLinks(file, now = Date.now(), maxDays = 3) {
  try {
    const L = JSON.parse(fs.readFileSync(file, "utf8"));
    const age = now - new Date(L.checked_at).getTime();
    return age >= 0 && age <= maxDays * 86400000 ? L : null;
  } catch (_) {
    return null;
  }
}

// ---------- Markdown ----------

const mdCell = (v) => {
  if (v && typeof v === "object") {
    if ("bar" in v) return "█".repeat(Math.max(1, Math.round(v.bar * 20)));
    return v.bad ? `**${mdCell(v.text)}**` : mdCell(v.text);
  }
  return String(v == null ? "" : v).replace(/\|/g, "\\|").replace(/\n/g, " ");
};

function mdTable(head, rows) {
  if (!rows.length) return `_${EMPTY_TEXT}_\n`;
  const line = (cells) => `| ${cells.map(mdCell).join(" | ")} |`;
  return [line(head), line(head.map(() => "---")), ...rows.map(line)].join("\n") + "\n";
}

function toMarkdown(blocks) {
  return blocks.map((x) => {
    switch (x.type) {
      case "h1": return `# ${x.text}\n`;
      case "h2": return `## ${x.text}\n`;
      case "h3": return `**${x.text}**\n`;
      case "p": return `${x.text}\n`;
      case "note": return `> ${x.text}\n`;
      case "list": return x.items.map((i) => `- ${i}`).join("\n") + "\n";
      case "kpis": return mdTable(["指标", "本周", x.prevLabel, "变化"], x.items.map((k) => [k.label, k.cur, k.prev, k.change]));
      case "table": return mdTable(x.head, x.rows);
      default: return "";
    }
  }).join("\n");
}

// ---------- HTML ----------

const esc = (v) => String(v == null ? "" : v)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const trendClass = (c) => (c.startsWith("+") || c === "新增" ? "up" : c.startsWith("-") ? "down" : "flat");

function htmlCell(v) {
  if (v && typeof v === "object") {
    if ("bar" in v) return `<td class="bar-cell"><span class="bar" style="width:${Math.max(2, Math.round(v.bar * 100))}%"></span></td>`;
    return `<td${v.bad ? ' class="bad"' : ""}>${esc(v.text)}</td>`;
  }
  return `<td${typeof v === "number" ? ' class="num"' : ""}>${esc(v)}</td>`;
}

function htmlTable(head, rows) {
  if (!rows.length) return `<p class="empty">${EMPTY_TEXT}</p>`;
  return `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>`
    + `<tbody>${rows.map((r) => `<tr>${r.map(htmlCell).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function htmlKpis(x) {
  return `<div class="kpis">${x.items.map((k) => `<div class="kpi"><div class="kpi-label">${esc(k.label)}</div>`
    + `<div class="kpi-value">${esc(k.cur)}</div>`
    + `<div class="kpi-sub"><span class="chg ${trendClass(k.change)}">${esc(k.change)}</span> 上周 ${esc(k.prev)}</div></div>`).join("")}</div>`;
}

const CSS = `
:root{--bg:#f6f7f9;--card:#fff;--text:#1f2329;--muted:#646a73;--line:#e4e6eb;--accent:#2f6fde;--up:#1a8f4c;--down:#d1453b;--note:#fff7e6;--note-line:#f0b429}
@media (prefers-color-scheme:dark){:root{--bg:#16181c;--card:#202329;--text:#e6e8eb;--muted:#9aa0a8;--line:#33373e;--accent:#6b9cf5;--up:#4cc27e;--down:#f07167;--note:#2b2618;--note-line:#b8862b}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.65 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
main{max-width:880px;margin:0 auto;padding:32px 16px 64px}
h1{font-size:24px;margin:0 0 6px}
h2{font-size:18px;margin:36px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--line)}
h3{font-size:15px;margin:22px 0 8px;color:var(--muted);font-weight:600}
p{margin:8px 0}
.lead{color:var(--muted);font-size:13px}
.note{background:var(--note);border-left:3px solid var(--note-line);padding:10px 14px;border-radius:6px;margin:12px 0}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.kpi-label{color:var(--muted);font-size:13px}
.kpi-value{font-size:28px;font-weight:700;margin:2px 0;font-variant-numeric:tabular-nums}
.kpi-sub{font-size:12px;color:var(--muted)}
.chg{font-weight:600;margin-right:4px}.chg.up{color:var(--up)}.chg.down{color:var(--down)}
.table-wrap{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:10px}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:8px 12px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}
tbody tr:last-child td{border-bottom:none}
th{color:var(--muted);font-weight:600;font-size:13px}
td.num{font-variant-numeric:tabular-nums}
td.bad{color:var(--down);font-weight:600}
td.bar-cell{width:50%;min-width:120px}
.bar{display:block;height:10px;border-radius:5px;background:var(--accent)}
ul{margin:8px 0;padding-left:20px}
.empty{color:var(--muted);font-size:13px;margin:6px 0}
footer{margin-top:40px;color:var(--muted);font-size:12px}
`;

function toHtml(blocks) {
  const title = (blocks.find((x) => x.type === "h1") || {}).text || "访问统计周报";
  let seenP = false;
  const body = blocks.map((x) => {
    switch (x.type) {
      case "h1": return `<h1>${esc(x.text)}</h1>`;
      case "h2": return `<h2>${esc(x.text)}</h2>`;
      case "h3": return `<h3>${esc(x.text)}</h3>`;
      case "p": { const cls = seenP ? "" : ' class="lead"'; seenP = true; return `<p${cls}>${esc(x.text)}</p>`; }
      case "note": return `<div class="note">${esc(x.text)}</div>`;
      case "list": return `<ul>${x.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
      case "kpis": return htmlKpis(x);
      case "table": return htmlTable(x.head, x.rows);
      default: return "";
    }
  }).join("\n");
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>${CSS}</style>
</head>
<body>
<main>
${body}
<footer>由 tools/weekly-report.sh 生成</footer>
</main>
</body>
</html>
`;
}

const render = (data, names) => toMarkdown(buildReport(data, names));
const renderHtml = (data, names) => toHtml(buildReport(data, names));

module.exports = { render, renderHtml, buildReport, change, loadNames, loadLinks };

if (require.main === module) {
  const asMd = process.argv.includes("--md");
  let input = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (c) => { input += c; });
  process.stdin.on("end", () => {
    try {
      const data = JSON.parse(input);
      const li = process.argv.indexOf("--links");
      const links = li >= 0 ? loadLinks(process.argv[li + 1]) : null;
      if (links) data.links = links;
      process.stdout.write(asMd ? render(data) : renderHtml(data));
    } catch (e) {
      console.error("周报生成失败：查询结果不是合法 JSON，或格式不对。", e.message);
      process.exit(1);
    }
  });
}
