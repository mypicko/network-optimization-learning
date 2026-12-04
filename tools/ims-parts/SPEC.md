# IMS 与语音路线编写规范（给各阶段编写代理）

站点：「通途 · 通信人的系统学习路线」，纯静态站，面向国内移动通信从业者（无线 / 核心网 / 网优工程师、转岗者）。
已有 5G、LTE 路线可作为风格和质量标杆：`data/pathways/lte.js`、`data/lessons/lte/*.js`、`tools/lte-parts/exam-*.js`。**动笔前先读 LTE 的 `lte-volte`、`lte-srvcc`（L5.js）和 5G 的 `s5-voice` 感受粒度，并避免与它们简单重复——IMS 路线要讲得更深。**

## 硬性规则
1. 全部简体中文；协议名、信令名、参数名保持英文原样（如 INVITE、183 Session Progress、P-Access-Network-Info、Security-Client）。
2. **全部原创**：不抄教材、培训课件、厂商文档的例题和案例；数值示例自己编，标注“示例”。
3. **不使用任何运营商 / 厂商的现网数据、工参、内部案例**。
4. 技术事实必须准确，以 3GPP 规范为准（IETF RFC 3261 SIP、RFC 3262 100rel、RFC 3311 UPDATE、RFC 3312/4032 precondition、RFC 3265/6665 事件、RFC 4566 SDP、RFC 3264 Offer/Answer、RFC 3550 RTP/RTCP；3GPP TS 23.228 IMS 架构、TS 24.229 IMS SIP、TS 33.203 IMS 安全、TS 29.228/29.229 Cx、TS 29.328/29.329 Sh、TS 23.218 IMS 会话处理、TS 24.173 MMTel、TS 26.114 IMS 媒体、TS 23.237 业务连续性、TS 23.216 SRVCC、TS 23.204 SMS over IP、TS 23.167 紧急呼叫、TS 23.502 / 23.501 5GS、GSMA IR.92 / IR.94 / NG.114 / IR.65 等）。规范章节号拿不准就只写规范号不写 §，**不要编造章节号或数值**。厂商实现相关的内容说“常见做法”“因厂家而异”。
5. 讲解面向工程实践：讲清“是什么、为什么这样设计、现网怎么看/怎么用、常见坑”。可与 5G 对比（一句话即可，5G 路线另有详解）。
6. 文本里可用 `**加粗**`；不要用其他 Markdown（不要 `#`、反引号、链接语法）。
7. 字符串里出现英文双引号要转义或改用中文引号“”。Mermaid 用反引号模板字符串。
8. 只写分配给你的文件，不改仓库其他文件，不 git commit。

## 你要交付的 3 个文件（N = 你的阶段号，可能多个阶段，每个阶段各一套）

### 1) `tools/ims-parts/stage-N.modules.js` —— 路线条目
```js
// 阶段 N 标题
module.exports = {
  id: "I0", title: "语音业务与 IMS 总览", summary: "一句到两句阶段说明。", // 网优阶段加 track: "网优方向"
  modules: [
    {
      id: "ims-xxx",            // 用分配给你的 id，不得改
      title: "模块标题",  // 用分配给你的标题（可微调措辞）
      hours: 4,                   // 用分配的学时
      // tools: ["budget"],       // 仅当分配表写了才加
      goals: ["3–4 条“学完你能……”的能力目标"],
      concepts: ["6–9 个核心概念短语"],
      specs: [{ id: "TS 24.229", note: "IMS 中的 SIP 规范" }],   // 2–4 条
      // flow: `sequenceDiagram ...`,   // 流程类模块加一张 Mermaid 时序图（参与者用英文：UE / P-CSCF / I-CSCF / S-CSCF / HSS / TAS / PCRF / PGW 等）
      quiz: [{ q: "问答题", a: "参考答案（2–4 句）" }, { q: "…", a: "…" }],   // 每模块 2–3 道问答
      practice: "一条实操任务（不需要现网数据也能做，或说明用 Wireshark 抓公开示例包、免费 SIP 软电话（如 Linphone）、手机工程模式或公开资料）"
    }
  ]
};
```

### 2) `data/lessons/ims/LN.js` —— 知识讲解（最重要，每模块 5–7 个小节）
```js
// IMS 路径 · 阶段 N 标题：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── N.1 模块标题 ─────────────
  "ims-xxx": {
    sections: [
      { h: "小节标题", p: ["段落"], list: ["要点"], steps: ["有序步骤"],
        table: { head: ["列1", "列2"], rows: [["…", "…"]] },
        flow: `sequenceDiagram ...`,   // 可选
        after: ["表格/图之后的段落"], tip: "一条实践提示（可选）" }
    ]
  }
});
```
每个小节至少有 p / list / steps / table / flow 中的一种；字段都可选。表格多用、段落别太长。每个模块讲解约 1500–3000 字。

### 3) `tools/ims-parts/exam-N.js` —— 考试客观题（每模块 4 道：单选 2、多选 1、判断 1 为宜）
```js
module.exports = [
  // ───────── N.1 模块标题 ─────────
  { id: "ims-xxx-1", m: "ims-xxx", t: "single", q: "题干", o: ["A", "B", "C", "D"], a: 1, e: "解析，说明为什么对、其他为什么错" },
  { id: "ims-xxx-2", m: "ims-xxx", t: "multi",  q: "…", o: ["…","…","…","…"], a: [0, 2], e: "…" },
  { id: "ims-xxx-3", m: "ims-xxx", t: "judge",  q: "…", a: false, e: "…" }
];
```
单选正确答案下标在 0–3 间分散，不要总是同一个位置。题目必须能从你写的讲解里找到依据。

## 自检（交付前必须做）
```bash
node -e 'require("./tools/ims-parts/stage-N.modules.js"); require("./tools/ims-parts/exam-N.js")'
node -e 'global.window={}; require("./data/lessons/ims/LN.js"); console.log(Object.keys(window.LESSONS.ims))'
```
确认每个分配的模块 id 在三个文件里都有。最后回报：写了哪些文件、每模块小节数和题数、哪些事实你不确定（务必如实列出）。

## 全路线大纲（id / 标题 / 学时）—— 用来避免各阶段重复，跨模块内容写“见 X.Y”
阶段号 N 即 stage-N / LN.js / exam-N 中的 N；模块编号 = 阶段号.序号。

- **I0 语音业务与 IMS 总览**（stage 0）
  0.1 ims-history 从电路域语音到全 IP 语音 3h ｜ 0.2 ims-overview IMS 架构总览与设计思想 4h ｜ 0.3 ims-ids IMS 标识：IMPI / IMPU / Tel URI / GRUU 3h
- **I1 SIP 与 SDP**（stage 1）
  1.1 ims-sip SIP 消息、事务与响应码 5h ｜ 1.2 ims-dialog 对话、路由与 Route / Record-Route 4h ｜ 1.3 ims-sdp SDP 与 Offer/Answer 编解码协商 4h ｜ 1.4 ims-sip-ext IMS 里的 SIP 扩展：P- 头、100rel、precondition 4h
- **I2 IMS 核心网元**（stage 2）
  2.1 ims-cscf P-CSCF / I-CSCF / S-CSCF 4h ｜ 2.2 ims-hss HSS 与 Cx / Sh 接口 3h ｜ 2.3 ims-as 应用服务器与 iFC 触发 4h ｜ 2.4 ims-mgw 互通网元：MGCF / IM-MGW / BGCF / MRF 4h ｜ 2.5 ims-sbc SBC、IBCF 与 ATCF / ATGW 3h
- **I3 注册与鉴权**（stage 3）
  3.1 ims-pdn IMS APN 与 P-CSCF 发现 3h ｜ 3.2 ims-register IMS 注册流程 5h（flow）｜ 3.3 ims-aka IMS-AKA 与 IPsec 4h ｜ 3.4 ims-subscribe SUBSCRIBE / NOTIFY 与注册状态 3h
- **I4 呼叫与业务**（stage 4）
  4.1 ims-call VoLTE 主被叫流程 5h（flow）｜ 4.2 ims-bearer 资源预留与专用承载（QCI 1 / 5QI 1）4h ｜ 4.3 ims-codec AMR-WB / EVS 编解码与 RTP / RTCP 4h ｜ 4.4 ims-mmtel MMTel 补充业务 4h ｜ 4.5 ims-sms 短信：SMS over IMS 与 SGs 3h ｜ 4.6 ims-emergency 紧急呼叫 3h
- **I5 语音连续性与互通**（stage 5）
  5.1 ims-srvcc SRVCC / eSRVCC 与 T-ADS 域选择 4h ｜ 5.2 ims-interwork 与 CS / PSTN 互通 4h ｜ 5.3 ims-roaming 漫游：S8HR 与 LBO 3h ｜ 5.4 ims-vonr VoNR 与 EPS Fallback 4h（flow）
- **I6 语音质量与优化**（stage 6，track: "网优方向"）
  6.1 ims-kpi VoLTE / VoNR KPI 体系 4h ｜ 6.2 ims-trace IMS 信令分析方法 4h ｜ 6.3 ims-setup-opt 接通率问题定界 4h ｜ 6.4 ims-quality MOS、丢包、时延与抖动 4h ｜ 6.5 ims-drop-opt 掉话与 SRVCC 优化 4h
- **I7 演进**（stage 7）
  7.1 ims-vowifi VoWiFi 3h ｜ 7.2 ims-rcs RCS 与 5G 消息 3h ｜ 7.3 ims-cloud 云化 IMS 与 IMS 数据通道 3h

已有路线中相关模块（可写“见 LTE 路线 5.2”之类，但本路线讲解要自成体系）：LTE lte-volte（VoLTE 概览）、lte-srvcc、lte-csfb、lte-volte-opt、lte-bearer；5G s5-voice。
注意事实准确：IMS 信令 QCI 5、语音 QCI 1、视频 QCI 2；5G 对应 5QI 5 / 1 / 2。IMS-AKA 基于 ISIM（或 USIM），用 SIP 401 携带 RAND/AUTN，IPsec SA 在 UE 与 P-CSCF 间建立。iFC 存在 HSS 用户签约里，由 S-CSCF 执行。不确定的数值（定时器默认值、MOS 门限等）写“常见取值/因运营商而异”。
