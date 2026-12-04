module.exports = [
  // ───────── 0.1 从电路域语音到全 IP 语音 ─────────
  { id: "ims-history-1", m: "ims-history", t: "single", q: "3GPP 在哪个 Release 首次引入 IMS？", o: ["R4", "R5", "R8", "R15"], a: 1, e: "IMS 在 R5 引入。R4 引入的是电路域软交换（MSC Server + MGW 分离）；R8 引入 LTE/EPC、SRVCC 等；R15 是 5G 第一个版本。" },
  { id: "ims-history-2", m: "ims-history", t: "single", q: "在 VoLTE 标准体系中，从大量可选功能中挑出终端“必须支持”的最小集合、形成互通 Profile 的文档是？", o: ["RFC 3261", "TS 23.228", "TS 24.229", "GSMA IR.92"], a: 3, e: "GSMA IR.92 是 VoLTE 的 IMS Profile。RFC 3261 定义 SIP 协议本身；TS 23.228 是 IMS 架构；TS 24.229 规定 IMS 中 SIP/SDP 的用法，但可选项众多。" },
  { id: "ims-history-3", m: "ims-history", t: "multi", q: "与 2G/3G 电路域语音相比，IMS 语音的特点有？", o: ["媒体以 RTP/UDP/IP 分组承载", "补充业务由应用服务器（如 TAS）提供", "与接入无关，可服务 LTE、NR、WiFi 等接入", "用户数据存放在 VLR，通过 MAP 协议访问"], a: [0, 1, 2], e: "IMS 用户数据存放在 HSS，通过 Diameter（Cx/Sh）访问；HLR/VLR + MAP 是电路域的做法。其余三项是 IMS 语音的特点。" },
  { id: "ims-history-4", m: "ims-history", t: "judge", q: "R4 软交换把 MSC 拆成 MSC Server 和 MGW 后，电路域语音就可以服务 WiFi 等非 3GPP 接入了。", a: false, e: "软交换只是电路域内部的控制与承载分离，用户侧仍是 2G/3G 电路域接入，业务仍绑定在 MSC Server 中。与接入无关是 IMS 的设计目标。" },

  // ───────── 0.2 IMS 架构总览与设计思想 ─────────
  { id: "ims-overview-1", m: "ims-overview", t: "single", q: "S-CSCF 与 HSS 之间的参考点及协议是？", o: ["Sh，Diameter", "Cx，Diameter", "ISC，SIP", "Gm，SIP"], a: 1, e: "Cx 连接 I-CSCF/S-CSCF 与 HSS，使用 Diameter。Sh 是 AS 与 HSS 之间；ISC 是 S-CSCF 与 AS 之间（SIP）；Gm 是 UE 与 P-CSCF 之间（SIP）。" },
  { id: "ims-overview-2", m: "ims-overview", t: "single", q: "用户漫游时，按照“归属网络控制”原则，下列哪个网元始终位于归属网络？", o: ["S-CSCF", "P-CSCF", "PGW", "eNB"], a: 0, e: "S-CSCF 持有用户签约并执行 iFC，始终在归属网络。P-CSCF 在 LBO 漫游时可位于拜访网络；eNB 必然在拜访网络；PGW 位置取决于漫游架构。" },
  { id: "ims-overview-3", m: "ims-overview", t: "multi", q: "关于 IMS 中的信令与媒体路径，正确的有？", o: ["RTP 媒体不经过任何 CSCF", "P-CSCF 经 Rx 向 PCRF 上报媒体信息以触发专用承载", "S-CSCF 负责对语音媒体进行编解码转换", "与 CS 互通时，媒体由 MGCF 控制的 IM-MGW 处理"], a: [0, 1, 3], e: "S-CSCF 只处理 SIP 信令，不处理媒体。媒体不经过 CSCF；P-CSCF 经 Rx（5GC 中为 N5）触发承载；互通媒体由 IM-MGW 处理，受 MGCF 经 Mn（H.248）控制。" },
  { id: "ims-overview-4", m: "ims-overview", t: "judge", q: "IMS 中的补充业务（如呼叫转移）的业务逻辑主要实现在 S-CSCF 中。", a: false, e: "这体现了“业务与控制分离”：S-CSCF 只负责按 iFC 把请求经 ISC 送给 AS，呼叫转移等补充业务逻辑在 TAS 中实现。" },

  // ───────── 0.3 IMS 标识 ─────────
  { id: "ims-ids-1", m: "ims-ids", t: "single", q: "IMSI 为 460001234567890 的 USIM 用户（MNC 为两位），推导出的归属网络域名是？", o: ["ims.mnc00.mcc460.3gppnetwork.org", "ims.mcc460.mnc000.3gppnetwork.org", "ims.mnc000.mcc460.3gppnetwork.org", "460.000.ims.3gppnetwork.org"], a: 2, e: "格式为 ims.mnc<MNC>.mcc<MCC>.3gppnetwork.org，MNC 不足三位时前补 0，因此是 ims.mnc000.mcc460.3gppnetwork.org。" },
  { id: "ims-ids-2", m: "ims-ids", t: "single", q: "在 IMS 注册的 REGISTER 请求中，IMPI 出现在哪个头域？", o: ["From", "Authorization（username 参数）", "Contact", "P-Asserted-Identity"], a: 1, e: "IMPI 用于鉴权，出现在 Authorization 头的 username 参数中。From/To 中是 IMPU；Contact 是 UE 的联系地址；P-Asserted-Identity 是网络认证的公有身份。" },
  { id: "ims-ids-3", m: "ims-ids", t: "multi", q: "关于 IMPU，下列说法正确的有？", o: ["可以是 SIP URI，也可以是 Tel URI", "一个 IMPI 可以关联多个 IMPU", "每个 IMPU 关联唯一一个 Service Profile", "IMPU 只用于鉴权，不能用于路由"], a: [0, 1, 2], e: "IMPU 是用于路由和寻址的公有标识；用于鉴权的是 IMPI。其余三项正确。" },
  { id: "ims-ids-4", m: "ims-ids", t: "judge", q: "由 IMSI 推导出的临时 IMPU 通常被标记为 barred，只用于注册，不用于发起或接收会话。", a: true, e: "临时 IMPU 暴露 IMSI，通常被标为 barred。注册成功后，网络通过 P-Associated-URI 下发隐式注册集中可用于通信的 IMPU。" }
];
