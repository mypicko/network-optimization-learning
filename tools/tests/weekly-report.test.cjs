// 访问统计周报的排版：tools/weekly-report.cjs 把服务器查询结果（JSON）渲染成中文 Markdown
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
    searches: [{ name: "PCI", n: 4, zero: false }, { name: "S8HR", n: 2, zero: true }]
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
  const empty = W.render({ ...sample, summary: { ...sample.summary, pv: 0, visitors: 0, visits: 0, events: 0 }, daily: [], pages: [], referrers: [], events: [], exams: [],
    top: { modules: [], videos: [], lessons: [], tools: [], hosts: [], cases: [], searches: [] } });
  assert.match(empty, /本周还没有访问数据/);
});
