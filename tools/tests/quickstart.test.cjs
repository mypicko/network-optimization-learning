// 快速入门数据：每个上线主题都有，课程 id 不冲突，自测答案合法，deeper / 路线指向存在的模块
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
global.window = {};
require(path.join(ROOT, "data/topics.js"));
const TOPICS = ["5g", "lte", "ims"];
TOPICS.forEach((t) => {
  require(path.join(ROOT, `data/pathways/${t}.js`));
  require(path.join(ROOT, `data/quickstart/${t}.js`));
});

test("每个快速入门都登记在主题目录里，课程 id 全站不重复", () => {
  const seen = new Set();
  TOPICS.forEach((t) => {
    const q = window.QUICKSTART[t];
    assert.ok(q && q.pathway === t && q.id, `${t} 快速入门缺失`);
    assert.strictEqual(window.TOPICS.find((x) => x.id === t).quick, `quickstart.html?t=${t}`);
    q.lessons.forEach((l) => { assert.ok(!seen.has(l.id), `课程 id 重复：${l.id}`); seen.add(l.id); });
  });
});

for (const t of TOPICS) {
  test(`${t} 快速入门：字段齐全、自测合法、链接的模块存在`, () => {
    const q = window.QUICKSTART[t];
    const ids = new Set(window.PATHWAYS[t].stages.flatMap((s) => s.modules.map((m) => m.id)));
    assert.ok(q.lessons.length >= 6, `${t} 课数太少`);
    q.lessons.forEach((l, i) => {
      assert.ok(l.title && l.minutes > 0 && l.summary && l.sections.length >= 2, `${l.id} 字段`);
      (l.deeper || []).forEach((d) => assert.ok(ids.has(d), `${l.id} deeper ${d}`));
      (l.quiz || []).forEach((x) => assert.ok(x.q && x.explain && x.options.length >= 2 && x.answer >= 0 && x.answer < x.options.length, `${l.id} 自测`));
      if (i < q.lessons.length - 1) assert.ok((l.quiz || []).length >= 2, `${l.id} 自测太少`);
      l.sections.filter((s) => s.routes).forEach((s) => s.routes.forEach((r) =>
        r.modules.forEach((d) => assert.ok(ids.has(d), `${l.id} 路线 ${d}`))));
    });
  });
}
