module.exports = [
  // ───────── 5.1 SRVCC / eSRVCC 与 T-ADS 域选择 ─────────
  { id: "ims-srvcc-1", m: "ims-srvcc", t: "single", q: "eSRVCC 中，HSS 签约里的 STN-SR 最终指向哪个网元？", o: ["归属网 SCC AS", "服务网 ATCF", "MME", "S-CSCF"], a: 1, e: "注册时 ATCF 分配指向自己的 STN-SR，SCC AS 经 Sh 更新到 HSS，再推给 MME。基本 SRVCC 中 STN-SR 才指向 SCC AS。" },
  { id: "ims-srvcc-2", m: "ims-srvcc", t: "single", q: "被叫域选择（T-ADS）获取用户当前是否支持 IMS 语音的信息，正确的路径是？", o: ["SCC AS 直接查询 eNB", "P-CSCF 经 Rx 询问 PCRF", "SCC AS 经 Sh 问 HSS，HSS 经 S6a IDR 向 MME 查询", "S-CSCF 经 Cx 从注册数据中读取"], a: 2, e: "HSS 在 IDR 中带 T-ADS 数据请求，MME 返回 IMS VoPS 支持情况、RAT 类型和最近活动时间。其他路径都不提供这类信息。" },
  { id: "ims-srvcc-3", m: "ims-srvcc", t: "multi", q: "关于 IMS 业务连续性，下列说法正确的有？", o: ["SCC AS 在主叫会话中应是 AS 链中第一个被触发的", "eSRVCC 切换时由 ATGW 在本地改换媒体，远端腿无需更新", "终端通过 +g.3gpp.mid-call 等特性标签声明对多会话 SRVCC 的支持", "SRVCC 后远端用户必须重新拨号才能继续通话"], a: [0, 1, 2], e: "SRVCC 的目的就是对端无感地继续通话，不需要重新拨号。其余三项正确。" },
  { id: "ims-srvcc-4", m: "ims-srvcc", t: "judge", q: "终端的主叫域选择只看 MME 下发的 IMS VoPS 指示，与终端的语音域偏好和使用设置无关。", a: false, e: "主叫域选择还取决于语音域偏好（仅 CS / CS 优先 / IMS 优先 / 仅 IMS）、终端使用设置（语音为主 / 数据为主）以及 IMS 注册状态。" },

  // ───────── 5.2 与 CS / PSTN 互通 ─────────
  { id: "ims-interwork-1", m: "ims-interwork", t: "single", q: "ENUM 查询找不到被叫号码对应的 SIP URI 时，S-CSCF 通常把呼叫交给？", o: ["BGCF", "I-CSCF", "P-CSCF", "HSS"], a: 0, e: "号码不属于 IMS 用户，S-CSCF 交给 BGCF，由 BGCF 选择本网 MGCF 出局或交给其他网络的 BGCF。" },
  { id: "ims-interwork-2", m: "ims-interwork", t: "single", q: "MGCF 在 IMS 与电路域互通时，SIP 200 OK（INVITE）通常对应 ISUP 的哪条消息？", o: ["IAM", "ACM", "REL", "ANM"], a: 3, e: "200 OK 表示应答，对应 ANM。IAM 对应 INVITE，ACM 对应 180 / 183，REL 对应 BYE。" },
  { id: "ims-interwork-3", m: "ims-interwork", t: "multi", q: "IM-MGW 在 IMS 与 PSTN 互通中可能承担的工作包括？", o: ["向 HSS 查询被叫的 S-CSCF", "AMR-WB 与 G.711 之间的转码", "透传 PSTN 侧带内回铃音作为早期媒体", "RTP telephone-event 与带内 DTMF 之间的转换"], a: [1, 2, 3], e: "查询 HSS 是 I-CSCF 的工作，IM-MGW 只处理媒体，受 MGCF 经 H.248 控制。" },
  { id: "ims-interwork-4", m: "ims-interwork", t: "judge", q: "按 RFC 3398 的典型映射，ISUP 原因值 17（用户忙）对应 SIP 486 Busy Here。", a: true, e: "17 用户忙 ↔ 486 Busy Here；1 空号 ↔ 404 Not Found；34 无可用电路 ↔ 503 Service Unavailable。" },

  // ───────── 5.3 漫游：S8HR 与 LBO ─────────
  { id: "ims-roaming-1", m: "ims-roaming", t: "single", q: "S8HR 漫游架构中，IMS APN 的 PGW 和 P-CSCF 分别位于？", o: ["都在拜访网", "PGW 在拜访网，P-CSCF 在归属网", "都在归属网", "PGW 在归属网，P-CSCF 在拜访网"], a: 2, e: "S8HR 把 IMS 流量当普通数据经 S8 送回归属网 PGW，P-CSCF 也在归属网，拜访网 IMS 不参与普通呼叫。" },
  { id: "ims-roaming-2", m: "ims-roaming", t: "single", q: "LBO 架构中，拜访网 P-CSCF 在 REGISTER 中加入哪个头，让归属网检查漫游协议？", o: ["P-Access-Network-Info", "P-Visited-Network-ID", "P-Charging-Vector", "P-Preferred-Identity"], a: 1, e: "P-Visited-Network-ID 标识拜访网，S-CSCF 据此检查漫游协议。P-Access-Network-Info 由终端填写接入网信息；P-Charging-Vector 用于计费关联；P-Preferred-Identity 是终端首选身份。" },
  { id: "ims-roaming-3", m: "ims-roaming", t: "multi", q: "S8HR 方案需要额外考虑的问题包括？", o: ["紧急呼叫需在拜访网本地处理", "必须在拜访网部署 S-CSCF", "拜访网的合法监听要求", "拜访网 MME 要按漫游伙伴正确设置 IMS VoPS 指示"], a: [0, 2, 3], e: "S8HR 中 S-CSCF 始终在归属网，拜访网无需部署 S-CSCF。其余三项都是 S8HR 要解决的问题。" },
  { id: "ims-roaming-4", m: "ims-roaming", t: "judge", q: "与 S8HR 相比，LBO 更便于拜访网实现本地媒体路由和 eSRVCC 锚定，但需要双方部署 IMS 互联。", a: true, e: "LBO 中 P-CSCF（及可合设的 ATCF）在拜访网，媒体可就近路由，但要求 IMS 互联与大量互通测试。" },

  // ───────── 5.4 VoNR 与 EPS Fallback ─────────
  { id: "ims-vonr-1", m: "ims-vonr", t: "single", q: "EPS Fallback 由哪个网元在什么时机触发？", o: ["终端在发 INVITE 之前自行切到 LTE", "AMF 在注册时把终端转到 LTE", "P-CSCF 收到 INVITE 后通知 MME", "gNB 收到 5QI 1 QoS 流建立请求时拒绝并发起到 LTE 的切换或重定向"], a: 3, e: "gNB 以 IMS 语音触发 EPS 回落为原因拒绝 5QI 1 QoS 流，并发起切换（有 N26）或重定向（无 N26）。终端在 NR 上照常发 INVITE。" },
  { id: "ims-vonr-2", m: "ims-vonr", t: "single", q: "VoNR 呼叫中，PCF 把语音策略下发给 SMF 使用的接口是？", o: ["N7", "N2", "N26", "N11"], a: 0, e: "PCF 经 N7 向 SMF 下发策略；N11 是 SMF 与 AMF 之间；N2 是 AMF 与 gNB 之间；N26 是 AMF 与 MME 之间。" },
  { id: "ims-vonr-3", m: "ims-vonr", t: "multi", q: "关于 VoNR 与 EPS Fallback，下列说法正确的有？", o: ["采用 EPS Fallback 的网络在注册时也会指示 IMS VoPS 支持", "有 N26 时回落走系统间切换，中断较短", "EPS Fallback 需要终端在回落后重新完成 IMS 注册才能继续呼叫", "SMF+PGW-C 合设使 IMS 会话在 4G / 5G 间移动时 IP 地址保持"], a: [0, 1, 3], e: "回落后 IMS PDN 保持同一 IP，IMS 注册无需重做，原呼叫的 SIP 信令继续完成。其余三项正确。" },
  { id: "ims-vonr-4", m: "ims-vonr", t: "judge", q: "VoNR 通话中用户走出 NR 覆盖时，通常经 N26 切换到 LTE，5QI 1 QoS 流映射为 QCI 1 承载，IMS 会话保持不变。", a: true, e: "这就是 VoNR 转 VoLTE：承载层映射，IMS 层无感。到 LTE 后再出覆盖才可能涉及 eSRVCC。" }
];
