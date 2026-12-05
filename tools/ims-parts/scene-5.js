// IMS 场景题 · 阶段 5 语音连续性与互通（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 5.1 SRVCC / eSRVCC 与 T-ADS 域选择 ─────────
  { id: "ims-srvcc-s1", m: "ims-srvcc", t: "single", q: "【场景】（示例数据）某区域 TAU Accept 中 IMS VoPS=不支持，用户进入后 IMS 注册仍有效。投诉：在此区域被叫常无振铃，主叫最终收到 480；用户自己打出走 CSFB 正常。信令显示 SCC AS 收到来电后没有发任何 Sh 请求，直接把 INVITE 送往 IMS 接入。最可能的原因是？", o: ["用户未注册 MMTel，IMS 侧无法投递", "MME 没有向终端下发 IMS VoPS 指示", "SCC AS 未执行基于 HSS / MME 查询的 T-ADS，只按注册状态把来电送往 IMS", "ATCF 分配的 STN-SR 配置错误"], a: 2, e: "T-ADS 应在用户已注册时经 Sh 问 HSS，HSS 用 S6a IDR 向 MME 取 VoPS 和 RAT 信息，发现该 TA 不支持 IMS 语音就改送电路域（TS 23.237）。SCC AS 没发 Sh 请求，说明没做这一步。注册仍有效，排除未注册；主叫走 CSFB 正好说明 VoPS=不支持 已正确下发；STN-SR 只用于 SRVCC 会话转移，与被叫投递无关。" },

  // ───────── 5.2 与 CS / PSTN 互通 ─────────
  { id: "ims-interwork-s1", m: "ims-interwork", t: "multi", q: "【场景】（示例数据）VoLTE 用户拨本地固话时省略区号、只拨 8 位，呼叫很快失败并收到 404 Not Found；加上区号拨打则正常。MGCF 侧信令：IAM 中的被叫号码为拨号原样的 8 位，对端交换机回 REL（原因值 1）。下列判断哪些成立？", o: ["主叫看到的 404 由 MGCF 按 ISUP 原因值 1（空号）映射而来", "问题在号码规整：本地号码应结合主叫所在区域的上下文（如 phone-context）补全为全局格式后再出局", "根因是 ENUM 查询失败，应在 ENUM 中补录这些固话号码", "应检查 S-CSCF / TAS 或 MGCF 号码分析规则对省略区号号码的处理", "被叫固话当时处于不可达状态"], a: [0, 1, 3], e: "按 RFC 3398，原因值 1 映射为 404；IAM 带的是未规整的 8 位号码，对端当作空号，说明 IMS 内号码规整或号码分析规则缺失，应按 phone-context 补全区号。固话号码本就不属于 IMS 用户，ENUM 查不到后交 BGCF 是正常路径；加区号即可接通，排除被叫不可达。" },

  // ───────── 5.3 漫游：S8HR 与 LBO ─────────
  { id: "ims-roaming-s1", m: "ims-roaming", t: "single", q: "【场景】（示例数据）本网用户在某伙伴网络按 S8HR 方式漫游，主叫 VoLTE 正常，但被叫几乎都被送往电路域、经 CSFB 接听。归属网 HSS 日志显示：向拜访网 MME 发出的带 T-ADS 数据请求的 IDR 均超时，未收到 IDA。最可能的原因是？", o: ["拜访网 MME 下发的 IMS VoPS 指示为不支持", "T-ADS 查询在漫游 S6a 路径上得不到应答，SCC AS 缺少 VoPS 信息，按默认策略把来电送往电路域", "用户的 IMS 注册已过期", "S8HR 下拜访网没有部署 S-CSCF，被叫无法路由"], a: 1, e: "被叫域选择依赖 HSS 经 S6a 向拜访网 MME 取 T-ADS 信息；IDR 全部超时，SCC AS 拿不到 VoPS 状态，只能按默认策略送电路域，这正是漫游接口不通导致的被叫问题。主叫 VoLTE 正常，说明 VoPS 指示为支持、IMS 注册有效；S8HR 中 S-CSCF 本来就在归属网，拜访网无需部署。" },

  // ───────── 5.4 VoNR 与 EPS Fallback ─────────
  { id: "ims-vonr-s1", m: "ims-vonr", t: "multi", q: "【场景】EPS FB 接续慢（示例数据）：t=0 发 INVITE；0.4 s gNB 以回落原因拒绝 5QI 1；0.5 s RRCRelease 重定向到 LTE；1.1 s 接入 LTE 开始 TAU / PDN 恢复，2.9 s 完成；3.2 s QCI 1 建好；3.6 s 收到 180。哪些判断成立？", o: ["本次回落采用 RRC 释放重定向而非切换，终端需在 LTE 重新接入并完成 TAU 等流程", "主要时延消耗在 LTE 接入后的 TAU / PDN 恢复阶段，应重点查 MME 侧处理与 N26 可用性", "回落后终端必须重新完成 IMS 注册，这是时延长的主要原因", "从拒绝 QoS 流到下发重定向只用了约 0.1 s，可排除回落前长时间测量的问题", "EPS Fallback 发生的唯一原因是终端不支持 VoNR"], a: [0, 1, 3], e: "RRCRelease 重定向表明没有走系统间切换，终端要在 LTE 重新接入、做 TAU 并恢复 IMS PDN，本例 1.1–2.9 s 正是最长段；无 N26 时只能重定向且恢复更慢（TS 23.502）。拒绝到重定向仅 0.1 s，没有回落前测量拖延。回落后 IMS PDN 保持同一 IP，不需重注册；网络按 EPS FB 配置、N26 与无线条件等都会触发回落，并非只因终端能力。" }
];
