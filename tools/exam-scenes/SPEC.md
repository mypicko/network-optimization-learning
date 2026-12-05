# 模拟考试「场景题」编写规范（4G LTE / IMS）

目标：给 4G 和 IMS 模拟考试的**每个模块补 1 道实战场景题**。现有题库每模块 4 道，基本是概念题；场景题要求读者把知识用到现网判断上。

## 输出文件

每个阶段一个文件：`tools/lte-parts/scene-N.js` 或 `tools/ims-parts/scene-N.js`（N = 阶段号）。由各自的 `build.cjs` 合成进 `data/exam/<主题>.js`，每道场景题会排在所属模块的普通题后面。

```js
// LTE 场景题 · 阶段 N 标题（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── N.1 模块标题 ─────────
  { id: "lte-xxx-s1", m: "lte-xxx", t: "single", q: "【场景】……", o: ["A", "B", "C", "D"], a: 2, e: "解析……" },
];
```

- `id` 固定为 `<模块id>-s1`，`m` 为模块 id；每个分配到的模块**正好 1 道**。
- `t` 只用 `single`（4 个选项）或 `multi`（4–5 个选项，至少 2 个正确）；一个阶段内多选约占 1/3。
- 单选正确答案位置在 0–3 之间分散，不要扎堆。
- 写法：用 JS 对象字面量，字符串用双引号；文件必须能被 `node -e 'require("./tools/xxx-parts/scene-N.js")'` 加载。

## 题目要求

1. **题干以「【场景】」开头**，60–160 字，给出具体情境：路测 / 信令跟踪片段、KPI 变化、用户投诉现象、参数配置、告警，再提问“最可能的原因 / 下一步应先查什么 / 哪项调整最合理 / 下列判断哪些成立”。
2. 信令片段可以写成行内形式，例如：`UE→eNB RRC Connection Request；eNB→UE RRC Connection Reject（waitTime=16）`；SIP 例如 `INVITE → 100 Trying → 183 Session Progress，随后 UE 收到 503 Service Unavailable`。
3. 数值一律自编，题干中注明“（示例数据）”。**严禁**使用任何真实运营商、厂商、城市站点名或真实网管数据；不要写厂商私有参数名，使用 3GPP 标准名称（如 `a3-Offset`、`hysteresis`、`timeToTrigger`、`p-Max`、`T310`、`N310`）。
4. 干扰项要“像真的”：都是一线工程师会想到的原因，但与题干给出的证据矛盾。不要出现明显荒谬的选项。
5. **解析 80–200 字**：先说正确答案依据题干中哪条证据，再逐个说明干扰项为什么被排除；必要时给出规范出处（如 `TS 36.331`、`TS 24.301`、`TS 24.229`、`RFC 3261`），只写你确定的编号。
6. 内容必须与该模块讲解一致（讲解在 `data/lessons/lte/*.js` 或 `data/lessons/ims/*.js`，路线条目在 `tools/<主题>-parts/stage-N.modules.js`），并且不能和该模块已有 4 道题（`tools/<主题>-parts/exam-N.js`）重复考点。
7. 全部原创：不抄教材、培训课件、厂商文档、考试真题。
8. 不确定的事实不要写进题目；宁可换个更有把握的场景。

## 自查

```bash
node -e 'const a=require("./tools/lte-parts/scene-N.js");console.log(a.length,a.map(q=>q.id).join(" "))'
```

确认数量等于该阶段模块数、id 都形如 `<模块id>-s1`。不要运行 build.cjs、不要改其他文件（合成由主控统一做）。

最后回报：写了哪些文件、每个文件几道题（单选/多选数）、哪些事实你没有十足把握（如实列出）。

## 5G 补充说明

- 文件：`tools/5g-scenes/scene-N.js`，**N 是阶段序号 0–8**（不是模块 id 前缀：比如 `s6-kpi`、`s6-coverage`、`s6-troubleshoot` 在阶段 7，写进 `scene-7.js`）。阶段与模块对应以 `data/pathways/5g.js` 为准。
- 已有题在 `data/exam/5g.js`（每模块 4 题左右），讲解在 `data/lessons/5g/`（s0–s7.js、planning.js、optimization.js、ai.js），用 `grep -n '"模块id"' data/lessons/5g/*.js` 找到对应讲解。
- 标准名称用 NR / 5GC 规范里的写法，规范编号常用：`TS 38.211/212/213/214`（物理层）、`TS 38.300`、`TS 38.321`（MAC）、`TS 38.331`（RRC）、`TS 38.133`、`TS 23.501/502`、`TS 24.501`（5GS NAS）、`TS 33.501`。只写你确定的编号和原因值。
- 合成：`node tools/5g-scenes/build.cjs` → `data/exam/5g-scenes.js`（由主控运行）。
