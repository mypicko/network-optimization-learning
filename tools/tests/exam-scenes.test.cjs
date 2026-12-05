// 5G / 4G / IMS 模拟考试场景题：每个模块正好 1 道，格式与规范见 tools/exam-scenes/SPEC.md
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
global.window = global.window || {};
["5g", "lte", "ims"].forEach((t) => {
  require(path.join(ROOT, `data/pathways/${t}.js`));
  require(path.join(ROOT, `data/exam/${t}.js`));
});
require(path.join(ROOT, "data/exam/5g-scenes.js"));

["5g", "lte", "ims"].forEach((topic) => {
  test(`${topic} 场景题：每个模块正好 1 道，题干与解析符合规范`, () => {
    const mods = window.PATHWAYS[topic].stages.flatMap((s) => s.modules);
    const scenes = window.EXAM_BANK[topic].filter((q) => /-s1$/.test(q.id));
    mods.forEach((m) => {
      const mine = scenes.filter((q) => q.m === m.id);
      assert.strictEqual(mine.length, 1, `${m.id} 场景题数量 ${mine.length}`);
      assert.strictEqual(mine[0].id, `${m.id}-s1`);
    });
    scenes.forEach((q) => {
      assert.ok(["single", "multi"].includes(q.t), `${q.id} 题型`);
      assert.ok(q.q.startsWith("【场景】"), `${q.id} 题干应以【场景】开头`);
      assert.ok(q.q.length >= 50, `${q.id} 题干过短`);
      assert.ok(q.e.length >= 60, `${q.id} 解析过短`);
      assert.ok(q.o.length >= 4 && new Set(q.o).size === q.o.length, `${q.id} 选项`);
    });
    // 单选答案位置要分散
    const pos = scenes.filter((q) => q.t === "single").map((q) => q.a);
    const most = Math.max(...[0, 1, 2, 3].map((i) => pos.filter((a) => a === i).length));
    assert.ok(most <= Math.ceil(pos.length * 0.45), `单选答案扎堆：${pos.join("")}`);
  });
});
