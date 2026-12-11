// IMS 路径 · 阶段 0 语音业务与 IMS 总览：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 0.1 从电路域语音到全 IP 语音 ─────────────
  "ims-history": {
    sections: [
      {
        h: "电路域语音：一条专线打到底",
        p: [
          "传统 PSTN 和 2G/3G 的语音都是**电路交换**：呼叫建立时沿途为这通电话预留一条固定带宽的通道（固网是 TDM 的 64 kbit/s 时隙），通话期间不管说不说话，这条通道都被独占，挂机后才释放。",
          "在移动网里，这套体系的核心是 **MSC/VLR**：负责移动性管理、呼叫控制和补充业务；局间信令用 **No.7 信令（SS7）** 中的 ISUP、MAP 等；无线侧由 BSC/RNC 把语音帧送到 MSC。电路交换的优点是时延稳定、质量可控，缺点是资源利用率低、业务开发依赖交换机厂家、与互联网技术体系割裂。"
        ],
        table: {
          head: ["维度", "电路域语音（2G/3G CS）", "IMS 语音（VoLTE / VoNR）"],
          rows: [
            ["承载", "专用电路 / 时隙，独占资源", "IP 分组（RTP/UDP/IP），按需占用"],
            ["呼叫信令", "DTAP（UE–MSC）、ISUP / BICC（局间）", "SIP（UE–IMS–IMS），SDP 协商媒体"],
            ["用户数据", "HLR / VLR（MAP 协议）", "HSS（Diameter Cx / Sh）"],
            ["补充业务", "交换机内置，CAMEL 智能网扩展", "应用服务器（TAS 等），iFC 触发"],
            ["编解码", "GSM FR/EFR、AMR、AMR-WB", "AMR-NB、AMR-WB、EVS，可协商"],
            ["接入相关性", "绑定 2G/3G 无线网", "与接入无关：LTE、NR、WiFi、固网均可"]
          ]
        },
        tip: "做语音问题定位时，先确认“这通电话走的是哪个域”。同一个号码，在 VoLTE 下看的是 SIP 信令和 RTP 包，回落或切到电路域后看的就是 DTAP / ISUP，两套工具和思路完全不同。"
      },
      {
        h: "R4 软交换：电路域内部先“IP 化”",
        p: [
          "**软交换**是 3GPP R4 对电路域核心网的改造：把 MSC 拆成只管控制的 MSC Server 和只管媒体的 MGW，第一次把“控制与承载分离”落到了核心网里。",
          "R4（约 2001 年）中，**MSC Server** 与 **MGW** 之间用 H.248 控制协议，局间信令可以用 BICC 或 SIP-I 跑在 IP 上。",
          "但软交换只是电路域内部的改造：用户侧仍然是电路域接入，用户数据仍在 HLR，补充业务仍在 MSC Server 里。它为后来的 IMS 积累了经验——IMS 中的 MGCF 与 IM-MGW 本质上就是同样的分离思想，用于与电路域互通。"
        ],
        list: [
          "**控制与承载分离**：一台 MSC Server 可以控制多个分布在各地的 MGW，媒体就近落地，节省长途传输。",
          "**承载 IP 化**：局间中继从 TDM 转向 IP，降低传输成本。",
          "**遗留问题**：业务仍然绑定在交换机，无法支持多媒体会话，也无法服务非 3GPP 接入。"
        ]
      },
      {
        h: "IMS 的诞生与演进",
        p: [
          "**IMS** 自 3GPP R5 确立基本架构后逐版演进：R8 随 LTE / EPC、SRVCC、MMTel 规范成型而具备 VoLTE 技术基础，R15 以后扩展到 5GS 接入与 VoNR 等 5G 语音。",
          "3GPP 在 **R5（约 2002 年）** 引入 **IMS（IP Multimedia Subsystem）**，把 IETF 的 SIP 作为会话控制协议，目标是建立一个“与接入无关、支持多媒体、业务可快速开发”的核心网子系统。最初 IMS 面向 3G 分组域，但由于当时 3G 分组承载的时延和 QoS 难以支撑语音，IMS 在很长时间里没有成为主流语音方案。"
        ],
        table: {
          head: ["阶段", "关键内容", "意义"],
          rows: [
            ["R5", "IMS 基本架构：CSCF、HSS、SIP、IMS-AKA", "确立 IMS 体系"],
            ["R6", "WLAN 接入、Presence、消息、Gq 策略接口等", "多接入、多业务"],
            ["R7", "固网（TISPAN）融合、PCC 架构统一、紧急呼叫等", "IMS 成为固移融合平台"],
            ["R8", "LTE / EPC、SRVCC、ICS、MMTel 规范体系成型", "VoLTE 技术基础完备"],
            ["R9 以后", "eSRVCC、紧急呼叫增强、vSRVCC、IMS 业务连续性增强等", "完善 VoLTE 的覆盖补充"],
            ["R15 以后", "5GS 接入 IMS、VoNR、EPS Fallback、IMS 数据通道等", "5G 语音"]
          ]
        },
        after: ["各 Release 的具体特性很多，上表只列与语音主线相关的代表项，完整内容以 3GPP 各 Release 概述为准。"]
      },
      {
        h: "LTE 没有电路域，怎么打电话？",
        p: [
          "LTE / EPC 是纯分组网络、没有电路域，语音方案有双待机、CSFB、VoLTE 以及 5G 的 VoNR / EPS Fallback，其中 IMS 语音是终局方案，CSFB、SRVCC 只是过渡补丁。",
          "LTE 商用初期 IMS 和终端都不成熟，于是出现了几种过渡方案："
        ],
        table: {
          head: ["方案", "做法", "优点", "代价"],
          rows: [
            ["双待机（如 SVLTE）", "终端两套射频，一套驻留 LTE 上网，一套驻留 2G/3G 打电话", "网络几乎不用改", "终端成本、耗电高，只适合特定制式组合"],
            ["CSFB", "打电话时回落到 2G/3G 电路域（见 LTE 路线 5.1）", "只需加 SGs 接口，上线快", "接续时延长，通话期间数据降速"],
            ["VoLTE", "语音作为 IMS 业务跑在 LTE 分组承载上", "接续快、高清语音、语音数据并发", "要建 IMS、PCC，做好覆盖与 SRVCC"],
            ["VoNR / EPS Fallback", "5G SA 下语音走 NR（或回落到 LTE 用 VoLTE）", "5G 原生语音", "见 5.4"]
          ]
        },
        after: [
          "可以看出，IMS 是 4G/5G 语音的终局方案，CSFB、SRVCC 都只是“IMS 还没覆盖到”或“IP 承载不够好”时的补丁。"
        ]
      },
      {
        h: "标准三方分工：3GPP、IETF、GSMA",
        p: [
          "VoLTE 的多厂家互通靠三类标准组织分工：**IETF** 定义 SIP、SDP、RTP 等基础协议，**3GPP** 定义 IMS 架构及对 SIP 的扩展用法，**GSMA** 从可选项中挑出必须支持的最小集合形成 Profile（如 IR.92）。",
          "初学者经常搞不清“这个头域是哪个规范定义的”，先把分工记住："
        ],
        table: {
          head: ["组织", "负责什么", "代表文档"],
          rows: [
            ["IETF", "协议本身：SIP、SDP、RTP、Offer/Answer 等基础机制", "RFC 3261、RFC 4566、RFC 3264、RFC 3550"],
            ["3GPP", "IMS 架构、网元功能、IMS 对 SIP 的扩展用法、安全、计费、与 EPC/5GC 的配合", "TS 23.228、TS 24.229、TS 33.203、TS 24.173"],
            ["GSMA", "从众多可选项中挑出“必须支持”的最小集合，形成互通 Profile", "IR.92（VoLTE）、IR.94（视频）、NG.114（5G 语音）、IR.65（互联互通）"]
          ]
        },
        tip: "GSMA 的 Profile 是理解“现网到底用哪些功能”的捷径：3GPP 规范里可选项很多，而 IR.92 把终端必须支持的编解码、precondition、补充业务、承载 QCI 等收敛成一份清单。"
      },
      {
        h: "为什么运营商一定要做 IMS 语音？",
        list: [
          "**频谱与网络重耕**：2G/3G 退网后频谱可以重耕给 4G/5G，但前提是语音不再依赖电路域。",
          "**体验**：VoLTE 接续时延明显短于 CSFB，支持 AMR-WB / EVS 高清语音，通话中数据不降速。",
          "**网络简化**：长远看只需维护一张 IP 核心网，MSC 等电路域设备可逐步退役。",
          "**业务延展**：同一套 IMS 可以承载视频通话、VoWiFi、RCS 消息、IMS 数据通道等新业务（见阶段 7）。",
          "**固移融合**：固网 IMS 与移动 IMS 架构统一，可共享 HSS、AS 等资源。"
        ],
        p: ["运营商做 IMS 语音的主要动因是：2G/3G 退网后频谱可重耕、VoLTE 接续更快且支持高清语音、核心网可简化为一张 IP 网，并能延展视频、VoWiFi、RCS 等新业务和固移融合。", "反过来，IMS 语音也带来了新挑战：语音质量依赖无线覆盖和调度，信令流程比电路域复杂得多，需要 EPC/5GC、IMS、无线三方协同定位问题——这正是本路线后续阶段要解决的。"]
      }
    ]
  },

  // ───────────── 0.2 IMS 架构总览与设计思想 ─────────────
  "ims-overview": {
    sections: [
      {
        h: "四个设计思想",
        p: ["IMS 架构建立在四个设计思想之上：**接入无关**、**控制与承载分离**、**业务与控制分离**和**归属网络控制**。", "理解 IMS 的网元为什么这么多、为什么这样拆，关键就是抓住这四点："],
        table: {
          head: ["设计思想", "含义", "在架构上的体现"],
          rows: [
            ["接入无关", "IMS 不关心用户经由什么接入网到达", "UE 只要能拿到 IP 连接并找到 P-CSCF 即可，LTE、NR、WiFi、固网共用一套核心"],
            ["控制与承载分离", "SIP 信令与 RTP 媒体走不同路径", "CSCF 只处理信令；媒体直达对端或经 IM-MGW / MRFP / 接入网关"],
            ["业务与控制分离", "会话控制和业务逻辑解耦", "S-CSCF 按 iFC 把请求送给 AS，补充业务、短信、会议都在 AS 实现"],
            ["归属网络控制", "用户业务由归属网络提供", "S-CSCF 始终在归属网络；漫游时拜访网络只提供接入和 P-CSCF（视漫游架构而定）"]
          ]
        },
        after: ["此外，IMS 大量复用 IETF 协议（SIP、SDP、RTP、Diameter），使其能借助互联网生态的成熟实现，但也引入了大量 3GPP 专有扩展（见 1.4）。"]
      },
      {
        h: "分层架构与主要网元",
        p: [
          "IMS 网元可分为接入与承载、会话控制、业务、媒体与互通、边界五层：P-CSCF、I-CSCF、S-CSCF 和 HSS 负责会话控制，补充业务等逻辑放在 TAS 等应用服务器中实现。"
        ],
        table: {
          head: ["层次", "网元", "一句话职责"],
          rows: [
            ["接入与承载层", "UE、eNB/gNB、EPC/5GC（PGW/SMF/UPF）、PCRF/PCF", "提供 IP 连接和有 QoS 保障的承载"],
            ["会话控制层", "P-CSCF", "UE 进入 IMS 的第一个 SIP 节点：安全关联、压缩、与 PCRF/PCF 交互"],
            ["会话控制层", "I-CSCF", "归属网络入口：注册时选择 S-CSCF，被叫时查询用户所在 S-CSCF"],
            ["会话控制层", "S-CSCF", "核心：注册服务器、鉴权、会话控制、执行 iFC 触发 AS"],
            ["会话控制层", "HSS / SLF", "用户签约数据库（标识、鉴权数据、iFC）；多 HSS 时由 SLF 指路"],
            ["业务层", "TAS、SCC AS、IP-SM-GW、会议 AS 等", "补充业务、业务连续性、短信互通、会议等"],
            ["媒体与互通层", "MRF（MRFC + MRFP）", "放音、收号、会议混音"],
            ["媒体与互通层", "BGCF、MGCF、IM-MGW", "与 CS / PSTN 互通：BGCF 选出口，MGCF 做 SIP 与 ISUP/BICC 转换，IM-MGW 做媒体转换"],
            ["边界层", "SBC / IBCF / TrGW、ATCF / ATGW", "网络边界安全、拓扑隐藏、媒体锚定（见 2.5）"]
          ]
        },
        tip: "各网元的详细功能在阶段 2 展开，这里只需建立“谁在哪一层、大概干什么”的地图。注意 SBC 是工程概念，现网的 P-CSCF 常与接入侧 SBC 合设，IBCF 常与互通侧 SBC 合设。"
      },
      {
        h: "参考点地图",
        p: ["IMS 最常用的参考点是 UE 与 P-CSCF 之间的 **Gm**、CSCF 之间的 **Mw**、S-CSCF 与 AS 之间的 **ISC**（三者都跑 SIP），以及 CSCF 与 HSS 之间跑 Diameter 的 **Cx**。", "IMS 规范里用字母组合给接口命名。下表列出最常用的参考点，排查问题时看到接口名就要能反应出两端是谁、跑什么协议："],
        table: {
          head: ["参考点", "两端", "协议", "用途"],
          rows: [
            ["Gm", "UE – P-CSCF", "SIP", "注册、会话、订阅等所有用户侧 SIP 信令"],
            ["Mw", "P-CSCF / I-CSCF / S-CSCF 之间", "SIP", "CSCF 之间的 SIP 转发"],
            ["Cx", "I-CSCF / S-CSCF – HSS", "Diameter", "鉴权向量获取、S-CSCF 分配、签约下载、位置查询"],
            ["Dx", "I-CSCF / S-CSCF – SLF", "Diameter", "多 HSS 部署时查询用户在哪个 HSS"],
            ["ISC", "S-CSCF – AS", "SIP", "按 iFC 把请求交给应用服务器"],
            ["Sh", "AS – HSS", "Diameter", "AS 读写业务数据（透明数据、注册状态等）"],
            ["Ut", "UE – AS", "HTTP / XCAP", "用户自助设置补充业务（如呼叫转移号码）"],
            ["Rx", "P-CSCF – PCRF", "Diameter", "上报媒体信息，触发专用承载（5GC 中为 N5，P-CSCF – PCF）"],
            ["Mi / Mj / Mg", "CSCF – BGCF / BGCF – MGCF / MGCF – CSCF", "SIP", "到 CS / PSTN 的出口选择与互通"],
            ["Mr / Mp", "S-CSCF – MRFC / MRFC – MRFP", "SIP / H.248", "媒体资源控制"],
            ["Mn", "MGCF – IM-MGW", "H.248", "互通媒体网关控制"],
            ["Mb", "媒体面", "RTP / RTCP", "用户面媒体传输"]
          ]
        },
        after: ["网络间互通还有 Mx（CSCF/BGCF – IBCF）、Ici / Izi（IMS 网间信令 / 媒体）等，阶段 2 和阶段 5 再细讲。"]
      },
      {
        h: "信令路径与媒体路径有什么区别？",
        p: [
          "同一通 VoLTE 电话，信令和媒体走的是两条完全不同的路：**信令**从主叫 UE 出发，依次经过主叫侧 P-CSCF、S-CSCF（及其触发的 TAS），再到被叫归属网络的 I-CSCF、S-CSCF、P-CSCF，最后到被叫 UE；**媒体（RTP）**则在两个 UE 之间经 IP 网络传输，通常还会经过 P-CSCF 所控制的接入侧 SBC 媒体面，以及 PGW/UPF。"
        ],
        flow: `sequenceDiagram
    participant UEA as UE-A
    participant PA as P-CSCF(A)
    participant SA as S-CSCF(A)
    participant SB as S-CSCF(B)
    participant PB as P-CSCF(B)
    participant UEB as UE-B
    UEA->>PA: INVITE（SDP Offer）
    PA->>SA: INVITE
    SA->>SB: INVITE（经 I-CSCF，省略）
    SB->>PB: INVITE
    PB->>UEB: INVITE
    UEB-->>UEA: 183 / 180 / 200 OK 沿原路返回
    Note over UEA,UEB: RTP 媒体：UE-A 与 UE-B 之间直接经 IP 网络（及 SBC 媒体面、PGW/UPF）传输，不经过 CSCF`,
        tip: "“单通”“无声”这类问题往往发生在媒体面（地址、端口、NAT、承载），而“打不通”“未接通就挂断”这类问题往往在信令面。先判断问题在哪一面，再选抓包点。"
      },
      {
        h: "IMS 与 EPC / 5GC 的协作",
        p: ["IMS 本身不管无线承载，它依靠分组核心网提供 IP 连接和 QoS。二者的协作点主要有四处："],
        table: {
          head: ["协作点", "EPC（4G）", "5GC（5G SA）"],
          rows: [
            ["IP 连接", "IMS APN 的 PDN 连接，默认承载 QCI 5 承载 SIP 信令", "IMS DNN 的 PDU 会话，5QI 5 的 QoS Flow 承载信令"],
            ["P-CSCF 发现", "PGW 在 PCO 中下发 P-CSCF 地址（见 3.1）", "SMF 在 PCO 中下发 P-CSCF 地址"],
            ["媒体 QoS", "P-CSCF 经 Rx 通知 PCRF，PCRF 经 Gx 让 PGW 建 QCI 1（语音）/ QCI 2（视频）专用承载", "P-CSCF 经 N5 通知 PCF，PCF 经 N7 让 SMF 建 5QI 1 / 5QI 2 的 QoS Flow"],
            ["能力指示", "MME 在附着/TAU 中告诉 UE 是否支持 IMS VoPS", "AMF 在注册接受中指示 IMS VoPS 支持情况"]
          ]
        },
        after: ["这部分在 LTE 路线 5.2 已有概览，本路线阶段 3、阶段 4 会从 IMS 视角深入：注册前 PDN 怎么建，呼叫中承载何时建、建失败怎么办。"]
      },
      {
        h: "常见理解误区",
        p: [
          "关于 IMS 最常见的误区是把 IMS 等同于 VoLTE、以为媒体或补充业务经过 S-CSCF；实际上 S-CSCF 只处理信令并按 iFC 触发 AS，媒体从不经过任何 CSCF。"
        ],
        table: {
          head: ["误区", "正确理解"],
          rows: [
            ["“IMS 就是 VoLTE”", "VoLTE 是 IMS 在 LTE 接入下的语音业务；IMS 还服务 VoNR、VoWiFi、固网语音、RCS 等"],
            ["“RTP 经过 S-CSCF”", "S-CSCF 只处理信令，媒体从不经过任何 CSCF"],
            ["“P-CSCF 一定在归属网络”", "取决于漫游架构：LBO 时 P-CSCF 在拜访网络，S8HR 时在归属网络（见 5.3）"],
            ["“业务都在 S-CSCF 里”", "S-CSCF 只负责按 iFC 触发，补充业务逻辑在 TAS 等 AS 中"],
            ["“HSS 和 HLR 是两个不相干的库”", "现网常见 HSS 与 HLR 合设或融合部署（因厂家而异），同一用户的 CS 与 IMS 签约在一起"]
          ]
        }
      }
    ]
  },

  // ───────────── 0.3 IMS 标识 ─────────────
  "ims-ids": {
    sections: [
      {
        h: "为什么 IMS 需要两类用户标识？",
        p: [
          "IMS 沿用电路域 IMSI / MSISDN 的“私有 / 公有”二分法：用 **IMPI** 做鉴权、注册的账号，用 **IMPU** 做可被呼叫、用于 SIP 路由的地址，一个 IMPI 可关联多个 IMPU。",
          "电路域里，IMSI 用于鉴权和内部寻址，MSISDN 是对外号码；IMS 的做法更灵活：",
          "**IMPI（IMS Private User Identity，私有用户标识）** 是用户在网络里的“账号”，用于注册时的鉴权、授权和计费关联，不用于路由；**IMPU（IMS Public User Identity，公有用户标识）** 是对外可见、可被呼叫的“地址”，用于 SIP 请求的路由。"
        ],
        table: {
          head: ["对比项", "IMPI", "IMPU"],
          rows: [
            ["格式", "NAI：username@realm", "SIP URI 或 Tel URI"],
            ["示例（虚构）", "460001234567890@ims.mnc000.mcc460.3gppnetwork.org", "sip:+8613900001234@ims.mnc000.mcc460.3gppnetwork.org、tel:+8613900001234"],
            ["用途", "鉴权、注册、计费关联", "路由、寻址、显示号码"],
            ["出现在 SIP 的哪里", "REGISTER 的 Authorization 头 username 参数", "From、To、Request-URI、P-Asserted-Identity 等"],
            ["数量", "每张卡通常一个", "一个 IMPI 可关联多个 IMPU"],
            ["存储", "ISIM（EF IMPI）或由 USIM 推导；网络侧在 HSS", "ISIM（EF IMPU）或推导；网络侧在 HSS"]
          ]
        },
        tip: "抓包看注册时，Authorization 头里的 username 是 IMPI，From/To 里的是 IMPU。两者用户部分有时看起来都像 IMSI，但含义不同，不要混淆。"
      },
      {
        h: "ISIM 与 USIM 推导",
        p: [
          "终端只有 USIM 时，IMS 标识由 IMSI 推导：先用 IMSI 中的 MCC、MNC 构造归属网络域名，再生成临时 IMPI 和临时 IMPU（TS 23.003）。",
          "理想情况下，IMS 标识存放在卡上的 **ISIM** 应用中。但大量终端只有 **USIM**，此时按以下步骤推导出**临时**标识："
        ],
        steps: [
          "取 IMSI 的 MCC 和 MNC。MNC 若只有两位，前面补 0 成三位。示例 IMSI 460001234567890：MCC=460，MNC=00 → 000。",
          "构造**归属网络域名**：ims.mnc000.mcc460.3gppnetwork.org。",
          "构造**临时 IMPI**：IMSI@归属域名，即 460001234567890@ims.mnc000.mcc460.3gppnetwork.org。",
          "构造**临时 IMPU**：sip:IMSI@归属域名，即 sip:460001234567890@ims.mnc000.mcc460.3gppnetwork.org。",
          "UE 用临时 IMPU 发起注册；网络在 200 OK 的 P-Associated-URI 中下发该用户真正可用的 IMPU 列表（通常含一个带号码的 SIP URI 和一个 Tel URI）。"
        ],
        after: [
          "临时 IMPU 暴露了 IMSI，因此通常在 HSS 中被标为 **barred（禁止用于通信）**：它只能用于注册、订阅注册状态，不能出现在会话的 P-Asserted-Identity 里。UE 发起呼叫时应使用隐式注册集中的非 barred IMPU。",
          "注意 MNC 位数的判断依赖运营商配置（IMSI 本身不携带 MNC 长度信息），终端从 USIM 的相关文件中获知 MNC 长度。"
        ]
      },
      {
        h: "IMPI、IMPU 与 Service Profile 的关系",
        p: ["在 HSS 的 IMS 签约中，一个 IMPI 可关联多个 IMPU，每个 IMPU 只对应一个 **Service Profile**，其中的 iFC 决定该 IMPU 的请求要触发哪些 AS。", "HSS 中一个用户的 IMS 签约（IMS Subscription）结构如下："],
        list: [
          "一个 IMS Subscription 包含**一个或多个 IMPI**（例如一号多终端时可能每个设备一个 IMPI，具体看运营商方案）。",
          "每个 IMPI 关联**一个或多个 IMPU**；一个 IMPU 也可以被多个 IMPI 共享（**共享公有标识**），这样同一号码可以在多个设备上注册。",
          "每个 IMPU 关联**唯一一个 Service Profile**；一个 Service Profile 可以被多个 IMPU 共用。",
          "Service Profile 中包含 **iFC（初始过滤准则）** 等业务数据，决定该 IMPU 的请求要触发哪些 AS（见 2.3）。"
        ],
        table: {
          head: ["概念", "含义", "实际影响"],
          rows: [
            ["隐式注册集（IRS）", "一组 IMPU 绑定在一起，注册其中一个即全部注册", "UE 只注册临时 IMPU，就能用号码 SIP URI 和 Tel URI 收发呼叫"],
            ["默认 IMPU", "隐式注册集中的第一个（P-Associated-URI 列表首个）", "UE 未指定时常用作主叫标识"],
            ["Service Profile", "IMPU 的业务签约（含 iFC）", "同一隐式注册集内的 IMPU 可以有不同 Service Profile"],
            ["barred IMPU", "只用于注册，不用于通信", "临时 IMPU 的常见状态"]
          ]
        }
      },
      {
        h: "SIP URI 与 Tel URI 有什么区别？",
        p: ["**IMPU** 有 SIP URI 和 Tel URI 两种书写形式：Tel URI 只有号码、没有域名，无法直接用 DNS 路由，S-CSCF 通常先做 ENUM 查询把它转成 SIP URI。", "现网两者都会出现："],
        table: {
          head: ["形式", "示例（虚构号码）", "说明"],
          rows: [
            ["SIP URI（号码型）", "sip:+8613900001234@ims.mnc000.mcc460.3gppnetwork.org;user=phone", "user=phone 表示用户部分是电话号码，可按号码路由"],
            ["SIP URI（名称型）", "sip:alice@example.com", "互联网风格地址，IMS 中较少作为号码使用"],
            ["Tel URI（全局号码）", "tel:+8613900001234", "E.164 全局号码，带 + 和国家码"],
            ["Tel URI（本地号码）", "tel:12345;phone-context=example.com", "非全局号码必须带 phone-context 指明号码的适用范围"]
          ]
        },
        after: [
          "Tel URI 本身没有域名，无法直接用 DNS 路由。S-CSCF 遇到 Tel URI 被叫时，通常先做 **ENUM** 查询（把号码转成 SIP URI，判断是否为 IMS 用户），查不到则交给 BGCF 送往电路域 / PSTN（见 5.2）。",
          "用户拨的号码往往不是全局格式（例如不带国家码），UE 或 S-CSCF 需要做号码规整。号码规整规则因运营商而异，是现网“号码格式不对导致呼不通”的常见根源。"
        ],
        tip: "看 INVITE 的 Request-URI：主叫 UE 发出的常是 tel:+86... 或 sip:+86...;user=phone，到被叫侧 S-CSCF 往往已被替换为被叫的注册地址（Contact）。跟踪 Request-URI 的变化是理解路由的好方法（见 1.2）。"
      },
      {
        h: "实例 ID 与 GRUU",
        p: [
          "**GRUU（RFC 5627）** 是注册服务器为“IMPU + 设备实例 ID”分配的 URI，用来精确路由到同一号码下的某一台设备，分公共 GRUU 和临时 GRUU 两种。",
          "一个 IMPU 可以同时在多个设备（手机、手表、平板）上注册。AOR（Address of Record，即 IMPU）指向的是“这个用户”，而有时需要精确地指向“这个用户的某一台设备”，于是有了：",
          "**实例 ID（+sip.instance）**：UE 在注册的 Contact 中携带一个全局唯一、长期不变的设备标识。3GPP 终端常用基于 IMEI 的 URN（如 urn:gsma:imei:... 格式），没有 IMEI 时可用 UUID。",
          "**GRUU（Globally Routable UA URI，RFC 5627）**：注册服务器为“IMPU + 实例”分配的 URI，任何人用它都能路由到那一台设备。"
        ],
        table: {
          head: ["类型", "示例（虚构）", "特点"],
          rows: [
            ["公共 GRUU（pub-gruu）", "sip:+8613900001234@ims.mnc000.mcc460.3gppnetwork.org;gr=urn:gsma:imei:35000000-000001-0", "由 AOR 加 gr 参数构成，暴露 IMPU，长期有效"],
            ["临时 GRUU（temp-gruu）", "sip:tgruu.7hs0v2k1@ims.mnc000.mcc460.3gppnetwork.org;gr", "不暴露 IMPU，可用于隐私场景，有效期通常与注册相关"]
          ]
        },
        after: ["GRUU 在 IMS 中的典型用途：会话转移（如 eSRVCC、呼叫转接时指向某个设备）、会议、在 Contact 中给出可被回呼的地址。UE 需在注册时声明支持 gruu（Supported: gruu），网络在 200 OK 中回带。"]
      },
      {
        h: "其他标识：PSI、IMEI、Charging ID",
        p: [
          "除 IMPI、IMPU 外，IMS 还用 **PSI** 标识业务、用 IMEI / 实例 ID 标识设备、用 **ICID** 和 **IOI** 做会话级和网间的计费关联。"
        ],
        table: {
          head: ["标识", "是什么", "例子 / 场景"],
          rows: [
            ["PSI（Public Service Identity）", "标识一个业务而不是用户，如会议工厂、群组", "sip:conference-factory@ims.example.com；请求按 PSI 路由到托管该业务的 AS"],
            ["通配 IMPU / 通配 PSI", "用正则表达式表示一批标识", "企业号段、批量会议室"],
            ["IMEI / 实例 ID", "设备标识", "紧急呼叫、GRUU、设备级业务"],
            ["ICID（IMS Charging Identifier）", "一次会话的计费关联标识", "携带在 P-Charging-Vector 头中（见 1.4）"],
            ["IOI（Inter Operator Identifier）", "标识运营商网络", "网间计费关联，同样在 P-Charging-Vector 中"]
          ]
        },
        tip: "排查“号码显示不对”“主叫号码异常”时，要分清显示的号码来自哪个头域：From 是用户自报、可伪造；P-Asserted-Identity 是网络认证过的身份（见 1.4）。"
      }
    ]
  }
});
