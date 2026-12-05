// 把各阶段编写稿合成 LTE 路线数据和题库：
//   tools/ims-parts/stage-N.modules.js → data/pathways/ims.js
//   tools/ims-parts/exam-N.js          → data/exam/ims.js
// 用法：node tools/ims-parts/build.cjs
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const ROOT = path.join(DIR, "..", "..");
const STAGES = [0, 1, 2, 3, 4, 5, 6, 7];

// 跨路线互链（IMS → LTE / 5G）
const XREF = {
  "ims-history": [{ t: "lte", m: "lte-csfb", note: "4G 早期语音方案 CSFB" }],
  "ims-overview": [{ t: "lte", m: "lte-volte", note: "VoLTE 端到端概览" }, { t: "5g", m: "s5-voice", note: "5G 语音方案" }],
  "ims-pdn": [{ t: "lte", m: "lte-attach", note: "附着与默认承载" }],
  "ims-bearer": [{ t: "lte", m: "lte-bearer", note: "EPS 承载与 QCI" }, { t: "lte", m: "lte-pcc", note: "PCC 策略控制" }],
  "ims-srvcc": [{ t: "lte", m: "lte-srvcc", note: "无线侧 SRVCC 切换" }],
  "ims-sms": [{ t: "lte", m: "lte-csfb", note: "SGs 接口与联合附着" }],
  "ims-vonr": [{ t: "5g", m: "s5-voice", note: "5G 路线的语音章节" }, { t: "lte", m: "lte-interwork", note: "4G / 5G 互操作" }],
  "ims-quality": [{ t: "lte", m: "lte-volte-opt", note: "无线侧 VoLTE 质量优化" }],
  "ims-drop-opt": [{ t: "lte", m: "lte-mobility-opt", note: "切换与掉线优化" }]
};

const stages = STAGES.map((n) => {
  const s = require(path.join(DIR, `stage-${n}.modules.js`));
  return { ...s, modules: s.modules.map((m) => (XREF[m.id] ? { ...m, xref: XREF[m.id] } : m)) };
});

const pathway = {
  id: "ims",
  title: "IMS 与语音",
  subtitle: "从 SIP / SDP 协议到 IMS 核心网、注册鉴权、VoLTE / VoNR 呼叫与语音质量优化，面向一线从业者的移动语音系统化路径",
  audience: "核心网 / 无线 / 网优工程师，以及负责 VoLTE、VoNR 语音业务的通信从业者",
  version: "以 3GPP R8–R17 与 GSMA IR.92 / NG.114 为主线",
  stages
};

const header = `// IMS 与语音学习路径数据（由 tools/ims-parts/build.cjs 从各阶段编写稿合成，改内容请改 tools/ims-parts/ 后重新生成）
// 结构同 data/pathways/5g.js：pathway → stages（阶段）→ modules（模块）；xref 为跨路线互链
window.PATHWAYS = window.PATHWAYS || {};

window.PATHWAYS["ims"] = `;
fs.writeFileSync(path.join(ROOT, "data/pathways/ims.js"), header + JSON.stringify(pathway, null, 2) + ";\n");

// 每个阶段：普通题 exam-N.js + 场景题 scene-N.js（可缺省），场景题排在所属模块的普通题之后
const bank = STAGES.flatMap((n) => {
  const base = require(path.join(DIR, `exam-${n}.js`));
  const sceneFile = path.join(DIR, `scene-${n}.js`);
  const scenes = fs.existsSync(sceneFile) ? require(sceneFile) : [];
  const own = new Set(stages[n].modules.map((m) => m.id));
  const stray = [...base, ...scenes].filter((q) => !own.has(q.m));
  if (stray.length) throw new Error(`阶段 ${n} 有题目不属于本阶段模块：${stray.map((q) => q.id).join(", ")}`);
  return stages[n].modules.flatMap((m) => [...base, ...scenes].filter((q) => q.m === m.id));
});
const examHeader = `// IMS 与语音模拟考试题库（客观题，由 tools/ims-parts/build.cjs 合成），字段同 data/exam/5g.js
// 问答题自动复用路径模块的自测问答题（data/pathways/ims.js 的 quiz）
window.EXAM_BANK = window.EXAM_BANK || {};

window.EXAM_BANK["ims"] = `;
fs.writeFileSync(path.join(ROOT, "data/exam/ims.js"),
  examHeader + "[\n" + bank.map((q) => "  " + JSON.stringify(q)).join(",\n") + "\n];\n");

const mods = stages.flatMap((s) => s.modules);
const hours = mods.reduce((a, m) => a + m.hours, 0);
const byType = bank.reduce((a, q) => ({ ...a, [q.t]: (a[q.t] || 0) + 1 }), {});
console.log(`stages ${stages.length} · modules ${mods.length} · hours ${hours} · exam ${bank.length}`, byType);
