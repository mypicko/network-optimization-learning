// 访问统计周报的排版：tools/weekly-report.cjs 把服务器查询结果（JSON）渲染成中文 HTML / Markdown
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");

const W = require(path.join(__dirname, "..", "weekly-report.cjs"));

const sample = {
  range: { start: "2026-11-30", end: "2026-12-06", days: 7 },
  summary: { pv: 120, visitors: 30, visits: 45, events: 60, prev_pv: 100, prev_visitors: 40, prev_visits: 45, prev_events: 0 },
  daily: [{ day: "12-05", pv: 70, visitors: 20 }, { day: "12-06", pv: 50, visitors: 15 }],
  pages: [{ path: "/pathway.html", topic: "lte", pv: 40, visitors: 12 }, { path: "/exam.html", topic: null, pv: 10, visitors: 5 }],
  referrers: [{ domain: "www.baidu.com", visits: 8 }],
  devices: { device: [{ name: "mobile", n: 18 }, { name: "desktop", n: 12 }], os: [], browser: [], country: [{ name: "CN", n: 30 }] },
  events: [{ name: "交卷", n: 6, prev: 2 }, { name: "看视频", n: 9, prev: 0 }],
  exams: [{ topic: "5g", n: 6, avg_percent: 72, avg_count: 20, avg_minutes: 18 }],
  top: {
    modules: [{ topic: "lte", name: "lte-mimo", n: 3 }],
    videos: [{ topic: "ims", name: "ims-sms", n: 4 }, { topic: "5g", name: null, n: 1 }],
    lessons: [{ topic: "lte", name: "lq0", n: 2 }],
    tools: [{ name: "链路预算", n: 5 }],
    hosts: [], cases: [{ topic: "lte", name: "l-mod3", n: 2 }],
    searches: [{ name: "PCI", n: 4, zero: false }, { name: "S8HR", n: 2, zero: true }],
    search_stats: { n: 20, zero: 5 }
  }
};

test("周报：标题、概览和环比", () => {
  const md = W.render(sample);
  assert.match(md, /^# 通途 · 访问统计周报（2026-11-30 至 2026-12-06）/);
  assert.match(md, /\| 浏览量 \| 120 \| 100 \| \+20% \|/);
  assert.match(md, /\| 访客 \| 30 \| 40 \| -25% \|/);
  assert.match(md, /\| 访问次数 \| 45 \| 45 \| 持平 \|/);
  assert.match(md, /\| 学习行为事件 \| 60 \| 0 \| 新增 \|/);
});

test("周报：把模块、课程、案例 id 换成中文名，主题换成显示名", () => {
  const md = W.render(sample);
  assert.match(md, /学习路线 · 4G LTE/);
  assert.match(md, /LTE 多天线与传输模式/);
  assert.match(md, /短信：SMS over IMS 与 SGs/);
  assert.match(md, /开始之前/);
  assert.match(md, /PCI 模 3 相同/);
  assert.match(md, /\| 5G 移动通信 \| 6 \| 72% \| 20 \| 18 分钟 \|/);
  assert.match(md, /手机 \d+%/);
});

test("周报：搜不到结果的关键词单独标出，空数据给出提示", () => {
  const md = W.render(sample);
  assert.match(md, /S8HR.*无结果/);
  assert.match(md, /本周搜索 20 次，其中 5 次没有搜到结果（25%）/);
  assert.match(md, /不记原文/);
  const empty = W.render({ ...sample, summary: { ...sample.summary, pv: 0, visitors: 0, visits: 0, events: 0 }, daily: [], pages: [], referrers: [], events: [], exams: [],
    top: { modules: [], videos: [], lessons: [], tools: [], hosts: [], cases: [], searches: [] } });
  assert.match(empty, /本周还没有访问数据/);
});

test("周报 HTML：完整页面，指标卡带环比，内容和 Markdown 一致", () => {
  const html = W.renderHtml(sample);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<title>通途 · 访问统计周报（2026-11-30 至 2026-12-06）<\/title>/);
  assert.match(html, /<div class="kpi-label">浏览量<\/div><div class="kpi-value">120<\/div>/);
  assert.match(html, /class="chg up">\+20%/);
  assert.match(html, /class="chg down">-25%/);
  assert.match(html, /LTE 多天线与传输模式/);
  assert.match(html, /<td class="bad">无结果<\/td>/);
  assert.match(html, /class="bar" style="width:100%"/);
  assert.match(html, /prefers-color-scheme:dark/);
  assert.doesNotMatch(html, /<(script|link)\b/, "不引用外部脚本或样式");
});

test("周报 HTML：转义搜索词等用户输入，空表显示提示", () => {
  const evil = { ...sample, top: { ...sample.top, searches: [{ name: "<img src=x onerror=alert(1)>", n: 1, zero: true }], tools: [] } };
  const html = W.renderHtml(evil);
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /<p class="empty">本周暂无数据<\/p>/);
});

test("周报：附上链接巡检结果，失效链接标红，过期结果不用", () => {
  const links = {
    checked_at: "2026-12-07T01:00:00Z", total: 394, ok: 392, skipped_bili: false,
    broken: [{ url: "https://www.bilibili.com/video/BV1xxxxxxxxx", reason: "稿件不可见", where: ["lte · 切换 · 某视频"], kind: "bili" }],
    unknown: [{ url: "https://www.itu.int/x", reason: "HTTP 403（网站可能拒绝脚本访问，请用浏览器确认）", where: ["5g · 某模块"], kind: "web" }]
  };
  const md = W.render({ ...sample, links });
  assert.match(md, /## 七、链接巡检/);
  assert.match(md, /共检查 394 个外部链接：正常 392，失效 1，未能确认 1/);
  assert.match(md, /BV1xxxxxxxxx \| \*\*稿件不可见\*\* \| lte · 切换 · 某视频/);
  assert.match(W.renderHtml({ ...sample, links }), /<td class="bad">稿件不可见<\/td>/);
  assert.match(W.render({ ...sample, links: { ...links, broken: [], unknown: [] } }), /所有链接都能正常打开/);
  assert.doesNotMatch(W.render(sample), /链接巡检/, "没有巡检结果时不出现这一节");

  assert.match(W.render({ ...sample, links, main: { summary: { pv: 0 } } }), /## 八、链接巡检/, "有主站一节时巡检顺延为第八节");

  const fs = require("fs");
  const os = require("os");
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wr-")), "links.json");
  fs.writeFileSync(f, JSON.stringify(links));
  const t = new Date("2026-12-07T01:00:00Z").getTime();
  assert.ok(W.loadLinks(f, t + 86400000));
  assert.equal(W.loadLinks(f, t + 4 * 86400000), null, "超过 3 天不用");
  assert.equal(W.loadLinks(f + ".missing", t), null);
});

test("周报：附上主站 promptso.top 的概览、页面和来源，没有数据时给出提示", () => {
  const main = {
    summary: { pv: 30, visitors: 12, visits: 15, prev_pv: 0, prev_visitors: 0, prev_visits: 0 },
    daily: [{ day: "12-10", pv: 30, visitors: 12 }],
    pages: [{ path: "/models/claude", pv: 9, visitors: 5 }],
    referrers: [{ domain: "www.google.com", visits: 3 }]
  };
  const md = W.render({ ...sample, main });
  assert.match(md, /## 七、主站 promptso\.top/);
  assert.match(md, /\| 浏览量 \| 30 \| 0 \| 新增 \|/);
  assert.match(md, /\| \/models\/claude \| 9 \| 5 \|/);
  assert.match(md, /\| www\.google\.com \| 3 \|/);
  assert.match(W.renderHtml({ ...sample, main }), /<h2>七、主站 promptso\.top<\/h2>/);
  assert.match(W.render({ ...sample, main: { summary: { pv: 0 }, daily: [], pages: [], referrers: [] } }), /主站本周还没有访问数据/);
  assert.doesNotMatch(W.render(sample), /主站 promptso/, "查询结果里没有主站数据时不出现这一节");
});

test("周报：单列 AI 助手带来的访问，学习站和主站各一份", () => {
  const md = W.render({ ...sample, ai_referrers: [{ name: "chatgpt.com", visits: 3 }],
    main: { summary: { pv: 5, visitors: 2, visits: 2 }, daily: [], pages: [], referrers: [], ai_referrers: [] } });
  assert.match(md, /AI 助手带来的访问/);
  assert.match(md, /\| chatgpt\.com \| 3 \|/);
  assert.match(md, /本周没有来自 AI 助手的访问/, "主站没有时给出提示");
  assert.doesNotMatch(W.render(sample), /AI 助手/, "旧数据没有这一项时不显示");
});
