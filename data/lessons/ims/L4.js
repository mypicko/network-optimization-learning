// IMS 路径 · 阶段 4 呼叫与业务：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 4.1 VoLTE 主被叫流程 ─────────────
  "ims-call": {
    sections: [
      {
        h: "先看全景：一次呼叫经过哪些节点",
        p: [
          "一次 **VoLTE 呼叫**的 SIP 信令要依次穿过主叫侧（P-CSCF-A、S-CSCF-A、主叫 TAS）和被叫侧（I-CSCF-B、S-CSCF-B、被叫 TAS、P-CSCF-B）两套 IMS 节点，两侧 EPC / PCC 同时并行建立 QCI 1 语音承载。",
          "LTE 路线 5.2 只给了 VoLTE 呼叫的“主线”。本模块把它拆到每一跳：主叫侧路径为 UE-A → P-CSCF-A → S-CSCF-A → 主叫 TAS，被叫侧路径为 I-CSCF-B → S-CSCF-B → 被叫 TAS → P-CSCF-B → UE-B。",
          "理解这条路径的关键是两张“路由表”：主叫侧沿用注册时拿到的 **Service-Route**（UE 把 P-CSCF 和它预置成 Route），被叫侧靠 **HSS 查询**找到被叫当前的 S-CSCF，再沿注册时记录的 **Path** 找回 P-CSCF-B（见 1.2、3.2）。"
        ],
        table: {
          head: ["跳", "节点", "这一跳做的关键事"],
          rows: [
            ["1", "UE-A → P-CSCF-A", "经 IPsec 保护端口发出 INVITE；P-CSCF 校验身份，填 P-Asserted-Identity、P-Charging-Vector（icid）"],
            ["2", "P-CSCF-A → S-CSCF-A", "按 Service-Route 转发；S-CSCF 识别为主叫会话（originating）"],
            ["3", "S-CSCF-A ↔ 主叫 TAS", "按 iFC 触发主叫侧业务：号码规整、OIR、呼出限制等（见 4.4）"],
            ["4", "S-CSCF-A → I-CSCF-B", "被叫为 Tel URI 时先做 **ENUM** 查询转成 SIP URI，再按域名找到被叫归属网入口（查不到则走 BGCF 出局，见 5.2）"],
            ["5", "I-CSCF-B ↔ HSS", "Cx 接口 **LIR/LIA** 查询被叫当前注册在哪个 S-CSCF"],
            ["6", "S-CSCF-B ↔ 被叫 TAS", "按被叫 iFC 触发：呼叫前转、呼叫等待、域选择（T-ADS，见 5.1）"],
            ["7", "S-CSCF-B → P-CSCF-B → UE-B", "沿 Path 找回 P-CSCF-B，再经被叫的 IPsec 通道送达终端"]
          ]
        },
        tip: "抓 IMS 侧信令时，看 Via 头的层数就能数出这条 INVITE 走过几个 SIP 代理；看 Record-Route 能知道哪些节点要求留在后续请求的路径上。"
      },
      {
        h: "主叫 INVITE 里有什么",
        p: [
          "**主叫 INVITE** 的关键头域包括 Request-URI、Route、P-Preferred-Identity、P-Access-Network-Info、Supported、Security-Verify 等，分别负责被叫标识、预置路由、身份、接入位置、能力声明和安全协商。",
          "下面是一条主叫 INVITE 的关键头域（示例，号码与地址均为虚构，域名用 3GPP 公开格式）。每个头都有明确用途，排障时要逐一核对。"
        ],
        table: {
          head: ["头域 / 字段", "示例取值", "作用"],
          rows: [
            ["Request-URI", "tel:+8615500000002", "被叫标识，规整为全局 E.164 号码；本地格式需带 phone-context"],
            ["Route", "P-CSCF 保护端口地址；S-CSCF 的 Service-Route", "预置路由，保证请求先过 P-CSCF 再到本用户的 S-CSCF"],
            ["P-Preferred-Identity", "sip:+8615500000001@ims.mnc001.mcc001.3gppnetwork.org", "UE 希望使用的公有身份；P-CSCF 校验后换成 P-Asserted-Identity"],
            ["P-Access-Network-Info", "3GPP-E-UTRAN-FDD 加小区标识", "接入网和位置；用于计费、紧急呼叫定位、T-ADS"],
            ["Contact / Accept-Contact", "携带 +g.3gpp.icsi-ref，取值为 MMTel 的 ICSI", "声明这是 MMTel 语音会话，便于路由和业务触发"],
            ["P-Preferred-Service", "urn:urn-7:3gpp-service.ims.icsi.mmtel", "UE 申请的 IMS 通信业务，网络校验后改成 P-Asserted-Service"],
            ["Supported", "100rel, precondition, timer", "声明支持可靠临时响应、资源预留前提和会话定时器"],
            ["Require / Proxy-Require / Security-Verify", "sec-agree", "安全协商的延续，证明 IPsec SA 未被降级（见 3.3）"],
            ["Session-Expires", "常见取值 1800 秒左右，因运营商而异", "会话刷新周期，防止“僵尸会话”"]
          ]
        },
        after: ["SDP 部分要看三类行：m=audio 中的端口和负载类型列表（编码优先级），a=rtpmap / a=fmtp（编码参数，见 4.3），以及 a=curr / a=des 的 qos 行（资源预留状态，见下节和 4.2）。"]
      },
      {
        h: "完整时序：带 precondition 的主被叫",
        p: [
          "带 precondition 的 VoLTE 呼叫中，被叫用 183 + 100rel 带回 SDP answer，两侧并行建立 QCI 1 承载，主叫用 UPDATE 报告资源就绪，双方前提都满足后被叫才发 180 振铃。"
        ],
        flow: `sequenceDiagram
    participant UEA as UE-A
    participant PA as P-CSCF-A
    participant PCRF as PCRF / PGW-A
    participant CORE as S-CSCF-A / TAS / I-CSCF-B / S-CSCF-B
    participant PB as P-CSCF-B
    participant UEB as UE-B
    UEA->>PA: INVITE（SDP offer，curr:qos local none）
    PA-->>UEA: 100 Trying
    PA->>CORE: INVITE
    CORE->>PB: INVITE（HSS 查询、iFC 触发之后）
    PB->>UEB: INVITE
    Note over UEB: 被叫空闲时，先由 INVITE 下行数据触发寻呼
    UEB->>PB: 183 Session Progress（SDP answer，Require 100rel，RSeq）
    Note over PB: Rx AAR，被叫侧 PCRF 经 Gx 触发 UE-B 的 QCI 1
    PB->>CORE: 183
    CORE->>PA: 183
    PA->>PCRF: Rx AAR（媒体描述、带宽、流信息）
    PCRF-->>PA: Rx AAA
    PCRF->>UEA: Gx RAR 后 PGW 发 Create Bearer，eNB 建立 QCI 1 DRB
    PA->>UEA: 183（SDP answer）
    UEA->>UEB: PRACK（逐跳转发）
    UEB-->>UEA: 200 OK（PRACK）
    UEA->>UEB: UPDATE（curr:qos local sendrecv）
    UEB-->>UEA: 200 OK（UPDATE，双方资源均就绪）
    UEB->>UEA: 180 Ringing
    UEB->>UEA: 200 OK（INVITE，被叫摘机）
    UEA->>UEB: ACK`,
        list: [
          "**183 + 100rel**：被叫用可靠临时响应（RFC 3262）带回 SDP answer，主叫必须用 **PRACK** 确认；没有它，183 丢失就会让双方对编码和资源状态的理解不一致。",
          "**两侧承载并行**：P-CSCF 在拿到 SDP answer 时（主叫侧在 183 经过时、被叫侧在 UE-B 发出 183 时）向 PCRF 发 Rx AAR，两侧 QCI 1 各建各的，互不等待。",
          "**UPDATE 报告本端资源就绪**：主叫的承载建好后发 UPDATE（RFC 3311），把 a=curr:qos local 改为 sendrecv；被叫在 200 OK（UPDATE）里带回自己的状态。",
          "**先满足前提再振铃**：只有本端和对端的 des（期望）都被 curr（当前）满足，被叫才开始提示用户，发 180 Ringing。这就是 precondition（RFC 3312 / 4032）避免“接起来没声音”的方式。"
        ],
        after: ["上图把主叫侧 EPC 和 PCC 合成一个参与者，承载建立的详细消息见 4.2。是否使用 precondition、180 是否也用 100rel，因运营商配置而异；GSMA IR.92 要求终端支持 precondition，但网络可以选择不用。"]
      },
      {
        h: "被叫侧的三个特别环节",
        p: [
          "VoLTE 被叫侧有三个特别环节：空闲态 UE-B 的寻呼、S-CSCF-B 触发被叫 TAS 做域选择与业务，以及被叫终端等双方资源都就绪后才振铃的应答节奏。"
        ],
        steps: [
          "**被叫寻呼**：UE-B 若处于 RRC 空闲态，INVITE 到达 PGW 后经 SGW 触发 Downlink Data Notification，MME 发起寻呼。为了让 IMS 信令寻呼比普通数据更优先，P-CSCF 可给 SIP 包打特定 DSCP，SGW / MME 据此采用不同寻呼策略，这就是 TS 23.401 中的 **寻呼策略区分（Paging Policy Differentiation）**，是否启用因运营商而异。",
          "**被叫域选择与业务**：S-CSCF-B 先触发被叫 TAS / SCC AS。若被叫当前在 LTE 但不支持 IMS 语音、或 IMS 未注册，T-ADS 可能把呼叫转去电路域（见 5.1）；若被叫忙，TAS 执行呼叫等待或遇忙前转（见 4.4）。",
          "**被叫终端的应答节奏**：UE-B 收到 INVITE 先回 100 Trying（逐跳），再回 183。它要等自己的 QCI 1 建好、且从 UPDATE 得知主叫资源也好了，才振铃。"
        ],
        tip: "被叫接通慢时，把时间轴分三段看：INVITE 从 S-CSCF-B 发出到 UE-B 收到（含寻呼），183 回到主叫，UPDATE 交互完成到 180。哪段长就查哪段。"
      },
      {
        h: "早期媒体、振铃音和彩铃",
        p: [
          "VoLTE 的“回铃音”有两种来源：**本地回铃**（主叫终端收到 180 后自己放提示音）和**网络回铃 / 彩铃**（网络在 200 OK 之前就通过早期对话的媒体流送来声音，即早期媒体）。终端怎么决定放哪个，依靠 **P-Early-Media** 头（RFC 5009）。"
        ],
        table: {
          head: ["情况", "网络侧做法", "终端行为（常见做法）"],
          rows: [
            ["普通呼叫", "180 Ringing，不带 P-Early-Media", "终端本地放回铃音"],
            ["彩铃 / 网络提示音", "由 TAS 或 MRF 送 18x，带 P-Early-Media: sendrecv 或 sendonly", "终端静音本地铃，播放收到的早期媒体"],
            ["与电路域互通", "MGCF 发 183 带 SDP，PSTN 的回铃音经 IM-MGW 带内送来", "终端播放早期媒体（见 5.2）"]
          ]
        },
        after: ["早期媒体同样要走 QCI 1 承载，所以“彩铃听不到”有时是承载还没建好、或 P-Early-Media 被中间节点删掉。授权哪些节点可以插入 P-Early-Media 属于运营商策略。"]
      },
      {
        h: "呼叫释放与常见失败响应",
        p: [
          "VoLTE 呼叫正常释放靠 **BYE**（振铃中放弃用 **CANCEL**），P-CSCF 随后经 Rx STR 触发删除 QCI 1 承载；呼叫失败时常见 403、404、480、486、488、503、580 等响应码。",
          "正常挂机：任一方发 **BYE**，对端回 200 OK。P-CSCF 看到 BYE 后向 PCRF 发 Rx **STR**（会话终止），PCRF 经 Gx 删除规则，PGW 发 Delete Bearer Request，QCI 1 承载释放，QCI 5 默认承载保留。振铃中主叫放弃则发 **CANCEL**，被叫对 INVITE 回 487 Request Terminated。"
        ],
        table: {
          head: ["响应码", "常见含义", "典型原因 / 排查方向"],
          rows: [
            ["403 Forbidden", "禁止", "身份校验失败、签约不允许、IPsec 关联不一致"],
            ["404 Not Found", "被叫不存在", "号码错误、ENUM / HSS 中查不到"],
            ["480 Temporarily Unavailable", "被叫暂时不可达", "被叫未注册、关机，或 TAS 判定不可达"],
            ["486 Busy Here", "被叫忙", "可触发遇忙前转（见 4.4）"],
            ["487 Request Terminated", "请求被取消", "主叫 CANCEL 后的正常结果"],
            ["488 Not Acceptable Here", "SDP 不可接受", "编码集合无交集、带宽参数不被接受"],
            ["503 Service Unavailable", "服务不可用", "网元过载、下一跳不可达"],
            ["580 Precondition Failure", "前提条件失败", "QCI 1 承载建立失败或被拒，资源前提无法满足"]
          ]
        },
        tip: "统计“SIP 层失败”时要剔除用户行为（主叫早挂 487、被叫拒接 603、被叫忙 486），否则接通率会被冤枉。具体口径见 6.1。"
      },
      {
        h: "VoNR 呼叫与 VoLTE 呼叫有什么差异？",
        p: [
          "**VoNR 呼叫**与 VoLTE 呼叫的 SIP / SDP 层完全相同，差异在接入网信息和承载层：PCRF / Gx / EPS 承载换成 PCF / N7 / QoS 流，语音用 5QI 1。"
        ],
        list: [
          "SIP / SDP 层完全相同，IMS 不关心终端在 LTE 还是 NR，只是 P-Access-Network-Info 变成 3GPP-NR-FDD 或 3GPP-NR-TDD 类型。",
          "承载层由 PCRF / Gx / EPS 承载换成 PCF / N7 / QoS 流，语音用 5QI 1（见 4.2、5.4）。",
          "SA 早期若采用 EPS Fallback，同一条 INVITE 的承载阶段会被“搬”到 LTE 完成（见 5.4）。"
        ]
      }
    ]
  },

  // ───────────── 4.2 资源预留与专用承载 ─────────────
  "ims-bearer": {
    sections: [
      {
        h: "为什么 IMS 要“管”承载？",
        p: [
          "IMS 要“管”承载，是因为语音需要有保障的带宽和时延，而只有业务层知道编码、带宽和端口；**PCC 架构**通过 Rx、Gx 接口把 IMS 业务层与 EPC / 5GC 承载层接起来。",
          "IMS 是业务层，EPC / 5GC 是承载层，二者本来互不知道对方。**PCC 架构**把两层接起来：P-CSCF 作为 AF（应用功能）把 SDP 里的媒体信息告诉 PCRF，PCRF 生成策略下发给 PGW（PCEF），由 PGW 发起专用承载。",
          "这样设计有三个好处：终端不能私自申请高优先级资源（防滥用）；QoS 和计费与真实的 SIP 会话绑定；会话结束资源立即回收。"
        ],
        table: {
          head: ["接口", "两端", "协议", "在语音中的作用"],
          rows: [
            ["Rx", "P-CSCF ↔ PCRF", "Diameter（TS 29.214）", "上报媒体描述，订阅承载事件"],
            ["Gx", "PCRF ↔ PGW", "Diameter（TS 29.212）", "安装 / 删除 PCC 规则（QCI、ARP、GBR、TFT）"],
            ["S5 / S11 / S1-MME", "PGW → SGW → MME → eNB", "GTPv2-C、S1AP", "Create Bearer、E-RAB Setup"],
            ["Uu", "eNB ↔ UE", "RRC、NAS", "建立语音 DRB，激活专用 EPS 承载上下文"]
          ]
        }
      },
      {
        h: "从 SDP 到 Rx AAR",
        p: [
          "P-CSCF 把 SDP 中每条 m= 行转换成 Rx AAR 里的一个 **Media-Component-Description**，PCRF 再按 TS 29.213 映射成 QoS：语音对应 QCI 1，视频对应 QCI 2。",
          "下表是 AAR 中与语音相关的主要 AVP（取值为示例）。"
        ],
        table: {
          head: ["AVP", "来源", "示例 / 说明"],
          rows: [
            ["Media-Component-Number", "SDP 中 m= 行的序号", "1（第一条 m=audio）"],
            ["Media-Type", "m= 行媒体类型", "AUDIO（视频为 VIDEO）"],
            ["Max-Requested-Bandwidth-UL / DL", "SDP 的 b=AS", "示例：b=AS:38 对应约 38 kbps"],
            ["RS-Bandwidth / RR-Bandwidth", "SDP 的 b=RS / b=RR", "RTCP 带宽；为 0 时表示不用 RTCP"],
            ["Media-Sub-Component / Flow-Description", "双方 IP 与端口", "permit out 17 from 对端地址 端口 to 本端地址 端口（UDP，形成 TFT）"],
            ["Flow-Status", "a=sendrecv 等方向属性", "ENABLED；保持时可能变为单向"],
            ["Codec-Data", "rtpmap / fmtp 原文", "供 PCRF 精细化策略参考"],
            ["Specific-Action", "P-CSCF 订阅的事件", "承载丢失、资源分配成功 / 失败、接入网信息上报等"]
          ]
        },
        after: ["PCRF 按 TS 29.213 的映射规则把这些信息转成 QoS：AUDIO 映射到 **QCI 1**，VIDEO 映射到 **QCI 2**；GBR / MBR 主要由 b=AS 推算。ARP 和是否允许抢占由运营商策略决定。"]
      },
      {
        h: "专用承载建立：逐条消息",
        p: [
          "**语音专用承载**由 PCRF 经 Gx RAR 下发 QCI 1 规则触发，消息依次经 PGW、SGW、MME 到 eNB，eNB 做 GBR 准入后用 RRC 重配置增加语音 DRB。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant ENB as eNB
    participant MME
    participant GW as SGW / PGW
    participant PCRF
    participant P as P-CSCF
    P->>PCRF: Rx AAR（媒体描述来自 SDP）
    PCRF-->>P: Rx AAA
    PCRF->>GW: Gx RAR（Charging-Rule-Install：QCI 1、ARP、GBR）
    GW-->>PCRF: Gx RAA
    GW->>MME: Create Bearer Request（承载 QoS + TFT）
    MME->>ENB: E-RAB Setup Request（含 Activate Dedicated EPS Bearer Context Request）
    Note over ENB: GBR 准入控制
    ENB->>UE: RRCConnectionReconfiguration（增加语音 DRB）
    UE-->>ENB: RRCConnectionReconfigurationComplete
    ENB-->>MME: E-RAB Setup Response
    UE->>MME: Activate Dedicated EPS Bearer Context Accept（上行 NAS）
    MME-->>GW: Create Bearer Response
    GW-->>PCRF: 规则安装成功
    PCRF->>P: Rx RAR（资源分配成功，若已订阅）`,
        steps: [
          "PCRF 回 Rx AAA 后，向 PGW 发 Gx **RAR**，携带 Charging-Rule-Install（规则名、QCI 1、ARP、GBR-UL/DL、MBR、流描述）。",
          "PGW 回 RAA，并向 SGW 发 **Create Bearer Request**（承载级 QoS + TFT），SGW 转给 MME。",
          "MME 向 eNB 发 S1AP **E-RAB Setup Request**，其中封装 NAS 的 Activate Dedicated EPS Bearer Context Request。",
          "eNB 做准入控制（GBR 资源是否够），下发 **RRCConnectionReconfiguration** 增加语音 DRB（常见配置 RLC UM、ROHC、语音专用 DRX）。",
          "UE 回 RRCConnectionReconfigurationComplete；eNB 回 E-RAB Setup Response；UE 再经上行 NAS 发 Activate Dedicated EPS Bearer Context Accept。",
          "MME 回 Create Bearer Response，PGW 回 Gx 确认；PCRF 若订阅了资源分配成功事件，会通过 Rx RAR 通知 P-CSCF。"
        ],
        tip: "抓到 E-RAB Setup Response 里该承载出现在“失败列表”中，就是无线侧准入失败；配合 eNB 侧原因值（如资源不足）定界，而不是去查 IMS。"
      },
      {
        h: "precondition：把资源状态写进 SDP",
        p: [
          "RFC 3312 把资源预留状态分成**本端（local）**和**对端（remote）**两个“段”，各自有**当前状态（curr）**和**期望状态（des）**，期望状态还有强度（mandatory / optional / none）。被叫可以用 **conf** 要求主叫在资源就绪时通知它。"
        ],
        table: {
          head: ["时刻", "主叫 SDP 中的 qos 行（示例）", "含义"],
          rows: [
            ["INVITE offer", "a=curr:qos local none、a=curr:qos remote none、a=des:qos mandatory local sendrecv、a=des:qos optional remote sendrecv", "我这边资源还没好，必须好了才算数；对端的情况我不强求"],
            ["183 answer（被叫）", "被叫写自己的 curr / des，并带 a=conf:qos remote sendrecv", "被叫要求主叫资源就绪后告诉它"],
            ["UPDATE offer", "a=curr:qos local sendrecv", "主叫 QCI 1 已建好"],
            ["200 OK（UPDATE）", "被叫回报本端也 sendrecv", "双方前提满足，可以振铃"]
          ]
        },
        after: [
          "“本端 / 对端”是相对写 SDP 的一方说的，同一段资源在主叫的 SDP 里是 local，在被叫的 SDP 里就是 remote，读抓包时最容易绕晕。",
          "终端判断本端资源是否就绪，依据是 NAS 层专用承载是否激活成功，而不是等 PCRF 的通知。"
        ]
      },
      {
        h: "GBR 怎么算：一个示例",
        p: [
          "语音 GBR 远高于编码速率：以 IPv6、20 ms 一帧为例，AMR-WB 12.65 kbps 和 EVS 13.2 kbps 在 IP 层都约为 37.2 kbps，因为 RTP + UDP + IPv6 头就占 60 字节。",
          "以 IPv6 承载、20 ms 一帧、不计 RTCP 为例（示例计算，实际取值以运营商配置为准）："
        ],
        table: {
          head: ["项目", "AMR-WB 12.65 kbps", "EVS 13.2 kbps"],
          rows: [
            ["每帧语音比特", "253 bit", "264 bit"],
            ["RTP 负载（含负载头，取整到字节）", "约 33 字节（带宽高效格式）", "33 字节（紧凑格式）"],
            ["RTP + UDP + IPv6 头", "12 + 8 + 40 = 60 字节", "60 字节"],
            ["每 20 ms 的 IP 包", "约 93 字节", "93 字节"],
            ["IP 层速率", "93 × 8 × 50 ≈ 37.2 kbps", "≈ 37.2 kbps"]
          ]
        },
        after: [
          "可见语音包头开销比语音本身还大，所以核心网侧 GBR 远高于编码速率；空口上的 **ROHC** 能把 60 字节的头压到几个字节，因此空口实际占用远小于 GBR。",
          "若 SDP 中 b=AS 按最高编码速率填写（如 AMR-WB 23.85 kbps），GBR 也会相应抬高，这是“b=AS 填得太大导致准入失败”类问题的来源。"
        ]
      },
      {
        h: "标准化 QoS 特性：4G 与 5G 对照",
        p: [
          "IMS 业务在 4G 和 5G 使用编号相同的标准化 QoS：SIP 信令用 QCI 5 / 5QI 5，语音用 QCI 1 / 5QI 1，视频通话用 QCI 2 / 5QI 2（TS 23.203、TS 23.501）。"
        ],
        table: {
          head: ["用途", "4G QCI", "5G 5QI", "资源类型", "优先级（4G / 5G）", "包时延预算", "丢包率"],
          rows: [
            ["IMS 信令（SIP）", "5", "5", "Non-GBR", "1 / 10", "100 ms", "10⁻⁶"],
            ["语音（RTP）", "1", "1", "GBR", "2 / 20", "100 ms", "10⁻²"],
            ["视频通话", "2", "2", "GBR", "4 / 40", "150 ms", "10⁻³"]
          ]
        },
        after: ["数值来自 TS 23.203（QCI）与 TS 23.501（5QI）的标准化表，优先级数值越小越优先。5G 中 P-CSCF 对接 PCF（N5 或 Rx），PCF 经 N7 通知 SMF，SMF 经 AMF 让 gNB 增加一条 5QI 1 的 QoS 流，再由 SDAP 把它映射到语音 DRB（见 5.4）。"]
      },
      {
        h: "承载异常时 IMS 怎么反应？",
        p: [
          "承载异常时，PGW / PCRF 经 Gx、Rx 通知 P-CSCF，IMS 侧通常结束会话：建立失败常见 580 / CANCEL / BYE，通话中承载丢失则 P-CSCF 可代表用户发 BYE 释放两侧会话。"
        ],
        table: {
          head: ["场景", "网络通知路径", "常见处理"],
          rows: [
            ["呼叫建立时 QCI 1 建立失败", "PGW → PCRF（Gx）→ P-CSCF（Rx RAR，资源分配失败）", "终端或 P-CSCF 结束会话，常见 580 / CANCEL / BYE，因实现而异"],
            ["通话中 QCI 1 被释放（如无线掉话）", "PCRF 经 Rx 通知承载丢失", "P-CSCF 可代表用户发 BYE 释放两侧会话，避免对端长时间“空等”"],
            ["SIP 会话结束但承载未删", "P-CSCF 未发 STR 或 PCRF 未处理", "出现“残留承载”，占用 GBR 资源，需核对 Rx / Gx 会话"],
            ["eNB 拥塞时抢占", "按 ARP 抢占低优先级 GBR", "被抢占的语音承载会触发上面的承载丢失流程"]
          ]
        },
        tip: "掉话分析中“谁先发 BYE”很关键：终端发的 BYE 多是用户挂机或终端判定异常；P-CSCF 代发的 BYE 往往说明承载先丢了，要回到无线侧找原因（见 6.5）。"
      }
    ]
  },

  // ───────────── 4.3 编解码与 RTP / RTCP ─────────────
  "ims-codec": {
    sections: [
      {
        h: "从窄带到超宽带：三代语音编码",
        p: [
          "VoLTE / VoNR 的语音编码有三代：**AMR**（窄带，兼容 2G/3G 电路域）、**AMR-WB**（宽带，VoLTE 基线高清语音）和 **EVS**（最高全带，抗丢包更强），都按 20 ms 一帧工作。"
        ],
        table: {
          head: ["编码", "采样率", "音频带宽", "速率（kbps）", "规范", "在 VoLTE / VoNR 中的地位"],
          rows: [
            ["AMR（AMR-NB）", "8 kHz", "约 300–3400 Hz", "8 种模式：4.75–12.2", "TS 26.071 等", "兼容 2G/3G 电路域"],
            ["AMR-WB", "16 kHz", "约 50–7000 Hz", "9 种模式：6.60 / 8.85 / 12.65 / 14.25 / 15.85 / 18.25 / 19.85 / 23.05 / 23.85", "TS 26.171 等", "VoLTE 基线“高清语音”"],
            ["EVS", "8 / 16 / 32 / 48 kHz", "NB / WB / SWB / FB（最高约 20 kHz）", "5.9（可变速率）、7.2、8、9.6、13.2、16.4、24.4、32、48、64、96、128", "TS 26.441 起的系列", "“超高清语音”，抗丢包更强"]
          ]
        },
        after: [
          "**EVS** 内置 **AMR-WB IO 模式**，能产生与 AMR-WB 互通的码流，降低与老终端互通时的转码需求；它的 **信道感知模式（Channel Aware，常用于 13.2 kbps）** 会在后续包里携带前面帧的部分冗余，丢包时可以恢复，适合覆盖边缘。",
          "所有这些编码都按 **20 ms 一帧**工作；静音期启用 DTX，只周期性发送很小的 SID 帧（AMR / AMR-WB 每 8 帧即 160 ms 更新一次），这直接决定了空口 SPS / DRX 的设计。"
        ]
      },
      {
        h: "SDP 里的编码协商",
        p: ["终端在 offer 中按优先级列出编码，answer 一方从中**只选一个**语音编码（外加 DTMF 用的 telephone-event）。以下是一段典型的 offer（示例）："],
        list: [
          "m=audio 50010 RTP/AVP 96 116 118 100",
          "a=rtpmap:96 EVS/16000/1",
          "a=fmtp:96 br=5.9-24.4; bw=nb-swb; cmr=1",
          "a=rtpmap:116 AMR-WB/16000/1",
          "a=fmtp:116 mode-change-capability=2; max-red=0",
          "a=rtpmap:118 AMR-WB/16000/1（另一种负载格式，如 octet-align=1）",
          "a=rtpmap:100 telephone-event/16000",
          "a=ptime:20、a=maxptime:240"
        ],
        after: [
          "要点：96–127 是**动态负载类型**，编号本身没有含义，以 rtpmap 为准；**EVS 的 RTP 时钟固定为 16000**，与实际音频带宽无关；AMR-WB 有 **带宽高效（bandwidth-efficient）** 与 **八位组对齐（octet-aligned）** 两种负载格式（RFC 4867），双方必须一致，所以终端常把两种都列出。",
          "fmtp 中的 br / bw 限定 EVS 的速率和带宽范围，mode-set 限定 AMR-WB 可用模式。answer 收窄范围是允许的，扩大则不行（Offer/Answer 规则见 1.3）。"
        ],
        tip: "488 Not Acceptable Here 或“接通无声”时，先核对 answer 选中的负载类型在双方 rtpmap 中是否同名同参数，尤其是 octet-align 是否一致。"
      },
      {
        h: "RTP：每个语音包的“信封”",
        p: [
          "**RTP**（RFC 3550）是承载每个语音包的协议，固定头 12 字节，用负载类型、序号、时间戳和 SSRC 标明编码、检测丢包乱序并区分媒体流。"
        ],
        table: {
          head: ["字段", "长度", "语音中的用法"],
          rows: [
            ["V / P / X / CC", "2 / 1 / 1 / 4 bit", "版本固定 2，通常无填充、无扩展、无 CSRC"],
            ["M（标记位）", "1 bit", "常用于标记一段话音突发（静音后）的第一个包"],
            ["PT（负载类型）", "7 bit", "对应 SDP 中选定的动态负载类型，如 96"],
            ["Sequence Number", "16 bit", "每包加 1；用来检测丢包和乱序"],
            ["Timestamp", "32 bit", "采样时刻；16 kHz 时钟下每 20 ms 增加 320"],
            ["SSRC", "32 bit", "同步源标识，区分不同媒体流；切换后变化可能导致短暂异常"]
          ]
        },
        after: ["RTP 固定头 12 字节（RFC 3550），加 UDP 8 字节、IPv6 40 字节（IPv4 为 20 字节），这就是 4.2 中 GBR 计算的来源。DTX 期间序号连续但时间戳会跳变，分析丢包时不要把静音当成丢包。"]
      },
      {
        h: "RTCP：媒体质量的“回执”",
        p: [
          "**RTCP** 是 RTP 媒体流的质量回执，SR / RR 报告携带丢包、抖动和时间戳信息，可算出对端视角的丢包率、抖动和往返时延。"
        ],
        table: {
          head: ["RTCP 包", "内容", "能算出什么"],
          rows: [
            ["SR（发送端报告）", "NTP / RTP 时间戳、发送包数和字节数", "与 RR 配合计算往返时延"],
            ["RR（接收端报告）", "丢包比例、累计丢包、最高序号、到达间隔抖动、LSR / DLSR", "对端视角的丢包率、抖动、RTT"],
            ["SDES", "CNAME 等描述信息", "关联同一端点的多路流"],
            ["BYE", "离开会话", "—"],
            ["APP", "应用自定义", "TS 26.114 用它承载编码速率调整请求等"]
          ]
        },
        after: [
          "RTCP 带宽在 SDP 中用 **b=RS / b=RR**（RFC 3556）表示。有的网络在通话中将二者设为 0 以节省资源，有的则保留 RTCP 用于质量监测和保持期的链路保活，**是否开启因运营商而异**。",
          "RTCP 统计是“端到端”的，无线、传输、核心网任何一段丢包都会反映在这里；要定界还得结合各段的抓包或计数器（见 6.4）。"
        ]
      },
      {
        h: "速率自适应：CMR、RTCP-APP 与 ANBR",
        p: [
          "VoLTE 语音速率自适应有三种手段：RTP 负载头中的 **CMR**、TS 26.114 定义的 **RTCP-APP**，以及 R14 起基站经 MAC CE 推荐比特率的 **ANBR**。"
        ],
        list: [
          "**CMR（Codec Mode Request）**：AMR / AMR-WB / EVS 的 RTP 负载头里有一个字段，接收端用它请求对端改用某个速率，例如覆盖变差时请求降到 AMR-WB 12.65 甚至更低。",
          "**RTCP-APP**：TS 26.114 定义的速率 / 冗余调整请求，可在 RTCP 中携带，适合更复杂的自适应。",
          "**ANBR（接入网比特率推荐）**：R14 起，基站可以通过 MAC CE 向终端推荐比特率，终端再据此调整编码器，让无线侧直接参与语音自适应。终端和网络的支持程度因厂家而异。"
        ],
        tip: "MOS 偏低但丢包不高时，看看是不是通话一直被压在低速率模式：可能是 SDP 中 mode-set / br 限得太死，或对端不断发低速率 CMR。"
      },
      {
        h: "时延与抖动缓冲：端到端预算",
        p: [
          "语音端到端时延由编码、空口、核心网与传输、抖动缓冲、解码播放五段组成，ITU-T G.114 建议单向口到耳时延控制在 150 ms 以内为佳。"
        ],
        table: {
          head: ["环节", "时延来源", "说明"],
          rows: [
            ["编码", "帧长 20 ms + 前瞻", "编码器必须攒够一帧"],
            ["空口上行 / 下行", "调度、HARQ 重传、DRX", "QCI 1 的包时延预算为 100 ms（含核心网部分）"],
            ["核心网与传输", "SGW / PGW / IMS 媒体面（如 ATGW、SBC）", "跨省、跨网会显著增加"],
            ["抖动缓冲", "终端为平滑到达间隔而缓存", "自适应缓冲：抖动大时加深，代价是时延变大"],
            ["解码与播放", "解码、丢包隐藏（PLC）", "轻微丢包靠 PLC 掩盖"]
          ]
        },
        after: ["ITU-T G.114 建议单向口到耳时延控制在 150 ms 以内为佳。包虽然到了但超过抖动缓冲允许的时刻，效果等同于丢包，这就是“丢包率不高、听感却卡”的常见解释。"]
      },
      {
        h: "视频通话与转码",
        p: [
          "视频通话以 GSMA IR.94 为基线，视频走 QCI 2 / 5QI 2；双方没有共同编码或与电路域 / PSTN 互通时需要媒体网关转码，代价是时延增加、音质下降。"
        ],
        list: [
          "视频通话（ViLTE / 5G 视频）以 GSMA IR.94 为基线，视频编码常见 H.264，较新终端也支持 H.265；视频媒体走 QCI 2 / 5QI 2，音频仍走 QCI 1 / 5QI 1。",
          "当双方没有共同编码（如 EVS 对端只支持 AMR-NB），或与电路域 / PSTN 互通（G.711）时，需要媒体网关做**转码**（见 5.2），转码会增加时延并降低音质。",
          "SBC / ATGW 等媒体面网元通常只做转发不转码，是否插入转码资源由 IMS 侧根据 SDP 协商结果决定。"
        ]
      }
    ]
  },

  // ───────────── 4.4 MMTel 补充业务 ─────────────
  "ims-mmtel": {
    sections: [
      {
        h: "MMTel：IMS 里的“电话业务”",
        p: [
          "**MMTel（Multimedia Telephony）** 是 3GPP 在 IMS 上定义的标准电话业务（TS 24.173），用 ICSI urn:urn-7:3gpp-service.ims.icsi.mmtel 标识。电路域里由 MSC 实现的呼叫前转、呼叫等待、主叫号码显示等**补充业务**，在 IMS 里由 **TAS（MMTel AS）** 实现。",
          "TAS 不在固定路径上，而是由 S-CSCF 按用户签约中的 **iFC** 触发进来（见 2.3）。主叫会话触发主叫用户的 iFC，被叫会话触发被叫用户的 iFC，所以同一通电话可能经过两个 TAS。"
        ],
        table: {
          head: ["业务", "缩写", "3GPP 规范"],
          rows: [
            ["主叫号码显示 / 限制", "OIP / OIR", "TS 24.607"],
            ["被连接号码显示 / 限制", "TIP / TIR", "TS 24.608"],
            ["通信转移（呼叫前转）", "CDIV", "TS 24.604"],
            ["通信保持", "HOLD", "TS 24.610"],
            ["呼叫等待", "CW", "TS 24.615"],
            ["呼叫限制 / 匿名呼叫拒绝", "CB / ACR", "TS 24.611"],
            ["会议", "CONF", "TS 24.605"],
            ["显式呼叫转移", "ECT", "TS 24.629"],
            ["消息等待指示", "MWI", "TS 24.606"]
          ]
        }
      },
      {
        h: "号码显示：OIP / OIR 与 Privacy",
        p: [
          "**OIP / OIR** 决定被叫能否看到主叫号码：网络担保的主叫身份写在 P-Asserted-Identity 中，用户隐藏号码时带 Privacy: id，由被叫侧 TAS / P-CSCF 决定是否呈现。",
          "主叫身份由 P-CSCF 校验后写入 **P-Asserted-Identity**（RFC 3325），这是网络“担保”的身份，不同于终端自己写的 From 头。用户想隐藏号码时，在请求中带 **Privacy: id**（RFC 3323），或由主叫 TAS 按 OIR 签约自动加上。",
          "隐藏号码不是把 P-Asserted-Identity 删掉，而是在信任域内继续携带（便于计费、紧急呼叫和合法监听），只在送给不可信的一方时去掉；被叫侧的 TAS / P-CSCF 根据 Privacy 和被叫的 OIP 签约决定是否呈现给被叫终端。From 头通常同时被改成匿名格式。"
        ],
        tip: "“来电显示号码格式不对”（多了国家码、少了前缀）多半是被叫侧 TAS 的号码呈现规整策略问题，而不是主叫终端问题。"
      },
      {
        h: "呼叫前转（CDIV）怎么实现？",
        p: [
          "**呼叫前转（CDIV）** 由被叫 TAS 实现：前转条件（无条件、遇忙、无应答、不可达、未登录）满足后，TAS 把 INVITE 的 Request-URI 改成前转目标并加入 History-Info，再交回 S-CSCF 路由。"
        ],
        flow: `sequenceDiagram
    participant A as 主叫侧
    participant S as 被叫 S-CSCF
    participant TAS as 被叫 TAS
    participant B as 原被叫 UE
    participant C as 前转目标
    A->>S: INVITE（Request-URI 为原被叫）
    S->>TAS: INVITE（被叫方向 iFC 触发）
    TAS->>S: INVITE
    S->>B: INVITE
    Note over TAS: 无应答定时器到期（或收到 486 遇忙）
    TAS->>S: CANCEL（撤回给原被叫的 INVITE）
    S->>B: CANCEL
    TAS-->>A: 181 Call Is Being Forwarded（可选）
    TAS->>S: INVITE（Request-URI 改为前转目标，加 History-Info）
    S->>C: INVITE（目标在电路域时经 BGCF / MGCF 出局）
    C-->>A: 180 / 200 OK`,
        table: {
          head: ["类型", "触发条件", "TAS 如何判定"],
          rows: [
            ["CFU 无条件前转", "任何来电", "收到 INVITE 立即改 Request-URI"],
            ["CFB 遇忙前转", "被叫忙", "收到被叫的 486，或 TAS 判定用户忙"],
            ["CFNR 无应答前转", "振铃超时", "TAS 启动无应答定时器（时长可由用户设置，常见几十秒内）"],
            ["CFNRc 不可达前转", "被叫不可达", "被叫无响应、返回 408 / 480 / 503 等，或寻呼失败导致超时"],
            ["CFNL 未登录前转", "被叫未注册", "被叫 IMS 未注册"]
          ]
        },
        steps: [
          "被叫 TAS 决定前转后，把 INVITE 的 Request-URI 改成前转目标，并加入 **History-Info**（RFC 7044，部分网络同时用 Diversion 头）记录前转原因和原被叫。",
          "可选地向主叫回 **181 Call Is Being Forwarded**，主叫终端可据此提示“正在转接”。",
          "新的 INVITE 回到 S-CSCF 继续路由；前转目标若是电路域号码，则经 BGCF / MGCF 出局（见 5.2），History-Info 与 ISUP 中的改号信息互相映射。"
        ],
        after: ["VoLTE 下“不可达前转”比电路域难判断：终端在弱覆盖下可能既没有回应 INVITE 也没有注销注册，TAS 只能靠定时器等待，所以不可达前转的接续时延往往偏长。"]
      },
      {
        h: "保持、等待、会议：用 SDP 和 REFER 实现",
        p: [
          "保持、呼叫等待、会议和呼叫转移都复用现有 SIP 机制：**HOLD** 改 SDP 方向属性，**CW** 在新 INVITE 中带 Alert-Info，**CONF** 和 **ECT** 依靠 REFER。"
        ],
        table: {
          head: ["业务", "核心机制", "信令要点"],
          rows: [
            ["HOLD 保持", "SDP 方向属性", "保持方发 re-INVITE 或 UPDATE，SDP 改为 a=sendonly（或 inactive），对端回 a=recvonly；恢复时改回 sendrecv。可由网络 MRF 放保持音"],
            ["CW 呼叫等待", "被叫忙时仍送达新呼叫", "被叫 TAS 在新 INVITE 中带 Alert-Info，取值 urn:alert:service:call-waiting；被叫终端提示第二路来电，可选择保持当前通话接听"],
            ["CONF 会议", "会议工厂 URI + REFER", "发起方向会议工厂 URI 发 INVITE 得到会议 URI（Contact 带 isfocus），再用 REFER 邀请其他方；订阅 conference 事件包（RFC 4575）获取成员状态；媒体由 MRF 混音"],
            ["ECT 呼叫转移", "REFER", "转移方向一方发 REFER，Refer-To 指向另一方；咨询转移时用 Replaces 头替换已有对话"]
          ]
        },
        after: ["保持期间语音 QCI 1 承载通常不释放，只是媒体变成单向或停止；Rx 中的 Flow-Status 可能随之变化。这些业务在发生 SRVCC 时需要额外的会话状态转移（mid-call SRVCC，见 5.1）。"]
      },
      {
        h: "呼叫限制与匿名拒绝",
        p: [
          "**呼叫限制**由 TAS 执行：呼出限制在主叫 TAS，呼入限制和匿名呼叫拒绝（ACR）在被叫 TAS，规则用 XML 文档描述，用户可经 Ut 接口修改。"
        ],
        list: [
          "**呼出限制**（如限制所有呼出、限制国际呼出、限制国际呼出但允许回归属国）由主叫 TAS 在主叫会话中执行。",
          "**呼入限制**（如限制所有呼入、漫游时限制呼入）由被叫 TAS 执行，拒绝时常见返回 603 Decline，因实现而异。",
          "**匿名呼叫拒绝（ACR）**：主叫带 Privacy: id 时被叫 TAS 拒绝，可返回 433 Anonymity Disallowed（RFC 5079）。",
          "规则的条件和动作在 TAS 中用 XML 文档描述，基于 IETF 的 common policy 框架，用户可以通过 Ut 接口修改。"
        ]
      },
      {
        h: "Ut 接口：在手机上设置业务",
        p: [
          "**Ut 接口**是终端在手机上设置 IMS 补充业务的接口：终端以 XCAP（基于 HTTP）读写 TAS 上的业务配置文档，鉴权常用 GBA。",
          "电路域用 USSD / SS 消息设置前转，IMS 则改用 Ut 接口（**XCAP** 规范为 RFC 4825，业务配置文档见 TS 24.623）。鉴权常用 **GBA**（TS 33.220，借助 SIM 卡生成密钥），经认证代理（AP / NAF）到达 XCAP 服务器，也有网络使用 HTTP 摘要鉴权。"
        ],
        table: {
          head: ["常见问题", "原因", "排查方向"],
          rows: [
            ["手机里设置呼叫转移提示“网络错误”", "Ut 走哪个 APN / DNN 配置不一致，或 DNS 解析不到 XCAP 服务器", "看终端发起的 HTTP 请求和目的地址"],
            ["设置成功但不生效", "IMS 与电路域业务数据不同步", "核对 TAS 与 HLR / HSS 中的签约，常见做法是网络侧做双域数据同步"],
            ["GBA 鉴权失败", "BSF 与 HSS 交互异常或终端不支持", "看 HTTP 401 及 Bootstrapping 过程"]
          ]
        },
        tip: "业务数据存放位置因厂家而异：有的存在 TAS 本地，有的作为透明数据经 Sh 接口存到 HSS（见 2.2）。"
      }
    ]
  },

  // ───────────── 4.5 短信：SMS over IMS 与 SGs ─────────────
  "ims-sms": {
    sections: [
      {
        h: "短信在 4G / 5G 的几条路",
        p: [
          "4G / 5G 短信有四种承载方式：SMS over SGs、SMS in MME、SMS over IP（IMS 短信）和 5G SMS over NAS，其中 IMS 短信是 VoLTE / VoNR 终端的主流方式。",
          "短信本身（TPDU：SMS-SUBMIT、SMS-DELIVER 等）几十年没变，变的是“装进什么信封、走哪条路”。终端和网络可以选择："
        ],
        table: {
          head: ["方式", "承载", "关键网元", "适用场景"],
          rows: [
            ["SMS over SGs", "NAS 消息", "MME ↔ MSC（SGs）↔ 短信中心", "CSFB 终端、无 IMS 短信能力时（见 LTE 路线 5.1）"],
            ["SMS in MME", "NAS 消息", "MME 经 SGd（Diameter）直连短信中心", "不想依赖 MSC 的网络（R11 引入）"],
            ["SMS over IP（IMS 短信）", "SIP MESSAGE", "S-CSCF → IP-SM-GW → 短信中心", "VoLTE / VoNR 终端主流方式"],
            ["5G SMS over NAS", "NAS 消息", "AMF ↔ SMSF ↔ 短信中心", "5G SA 下未用 IMS 短信时"]
          ]
        },
        after: ["IMS 短信规范为 TS 23.204（架构）和 TS 24.341（终端与网络流程）。它的核心网元 **IP-SM-GW** 对短信中心“扮演 MSC”，对 IMS “扮演应用服务器”。"]
      },
      {
        h: "SIP MESSAGE 里的短信",
        p: [
          "**IMS 短信**用 SIP MESSAGE 承载，Content-Type 为 application/vnd.3gpp.sms，消息体是 RP 层消息；终端注册时要在 Contact 中带 +g.3gpp.smsip 声明能力。"
        ],
        list: [
          "终端在 IMS 注册时，Contact 头带 **+g.3gpp.smsip** 特性标签，表示自己能收发 IMS 短信；S-CSCF 再通过第三方注册告诉 IP-SM-GW。",
          "短信用 **SIP MESSAGE** 方法（RFC 3428）承载，Content-Type 为 **application/vnd.3gpp.sms**，消息体是二进制的 **RP 层消息**（RP-DATA / RP-ACK / RP-ERROR），RP-DATA 里再装 TPDU。",
          "主叫短信的 Request-URI 是**短信中心的公共业务标识**（通常是短信中心号码的 Tel URI），短信中心号码取自 SIM 卡或终端配置。",
          "IP-SM-GW 通过 iFC 被触发：匹配 MESSAGE 方法和短信 Content-Type 等条件。"
        ],
        tip: "IMS 短信发不出去时，先看 REGISTER 的 Contact 里有没有 +g.3gpp.smsip；没有这个标签，网络会把短信送去 SGs 或电路域。"
      }
      ,
      {
        h: "主叫短信（MO）流程",
        p: [
          "主叫短信（MO）经 P-CSCF、S-CSCF 按 iFC 送到 IP-SM-GW，再由 IP-SM-GW 以电路域方式提交给短信中心；提交成败以 RP-ACK / RP-ERROR 为准，而不是 SIP 的 202 / 200。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant S as S-CSCF
    participant GW as IP-SM-GW
    participant SC as 短信中心
    UE->>P: MESSAGE（RP-DATA，内含 SMS-SUBMIT）
    P->>S: MESSAGE
    S->>GW: MESSAGE（按 iFC 转给 IP-SM-GW）
    GW-->>UE: 202 Accepted（只表示收到）
    GW->>SC: MO-ForwardSM（以电路域方式提交）
    SC-->>GW: 提交结果
    GW->>UE: MESSAGE（RP-ACK 或 RP-ERROR）
    UE-->>GW: 200 OK
    Note over UE,GW: SIP 层 202 / 200 只说明消息送达，提交成败看 RP 层`,
        steps: [
          "UE 发 MESSAGE（RP-DATA，内含 SMS-SUBMIT）→ P-CSCF → S-CSCF，S-CSCF 按 iFC 转给 IP-SM-GW。",
          "IP-SM-GW 回 **202 Accepted**（只表示收到，不代表已提交成功），并把短信以电路域方式（如 MAP 的 MO-ForwardSM）提交给短信中心。",
          "短信中心回提交结果后，IP-SM-GW 向 UE 发一个**新的 MESSAGE**，内含 RP-ACK（成功）或 RP-ERROR（失败）。",
          "UE 回 200 OK，一条主叫短信结束。"
        ],
        after: ["注意两层确认：SIP 层的 202 / 200 只保证 SIP 消息送达，**短信是否提交成功要看 RP 层**。抓包时只看 SIP 响应码会误判。"]
      },
      {
        h: "被叫短信（MT）与域选择",
        p: [
          "被叫短信（MT）由短信中心经 HLR / HSS 查到 IP-SM-GW，IP-SM-GW 做被叫域选择：用户 IMS 已注册且带 smsip 能力时优先走 IMS，否则或投递失败时改走电路域 MSC、SGs 或 MME。"
        ],
        steps: [
          "短信中心向 HLR / HSS 发路由查询（如 SRI-for-SM）。用户在 IMS 注册时 IP-SM-GW 已把自己的地址登记到 HSS，所以查询结果可以指向 IP-SM-GW。",
          "短信中心把短信发给 IP-SM-GW。IP-SM-GW 做**被叫域选择**：用户 IMS 已注册且带 smsip 能力，优先走 IMS；否则或 IMS 投递失败时，可改走电路域 MSC、SGs 或 MME。",
          "走 IMS 时，IP-SM-GW 向用户的 IMPU 发 MESSAGE（RP-DATA，内含 SMS-DELIVER），经 S-CSCF、P-CSCF 到 UE；UE 若空闲，同样由下行数据触发寻呼。",
          "UE 回 200 OK，再发一个 MESSAGE 携带 RP-ACK（投递报告）；网络对该 MESSAGE 回 2xx 响应（常见为 202 Accepted）。",
          "IP-SM-GW 把投递结果回给短信中心。"
        ],
        table: {
          head: ["IP-SM-GW 的两种互通模式", "做法"],
          rows: [
            ["传输层互通", "原样封装 RP / TP 数据，终端仍按传统短信解析，VoLTE 现网主要用这种"],
            ["业务层互通", "把短信转换成 IMS 原生消息（如 text/plain 的 MESSAGE）或反向转换，用于与 IMS 消息业务互通"]
          ]
        }
      },
      {
        h: "IMS 短信与 SGs 短信有什么区别？",
        p: [
          "SMS over SGs 依赖联合附着和 MSC，随 2G/3G 退网逐步减少；SMS over IP 依赖 IMS 注册和 IP-SM-GW，可回退电路域投递，是 VoLTE / VoNR 的默认方式。"
        ],
        table: {
          head: ["比较项", "SMS over SGs", "SMS over IP"],
          rows: [
            ["依赖", "联合附着、MSC、SGs 关联", "IMS 注册、IP-SM-GW"],
            ["信令路径", "UE → eNB → MME → MSC → 短信中心", "UE → P-CSCF → S-CSCF → IP-SM-GW → 短信中心"],
            ["QoS", "NAS 信令", "IMS 默认承载（QCI 5 / 5QI 5）"],
            ["能否回退", "—", "IP-SM-GW 可回退到电路域投递"],
            ["终端要求", "支持联合附着", "注册时声明 smsip 能力，开启相关配置"],
            ["演进方向", "随 2G/3G 退网逐步减少", "VoLTE / VoNR 默认方式"]
          ]
        },
        after: ["终端是否用 IMS 发短信，由终端配置（TS 24.167 定义的 IMS 管理对象中的 SMS over IP 指示）和网络能力共同决定，不同终端、不同运营商定制可能不同。"]
      },
      {
        h: "常见问题",
        p: [
          "IMS 短信故障多集中在四类：能力声明与触发配置（smsip、iFC、第三方注册）、RP 层失败、域选择回退与重试、长短信分段丢失。"
        ],
        table: {
          head: ["现象", "可能原因", "排查方向"],
          rows: [
            ["能打电话不能发短信", "注册未带 smsip、iFC 未配置 MESSAGE 触发、IP-SM-GW 未收到第三方注册", "REGISTER Contact、S-CSCF 第三方注册"],
            ["SIP 202 但对方没收到", "RP 层失败（RP-ERROR）、短信中心拒绝", "解析 RP-ERROR 原因值"],
            ["被叫收短信慢或重复", "IMS 投递超时后回退电路域，或投递报告丢失导致重发", "IP-SM-GW 的域选择与重试策略"],
            ["长短信乱序或缺段", "级联短信分段丢失", "TPDU 中的 UDH 分段参考号"]
          ]
        }
      }
    ]
  },

  // ───────────── 4.6 紧急呼叫 ─────────────
  "ims-emergency": {
    sections: [
      {
        h: "紧急呼叫为什么特殊",
        p: [
          "紧急呼叫（报警、火警、急救等）必须“能打通、打得快、找得到人在哪”。所以 IMS 紧急呼叫（TS 23.167，终端流程见 TS 24.229）和普通呼叫相比有三处根本不同：**走服务网（拜访网）本地处理**，不回归属网；**可以在受限状态下发起**（如无有效签约，是否允许取决于当地监管）；**必须携带位置信息**以便路由到正确的公共安全应答点（PSAP）。"
        ],
        table: {
          head: ["比较项", "普通 VoLTE 呼叫", "IMS 紧急呼叫"],
          rows: [
            ["PDN 连接", "IMS APN，归属网策略", "**紧急 PDN 连接**，由服务网 MME 使用本地配置的紧急 APN"],
            ["IMS 注册", "普通注册", "通常做**紧急注册**（也有可直接发起的特殊情况）"],
            ["Request-URI", "被叫号码", "**urn:service:sos** 或其子类型（RFC 5031）"],
            ["会话控制", "归属网 S-CSCF", "服务网 **E-CSCF**"],
            ["路由依据", "被叫号码", "**位置**（经 LRF 确定 PSAP）"],
            ["承载优先级", "常规 ARP", "高 ARP，可抢占"]
          ]
        }
      },
      {
        h: "终端如何识别“这是紧急号码”？",
        p: [
          "终端靠三种来源识别紧急号码：终端 / SIM 卡内置列表、MME 在 Attach / TAU Accept 中下发的 Emergency Number List，以及 P-CSCF 用 380 Alternative Service 等方式兜底识别。"
        ],
        list: [
          "**终端 / SIM 卡内置列表**：如 112、911，以及 SIM 卡紧急号码文件中的号码。",
          "**网络下发列表**：MME 在 Attach Accept / TAU Accept 中下发 Emergency Number List（R15 起还有扩展紧急号码列表），让终端识别本地紧急号码及其类别（警察、火警、急救等）。",
          "**网络兜底识别**：终端没认出来、当普通呼叫发出时，P-CSCF 检测到紧急号码，可以回 **380 Alternative Service**（消息体指明为紧急），让终端重新按紧急流程发起；也可以由网络直接作为紧急呼叫处理（不可由终端识别的紧急呼叫），取决于运营商策略。"
        ],
        tip: "SIM 卡和网络下发的号码列表决定终端能否走紧急流程；漫游时尤其要靠网络下发列表识别当地号码。"
      },
      {
        h: "接入层与 EPC 的准备",
        p: [
          "IMS 紧急呼叫需要接入层和 EPC 先做准备：eNB 在 SIB1 广播 ims-EmergencySupport，MME 设置 EMC BS 指示，终端再建立不带 APN 的紧急 PDN 连接或做 EPS 紧急附着。"
        ],
        steps: [
          "eNB 在 SIB1 中广播 **ims-EmergencySupport**，表示该小区支持受限状态终端发起 IMS 紧急呼叫。",
          "MME 在附着 / TAU 接受消息的 EPS 网络特性中设置**紧急承载业务支持（EMC BS）**指示；该指示为否时，终端会选择电路域（CSFB 或直接 2G/3G）打紧急电话。",
          "已正常附着的终端发起 PDN Connectivity Request，请求类型为 **emergency**，不带 APN，MME 使用本地配置的紧急 APN 和 PGW。",
          "未附着或受限状态的终端可做 **EPS 紧急附着**（附着类型为 emergency）；没有有效 SIM 时以 IMEI 等标识接入，是否允许由当地监管决定。",
          "紧急 PDN 上建立 QCI 5 默认承载，SMF / PGW 经 PCO 下发紧急 P-CSCF 地址（可与普通 P-CSCF 不同）。"
        ]
      },
      {
        h: "IMS 侧流程：E-CSCF 与 LRF",
        p: [
          "IMS 紧急会话由 P-CSCF 交给服务网的 **E-CSCF**，E-CSCF 借助 **LRF** 根据小区信息或终端位置确定目标 PSAP，再直接或经 BGCF / MGCF 送达。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant E as E-CSCF
    participant LRF
    participant PSAP as PSAP（或经 BGCF/MGCF）
    UE->>P: REGISTER（紧急注册，Contact 带 sos 参数）
    P-->>UE: 200 OK（鉴权过程略）
    UE->>P: INVITE urn:service:sos（P-Access-Network-Info 带小区信息）
    P->>E: INVITE（识别为紧急会话，转给服务网 E-CSCF）
    E->>LRF: 查询位置与目标 PSAP
    LRF-->>E: PSAP 路由信息
    E->>PSAP: INVITE
    PSAP-->>UE: 18x / 200 OK
    UE->>PSAP: ACK`,
        list: [
          "**紧急注册**与普通注册类似，但 Contact 中带 sos 参数，注册有效期较短，主要为 PSAP 回拨保留可达性。",
          "**P-CSCF** 发现紧急会话后不走 Service-Route，而是交给本网 **E-CSCF**。",
          "**E-CSCF** 借助 **LRF（位置检索功能）** 根据 P-Access-Network-Info 中的小区信息或终端提供的位置（Geolocation 头，RFC 6442）确定 PSAP。",
          "PSAP 若在 IP 网络，直接 SIP 送达；若是电路域 PSAP，则经 BGCF / MGCF 出局。",
          "紧急会话同样触发 QCI 1 专用承载，PCRF 赋予高 ARP。"
        ]
      },
      {
        h: "紧急呼叫的语音连续性与 5G",
        p: [
          "紧急呼叫的语音连续性依靠三种机制：LTE 上锚定在 EATF 的**紧急 SRVCC**、5G SA 回落到 E-UTRA 的**紧急业务回落**，以及网络不支持 IMS 紧急时改走电路域。"
        ],
        table: {
          head: ["场景", "机制"],
          rows: [
            ["LTE 上紧急通话离开覆盖", "**紧急 SRVCC**：会话锚定在服务网的 **EATF**，MME 使用本地配置的 **E-STN-SR**，即使用户没有 SRVCC 签约也可执行（TS 23.237 / 23.216）"],
            ["5G SA 网络不在 NR 上承载紧急语音", "**紧急业务回落（Emergency Services Fallback）**：终端发 Service Request 指示紧急回落，gNB 把终端切换或重定向到 E-UTRA，再在那里发起紧急呼叫（TS 23.502）"],
            ["网络不支持 IMS 紧急", "终端按域选择规则走电路域：CSFB 紧急呼叫或在 2G/3G 直接发起"]
          ]
        },
        after: ["5G 注册接受消息的网络特性中有类似的紧急业务支持（EMC）和紧急回落支持（EMF）指示，终端据此决定在 5G 上如何发起紧急呼叫。"]
      },
      {
        h: "常见问题与验证方法",
        p: [
          "IMS 紧急呼叫问题常见于 EMC BS 未置位导致走 CSFB、紧急 APN 未配置、LRF 映射数据错误和本地紧急号码列表未下发，验证只能在允许的测试环境中进行。"
        ],
        table: {
          head: ["问题", "可能原因", "排查方向"],
          rows: [
            ["紧急呼叫走了 CSFB 而非 IMS", "EMC BS 未置位、终端策略优先电路域", "Attach / TAU Accept 中的网络特性指示，终端配置"],
            ["紧急 PDN 建立失败", "MME 未配置紧急 APN、紧急 PGW 不可达", "PDN Connectivity Reject 原因值"],
            ["路由到错误的 PSAP", "LRF 小区与 PSAP 映射数据错误", "P-Access-Network-Info 中的小区标识与 LRF 数据"],
            ["漫游时本地号码打不出", "网络未下发本地紧急号码列表", "Attach Accept 中的 Emergency Number List"]
          ]
        },
        tip: "紧急呼叫测试必须在运营商和当地主管部门允许的测试环境中进行，绝不能在现网拨打真实紧急号码做测试。学习时可以用公开抓包样例或仿真环境分析信令。"
      }
    ]
  }
});
