// LTE 场景题 · 阶段 5 语音与互操作（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 5.1 CSFB 电路域回落 ─────────
  { id: "lte-csfb-s1", m: "lte-csfb", t: "single", q: "【场景】某区域 CSFB 被叫接通率明显低于主叫（示例数据：82% 对 97%）。信令显示：用户回落到 2G 后，常先发起位置更新，再响应寻呼；该 2G 小区所属 LAC 与 MME 为当地 TA 配置的映射 LAC 不一致。最合理的优化是？", o: ["开启 SMS over SGs，减少回落次数", "把 SGs 接口改为 Sv 接口承载寻呼", "修正 MME 中 TA 到 LA 的映射，使其与回落目标 2G/3G 小区所在 LA 一致", "缩短 T3412，让终端更频繁地做周期 TAU"], a: 2, e: "联合附着时 MME 按 TA–LA 映射向 MSC 登记位置；映射 LA 与实际回落小区的 LA 不一致，终端回落后要先做位置更新，被叫寻呼容易失败，所以被叫明显差于主叫。SMS over SGs 只影响短信；Sv 用于 SRVCC，不承载 CSFB 寻呼；周期 TAU 频率与 LA 映射错误无关。" },

  // ───────── 5.2 VoLTE 概览 ─────────
  { id: "lte-volte-s1", m: "lte-volte", t: "single", q: "【场景】某终端已开通 VoLTE（示例数据），驻留 4G 时数据业务正常，但每次拨打电话都回落到 3G 接续，抓包中没有任何 SIP INVITE。查看附着信令发现：Attach Accept 的 EPS network feature support 中，IMS VoPS 指示为“不支持”。最可能的原因是？", o: ["网络指示该区域不支持 IMS 语音，终端据此不在 LTE 上发起 VoLTE，而改用 CSFB", "P-CSCF 地址下发错误，INVITE 被 P-CSCF 拒绝", "QCI 1 专用承载准入失败，呼叫被迫回落", "该用户未签约 SRVCC，无法在 LTE 上通话"], a: 0, e: "IMS VoPS 指示由 MME 在 Attach / TAU Accept 中下发（TS 24.301），指示不支持时终端不在 LTE 上发起 IMS 语音，转而走 CSFB，应检查 MME 的 VoPS 配置。抓包中没有 INVITE，说明呼叫从未到达 P-CSCF，也没走到 QCI 1 建立；SRVCC 只影响通话中切换到 2G/3G，不影响在 LTE 上发起呼叫。" },

  // ───────── 5.3 SRVCC 与 eSRVCC ─────────
  { id: "lte-srvcc-s1", m: "lte-srvcc", t: "single", q: "【场景】eSRVCC 准备失败率突增（示例数据），CSFB 正常。eNB 发 Handover Required（带 SRVCC 指示），MME 发出 SRVCC PS to CS Request 后收不到响应，eNB 最终收到 Handover Preparation Failure。下一步应优先排查什么？", o: ["MME 与 MSC/VLR 之间的 SGs 链路", "用户是否完成了联合附着", "该用户的 QCI 1 承载是否已建立", "MME 与 MSC Server 之间的 Sv 接口状态，以及 MME 按目标小区选择 MSC Server 的配置"], a: 3, e: "SRVCC PS to CS Request/Response 走 Sv 接口（TS 29.280），请求发出后无响应，应查 Sv 链路和 MSC Server 选择配置。SGs 用于 CSFB，CSFB 正常也说明它不是问题；联合附着是 CSFB 的前提，不是 SRVCC 的前提；MME 已经发起 PS to CS 请求，说明语音承载存在，排查方向应在 Sv 之后。" },

  // ───────── 5.4 4G / 5G 互操作 ─────────
  { id: "lte-interwork-s1", m: "lte-interwork", t: "multi", q: "【场景】NSA（EN-DC）用户投诉显示 5G 图标但测速只有 LTE 水平（示例数据）。跟踪：UE 上报 B1-NR，eNB 经 X2 发 SgNB Addition Request，gNB 回 SgNB Addition Request Reject；UE 一直在 LTE 锚点收发数据。下列判断哪些成立？", o: ["失败点在 X2 上的辅节点添加准备阶段，应排查 gNB 侧准入、资源或参数配置", "SCG 未建立，终端只用 LTE 锚点传输，所以只有 LTE 速率", "根因是 UE 没有上报 B1-NR 测量，应降低 B1 门限", "应在 MME 与 AMF 之间开通 N26 接口", "EN-DC 必须接入 5GC 才能添加 SCG，应检查核心网类型"], a: [0, 1], e: "UE 已上报 B1，eNB 已发起添加，是 gNB 回 Reject，失败点在 gNB 侧准备阶段；SCG 没建立，数据只走 LTE，速率自然是 LTE 水平，而 5G 图标只取决于 upperLayerIndication。B1 已上报，降门限不对症；N26 用于 SA 与 EPC 互操作；EN-DC 使用 EPC 核心网，不需要 5GC。" }
];
