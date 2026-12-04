// IMS 与语音专有术语（补充 data/glossary.js 中尚未收录的条目）
// 格式同 data/glossary.js：t / en / zh / d / c / alias（可选），另加 im：最相关的 IMS 路线模块 id
module.exports = [
  // ───────── 架构 / 网元 ─────────
  { t: "P-CSCF", en: "Proxy Call Session Control Function", zh: "代理呼叫会话控制功能", c: "核心网", im: "ims-cscf", d: "终端在 IMS 中的第一个接触点，负责与终端建立 IPsec、校验并断言用户身份、压缩 / 转发 SIP，并经 Rx（5G 为 N5）向策略网元申请媒体资源。" },
  { t: "I-CSCF", en: "Interrogating Call Session Control Function", zh: "查询呼叫会话控制功能", c: "核心网", im: "ims-cscf", d: "归属网络的入口，注册时通过 Cx 向 HSS 查询（UAR）并为用户选择 S-CSCF，被叫时查询（LIR）用户当前所在的 S-CSCF。" },
  { t: "S-CSCF", en: "Serving Call Session Control Function", zh: "服务呼叫会话控制功能", c: "核心网", im: "ims-cscf", d: "IMS 会话控制的核心：完成注册鉴权、保存注册状态、从 HSS 下载用户数据，并按 iFC 把请求触发到应用服务器。" },
  { t: "E-CSCF", en: "Emergency Call Session Control Function", zh: "紧急呼叫会话控制功能", c: "核心网", im: "ims-emergency", d: "专门处理 IMS 紧急呼叫的 CSCF，P-CSCF 识别出紧急呼叫后转给它，由它结合位置信息把呼叫路由到合适的紧急呼叫中心。" },
  { t: "TAS", en: "Telephony Application Server", zh: "电话应用服务器", c: "核心网", im: "ims-as", alias: ["MMTel AS"], d: "提供 MMTel 语音补充业务（呼叫前转、呼叫等待、号码显示限制等）的应用服务器，由 S-CSCF 按 iFC 通过 ISC 接口触发。" },
  { t: "SCC AS", en: "Service Centralization and Continuity Application Server", zh: "业务集中与连续性应用服务器", c: "核心网", im: "ims-srvcc", d: "负责 IMS 业务集中控制和业务连续性的应用服务器，承担 SRVCC 会话转移锚点和被叫域选择（T-ADS）等功能，常与 TAS 合设。" },
  { t: "MGCF", en: "Media Gateway Control Function", zh: "媒体网关控制功能", c: "核心网", im: "ims-mgw", d: "IMS 与 CS 域 / PSTN 之间的信令互通网元，完成 SIP 与 ISUP / BICC 的转换，并控制 IM-MGW。" },
  { t: "IM-MGW", en: "IP Multimedia Media Gateway", zh: "IP 多媒体媒体网关", c: "核心网", im: "ims-mgw", d: "IMS 与 CS 域 / PSTN 互通时的媒体面网关，完成 RTP 与 TDM（或其他承载）之间的转换以及必要的编解码转换，受 MGCF 控制。" },
  { t: "BGCF", en: "Breakout Gateway Control Function", zh: "出口网关控制功能", c: "核心网", im: "ims-mgw", d: "决定发往 CS 域 / PSTN 的呼叫从哪里“出局”：选择本网的 MGCF，或转给其他网络的 BGCF。" },
  { t: "MRF", en: "Media Resource Function", zh: "媒体资源功能", c: "核心网", im: "ims-mgw", alias: ["MRFC", "MRFP"], d: "提供放音、收号、会议混音、转码等媒体资源，分为控制面 MRFC 和媒体面 MRFP，通常由应用服务器调用。" },
  { t: "SBC", en: "Session Border Controller", zh: "会话边界控制器", c: "核心网", im: "ims-sbc", d: "部署在网络边界的设备，提供信令与媒体代理、NAT 穿越、拓扑隐藏、安全防护和转码等功能；接入侧 SBC 常合设 P-CSCF，互联侧常承担 IBCF / TrGW。" },
  { t: "IBCF", en: "Interconnection Border Control Function", zh: "互联边界控制功能", c: "核心网", im: "ims-sbc", alias: ["TrGW"], d: "IMS 网间互联的信令边界功能，负责拓扑隐藏、头域筛选和互通策略，并控制媒体面的 TrGW（转换网关）。" },
  { t: "ATCF", en: "Access Transfer Control Function", zh: "接入转移控制功能", c: "核心网", im: "ims-srvcc", d: "eSRVCC 中部署在服务（拜访）网络的信令锚点，注册时被插入路径；SRVCC 时由它处理指向 STN-SR 的转移请求，并控制 ATGW 切换媒体。" },
  { t: "ATGW", en: "Access Transfer Gateway", zh: "接入转移网关", c: "核心网", im: "ims-srvcc", d: "eSRVCC 中由 ATCF 控制的媒体锚点。SRVCC 时只需把 ATGW 朝向终端的一侧改到 CS-MGW，远端媒体地址不变，从而缩短语音中断时间。" },
  { t: "IP-SM-GW", en: "IP Short Message Gateway", zh: "IP 短信网关", c: "核心网", im: "ims-sms", d: "SMS over IP 的关键网元，作为应用服务器接入 IMS，一边用 SIP MESSAGE 与终端交互，一边以传统短信接口与短信中心交互，并负责下行域选择。" },
  { t: "ePDG", en: "evolved Packet Data Gateway", zh: "演进的分组数据网关", c: "核心网", im: "ims-vowifi", d: "非可信非 3GPP 接入（如普通 Wi-Fi）接入 EPC 的网关，终端与其建立 IPsec 隧道（IKEv2）后接入 PGW，是 VoWiFi 的基础。5G 中对应 N3IWF。" },

  // ───────── 标识 ─────────
  { t: "IMPI", en: "IP Multimedia Private Identity", zh: "IMS 私有用户标识", c: "核心网", im: "ims-ids", d: "用户在 IMS 中的私有身份，形如 用户名@归属域名，用于注册鉴权，不用于呼叫寻址，存放在 ISIM（无 ISIM 时可由 IMSI 推导）。" },
  { t: "IMPU", en: "IP Multimedia Public Identity", zh: "IMS 公有用户标识", c: "核心网", im: "ims-ids", d: "用户对外使用的公有身份，可以是 SIP URI 或 Tel URI，用于呼叫寻址；一个 IMPI 可对应多个 IMPU，可组成隐式注册集一次注册同时生效。" },
  { t: "Tel URI", zh: "电话号码统一资源标识", c: "核心网", im: "ims-ids", d: "用电话号码表示身份的 URI（如 tel:+86139…），格式由 RFC 3966 定义。IMS 中常与 SIP URI 一起构成用户的 IMPU，呼叫时需经 ENUM 或号码分析转换成可路由的地址。" },
  { t: "GRUU", en: "Globally Routable User Agent URI", zh: "全局可路由用户代理 URI", c: "核心网", im: "ims-ids", alias: ["pub-gruu", "temp-gruu"], d: "能直接路由到某一台具体终端实例的 URI（RFC 5627），注册时由网络分配，分为公开的 pub-gruu 和临时的 temp-gruu，用于多终端场景下的定向呼叫和会话转移。" },
  { t: "ICSI", en: "IMS Communication Service Identifier", zh: "IMS 通信业务标识", c: "业务", im: "ims-register", d: "标识 IMS 通信业务类型的 URN，如 MMTel 为 urn:urn-7:3gpp-service.ims.icsi.mmtel，注册时写在 Contact 特征参数中，呼叫时用于业务识别和路由。" },
  { t: "STN-SR", en: "Session Transfer Number for SRVCC", zh: "SRVCC 会话转移号码", c: "核心网", im: "ims-srvcc", d: "签约在 HSS 中并下发给 MME 的号码。SRVCC 时 MME 经 Sv 交给 MSC Server，MSC Server 用它把会话转移请求路由到 IMS（eSRVCC 中指向 ATCF）。签约缺失时 MME 不会指示 SRVCC 可用。" },
  { t: "C-MSISDN", en: "Correlation MSISDN", zh: "关联 MSISDN", c: "核心网", im: "ims-srvcc", d: "SRVCC 中用来把 CS 侧接入与 IMS 侧已有会话关联起来的号码，签约在 HSS 中，经 MME 下发给 MSC Server。" },

  // ───────── 安全 / 注册 ─────────
  { t: "ISIM", en: "IP Multimedia Services Identity Module", zh: "IMS 用户识别模块", c: "核心网", im: "ims-aka", d: "UICC 卡上的 IMS 应用，存放 IMPI、IMPU、归属域名和鉴权密钥，用于 IMS-AKA。卡上没有 ISIM 时，终端可用 USIM 推导出临时身份完成注册。" },
  { t: "IMS-AKA", en: "IMS Authentication and Key Agreement", zh: "IMS 鉴权与密钥协商", c: "核心网", im: "ims-aka", d: "IMS 注册的鉴权机制：S-CSCF 从 HSS 取得鉴权向量，经 401 下发 RAND / AUTN，终端校验网络后用 RES 作答，同时生成 CK / IK 用于 UE 与 P-CSCF 之间的 IPsec。" },
  { t: "sec-agree", zh: "SIP 安全机制协商", c: "核心网", im: "ims-aka", alias: ["Security-Client", "Security-Server", "Security-Verify"], d: "RFC 3329 定义的安全协商机制，通过 Security-Client / Security-Server / Security-Verify 三个头域协商 UE 与 P-CSCF 之间的 IPsec 参数，并防止降级攻击。" },
  { t: "iFC", en: "Initial Filter Criteria", zh: "初始过滤准则", c: "核心网", im: "ims-as", d: "存放在 HSS 用户签约中的业务触发规则，注册时下载到 S-CSCF。S-CSCF 按优先级逐条匹配请求方法、头域、会话方向等条件，命中后把请求转给指定的应用服务器。" },
  { t: "Cx", zh: "Cx 接口", c: "核心网", im: "ims-hss", alias: ["UAR", "MAR", "SAR", "LIR"], d: "I-CSCF / S-CSCF 与 HSS 之间的 Diameter 接口，主要命令有 UAR（用户授权）、MAR（取鉴权向量）、SAR（服务器分配 / 下载用户数据）、LIR（位置查询）。" },
  { t: "Sh", zh: "Sh 接口", c: "核心网", im: "ims-hss", d: "应用服务器与 HSS 之间的 Diameter 接口，用于读写透明数据、订阅用户数据变化，例如 TAS 查询补充业务数据、SCC AS 获取 STN-SR 等。" },
  { t: "Rx", zh: "Rx 接口", c: "核心网", im: "ims-bearer", alias: ["AAR"], d: "P-CSCF 与 PCRF 之间的 Diameter 接口。P-CSCF 根据 SDP 用 AAR 申请媒体资源，PCRF 再经 Gx 让 PGW 建立 QCI 1 等专用承载。5G 中 P-CSCF 经 N5 与 PCF 交互（也可沿用 Rx）。" },
  { t: "Ut", zh: "Ut 接口", c: "业务", im: "ims-mmtel", alias: ["XCAP"], d: "终端与 TAS（或 XCAP 服务器）之间配置补充业务的接口，基于 HTTP / XCAP，用于在手机上设置呼叫前转、呼叫等待等。" },

  // ───────── SIP / SDP ─────────
  { t: "SDP", en: "Session Description Protocol", zh: "会话描述协议", c: "业务", im: "ims-sdp", d: "描述媒体会话的文本格式（RFC 4566），包含媒体类型、IP 地址、端口、编解码和带宽等，随 SIP 消息携带，用 Offer/Answer 模式协商。" },
  { t: "Offer/Answer", zh: "提议 / 应答模型", c: "业务", im: "ims-sdp", d: "RFC 3264 定义的 SDP 协商模型：一方给出自己支持的媒体和编解码（Offer），另一方从中选出可接受的子集作答（Answer），双方据此确定会话参数。" },
  { t: "PRACK", en: "Provisional Response Acknowledgement", zh: "临时响应确认", c: "业务", im: "ims-sip-ext", alias: ["100rel"], d: "RFC 3262（100rel）定义的方法，用于可靠地确认 183、180 等临时响应。VoLTE 中携带 SDP 的 183 通常要求 PRACK 确认。" },
  { t: "UPDATE", zh: "UPDATE 方法", c: "业务", im: "ims-sip-ext", d: "RFC 3311 定义的 SIP 方法，可以在对话确认之前修改会话参数。VoLTE 中常用来通告“本端资源已预留好”，使 precondition 得到满足。" },
  { t: "Precondition", zh: "前提条件", c: "业务", im: "ims-sip-ext", alias: ["precondition"], d: "RFC 3312 / 4032 定义的机制，用 SDP 的 a=curr / a=des / a=conf 属性描述 QoS 资源状态，要求双方资源就绪后被叫才振铃，避免接通后无声；无法满足时返回 580。" },
  { t: "P-Access-Network-Info", zh: "接入网信息头", c: "业务", im: "ims-sip-ext", alias: ["PANI"], d: "IMS 私有 SIP 头域，携带终端当前使用的接入网类型和小区标识（如 3GPP-E-UTRAN-FDD + 小区 ID），用于计费、紧急呼叫定位和信令分析。" },
  { t: "P-Asserted-Identity", zh: "断言身份头", c: "业务", im: "ims-sip-ext", alias: ["PAI"], d: "可信网络内部用来传递已认证用户身份的 SIP 头域（RFC 3325）。P-CSCF 校验终端的 P-Preferred-Identity 后加上它，后续网元以此识别主叫。" },

  // ───────── 媒体 / 语音质量 ─────────
  { t: "RTP", en: "Real-time Transport Protocol", zh: "实时传输协议", c: "业务", im: "ims-codec", d: "承载语音、视频等实时媒体的协议（RFC 3550），带序号和时间戳，接收端据此发现丢包、重排序并做抖动缓冲。VoLTE 语音常见每 20 ms 一包。" },
  { t: "RTCP", en: "RTP Control Protocol", zh: "RTP 控制协议", c: "业务", im: "ims-quality", d: "与 RTP 配套的控制协议，定期交换发送 / 接收报告，携带丢包率、累计丢包、到达间隔抖动和往返时延估算等，是分析语音质量的重要数据来源。" },
  { t: "AMR-WB", en: "Adaptive Multi-Rate Wideband", zh: "自适应多速率宽带编码", c: "业务", im: "ims-codec", d: "VoLTE 高清语音的基础编解码，16 kHz 采样、音频带宽约 50–7000 Hz，有 9 种速率模式（6.60–23.85 kbit/s），可根据信道情况调整速率。" },
  { t: "EVS", en: "Enhanced Voice Services", zh: "增强语音服务编码", c: "业务", im: "ims-codec", d: "3GPP 新一代语音编解码，支持窄带到全带、速率约 5.9–128 kbit/s，含与 AMR-WB 互通的兼容模式和抗丢包能力更强的通道感知模式。" },
  { t: "ROHC", en: "Robust Header Compression", zh: "健壮性头压缩", c: "无线", im: "ims-codec", d: "在空口 PDCP 层压缩 IP / UDP / RTP 头的技术，可把约 40–60 字节的头部压到几个字节，显著降低 VoLTE 语音包开销、改善上行覆盖。" },
  { t: "Jitter Buffer", zh: "抖动缓冲", c: "网优", im: "ims-quality", alias: ["JB"], d: "接收端用来吸收语音包到达时间波动的缓冲区。缓冲深一些能减少因迟到造成的“丢包”，但会增加端到端时延；多数终端采用自适应抖动缓冲。" },

  // ───────── 业务 / 连续性 / 演进 ─────────
  { t: "MMTel", en: "Multimedia Telephony", zh: "多媒体电话业务", c: "业务", im: "ims-mmtel", d: "3GPP 定义的 IMS 多媒体电话业务（TS 22.173 / 24.173），包括语音、视频通话和一整套补充业务，是 VoLTE / VoNR 的业务基础。" },
  { t: "T-ADS", en: "Terminating Access Domain Selection", zh: "被叫接入域选择", c: "业务", im: "ims-srvcc", d: "被叫呼叫到达时，由 SCC AS 判断应该经 IMS（PS 域）还是 CS 域把呼叫送给终端，依据包括注册状态、终端当前接入网是否支持 IMS 语音等。" },
  { t: "SMS over IP", zh: "IP 短信", c: "业务", im: "ims-sms", alias: ["SMSoIP"], d: "在 IMS 中用 SIP MESSAGE 承载 3GPP 格式短信的方式（TS 23.204 / 24.341），由 IP-SM-GW 与短信中心互通。终端注册时用 +g.3gpp.smsip 声明支持。" },
  { t: "N26", zh: "N26 接口", c: "核心网", im: "ims-vonr", d: "5GC 的 AMF 与 EPC 的 MME 之间的接口，用于 4G / 5G 互操作时传递终端移动性和会话上下文。有 N26 时 EPS Fallback 后终端用 TAU 即可迁移上下文，时延更短。" },
  { t: "S8HR", en: "S8 Home Routing", zh: "S8 归属地路由", c: "核心网", im: "ims-roaming", d: "VoLTE 漫游架构之一：IMS APN 的 PGW 位于归属网络，漫游用户的 IMS 信令和媒体都经 S8 回到归属网络处理，对拜访网络 IMS 要求低，GSMA IR.65 中有描述。" },
  { t: "LBO", en: "Local Breakout", zh: "本地疏导", c: "核心网", im: "ims-roaming", d: "VoLTE 漫游架构之一：漫游用户使用拜访网络的 PGW 和 P-CSCF，媒体在拜访地就近疏导，时延更低，但需要拜访网络部署 IMS 并与归属网络深度互通。" },
  { t: "VoWiFi", en: "Voice over Wi-Fi", zh: "Wi-Fi 语音", c: "业务", im: "ims-vowifi", d: "通过 Wi-Fi 接入 IMS 的语音业务，终端经 ePDG（5G 为 N3IWF）的 IPsec 隧道接入核心网，可与 VoLTE 之间切换，常用于室内弱覆盖补充。" },
  { t: "RCS", en: "Rich Communication Services", zh: "富通信业务", c: "业务", im: "ims-rcs", d: "GSMA 定义的基于 IMS 的富媒体消息与通信业务，支持群聊、文件传输、已读回执等，国内 5G 消息基于 RCS 体系。" },
  { t: "PSAP", en: "Public Safety Answering Point", zh: "紧急呼叫中心", c: "业务", im: "ims-emergency", d: "接听紧急呼叫的公共安全应答机构（国内对应 110、119、120 等接警中心）。IMS 紧急呼叫由 E-CSCF 结合位置信息选路到对应的 PSAP。" }
];
