// 阶段 0 语音业务与 IMS 总览
module.exports = {
  id: "I0", title: "语音业务与 IMS 总览",
  summary: "先弄清语音为什么从电路域走到全 IP、IMS 为什么要这样分层设计，再把 IMS 里最容易混淆的各类标识（IMPI / IMPU / Tel URI / GRUU）一次理清，为后面的 SIP 与信令分析打底。",
  modules: [
    {
      id: "ims-history",
      title: "从电路域语音到全 IP 语音",
      hours: 3,
      goals: [
        "说清 2G/3G 电路域语音、R4 软交换、CSFB、VoLTE、VoNR 各自的定位和先后关系",
        "解释运营商为什么要把语音迁到 IMS 上，以及 2G/3G 退网对语音方案的影响",
        "理解 3GPP（IMS 架构）、IETF（SIP/SDP/RTP）、GSMA（IR.92 等 Profile）三方在 VoLTE 中的分工",
        "对比电路域语音与 IMS 语音在承载、编码、信令、业务提供方式上的差异"
      ],
      concepts: ["电路交换与分组交换", "TDM 64 kbit/s 与 ISUP 信令", "R4 软交换（MSC Server + MGW）", "3GPP R5 引入 IMS", "CSFB 与 SVLTE", "VoLTE / VoNR / VoWiFi", "GSMA IR.92 / NG.114 Profile", "IMS 集中业务（ICS）", "2G/3G 退网"],
      specs: [
        { id: "TS 23.228", note: "IMS 总体架构（R5 起）" },
        { id: "GSMA IR.92", note: "VoLTE 终端与网络的 IMS Profile" },
        { id: "GSMA NG.114", note: "5G 语音（VoNR 等）的 IMS Profile" },
        { id: "TS 23.292", note: "IMS 集中业务（ICS）" }
      ],
      quiz: [
        { q: "LTE 网络本身没有电路域，运营商先后用过哪几种语音方案？各自的代价是什么？", a: "早期有双待机终端（如 SVLTE，一个射频驻留 LTE、一个驻留 2G/3G）和 CSFB（打电话时回落到 2G/3G）。前者终端成本和耗电高，后者接续时延长、通话期间数据降速。最终方案是 VoLTE，语音作为 IMS 业务直接跑在 LTE 分组承载上，代价是要建设 IMS、PCC，并做好 SRVCC 等覆盖补充。" },
        { q: "为什么说 IMS 不只是“给 LTE 打电话用的”？", a: "IMS 设计目标是与接入无关的多媒体会话控制平台：同一套 CSCF、HSS、AS 可以服务 LTE、NR、WiFi、固网宽带等多种接入；业务逻辑放在 AS 里，可承载语音、视频、短信、RCS 消息、会议等。VoLTE 只是 IMS 在 LTE 接入下的一种典型业务形态。" },
        { q: "2G/3G 退网为什么会倒逼 VoLTE / VoNR 的普及？", a: "电路域语音依赖 2G/3G 无线网和 MSC。退网后 CSFB 和 SRVCC 都失去回落目标，语音只能依赖 IMS 在 4G/5G 上提供；同时，不支持 VoLTE 的老终端将无法通话，所以运营商需要推动终端、网络两侧的 VoLTE / VoNR 能力和覆盖质量。" }
      ],
      practice: "画一张时间轴，把 GSM 电路域语音、R4 软交换、3GPP R5 IMS、CSFB、VoLTE（IR.92）、VoWiFi、VoNR 按出现先后排好，并在每个节点旁写一句“它解决了什么问题、留下了什么问题”。可参考 3GPP 官网公开的各 Release 概述。"
    },
    {
      id: "ims-overview",
      title: "IMS 架构总览与设计思想",
      hours: 4,
      goals: [
        "画出 IMS 分层架构图，说出接入层、控制层、业务层、媒体/互通层各有哪些网元",
        "说出 Gm、Mw、Cx、ISC、Sh、Rx、Mg、Mr 等主要参考点连接的网元和所用协议",
        "理解“控制与承载分离”“业务与控制分离”“归属网络控制”“接入无关”等设计思想",
        "区分 IMS 中的信令路径和媒体路径，知道一次 VoLTE 呼叫两者分别经过哪些节点"
      ],
      concepts: ["分层架构（接入 / 控制 / 业务 / 媒体）", "CSCF 三兄弟（P / I / S）", "HSS 与 SLF", "AS（TAS / SCC AS / IP-SM-GW）", "MGCF / IM-MGW / BGCF / MRF", "参考点 Gm / Mw / Cx / ISC / Sh / Rx", "信令与媒体分离", "归属网络控制", "SIP / Diameter / RTP / H.248"],
      specs: [
        { id: "TS 23.228", note: "IMS 架构、功能实体与参考点" },
        { id: "TS 23.002", note: "3GPP 网络架构与参考点总表" },
        { id: "TS 24.229", note: "IMS 中基于 SIP / SDP 的呼叫控制" }
      ],
      flow: `sequenceDiagram
    participant UEA as UE-A
    participant PA as P-CSCF(A)
    participant SA as S-CSCF(A)
    participant TAS as TAS
    participant IC as I-CSCF(B)
    participant HSS
    participant SB as S-CSCF(B)
    participant PB as P-CSCF(B)
    participant UEB as UE-B
    UEA->>PA: INVITE（Gm）
    PA->>SA: INVITE（Mw）
    SA->>TAS: INVITE（ISC，主叫业务）
    TAS->>SA: INVITE
    SA->>IC: INVITE（Mw）
    IC->>HSS: LIR（Cx，查被叫 S-CSCF）
    HSS->>IC: LIA
    IC->>SB: INVITE
    SB->>PB: INVITE（被叫业务触发略）
    PB->>UEB: INVITE（Gm）
    Note over UEA,UEB: SIP 信令经各 CSCF 逐跳传递，RTP 媒体在两端之间直接（或经 SBC / 接入网关）传输`,
      quiz: [
        { q: "IMS 的“控制与承载分离”和“业务与控制分离”分别指什么？好处是什么？", a: "控制与承载分离：SIP 信令走 CSCF，RTP 媒体不经过 CSCF，而是由 IP 网络直接承载，互通时媒体由 IM-MGW 处理、受 MGCF 控制。业务与控制分离：CSCF 只做会话控制和路由，补充业务等逻辑放在 AS，S-CSCF 按 iFC 把请求交给 AS。好处是网元可以独立扩容，新业务只需新增或升级 AS，不必改动核心控制。" },
        { q: "用户漫游到外地网络时，哪个 CSCF 一定在归属网络？为什么这样设计？", a: "S-CSCF 一定在归属网络（P-CSCF 可以在拜访网络，也可以在归属网络，取决于漫游架构）。S-CSCF 持有用户签约和 iFC、执行业务触发，放在归属网络可以保证用户在任何地方都获得归属运营商一致的业务和计费控制，这就是“归属网络控制”原则。" },
        { q: "VoLTE 用户主叫时，IMS 侧与 EPC 侧是通过什么接口协作建立语音专用承载的？", a: "P-CSCF 从 SDP 中提取媒体信息，经 Rx 接口（Diameter）发给 PCRF；PCRF 生成策略后经 Gx 下发给 PGW，PGW 发起 QCI 1 专用承载建立。5GC 中对应的是 P-CSCF 经 N5 与 PCF 交互，再由 SMF 建立 5QI 1 的 QoS Flow。" }
      ],
      practice: "在一张 A4 纸上默画 IMS 架构图：至少包含 UE、P-CSCF、I-CSCF、S-CSCF、HSS、TAS、MRF、BGCF、MGCF、IM-MGW、PCRF、PGW，并在连线上标出参考点名称和协议（SIP / Diameter / H.248 / RTP）。画完后对照 TS 23.228 的架构图自查。"
    },
    {
      id: "ims-ids",
      title: "IMS 标识：IMPI / IMPU / Tel URI / GRUU",
      hours: 3,
      goals: [
        "区分 IMPI 与 IMPU 的用途、格式和存放位置，说清二者的对应关系",
        "能写出由 IMSI 推导出的临时 IMPI / IMPU 和归属网络域名",
        "理解隐式注册集、Service Profile 与 IMPU 的关系",
        "知道 SIP URI、Tel URI、GRUU、实例 ID（+sip.instance）、PSI 各自在什么场合出现"
      ],
      concepts: ["IMPI（私有用户标识，NAI 格式）", "IMPU（公有用户标识，SIP URI / Tel URI）", "ISIM 与 USIM 推导标识", "归属网络域名 ims.mncXXX.mccYYY.3gppnetwork.org", "隐式注册集（IRS）", "Service Profile 与 iFC", "Tel URI 与 user=phone", "GRUU（pub-gruu / temp-gruu）", "PSI 公共业务标识"],
      specs: [
        { id: "TS 23.003", note: "编号、寻址与标识（IMPI/IMPU 推导、域名格式）" },
        { id: "TS 23.228", note: "IMS 标识及其关系" },
        { id: "RFC 5627", note: "GRUU 全局可路由 UA URI" },
        { id: "RFC 3966", note: "tel URI" }
      ],
      quiz: [
        { q: "IMPI 和 IMPU 各用来做什么？能否用 IMPI 来呼叫一个用户？", a: "IMPI 是私有标识，用于注册时的鉴权、授权和计费关联，相当于“账号”，只在 UE、S-CSCF、HSS 之间使用；IMPU 是公有标识，用于会话路由和对外寻址，相当于“号码/地址”。IMPI 不用于路由，不能作为被叫地址来呼叫用户。" },
        { q: "某终端只有 USIM 没有 ISIM，IMSI 为 460001234567890，它的临时 IMPI、临时 IMPU 和归属域名分别是什么？临时 IMPU 有什么限制？", a: "归属域名为 ims.mnc000.mcc460.3gppnetwork.org（MNC 不足三位时前补 0）；临时 IMPI 为 460001234567890@ims.mnc000.mcc460.3gppnetwork.org；临时 IMPU 为 sip:460001234567890@ims.mnc000.mcc460.3gppnetwork.org。临时 IMPU 通常被标记为禁止用于通信（barred），只用于注册，真正用于呼叫的 IMPU 由网络在隐式注册集里下发（200 OK 的 P-Associated-URI）。" },
        { q: "同一个号码在手机和手表上同时注册时，网络怎么把请求准确送到其中一台设备？", a: "两台设备注册同一个 IMPU，但 Contact 中的实例 ID（+sip.instance）不同，网络可以为每个实例分配 GRUU。对 AOR 的请求可以分叉到所有设备；对某个 GRUU 的请求只会路由到对应的那个实例，例如在会话转移或回呼时使用。" }
      ],
      practice: "用自己编造的 IMSI（如 460009876543210）写出临时 IMPI、临时 IMPU、归属网络域名，再编一组隐式注册集（一个 SIP URI、一个 Tel URI），说明哪一个会出现在注册 200 OK 的 P-Associated-URI 中。如有条件，可在 Wireshark 打开公开的 VoLTE 注册示例包，找到 Authorization 头里的 username 和 From/To 中的 IMPU。"
    }
  ]
};
