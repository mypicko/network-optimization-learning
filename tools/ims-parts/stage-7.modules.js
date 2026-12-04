// 阶段 7 演进
module.exports = {
  id: "I7",
  title: "演进",
  summary: "IMS 的价值在于与接入无关、业务可扩展：同一套核心既能承载 WiFi 上的语音，也能承载 RCS / 5G 消息，并正在云化、服务化，通过 IMS 数据通道把通话变成可交互的应用入口。",
  modules: [
    {
      id: "ims-vowifi",
      title: "VoWiFi",
      hours: 3,
      goals: [
        "说清 VoWiFi 经由不可信非 3GPP 接入、ePDG 和 SWu IPsec 隧道接入 IMS 的架构",
        "掌握 ePDG 发现、IKEv2 + EAP-AKA 鉴权、IMS 注册的先后顺序",
        "理解 VoWiFi 与 VoLTE 之间切换时 IP 地址保持的原理与终端策略的作用",
        "知道 VoWiFi 在位置信息、紧急呼叫和语音质量上的特殊问题"
      ],
      concepts: ["不可信非 3GPP 接入", "ePDG 与 SWu（IKEv2 / IPsec）", "EAP-AKA 与 3GPP AAA", "S2b 接口与 PGW 锚定", "ePDG 发现（DNS FQDN）", "双重 IPsec（SWu + IMS-AKA）", "WiFi / 蜂窝切换与 IP 保持", "接入类型 IEEE-802.11", "5G 下的 N3IWF"],
      specs: [
        { id: "TS 23.402", note: "非 3GPP 接入 EPC 架构（ePDG、S2b）" },
        { id: "TS 33.402", note: "非 3GPP 接入安全（EAP-AKA、IKEv2）" },
        { id: "TS 24.302", note: "非 3GPP 接入的终端过程（ePDG 选择等）" },
        { id: "GSMA IR.51", note: "不可信 WiFi 上的 IMS 语音、视频与短信要求" }
      ],
      flow: `sequenceDiagram
    participant UE
    participant AP as WiFi AP
    participant EPDG as ePDG
    participant AAA as 3GPP AAA / HSS
    participant PGW
    participant PC as P-CSCF
    UE->>AP: 接入 WiFi，获得本地 IP
    UE->>UE: DNS 解析 ePDG FQDN
    UE->>EPDG: IKE_SA_INIT
    EPDG-->>UE: IKE_SA_INIT 响应
    UE->>EPDG: IKE_AUTH（身份标识，请求 IMS APN）
    EPDG->>AAA: 获取鉴权向量（EAP-AKA）
    AAA-->>EPDG: EAP-Request/AKA-Challenge
    EPDG-->>UE: IKE_AUTH（EAP 质询）
    UE->>EPDG: IKE_AUTH（EAP 响应）
    EPDG->>AAA: 转发 EAP 响应校验
    AAA-->>EPDG: EAP-Success
    EPDG->>PGW: Create Session Request（S2b）
    PGW-->>EPDG: 分配 IP / P-CSCF 地址
    EPDG-->>UE: IKE_AUTH 完成，SWu 隧道建立
    UE->>PC: REGISTER（经隧道，接入类型 IEEE-802.11）`,
      quiz: [
        {
          q: "VoWiFi 用户的 SIP 信令为什么会经过两层 IPsec？",
          a: "第一层是 UE 与 ePDG 之间的 SWu IPsec 隧道，保护不可信 WiFi 上的所有流量，并让流量进入运营商 EPC；第二层是 IMS-AKA 在 UE 与 P-CSCF 之间建立的 IPsec SA，保护 SIP 信令。两层的端点和目的不同，所以叠加在一起。"
        },
        {
          q: "VoWiFi 通话切换到 VoLTE 时，通话为什么可以不中断？",
          a: "ePDG 经 S2b 接到的 PGW 与 LTE 下的 PGW 可以是同一个 IMS APN 锚点。切换时终端请求保持原有 PDN 连接，PGW 保持 UE 的 IP 地址不变，IMS 层看到的联系地址不变，只需更新接入类型等信息，媒体继续流动。何时切换由终端策略和网络下发的门限决定，因厂家而异。"
        }
      ],
      practice: "在手机上开启 WiFi 通话（若运营商和机型支持），在工程模式或设置界面观察注册状态与接入类型；再查阅 TS 23.003 中 ePDG FQDN 的格式，用你所在网络的 MCC / MNC（公开信息）写出对应的 FQDN 示例。"
    },
    {
      id: "ims-rcs",
      title: "RCS 与 5G 消息",
      hours: 3,
      goals: [
        "说出 RCS 的定位、GSMA Universal Profile 的作用以及 5G 消息与 RCS 的关系",
        "理解 RCS 的能力发现、寻呼模式（SIP MESSAGE）与会话模式（MSRP）消息、文件传输的实现方式",
        "了解 Chatbot / MaaP 的架构角色和行业消息的基本流程",
        "知道 RCS 不可达时回落短信的机制与互通问题"
      ],
      concepts: ["RCS 与 Universal Profile", "能力发现（SIP OPTIONS / Presence）", "Pager Mode：SIP MESSAGE", "Large Message / Session Mode：MSRP", "CPIM 封装与 IMDN 状态报告", "HTTP 文件传输", "群聊与会议焦点", "Chatbot 与 MaaP", "回落短信"],
      specs: [
        { id: "GSMA RCC.07", note: "RCS 高级通信业务与客户端规范" },
        { id: "GSMA RCC.71", note: "RCS Universal Profile" },
        { id: "RFC 4975", note: "MSRP 消息会话中继协议" },
        { id: "RFC 3428", note: "SIP MESSAGE 即时消息扩展" }
      ],
      quiz: [
        {
          q: "RCS 的一对一消息有哪两种承载方式？各适合什么场景？",
          a: "一是寻呼模式，用 SIP MESSAGE 直接在信令里携带内容，适合短小、偶发的消息，没有会话建立开销；二是会话模式，先用 INVITE 建立会话，再用 MSRP 在媒体通道里传消息，适合连续聊天和较大内容。文件通常走 HTTP 上传下载，消息里只传链接和元数据。"
        },
        {
          q: "5G 消息和传统短信相比，网络实现上的本质区别是什么？",
          a: "传统短信是信令通道里的一段短数据（SMS over SGs / IMS，见 4.5），长度和格式受限；5G 消息基于 IMS 上的 RCS，用 SIP / MSRP / HTTP 承载富媒体、卡片、菜单和 Chatbot 交互，依赖终端 RCS 客户端和 RCS 业务平台。对方不支持时可以回落为短信。"
        }
      ],
      practice: "查阅 GSMA 官网公开的 RCS Universal Profile 文档目录，整理一张表：功能名称（如一对一聊天、群聊、文件传输、Chatbot）、使用的协议、是否依赖 IMS 注册；再用 Wireshark 打开公开的 SIP MESSAGE 示例包观察其结构。"
    },
    {
      id: "ims-cloud",
      title: "云化 IMS 与 IMS 数据通道",
      hours: 3,
      goals: [
        "理解 IMS 从专用硬件到 NFV 虚拟化、再到云原生容器化的演进路线和收益",
        "知道 5G 时代 IMS 与 5GC 交互方式的变化（P-CSCF 发现、N5 / Rx、服务化接口）",
        "掌握 IMS 数据通道的基本原理：在通话中建立基于 SCTP over DTLS 的数据通道",
        "能说出数据通道的典型应用和部署中的问题"
      ],
      concepts: ["NFV 与 MANO", "云原生（容器、微服务、弹性伸缩）", "控制面与媒体面分离", "IMS 与 5GC 的服务化交互", "N5（P-CSCF ↔ PCF）", "IMS 数据通道（Rel-16 起）", "SCTP over DTLS over UDP", "Bootstrap 数据通道与应用数据通道", "DCSF / 媒体功能（Rel-18 架构增强）"],
      specs: [
        { id: "TS 23.228", note: "IMS 架构（含数据通道相关架构增强）" },
        { id: "TS 26.114", note: "IMS 多媒体电话媒体处理（含数据通道媒体）" },
        { id: "TS 23.501", note: "5G 系统架构（IMS 与 5GC 交互）" },
        { id: "ETSI GS NFV 002", note: "NFV 架构框架" }
      ],
      quiz: [
        {
          q: "IMS 云化后，为什么常说“控制面适合弹性伸缩、媒体面要关注转发性能”？",
          a: "CSCF、TAS 等控制面网元处理的是信令事务，状态可以外置、实例可以按负荷增减，适合微服务化和弹性伸缩；SBC 媒体面、ATGW、MRF 处理的是持续的 RTP 流，对时延、抖动和包转发性能敏感，在通用服务器上需要用加速技术或专用资源保障，不能简单按信令模式伸缩。"
        },
        {
          q: "IMS 数据通道和普通的 App 内数据传输相比，有什么不同？",
          a: "数据通道作为通话的一部分，在 SDP 中协商、随呼叫建立，可以使用 IMS 的 QoS 承载和号码身份，用户无需另装 App 即可在通话中共享屏幕、位置、文件或打开交互界面；普通 App 走互联网数据，没有与通话绑定的身份与 QoS 保障。代价是需要终端和网络都支持新能力。"
        }
      ],
      practice: "画一张对比图：传统 ATCA 专用硬件 IMS、NFV 虚拟机化 IMS、云原生容器化 IMS 三种形态在部署单元、扩容方式、升级方式、故障恢复上的差异；再写出一个你设想的 IMS 数据通道应用（如通话中远程协助），说明它需要哪些网络能力。"
    }
  ]
};
