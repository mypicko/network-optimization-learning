// 把 5G 场景题编写稿 tools/5g-scenes/scene-N.js（N = 阶段序号 0–8）合成为 data/exam/5g-scenes.js
// 5G 普通题库 data/exam/5g.js 是手写的，场景题单独成文件、加载后追加到 EXAM_BANK["5g"]
// 用法：node tools/5g-scenes/build.cjs     规范见 tools/exam-scenes/SPEC.md
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const ROOT = path.join(DIR, "..", "..");
global.window = global.window || {};
require(path.join(ROOT, "data/pathways/5g.js"));
const stages = window.PATHWAYS["5g"].stages;

const bank = stages.flatMap((st, n) => {
  const file = path.join(DIR, `scene-${n}.js`);
  const scenes = fs.existsSync(file) ? require(file) : [];
  const own = new Set(st.modules.map((m) => m.id));
  const stray = scenes.filter((q) => !own.has(q.m));
  if (stray.length) throw new Error(`阶段 ${n} 有题目不属于本阶段模块：${stray.map((q) => q.id).join(", ")}`);
  return st.modules.flatMap((m) => scenes.filter((q) => q.m === m.id));
});

const header = `// 5G 模拟考试场景题（由 tools/5g-scenes/build.cjs 合成，改内容请改 tools/5g-scenes/scene-N.js 后重新生成）
// 必须在 data/exam/5g.js 之后加载：追加到 EXAM_BANK["5g"]，字段同 data/exam/5g.js
window.EXAM_BANK = window.EXAM_BANK || {};

window.EXAM_BANK["5g"] = (window.EXAM_BANK["5g"] || []).concat(`;
fs.writeFileSync(path.join(ROOT, "data/exam/5g-scenes.js"),
  header + "[\n" + bank.map((q) => "  " + JSON.stringify(q)).join(",\n") + "\n]);\n");
const byType = bank.reduce((a, q) => ({ ...a, [q.t]: (a[q.t] || 0) + 1 }), {});
console.log(`5g scenes ${bank.length}`, byType);
