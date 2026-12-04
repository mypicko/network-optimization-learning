// IMS 与语音学习路径数据（由 tools/ims-parts/build.cjs 从各阶段编写稿合成，改内容请改 tools/ims-parts/ 后重新生成）
// 结构同 data/pathways/5g.js：pathway → stages（阶段）→ modules（模块）；xref 为跨路线互链
window.PATHWAYS = window.PATHWAYS || {};

window.PATHWAYS["ims"] = {
  "id": "ims",
  "title": "IMS 与语音",
  "subtitle": "从 SIP / SDP 协议到 IMS 核心网、注册鉴权、VoLTE / VoNR 呼叫与语音质量优化，面向一线从业者的移动语音系统化路径",
  "audience": "核心网 / 无线 / 网优工程师，以及负责 VoLTE、VoNR 语音业务的通信从业者",
  "version": "以 3GPP R8–R17 与 GSMA IR.92 / NG.114 为主线",
  "stages": [
    {
      "id": "I0",
      "title": "语音业务与 IMS 总览",
      "summary": "先弄清语音为什么从电路域走到全 IP、IMS 为什么要这样分层设计，再把 IMS 里最容易混淆的各类标识（IMPI / IMPU / Tel URI / GRUU）一次理清，为后面的 SIP 与信令分析打底。",
      "modules": [
        {
          "id": "ims-history",
          "title": "从电路域语音到全 IP 语音",
          "hours": 3,
          "goals": [
            "说清 2G/3G 电路域语音、R4 软交换、CSFB、VoLTE、VoNR 各自的定位和先后关系",
            "解释运营商为什么要把语音迁到 IMS 上，以及 2G/3G 退网对语音方案的影响",
            "理解 3GPP（IMS 架构）、IETF（SIP/SDP/RTP）、GSMA（IR.92 等 Profile）三方在 VoLTE 中的分工",
            "对比电路域语音与 IMS 语音在承载、编码、信令、业务提供方式上的差异"
          ],
          "concepts": [
            "电路交换与分组交换",
            "TDM 64 kbit/s 与 ISUP 信令",
            "R4 软交换（MSC Server + MGW）",
            "3GPP R5 引入 IMS",
            "CSFB 与 SVLTE",
            "VoLTE / VoNR / VoWiFi",
            "GSMA IR.92 / NG.114 Profile",
            "IMS 集中业务（ICS）",
            "2G/3G 退网"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "IMS 总体架构（R5 起）"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 终端与网络的 IMS Profile"
            },
            {
              "id": "GSMA NG.114",
              "note": "5G 语音（VoNR 等）的 IMS Profile"
            },
            {
              "id": "TS 23.292",
              "note": "IMS 集中业务（ICS）"
            }
          ],
          "quiz": [
            {
              "q": "LTE 网络本身没有电路域，运营商先后用过哪几种语音方案？各自的代价是什么？",
              "a": "早期有双待机终端（如 SVLTE，一个射频驻留 LTE、一个驻留 2G/3G）和 CSFB（打电话时回落到 2G/3G）。前者终端成本和耗电高，后者接续时延长、通话期间数据降速。最终方案是 VoLTE，语音作为 IMS 业务直接跑在 LTE 分组承载上，代价是要建设 IMS、PCC，并做好 SRVCC 等覆盖补充。"
            },
            {
              "q": "为什么说 IMS 不只是“给 LTE 打电话用的”？",
              "a": "IMS 设计目标是与接入无关的多媒体会话控制平台：同一套 CSCF、HSS、AS 可以服务 LTE、NR、WiFi、固网宽带等多种接入；业务逻辑放在 AS 里，可承载语音、视频、短信、RCS 消息、会议等。VoLTE 只是 IMS 在 LTE 接入下的一种典型业务形态。"
            },
            {
              "q": "2G/3G 退网为什么会倒逼 VoLTE / VoNR 的普及？",
              "a": "电路域语音依赖 2G/3G 无线网和 MSC。退网后 CSFB 和 SRVCC 都失去回落目标，语音只能依赖 IMS 在 4G/5G 上提供；同时，不支持 VoLTE 的老终端将无法通话，所以运营商需要推动终端、网络两侧的 VoLTE / VoNR 能力和覆盖质量。"
            }
          ],
          "practice": "画一张时间轴，把 GSM 电路域语音、R4 软交换、3GPP R5 IMS、CSFB、VoLTE（IR.92）、VoWiFi、VoNR 按出现先后排好，并在每个节点旁写一句“它解决了什么问题、留下了什么问题”。可参考 3GPP 官网公开的各 Release 概述。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-csfb",
              "note": "4G 早期语音方案 CSFB"
            }
          ]
        },
        {
          "id": "ims-overview",
          "title": "IMS 架构总览与设计思想",
          "hours": 4,
          "goals": [
            "画出 IMS 分层架构图，说出接入层、控制层、业务层、媒体/互通层各有哪些网元",
            "说出 Gm、Mw、Cx、ISC、Sh、Rx、Mg、Mr 等主要参考点连接的网元和所用协议",
            "理解“控制与承载分离”“业务与控制分离”“归属网络控制”“接入无关”等设计思想",
            "区分 IMS 中的信令路径和媒体路径，知道一次 VoLTE 呼叫两者分别经过哪些节点"
          ],
          "concepts": [
            "分层架构（接入 / 控制 / 业务 / 媒体）",
            "CSCF 三兄弟（P / I / S）",
            "HSS 与 SLF",
            "AS（TAS / SCC AS / IP-SM-GW）",
            "MGCF / IM-MGW / BGCF / MRF",
            "参考点 Gm / Mw / Cx / ISC / Sh / Rx",
            "信令与媒体分离",
            "归属网络控制",
            "SIP / Diameter / RTP / H.248"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "IMS 架构、功能实体与参考点"
            },
            {
              "id": "TS 23.002",
              "note": "3GPP 网络架构与参考点总表"
            },
            {
              "id": "TS 24.229",
              "note": "IMS 中基于 SIP / SDP 的呼叫控制"
            }
          ],
          "flow": "sequenceDiagram\n    participant UEA as UE-A\n    participant PA as P-CSCF(A)\n    participant SA as S-CSCF(A)\n    participant TAS as TAS\n    participant IC as I-CSCF(B)\n    participant HSS\n    participant SB as S-CSCF(B)\n    participant PB as P-CSCF(B)\n    participant UEB as UE-B\n    UEA->>PA: INVITE（Gm）\n    PA->>SA: INVITE（Mw）\n    SA->>TAS: INVITE（ISC，主叫业务）\n    TAS->>SA: INVITE\n    SA->>IC: INVITE（Mw）\n    IC->>HSS: LIR（Cx，查被叫 S-CSCF）\n    HSS->>IC: LIA\n    IC->>SB: INVITE\n    SB->>PB: INVITE（被叫业务触发略）\n    PB->>UEB: INVITE（Gm）\n    Note over UEA,UEB: SIP 信令经各 CSCF 逐跳传递，RTP 媒体在两端之间直接（或经 SBC / 接入网关）传输",
          "quiz": [
            {
              "q": "IMS 的“控制与承载分离”和“业务与控制分离”分别指什么？好处是什么？",
              "a": "控制与承载分离：SIP 信令走 CSCF，RTP 媒体不经过 CSCF，而是由 IP 网络直接承载，互通时媒体由 IM-MGW 处理、受 MGCF 控制。业务与控制分离：CSCF 只做会话控制和路由，补充业务等逻辑放在 AS，S-CSCF 按 iFC 把请求交给 AS。好处是网元可以独立扩容，新业务只需新增或升级 AS，不必改动核心控制。"
            },
            {
              "q": "用户漫游到外地网络时，哪个 CSCF 一定在归属网络？为什么这样设计？",
              "a": "S-CSCF 一定在归属网络（P-CSCF 可以在拜访网络，也可以在归属网络，取决于漫游架构）。S-CSCF 持有用户签约和 iFC、执行业务触发，放在归属网络可以保证用户在任何地方都获得归属运营商一致的业务和计费控制，这就是“归属网络控制”原则。"
            },
            {
              "q": "VoLTE 用户主叫时，IMS 侧与 EPC 侧是通过什么接口协作建立语音专用承载的？",
              "a": "P-CSCF 从 SDP 中提取媒体信息，经 Rx 接口（Diameter）发给 PCRF；PCRF 生成策略后经 Gx 下发给 PGW，PGW 发起 QCI 1 专用承载建立。5GC 中对应的是 P-CSCF 经 N5 与 PCF 交互，再由 SMF 建立 5QI 1 的 QoS Flow。"
            }
          ],
          "practice": "在一张 A4 纸上默画 IMS 架构图：至少包含 UE、P-CSCF、I-CSCF、S-CSCF、HSS、TAS、MRF、BGCF、MGCF、IM-MGW、PCRF、PGW，并在连线上标出参考点名称和协议（SIP / Diameter / H.248 / RTP）。画完后对照 TS 23.228 的架构图自查。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-volte",
              "note": "VoLTE 端到端概览"
            },
            {
              "t": "5g",
              "m": "s5-voice",
              "note": "5G 语音方案"
            }
          ]
        },
        {
          "id": "ims-ids",
          "title": "IMS 标识：IMPI / IMPU / Tel URI / GRUU",
          "hours": 3,
          "goals": [
            "区分 IMPI 与 IMPU 的用途、格式和存放位置，说清二者的对应关系",
            "能写出由 IMSI 推导出的临时 IMPI / IMPU 和归属网络域名",
            "理解隐式注册集、Service Profile 与 IMPU 的关系",
            "知道 SIP URI、Tel URI、GRUU、实例 ID（+sip.instance）、PSI 各自在什么场合出现"
          ],
          "concepts": [
            "IMPI（私有用户标识，NAI 格式）",
            "IMPU（公有用户标识，SIP URI / Tel URI）",
            "ISIM 与 USIM 推导标识",
            "归属网络域名 ims.mncXXX.mccYYY.3gppnetwork.org",
            "隐式注册集（IRS）",
            "Service Profile 与 iFC",
            "Tel URI 与 user=phone",
            "GRUU（pub-gruu / temp-gruu）",
            "PSI 公共业务标识"
          ],
          "specs": [
            {
              "id": "TS 23.003",
              "note": "编号、寻址与标识（IMPI/IMPU 推导、域名格式）"
            },
            {
              "id": "TS 23.228",
              "note": "IMS 标识及其关系"
            },
            {
              "id": "RFC 5627",
              "note": "GRUU 全局可路由 UA URI"
            },
            {
              "id": "RFC 3966",
              "note": "tel URI"
            }
          ],
          "quiz": [
            {
              "q": "IMPI 和 IMPU 各用来做什么？能否用 IMPI 来呼叫一个用户？",
              "a": "IMPI 是私有标识，用于注册时的鉴权、授权和计费关联，相当于“账号”，只在 UE、S-CSCF、HSS 之间使用；IMPU 是公有标识，用于会话路由和对外寻址，相当于“号码/地址”。IMPI 不用于路由，不能作为被叫地址来呼叫用户。"
            },
            {
              "q": "某终端只有 USIM 没有 ISIM，IMSI 为 460001234567890，它的临时 IMPI、临时 IMPU 和归属域名分别是什么？临时 IMPU 有什么限制？",
              "a": "归属域名为 ims.mnc000.mcc460.3gppnetwork.org（MNC 不足三位时前补 0）；临时 IMPI 为 460001234567890@ims.mnc000.mcc460.3gppnetwork.org；临时 IMPU 为 sip:460001234567890@ims.mnc000.mcc460.3gppnetwork.org。临时 IMPU 通常被标记为禁止用于通信（barred），只用于注册，真正用于呼叫的 IMPU 由网络在隐式注册集里下发（200 OK 的 P-Associated-URI）。"
            },
            {
              "q": "同一个号码在手机和手表上同时注册时，网络怎么把请求准确送到其中一台设备？",
              "a": "两台设备注册同一个 IMPU，但 Contact 中的实例 ID（+sip.instance）不同，网络可以为每个实例分配 GRUU。对 AOR 的请求可以分叉到所有设备；对某个 GRUU 的请求只会路由到对应的那个实例，例如在会话转移或回呼时使用。"
            }
          ],
          "practice": "用自己编造的 IMSI（如 460009876543210）写出临时 IMPI、临时 IMPU、归属网络域名，再编一组隐式注册集（一个 SIP URI、一个 Tel URI），说明哪一个会出现在注册 200 OK 的 P-Associated-URI 中。如有条件，可在 Wireshark 打开公开的 VoLTE 注册示例包，找到 Authorization 头里的 username 和 From/To 中的 IMPU。"
        }
      ]
    },
    {
      "id": "I1",
      "title": "SIP 与 SDP",
      "summary": "IMS 的“语言”是 SIP 和 SDP。本阶段从报文结构、事务和响应码讲起，再讲对话与路由、SDP Offer/Answer 编解码协商，最后讲 IMS 对 SIP 的专有扩展（P- 头、100rel、precondition），学完能读懂一份完整的 VoLTE 信令。",
      "modules": [
        {
          "id": "ims-sip",
          "title": "SIP 消息、事务与响应码",
          "hours": 5,
          "goals": [
            "能逐行读懂一条 SIP 请求和响应，说出起始行、必备头域和消息体的作用",
            "说清 INVITE、ACK、BYE、CANCEL、REGISTER、PRACK、UPDATE 等方法的用途",
            "理解 INVITE 事务与非 INVITE 事务的区别、重传与超时机制（T1、Timer B 等）",
            "熟记 1xx–6xx 常见响应码在 IMS 中的典型含义，能据此初步定界失败原因"
          ],
          "concepts": [
            "请求行与状态行",
            "Via / From / To / Call-ID / CSeq / Max-Forwards",
            "Contact 与 Content-Type",
            "UAC / UAS / 代理 / B2BUA",
            "事务与 branch 参数（z9hG4bK）",
            "INVITE 事务 / 非 INVITE 事务",
            "T1 / T2 / Timer B / Timer F",
            "1xx–6xx 响应码",
            "CANCEL 与 487"
          ],
          "specs": [
            {
              "id": "RFC 3261",
              "note": "SIP 基础协议：消息、事务、定时器、响应码"
            },
            {
              "id": "TS 24.229",
              "note": "IMS 中 SIP 的使用规则（含定时器取值建议）"
            },
            {
              "id": "RFC 3665",
              "note": "SIP 基本呼叫流程示例（参考）"
            }
          ],
          "quiz": [
            {
              "q": "SIP 请求中哪些头域是必须携带的？Call-ID 和 CSeq 各起什么作用？",
              "a": "RFC 3261 要求请求至少带 To、From、CSeq、Call-ID、Max-Forwards、Via（INVITE 还需 Contact）。Call-ID 全局唯一地标识一次呼叫（或一次注册关系），同一对话内所有消息 Call-ID 相同；CSeq 由序号和方法组成，用于对同一对话内的请求排序、匹配请求与响应，以及区分重传和新请求。"
            },
            {
              "q": "主叫在被叫振铃时挂机，信令上会出现哪些消息？",
              "a": "主叫发 CANCEL（与原 INVITE 的 Request-URI、Call-ID、CSeq 序号、Via branch 相同），对端对 CANCEL 回 200 OK，随后对原 INVITE 回 487 Request Terminated，主叫再对 487 回 ACK。CANCEL 只能取消尚未收到最终响应的 INVITE；若已收到 200 OK，就要用 BYE 结束。"
            },
            {
              "q": "为什么对 2xx 的 ACK 和对非 2xx 的 ACK 处理方式不同？",
              "a": "对非 2xx 最终响应的 ACK 属于原 INVITE 事务，逐跳由各有状态代理生成或吸收；对 2xx 的 ACK 是端到端的独立请求，由 UAC 沿对话路由直接发给 UAS，因为 2xx 可能来自分叉后的多个对端，且 2xx 的可靠传输由 UAS 重传 200 OK、UAC 回 ACK 来保证。"
            }
          ],
          "practice": "安装两个免费 SIP 软电话（如 Linphone），在同一局域网内用 IP 直拨，或注册到一个自建的开源 SIP 服务器，同时用 Wireshark 抓包（过滤 sip）。分别完成：正常接通后挂机、振铃时主叫挂断、被叫拒接三种场景，在 Flow Sequence 图里找出每条消息的 CSeq 和 Via branch，验证事务匹配规则。"
        },
        {
          "id": "ims-dialog",
          "title": "对话、路由与 Route / Record-Route",
          "hours": 4,
          "goals": [
            "说清对话（Dialog）的标识（Call-ID + 两端 tag），区分早期对话和确认对话",
            "理解初始请求与对话内请求的路由差别，掌握 Route、Record-Route、Via、Contact、Request-URI 各自的作用",
            "能推演 IMS 中 Path、Service-Route 如何让主被叫请求必然经过 P-CSCF 和 S-CSCF",
            "了解分叉（forking）、会话定时器（Session-Expires）和 re-INVITE / UPDATE 在对话维护中的作用"
          ],
          "concepts": [
            "对话标识：Call-ID + From tag + To tag",
            "早期对话与确认对话",
            "初始请求与对话内请求",
            "Request-URI 与 Contact（remote target）",
            "Route / Record-Route 与路由集",
            "松散路由（lr）",
            "Path 与 Service-Route",
            "分叉（forking）",
            "会话定时器（Session-Expires / Min-SE）"
          ],
          "specs": [
            {
              "id": "RFC 3261",
              "note": "对话、路由集、松散路由"
            },
            {
              "id": "RFC 3327",
              "note": "Path 头（注册时记录 P-CSCF 路径）"
            },
            {
              "id": "RFC 3608",
              "note": "Service-Route 头（注册时返回 S-CSCF 路由）"
            },
            {
              "id": "RFC 4028",
              "note": "SIP 会话定时器"
            }
          ],
          "flow": "sequenceDiagram\n    participant UE\n    participant P as P-CSCF\n    participant S as S-CSCF\n    participant B as 对端\n    UE->>P: INVITE（Route: P-CSCF, S-CSCF 预置路由）\n    P->>S: INVITE（P 加入 Record-Route）\n    S->>B: INVITE（S 加入 Record-Route）\n    B->>S: 200 OK（To 带 tag, 回带 Record-Route）\n    S->>P: 200 OK\n    P->>UE: 200 OK（UE 据 Record-Route 生成路由集）\n    UE->>P: ACK（对话内请求，按路由集路由）\n    P->>S: ACK\n    S->>B: ACK",
          "quiz": [
            {
              "q": "Via 和 Record-Route 都记录了经过的节点，二者有什么区别？",
              "a": "Via 记录的是“这个请求走过的路”，只用于把响应原路送回，作用范围是单个事务；Record-Route 由希望留在后续路径上的代理插入，用于为整个对话建立路由集，影响后续的对话内请求（ACK、BYE、re-INVITE 等）。没有插入 Record-Route 的代理，对话内请求就不再经过它。"
            },
            {
              "q": "UE 注册后发起呼叫，INVITE 为什么一定会经过自己的 S-CSCF？",
              "a": "注册时 S-CSCF 在 200 OK 中返回 Service-Route 头，UE 记下它。之后 UE 发初始请求时，把 P-CSCF 地址和 Service-Route 中的 S-CSCF 地址作为预置 Route 头放进请求（P-CSCF 也会检查或补正），请求便按松散路由依次经过 P-CSCF 和 S-CSCF，S-CSCF 据此执行主叫侧业务。"
            },
            {
              "q": "什么情况下一个 INVITE 会产生多个早期对话？UAC 应如何处理？",
              "a": "当 INVITE 被分叉（例如同一 IMPU 在多台设备注册）时，不同 UAS 各自回带不同 To tag 的 1xx，形成多个早期对话。UAC 要按 To tag 分别维护；最终通常只有一个 200 OK 被接受，其余早期对话随之终止。若收到多个 200 OK，UAC 需对每个都回 ACK，并对不想保留的用 BYE 结束。"
            }
          ],
          "practice": "在 Wireshark 中打开一个公开的 SIP 呼叫示例包（或自己用软电话经开源 SIP 代理抓一个），找出 INVITE、200 OK、ACK、BYE 中的 Request-URI、Route、Record-Route、Via、Contact，列一张表说明每个头域在每条消息中的值，并解释 BYE 为什么走这条路径。"
        },
        {
          "id": "ims-sdp",
          "title": "SDP 与 Offer/Answer 编解码协商",
          "hours": 4,
          "goals": [
            "能逐行读懂 VoLTE 中的 SDP，说出 v / o / s / c / t / m / b / a 各行含义",
            "掌握 Offer/Answer 模型的基本规则：谁提供、谁选择、媒体行数量与顺序、端口为 0 的含义",
            "知道 Offer/Answer 可以出现在哪些 SIP 消息组合中，理解 491 Request Pending 冲突",
            "看懂 AMR-WB、EVS、telephone-event 的 rtpmap / fmtp 参数，以及保持（hold）时的方向属性"
          ],
          "concepts": [
            "SDP 行结构与顺序",
            "c= 连接地址与 m= 媒体行",
            "静态 / 动态负载类型（96–127）",
            "rtpmap 与 fmtp",
            "b=AS / b=RS / b=RR 带宽",
            "ptime / maxptime",
            "sendrecv / sendonly / recvonly / inactive",
            "Offer/Answer 规则（RFC 3264）",
            "早期 Offer 与延迟 Offer"
          ],
          "specs": [
            {
              "id": "RFC 4566",
              "note": "SDP 会话描述协议（已被 RFC 8866 更新）"
            },
            {
              "id": "RFC 3264",
              "note": "SDP Offer/Answer 模型"
            },
            {
              "id": "TS 26.114",
              "note": "IMS 多媒体电话的媒体处理与 SDP 用法"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 的编解码与 SDP 要求"
            }
          ],
          "quiz": [
            {
              "q": "SDP Answer 中把某条 m= 行的端口设为 0 是什么意思？能否直接删掉这条 m= 行？",
              "a": "端口为 0 表示拒绝该媒体流。Answer 必须与 Offer 的 m= 行数量相同、顺序一致，不能删除，只能用端口 0 拒绝。例如视频呼叫被只支持语音的一方接听时，Answer 保留视频 m= 行但端口置 0。"
            },
            {
              "q": "VoLTE 呼叫保持时，SDP 会怎样变化？",
              "a": "保持方发起 re-INVITE（或 UPDATE），把媒体方向属性改为 a=sendonly（对方则在 Answer 中回 a=recvonly），双方都停止向对方发语音时可用 a=inactive。恢复通话时再协商回 a=sendrecv。保持期间可能由 TAS/MRF 向被保持方放音。"
            },
            {
              "q": "Offer/Answer 可以承载在哪些 SIP 消息组合中？",
              "a": "常见组合有：INVITE 带 Offer、可靠的 183 或 200 OK 带 Answer；INVITE 不带 SDP（延迟 Offer），200 OK 带 Offer、ACK 带 Answer；可靠的 1xx 带 Offer、PRACK 带 Answer；UPDATE 带 Offer、其 200 OK 带 Answer。同一对话同一时刻只能有一个未完成的 Offer，冲突时回 491 Request Pending。"
            }
          ],
          "practice": "自己编写一份 VoLTE 语音 Offer（AMR-WB 两种格式 + AMR-NB + telephone-event）和一份只选择 AMR-WB 带宽高效格式的 Answer，逐行注释含义。再用两个软电话设置不同的编解码优先级通话，抓包对比 INVITE 和 200 OK 中的 SDP，看最终选中了哪个编码。"
        },
        {
          "id": "ims-sip-ext",
          "title": "IMS 里的 SIP 扩展：P- 头、100rel、precondition",
          "hours": 4,
          "goals": [
            "说出 P-Asserted-Identity、P-Access-Network-Info、P-Charging-Vector、P-Associated-URI 等常见 P- 头的作用和由谁添加",
            "理解 Supported / Require / Proxy-Require 的扩展协商机制和 IMS 中常见的 option tag",
            "掌握 100rel（PRACK、RSeq、RAck）和 UPDATE 的用途",
            "能画出带 precondition（资源预留）的 VoLTE 呼叫建立信令，并读懂 a=curr / a=des / a=conf"
          ],
          "concepts": [
            "P-Asserted-Identity / P-Preferred-Identity",
            "P-Access-Network-Info",
            "P-Charging-Vector（icid）",
            "P-Associated-URI / P-Called-Party-ID",
            "Supported / Require 与 option tag",
            "100rel：PRACK / RSeq / RAck",
            "UPDATE 方法",
            "precondition：a=curr / a=des / a=conf",
            "Security-Client / Security-Server / Security-Verify"
          ],
          "specs": [
            {
              "id": "TS 24.229",
              "note": "IMS 中 SIP 扩展的使用规则"
            },
            {
              "id": "RFC 7315",
              "note": "3GPP 专用 P- 头（取代 RFC 3455）"
            },
            {
              "id": "RFC 3262 / RFC 3311",
              "note": "可靠临时响应（100rel）与 UPDATE 方法"
            },
            {
              "id": "RFC 3312 / RFC 4032",
              "note": "SIP 中的资源预留前提条件（precondition）"
            }
          ],
          "flow": "sequenceDiagram\n    participant A as UE-A\n    participant IMS as IMS 核心\n    participant B as UE-B\n    A->>IMS: INVITE（SDP Offer, des:qos mandatory, curr:qos none）\n    IMS->>B: INVITE\n    B->>IMS: 183 Session Progress（SDP Answer, Require: 100rel, precondition）\n    IMS->>A: 183\n    A->>B: PRACK\n    B->>A: 200 OK（PRACK）\n    Note over A,B: 双方各自完成本端专用承载建立\n    A->>B: UPDATE（curr:qos local sendrecv）\n    B->>A: 200 OK（UPDATE, 双方资源就绪）\n    B->>A: 180 Ringing\n    B->>A: 200 OK（INVITE）\n    A->>B: ACK",
          "quiz": [
            {
              "q": "P-Preferred-Identity 和 P-Asserted-Identity 有什么区别？分别由谁添加？",
              "a": "P-Preferred-Identity 由 UE 填写，表示“我希望用哪个 IMPU 作为身份”；P-CSCF 校验它属于该用户已注册的 IMPU 后，删除 P-Preferred-Identity 并插入 P-Asserted-Identity，表示网络认证过的身份。可信域内各节点据 P-Asserted-Identity 识别主叫，From 头只是用户自报的。"
            },
            {
              "q": "为什么 VoLTE 呼叫要用 precondition？不用会有什么问题？",
              "a": "precondition 让被叫在双方语音承载都建好之前不振铃。若不用，被叫可能先振铃并摘机，而此时某一侧专用承载还没建好或建失败，造成接通后无声、或振铃后才失败的“鬼振铃”。代价是信令多了 183/PRACK/UPDATE 往返，接续时延增加。是否启用因运营商而异。"
            },
            {
              "q": "183 Session Progress 携带 SDP Answer 时为什么必须可靠传输？",
              "a": "SDP Answer 决定了媒体参数，precondition 的状态协商也依赖它；普通 1xx 不重传、可能在 UDP 上丢失，丢了 UAC 就不知道协商结果。100rel 让 183 带 RSeq，由 UAS 按定时器重传直到收到携带 RAck 的 PRACK，从而保证可靠交付。"
            }
          ],
          "practice": "在一份公开的 VoLTE 呼叫示例流程（或 TS 24.229、IR.92 中的流程描述）里，依次找出：主叫 INVITE 中的 Supported 头、183 中的 Require 和 RSeq、PRACK 中的 RAck、UPDATE 中 a=curr 的变化，以及 P-Access-Network-Info 中的小区信息，自己画出一张带注释的时序图。"
        }
      ]
    },
    {
      "id": "I2",
      "title": "IMS 核心网元",
      "summary": "逐个拆开 IMS 里的关键网元：三种 CSCF 怎么分工、HSS 存了什么、业务如何经 iFC 触发到应用服务器、怎样与电路域互通，以及 SBC / IBCF / ATCF 这些“边界”网元各自守住哪道门。",
      "modules": [
        {
          "id": "ims-cscf",
          "title": "P-CSCF / I-CSCF / S-CSCF",
          "hours": 4,
          "goals": [
            "说清 P-CSCF、I-CSCF、S-CSCF 各自的职责、所在网络和对外接口",
            "能根据一条 SIP 消息的 Via / Route / Path / Service-Route 判断它经过了哪些 CSCF",
            "理解 S-CSCF 选择、P-CSCF 恢复等容灾机制的基本思路",
            "知道 E-CSCF、P-CSCF 与 PCRF / PCF 的配合关系"
          ],
          "concepts": [
            "P-CSCF：第一个 SIP 接触点",
            "I-CSCF：归属网入口与 S-CSCF 选择",
            "S-CSCF：注册服务器与业务触发点",
            "Path 与 Service-Route",
            "P-Asserted-Identity 与信任域",
            "Rx / N5 与 QoS 授权",
            "S-CSCF 能力集（Server-Capabilities）",
            "P-CSCF 恢复",
            "E-CSCF"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "IMS 架构与各 CSCF 功能定义"
            },
            {
              "id": "TS 24.229",
              "note": "各 CSCF 对 SIP 消息的处理规则"
            },
            {
              "id": "TS 23.380",
              "note": "IMS 恢复流程（P-CSCF / S-CSCF 故障后的恢复）"
            }
          ],
          "quiz": [
            {
              "q": "为什么 IMS 要把 CSCF 拆成 P、I、S 三种，而不是做成一个大网元？",
              "a": "三者所在位置和关注点不同：P-CSCF 贴近接入网，负责安全关联、压缩、QoS 授权和紧急呼叫识别，漫游时可以在拜访网；I-CSCF 是归属网对外的统一入口，负责查 HSS 选 S-CSCF；S-CSCF 保存注册状态并执行业务触发。拆开后可以独立扩容、漫游时分属不同网络，也便于隐藏归属网内部拓扑。"
            },
            {
              "q": "注册完成后，UE 发起的 INVITE 还会经过 I-CSCF 吗？为什么？",
              "a": "主叫 INVITE 一般不经过 I-CSCF。注册 200 OK 中的 Service-Route 告诉 UE 和 P-CSCF 后续请求直接路由到分配的 S-CSCF，P-CSCF 把它作为预置 Route 加在主叫请求上。I-CSCF 主要出现在注册和被叫方向（需要查 HSS 找被叫的 S-CSCF）。"
            },
            {
              "q": "P-Asserted-Identity 由谁插入？为什么 UE 自己填的身份不能直接被信任？",
              "a": "P-CSCF 根据注册时与 UE 建立的安全关联确认 UE 的身份，在请求中插入 P-Asserted-Identity（UE 可用 P-Preferred-Identity 表达偏好）。UE 自己写的 From 头可以任意填写，只有在信任域内由网络断言的身份才可用于计费、来电显示和业务判断。"
            }
          ],
          "practice": "用 Wireshark 打开一份公开的 VoLTE / IMS 示例抓包（或用 Linphone 连接任意免费 SIP 服务自己抓一份 REGISTER），逐条记下 Via、Route、Record-Route、Path、Service-Route 头，画出消息经过的节点链，并标出哪个节点扮演 P-CSCF 角色。"
        },
        {
          "id": "ims-hss",
          "title": "HSS 与 Cx / Sh 接口",
          "hours": 3,
          "goals": [
            "说出 HSS 中 IMS 签约数据的组织结构（IMPI、IMPU、业务配置、iFC）",
            "能对应注册与呼叫流程，讲出 UAR / MAR / SAR / LIR 各在什么时机出现",
            "理解 Sh 接口让应用服务器读写用户数据、订阅变化的用途",
            "会根据 Cx 的结果码初步判断注册失败原因"
          ],
          "concepts": [
            "IMS 签约：IMPI / IMPU / Service Profile",
            "隐式注册集（Implicit Registration Set）",
            "Cx：UAR / MAR / SAR / LIR / RTR / PPR",
            "Sh：UDR / PUR / SNR / PNR",
            "Server-Assignment-Type",
            "SLF 与多 HSS 部署",
            "Diameter 结果码与 Experimental-Result",
            "透明数据（Repository Data）"
          ],
          "specs": [
            {
              "id": "TS 29.228",
              "note": "Cx / Dx 接口的信令流程与信息元素"
            },
            {
              "id": "TS 29.229",
              "note": "Cx / Dx 的 Diameter 协议细节"
            },
            {
              "id": "TS 29.328",
              "note": "Sh 接口信令流程与可访问的数据"
            },
            {
              "id": "TS 29.329",
              "note": "Sh 的 Diameter 协议细节"
            }
          ],
          "quiz": [
            {
              "q": "一次完整的 IMS 初始注册，HSS 至少会收到哪些 Cx 请求？各自的作用是什么？",
              "a": "I-CSCF 发 UAR（两次 REGISTER 各一次），用于确认用户可注册并获得已分配的 S-CSCF 名称或能力集；S-CSCF 发 MAR 拉取鉴权向量；鉴权成功后 S-CSCF 发 SAR，登记自己为服务该用户的 S-CSCF 并下载用户的业务配置（含 iFC）。"
            },
            {
              "q": "Cx 和 Sh 都连 HSS，它们的使用者和用途有什么区别？",
              "a": "Cx 的使用者是 I-CSCF 和 S-CSCF，服务于注册、鉴权、寻址和业务配置下载；Sh 的使用者是应用服务器（如 TAS），用于读取用户数据（如注册状态、所在 S-CSCF、MSISDN）、写入业务透明数据，并订阅数据变化通知。"
            },
            {
              "q": "为什么同一个隐式注册集里的 IMPU 要“一起注册、一起注销”？",
              "a": "隐式注册集里的 IMPU 在 HSS 中被绑定为一组，任一个被注册，其余的同时进入注册状态，S-CSCF 会在 200 OK 的 P-Associated-URI 和 reg 事件中告诉 UE 全部身份。典型例子是 SIP URI 与 Tel URI 两种形式的同一个号码，必须同时可达，否则用 Tel URI 呼入时会找不到用户。"
            }
          ],
          "practice": "在一份公开 IMS 抓包或厂商无关的 Diameter 示例中过滤 diameter.cmd.code，找出 300–305 号命令，列表记录每条消息的 Session-Id、User-Name、Public-Identity 和 Result-Code / Experimental-Result-Code，并对照讲解说明它在注册流程中的位置。"
        },
        {
          "id": "ims-as",
          "title": "应用服务器与 iFC 触发",
          "hours": 4,
          "goals": [
            "说出 TAS、SCC AS、IM-SSF 等应用服务器的定位，以及 AS 在 SIP 中的五种工作方式",
            "能读懂一条 iFC：优先级、触发点、目标 AS、缺省处理",
            "理解 S-CSCF 如何按优先级逐条评估 iFC 并把请求“绕”到 AS 再回来",
            "能分析“业务不生效”类问题时先查 iFC、再查 AS"
          ],
          "concepts": [
            "ISC 接口",
            "TAS / MMTel AS、SCC AS、IM-SSF",
            "AS 角色：终结 UA、重定向、代理、发起 UA、B2BUA",
            "iFC：Priority / TriggerPoint / ApplicationServer",
            "SPT 与 SessionCase",
            "DefaultHandling",
            "ODI（原始对话标识）",
            "共享 iFC（Shared iFC）",
            "第三方注册"
          ],
          "specs": [
            {
              "id": "TS 23.218",
              "note": "IMS 会话处理与 iFC 评估模型"
            },
            {
              "id": "TS 29.228",
              "note": "iFC 的数据结构（附录中的 XML 定义）"
            },
            {
              "id": "TS 24.229",
              "note": "S-CSCF 与 AS 之间 ISC 上的 SIP 处理"
            },
            {
              "id": "TS 24.173",
              "note": "MMTel 业务与 TAS 相关行为"
            }
          ],
          "quiz": [
            {
              "q": "iFC 存在哪里、由谁执行？UE 能否修改？",
              "a": "iFC 作为用户业务配置的一部分存放在 HSS，注册时经 Cx 的 SAR/SAA 下载到 S-CSCF，由 S-CSCF 对初始请求逐条评估执行。UE 看不到也不能修改 iFC，业务开通/关闭由运营商改签约数据完成。"
            },
            {
              "q": "DefaultHandling 设为 SESSION_CONTINUED 和 SESSION_TERMINATED 有什么区别？各适合什么业务？",
              "a": "当 S-CSCF 联系不上该 AS（超时或错误）时，SESSION_CONTINUED 表示跳过这个 AS 继续评估下一条 iFC，呼叫照常进行，适合补充业务、彩铃等“有最好、没有也能打”的业务；SESSION_TERMINATED 表示直接终止会话，适合预付费计费、业务控制等“不经过就不能放行”的业务。"
            },
            {
              "q": "为什么 TAS 通常以 B2BUA 方式工作，而不是纯代理？",
              "a": "很多 MMTel 补充业务需要 TAS 主动改变会话：呼叫前转要改目标、呼叫等待和保持要修改 SDP、会议要拆分合并会话。B2BUA 把一条呼叫拆成两段独立对话，可以自由修改头域、生成新请求；纯代理只能转发和少量修改，无法实现这些逻辑。"
            }
          ],
          "practice": "用文字或表格为一位示例用户设计 3 条 iFC：主叫 INVITE 触发 TAS、被叫已注册 INVITE 触发 TAS、REGISTER 触发第三方注册到 TAS。为每条写出 Priority、SessionCase、Method 条件和 DefaultHandling，并说明优先级排列的理由。"
        },
        {
          "id": "ims-mgw",
          "title": "互通网元：MGCF / IM-MGW / BGCF / MRF",
          "hours": 4,
          "goals": [
            "说清 IMS 呼叫 CS / PSTN 时 BGCF、MGCF、IM-MGW 的分工与接口",
            "理解 SIP 与 ISUP / BICC 互通的信令映射和媒体转换原理",
            "知道 MRFC / MRFP 在放音、会议、收号中的作用",
            "能判断一次“打固话失败”应先看哪个互通环节"
          ],
          "concepts": [
            "BGCF：出局网络选择",
            "MGCF：SIP 与 ISUP / BICC 互通",
            "IM-MGW：媒体面转换与编解码转换",
            "Mn 接口与 H.248",
            "Mi / Mj / Mk / Mg 接口",
            "MRFC / MRFP 与 Mp 接口",
            "MRB 媒体资源代理",
            "ENUM / 号码分析与出局判断"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "BGCF、MGCF、IM-MGW、MRF 的功能与参考点"
            },
            {
              "id": "TS 29.163",
              "note": "IMS 与 CS 网络（ISUP / BICC）的互通"
            },
            {
              "id": "TS 29.332",
              "note": "Mn 接口（MGCF–IM-MGW）H.248 规范"
            },
            {
              "id": "TS 23.218",
              "note": "MRFC 相关的会话处理"
            }
          ],
          "quiz": [
            {
              "q": "S-CSCF 什么时候会把呼叫交给 BGCF？",
              "a": "当被叫号码经号码分析 / ENUM 查询后判定不是 IMS 用户（例如 ENUM 查不到对应 SIP URI，或是固话、他网 CS 号码），需要出局到 CS / PSTN 时，S-CSCF 把请求路由到 BGCF，由 BGCF 决定在本网哪个 MGCF 出局，或转给另一个网络的 BGCF。"
            },
            {
              "q": "MGCF 和 IM-MGW 为什么要分开？",
              "a": "这是控制与承载分离：MGCF 只处理信令（SIP 与 ISUP/BICC 转换），通过 H.248（Mn 接口）控制 IM-MGW；IM-MGW 处理媒体（RTP 与 TDM 或 IuCS/Nb 承载转换、编解码转换、回声消除等）。分开后信令和媒体可独立扩容、分设在不同地点。"
            },
            {
              "q": "VoLTE 用户加入三方会议时，MRF 起什么作用？",
              "a": "TAS（会议 AS）作为业务控制者，通过 SIP 让 MRFC 分配会议资源，MRFC 再经 H.248（Mp 接口）控制 MRFP 完成混音。各方的媒体流都汇聚到 MRFP，由 MRFP 混合后再分发给每个参与方。"
            }
          ],
          "practice": "画一张“VoLTE 用户拨打固定电话”的端到端示意图，标出 UE、P-CSCF、S-CSCF、BGCF、MGCF、IM-MGW、PSTN 交换机，以及每段使用的协议（SIP、ISUP、H.248、RTP、TDM），再写出被叫忙时 ISUP 释放原因如何映射回 SIP 响应码。"
        },
        {
          "id": "ims-sbc",
          "title": "SBC、IBCF 与 ATCF / ATGW",
          "hours": 3,
          "goals": [
            "说清“SBC”这个工程叫法与 3GPP 标准网元（P-CSCF / IMS-AGW、IBCF / TrGW）的对应关系",
            "掌握接入侧 SBC 的核心功能：NAT 穿越、媒体锚定、拓扑隐藏、安全防护",
            "理解 ATCF / ATGW 在 eSRVCC 中锚定会话与媒体的作用",
            "知道网间互通（Inter-IMS NNI）在边界上要做哪些处理"
          ],
          "concepts": [
            "接入 SBC = P-CSCF + IMS-ALG / IMS-AGW",
            "互通 SBC = IBCF + TrGW",
            "Iq / Ix 接口（H.248）",
            "NAT 穿越与媒体锚定",
            "拓扑隐藏",
            "信令规整（SIP 互通适配）",
            "ATCF / ATGW 与 STN-SR",
            "Inter-IMS NNI"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "IBCF、TrGW 等边界功能定义"
            },
            {
              "id": "TS 23.334",
              "note": "IMS-ALG 与 IMS-AGW 及 Iq 接口"
            },
            {
              "id": "TS 29.165",
              "note": "IMS 网间互通（Inter-IMS NNI）"
            },
            {
              "id": "TS 23.237",
              "note": "IMS 业务连续性，含 ATCF / ATGW"
            }
          ],
          "quiz": [
            {
              "q": "现网说的“SBC”在 3GPP 里对应什么？",
              "a": "SBC 是业界产品叫法，不是 3GPP 网元名。接入侧 SBC 通常集成了 P-CSCF 与 IMS-ALG（信令面）以及 IMS-AGW（媒体面）；网间互通侧 SBC 通常集成 IBCF（信令面）和 TrGW（媒体面）。很多厂家还把 ATCF / ATGW 也合设在接入 SBC 上。"
            },
            {
              "q": "为什么接入 SBC 要做媒体锚定，而不是让两个 UE 直接互发 RTP？",
              "a": "媒体锚定后，对外只暴露 SBC 的媒体地址，能隐藏终端和网络内部地址、解决 NAT 后地址不可达问题，并在 SBC 上做带宽控制、防攻击、统计质量和合法监听。同时 eSRVCC 等业务也依赖在服务网有一个固定的媒体锚点。"
            },
            {
              "q": "eSRVCC 中 STN-SR 为什么指向 ATCF？",
              "a": "切换时 MSC Server 用 STN-SR 发起会话转移请求。STN-SR 指向服务网的 ATCF，转移就在本地完成：ATCF 让 ATGW 把媒体从 LTE 侧切到 CS 侧，无需把信令绕回归属网的 SCC AS、也无需更新远端用户的媒体地址，从而缩短语音中断。"
            }
          ],
          "practice": "在一份公开 IMS 抓包里找出 INVITE 和 200 OK 的 SDP，比较 c= 行和 m= 行中的地址端口在经过边界节点前后是否变化，说明哪个节点做了媒体锚定；若没有合适抓包，就用文字画出 UE—SBC—核心网—SBC—对端 的地址替换示意。"
        }
      ]
    },
    {
      "id": "I3",
      "title": "注册与鉴权",
      "summary": "从终端建立 IMS PDN 连接、找到 P-CSCF 开始，完整走一遍 IMS 注册：两次 REGISTER、IMS-AKA 双向鉴权、IPsec 安全关联、第三方注册和 reg 事件订阅。注册是一切 IMS 业务的前提，也是现网“VoLTE 图标不亮”类问题的第一现场。",
      "modules": [
        {
          "id": "ims-pdn",
          "title": "IMS APN 与 P-CSCF 发现",
          "hours": 3,
          "goals": [
            "说清 IMS PDN 连接（5G 为 IMS DNN 的 PDU 会话）的建立时机、承载与地址类型",
            "掌握 PCO、DHCP、本地配置三种 P-CSCF 发现方式及其优先使用场景",
            "理解 IMS VoPS 指示对终端语音域选择的影响",
            "了解 P-CSCF 故障后的恢复思路"
          ],
          "concepts": [
            "IMS APN / DNN",
            "IMS 默认承载 QCI 5（5G 为 5QI 5）",
            "PCO / ePCO 中的 P-CSCF 地址",
            "DHCP 与本地配置发现",
            "IPv4v6 双栈",
            "IMS VoPS 指示",
            "UE 语音域偏好与使用设置",
            "P-CSCF 恢复"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "P-CSCF 发现的几种方式"
            },
            {
              "id": "TS 24.008",
              "note": "PCO 信元及 P-CSCF 地址请求容器"
            },
            {
              "id": "TS 23.401",
              "note": "EPS 附着、PDN 连接与 IMS VoPS 指示"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 终端与网络的 IMS 配置要求"
            }
          ],
          "quiz": [
            {
              "q": "UE 在 PDN 连接请求的 PCO 里请求 P-CSCF 地址，网络在哪条消息里返回？",
              "a": "UE 在 PDN Connectivity Request（附着时随 Attach Request 一起发送）的 PCO 中携带 P-CSCF 地址请求容器，PGW 把配置的 P-CSCF 地址填进 PCO，经 SGW、MME 在 Activate Default EPS Bearer Context Request 中返回给 UE。5G 中对应 PDU Session Establishment Request / Accept 的 ePCO。"
            },
            {
              "q": "终端 IMS 注册不成功、VoLTE 图标不亮时，在 IMS PDN 层面应先确认哪几件事？",
              "a": "确认 IMS PDN 是否建立成功（APN 名称是否正确、是否被拒及原因值）、默认承载是否为 QCI 5、PCO 是否带回了可用的 P-CSCF 地址、地址类型与终端协议栈是否匹配，以及网络是否在附着 / TAU 接受中指示了 IMS VoPS 支持。"
            },
            {
              "q": "为什么 IMS 要单独用一个 APN，而不是复用上网的 APN？",
              "a": "单独 APN 可以让 IMS 信令走独立的 PDN 连接和 QCI 5 默认承载，获得更高优先级和稳定的 IP 地址；PGW 可以只对 IMS APN 下发 P-CSCF 地址、对接 PCRF 做语音 QoS 控制，并与互联网业务隔离，便于安全和计费。"
            }
          ],
          "practice": "如果手头有安卓手机，在开发者选项或工程模式中查看 VoLTE / IMS 状态与 APN 配置（无法查看时改为阅读 GSMA IR.92 公开版本中关于 IMS APN 与 P-CSCF 发现的要求），整理成一张“IMS APN 名称、PDN 类型、P-CSCF 发现方式”的配置清单。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-attach",
              "note": "附着与默认承载"
            }
          ]
        },
        {
          "id": "ims-register",
          "title": "IMS 注册流程",
          "hours": 5,
          "goals": [
            "能完整画出 IMS 初始注册的信令流程，并说出每一步的作用",
            "能逐行读懂第一次 REGISTER、401、第二次 REGISTER 和 200 OK 的关键头域",
            "理解第三方注册和 reg 事件订阅在注册之后的作用",
            "掌握重注册、注销与常见注册失败响应码的含义"
          ],
          "concepts": [
            "两次 REGISTER 与 401 挑战",
            "UAR / MAR / SAR",
            "Path 与 Service-Route",
            "P-Associated-URI 与隐式注册",
            "Contact 中的特性标签（+g.3gpp.icsi-ref、+sip.instance）",
            "Expires 与重注册时机",
            "第三方注册",
            "reg 事件订阅",
            "网络发起注销"
          ],
          "specs": [
            {
              "id": "TS 24.229",
              "note": "UE 与各 CSCF 的注册处理规则"
            },
            {
              "id": "TS 23.228",
              "note": "注册信息流与 S-CSCF 分配"
            },
            {
              "id": "TS 29.228",
              "note": "注册过程中的 Cx 交互"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 终端的注册相关要求"
            }
          ],
          "flow": "sequenceDiagram\n    participant UE\n    participant P as P-CSCF\n    participant I as I-CSCF\n    participant HSS\n    participant S as S-CSCF\n    participant TAS\n    UE->>P: REGISTER（无鉴权结果，带 Security-Client）\n    P->>I: REGISTER（加 Path，按归属域名路由）\n    I->>HSS: UAR\n    HSS->>I: UAA（S-CSCF 能力集或名称）\n    I->>S: REGISTER\n    S->>HSS: MAR\n    HSS->>S: MAA（鉴权向量 RAND / AUTN / XRES / CK / IK）\n    S->>I: 401 Unauthorized（WWW-Authenticate 含 nonce、ck、ik）\n    I->>P: 401 Unauthorized\n    P->>UE: 401（移除 ck / ik，带 Security-Server）\n    Note over UE,P: UE 校验 AUTN、算出 RES，双方建立 IPsec SA\n    UE->>P: REGISTER（经 IPsec，Authorization 含 response，带 Security-Verify）\n    P->>I: REGISTER\n    I->>HSS: UAR\n    HSS->>I: UAA（已分配的 S-CSCF 名称）\n    I->>S: REGISTER\n    Note over S: 比较 response 与 XRES，鉴权通过\n    S->>HSS: SAR\n    HSS->>S: SAA（用户业务配置与 iFC）\n    S->>I: 200 OK（Service-Route、P-Associated-URI）\n    I->>P: 200 OK\n    P->>UE: 200 OK\n    S->>TAS: 第三方 REGISTER（iFC 触发）\n    TAS->>S: 200 OK\n    UE->>P: SUBSCRIBE（Event: reg）\n    P->>S: SUBSCRIBE（按 Service-Route）\n    S->>P: 200 OK\n    P->>UE: 200 OK\n    S->>P: NOTIFY（reginfo，active）\n    P->>UE: NOTIFY\n    UE->>P: 200 OK\n    P->>S: 200 OK\n    P->>S: P-CSCF 也订阅 reg 事件（SUBSCRIBE / NOTIFY）",
          "quiz": [
            {
              "q": "第一次 REGISTER 收到 401 是失败吗？为什么 IMS 注册要两次 REGISTER？",
              "a": "不是失败，401 是正常的鉴权挑战。第一次 REGISTER 只声明身份，S-CSCF 从 HSS 取得鉴权向量后用 401 下发 RAND 和 AUTN；UE 校验网络并计算 RES 后，第二次 REGISTER 带回结果，同时双方用 CK/IK 建立 IPsec。两次交互完成了双向鉴权和安全关联建立。"
            },
            {
              "q": "200 OK 中的 Service-Route 和 Path 分别解决什么问题？",
              "a": "Path 由 P-CSCF 在 REGISTER 中加入并由 S-CSCF 保存，使 S-CSCF 在被叫方向知道要先把请求送到哪个 P-CSCF；Service-Route 由 S-CSCF 在 200 OK 中返回，UE 和 P-CSCF 保存后，主叫方向的请求直接路由到这个 S-CSCF，不必再经过 I-CSCF 查 HSS。"
            },
            {
              "q": "注册成功后 UE 为什么还要订阅 reg 事件？",
              "a": "通过 reg 事件，UE 能获得完整的已注册身份列表（含隐式注册的 IMPU）和注册状态变化；网络需要注销、要求重新鉴权或缩短注册时长时，S-CSCF 用 NOTIFY 通知 UE，UE 据此重新注册或停止使用 IMS。没有订阅时，UE 对网络侧状态变化一无所知。"
            }
          ],
          "practice": "找一份公开的 VoLTE 注册抓包（或用 Linphone 向免费 SIP 服务注册并抓包，体会 401 挑战），按时间顺序列出每条消息，填写一张表：消息、方向、关键头域（Authorization / WWW-Authenticate / Security-* / Path / Service-Route / P-Associated-URI / Expires）、作用。"
        },
        {
          "id": "ims-aka",
          "title": "IMS-AKA 与 IPsec",
          "hours": 4,
          "goals": [
            "说清 IMS-AKA 的双向鉴权原理：网络如何鉴权 UE、UE 如何鉴权网络",
            "能读懂 401 中的 nonce 结构和第二次 REGISTER 中的 response、auts",
            "掌握 Security-Client / Security-Server / Security-Verify 协商 IPsec 的过程",
            "能定位 SQN 同步失败、MAC 失败、IPsec 不通等常见鉴权问题"
          ],
          "concepts": [
            "ISIM / USIM 与共享密钥 K",
            "鉴权向量：RAND / XRES / CK / IK / AUTN",
            "HTTP Digest AKAv1-MD5",
            "SQN 同步失败与 AUTS",
            "sec-agree 协商（RFC 3329）",
            "IPsec ESP 传输模式",
            "两对 SA 与受保护端口",
            "完整性保护与加密算法",
            "其他 IMS 安全机制（SIP Digest、TLS 等）"
          ],
          "specs": [
            {
              "id": "TS 33.203",
              "note": "IMS 接入安全，IMS-AKA 与 IPsec"
            },
            {
              "id": "TS 33.102",
              "note": "3G 安全架构与 AKA 算法框架"
            },
            {
              "id": "RFC 3310",
              "note": "HTTP Digest AKA"
            },
            {
              "id": "RFC 3329",
              "note": "SIP 安全机制协商（sec-agree）"
            }
          ],
          "quiz": [
            {
              "q": "IMS-AKA 中，UE 是怎样确认“网络是真的”的？",
              "a": "UE 用 ISIM/USIM 中的密钥 K 和收到的 RAND 计算期望的 MAC，与 AUTN 中的 MAC 比较，一致才说明网络持有同一个 K；同时检查 AUTN 中的 SQN 是否在可接受范围内，防止重放。只有这两项都通过，UE 才计算 RES 并继续注册。"
            },
            {
              "q": "为什么 CK / IK 在 401 中要由 P-CSCF 截下，不能发给 UE？",
              "a": "CK 和 IK 是 UE 与 P-CSCF 之间建立 IPsec 的密钥材料。UE 自己能从 RAND 和 K 算出 CK/IK，不需要网络下发；而 S-CSCF 要把它们交给 P-CSCF 才能建 SA。若在空口明文发送，就等于泄露了密钥，所以 P-CSCF 保存后从 401 中删除。"
            },
            {
              "q": "终端收到 401 后回了带 auts 参数的 REGISTER，说明什么？网络怎么处理？",
              "a": "说明 UE 校验 MAC 通过但 SQN 不在可接受范围（同步失败）。S-CSCF 把 RAND 和 AUTS 通过 MAR 交给 HSS，HSS 据此重新同步 SQN 并生成新的鉴权向量，S-CSCF 再发一次 401 挑战。频繁同步失败需检查 HSS 与卡的 SQN 管理。"
            }
          ],
          "practice": "对照 RFC 3310 和 TS 33.203 的公开文本，用一张表写出“401 中的 nonce 由哪些字段拼成、UE 用什么计算 response、Security-Client 里每个参数的含义”，并自拟一组示例的 spi-c / spi-s / port-c / port-s，画出 UE 与 P-CSCF 之间两对 SA 的方向和端口。"
        },
        {
          "id": "ims-subscribe",
          "title": "SUBSCRIBE / NOTIFY 与注册状态",
          "hours": 3,
          "goals": [
            "理解 SIP 事件框架：订阅、通知、刷新与终止",
            "能读懂 reg 事件 NOTIFY 中 reginfo 的状态和 contact 事件",
            "掌握网络发起注销、强制重鉴权在 NOTIFY 中的表现与 UE 的应对",
            "了解 IMS 中其他常见事件包（如 dialog、message-summary、conference）"
          ],
          "concepts": [
            "SIP 事件框架（RFC 6665）",
            "reg 事件包（RFC 3680）",
            "Event / Subscription-State 头",
            "reginfo 文档：full / partial",
            "registration 状态与 contact 事件",
            "网络发起注销：deactivated 与 rejected",
            "P-CSCF 的 reg 订阅",
            "其他事件包"
          ],
          "specs": [
            {
              "id": "RFC 6665",
              "note": "SIP 事件通知框架（替代 RFC 3265）"
            },
            {
              "id": "RFC 3680",
              "note": "注册状态事件包 reg"
            },
            {
              "id": "TS 24.229",
              "note": "UE、P-CSCF 订阅 reg 事件及网络发起注销"
            }
          ],
          "quiz": [
            {
              "q": "网络发起注销时，NOTIFY 中 contact 事件为 deactivated 和 rejected 有什么区别？UE 应如何处理？",
              "a": "deactivated 表示网络暂时撤销了这个绑定，期望 UE 重新注册，UE 应发起新的初始注册；rejected 表示网络拒绝该绑定，UE 不应立即自动重新注册。两者区别决定了终端是“马上重注册恢复业务”还是“停止 IMS 业务”。"
            },
            {
              "q": "P-CSCF 为什么也要订阅 reg 事件？",
              "a": "P-CSCF 需要知道用户当前完整的已注册身份（含隐式注册的 IMPU）以便校验和断言身份，并在 S-CSCF 注销用户时及时清除自身的注册状态和 IPsec 安全关联、释放资源，避免保留失效的状态。"
            },
            {
              "q": "订阅 reg 事件后多久要刷新？刷新失败会怎样？",
              "a": "订阅有自己的有效期，由 SUBSCRIBE 的 Expires 和 200 OK / NOTIFY 中 Subscription-State 的 expires 决定，UE 需在到期前重新发送 SUBSCRIBE 刷新。刷新失败或订阅终止后，UE 收不到网络侧的注册状态变化，可能出现网络已注销而终端仍以为在网的情况。具体时长因运营商配置而异。"
            }
          ],
          "practice": "根据 RFC 3680 的公开示例格式，自己写一份示例 reginfo 文档的结构说明（registration 的 aor、id、state，contact 的 state、event、uri），分别模拟“首次注册成功”“网络要求重注册”“网络注销”三种 NOTIFY，并说明 UE 对每种的预期动作。"
        }
      ]
    },
    {
      "id": "I4",
      "title": "呼叫与业务",
      "summary": "把一次 VoLTE 呼叫拆到每一跳：SIP 信令如何穿过主被叫两侧 IMS、PCC 如何为语音建立专用承载、编解码和 RTP 如何承载声音，再到补充业务、短信和紧急呼叫这些“电话该有的功能”在 IMS 中怎么实现。",
      "modules": [
        {
          "id": "ims-call",
          "title": "VoLTE 主被叫流程",
          "hours": 5,
          "goals": [
            "能画出带 precondition 的 VoLTE 主被叫完整时序，说清每条消息的作用",
            "能说出主叫 INVITE 中关键头域（Route、P-Preferred-Identity、P-Access-Network-Info、Supported、Security-Verify 等）的用途",
            "理解主叫侧 Service-Route、被叫侧 HSS 查询与 Path 如何决定 SIP 路由",
            "能根据响应码和时间轴初步判断呼叫失败或接续慢发生在哪一段"
          ],
          "concepts": [
            "主叫 / 被叫会话（originating / terminating）",
            "Service-Route 与 Path",
            "ENUM 与 LIR/LIA 查询",
            "183 Session Progress 与 100rel / PRACK",
            "precondition 与 UPDATE",
            "被叫寻呼与寻呼策略区分",
            "P-Early-Media 早期媒体",
            "BYE / CANCEL 与失败响应码"
          ],
          "specs": [
            {
              "id": "TS 24.229",
              "note": "IMS 中基于 SIP / SDP 的呼叫控制流程"
            },
            {
              "id": "TS 23.228",
              "note": "IMS 会话建立的总体流程"
            },
            {
              "id": "RFC 3262 / RFC 3311 / RFC 3312",
              "note": "可靠临时响应、UPDATE、资源预留前提"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 终端与网络功能基线"
            }
          ],
          "flow": "sequenceDiagram\n    participant UEA as UE-A\n    participant PA as P-CSCF-A\n    participant PCC as PCRF / PGW-A\n    participant CORE as S-CSCF / TAS / I-CSCF\n    participant UEB as P-CSCF-B / UE-B\n    UEA->>PA: INVITE（SDP offer，curr:qos none）\n    PA-->>UEA: 100 Trying\n    PA->>CORE: INVITE\n    CORE->>UEB: INVITE（iFC、ENUM、HSS 查询后）\n    UEB->>CORE: 183 Session Progress（SDP answer，100rel）\n    Note over UEB: 被叫侧同样经 Rx / Gx 建立 QCI 1\n    CORE->>PA: 183\n    PA->>PCC: Rx AAR（媒体描述）\n    PCC->>UEA: Gx RAR，Create Bearer，建立 QCI 1 专用承载\n    PA->>UEA: 183（SDP answer）\n    UEA->>UEB: PRACK\n    UEB-->>UEA: 200 OK（PRACK）\n    UEA->>UEB: UPDATE（本端资源就绪）\n    UEB-->>UEA: 200 OK（UPDATE）\n    UEB->>UEA: 180 Ringing\n    UEB->>UEA: 200 OK（INVITE）\n    UEA->>UEB: ACK",
          "quiz": [
            {
              "q": "为什么 VoLTE 被叫要等 UPDATE 交互完成后才发 180 Ringing？",
              "a": "因为使用了资源预留前提（precondition）。被叫在双方 QCI 1 专用承载都建好之前振铃，用户可能接起来却没有语音通道。主叫用 UPDATE 报告本端资源已就绪（curr:qos local sendrecv），被叫确认本端也就绪后，期望状态全部满足，才开始提示用户并发 180。"
            },
            {
              "q": "主叫 S-CSCF 是怎么把 INVITE 送到被叫所在 S-CSCF 的？",
              "a": "被叫若为 Tel URI，主叫 S-CSCF 先做 ENUM 查询转换成 SIP URI，再按域名找到被叫归属网 I-CSCF；I-CSCF 通过 Cx 接口 LIR/LIA 向 HSS 查询被叫当前注册的 S-CSCF 并转发。被叫 S-CSCF 触发被叫业务后，沿注册时记录的 Path 找到 P-CSCF-B 送达终端。ENUM 查不到时转 BGCF 出局。"
            },
            {
              "q": "主叫早挂、被叫忙这类情况在信令上分别是什么样？统计接通率时如何处理？",
              "a": "振铃中主叫放弃会发 CANCEL，被叫对 INVITE 回 487 Request Terminated；被叫忙回 486 Busy Here（可能触发遇忙前转）。它们属于用户行为，统计网络接通率时通常要剔除，否则会把用户原因算成网络失败。"
            }
          ],
          "practice": "下载一份公开的 VoLTE 或 SIP 呼叫抓包样例（如 Wireshark 示例库中的 SIP 包），或用两台安装 Linphone 的设备在局域网互拨并抓包，用 Wireshark 的 VoIP Calls → Flow Sequence 画出时序，标出 183 / PRACK / UPDATE / 180 / 200，并解读 INVITE 中的 Supported、Require 和 SDP 中的 qos 行（若样例未使用 precondition，说明缺了哪些消息）。"
        },
        {
          "id": "ims-bearer",
          "title": "资源预留与专用承载（QCI 1 / 5QI 1）",
          "hours": 4,
          "goals": [
            "理解 P-CSCF 作为 AF 通过 Rx 驱动 PCRF、再经 Gx 让 PGW 建立专用承载的设计原因",
            "能说出 Rx AAR 中 Media-Component-Description 主要 AVP 与 SDP 的对应关系",
            "能读懂 SDP 中 curr / des / conf 的 qos 行，判断资源预留进行到哪一步",
            "会估算语音 GBR，并对照 4G QCI 与 5G 5QI 的标准化特性"
          ],
          "concepts": [
            "PCC 架构：AF / PCRF / PCEF",
            "Rx AAR / AAA / RAR / STR",
            "Media-Component-Description 与 Flow-Description",
            "Gx Charging-Rule-Install",
            "Create Bearer / E-RAB Setup",
            "precondition 的 local / remote 段",
            "GBR 与头开销、ROHC",
            "QCI 1/2/5 与 5QI 1/2/5",
            "承载丢失通知与 P-CSCF 代发 BYE"
          ],
          "specs": [
            {
              "id": "TS 29.214",
              "note": "Rx 接口"
            },
            {
              "id": "TS 29.213",
              "note": "SDP 到 QoS 参数的映射与 PCC 信令流程"
            },
            {
              "id": "TS 23.203",
              "note": "PCC 架构与标准 QCI"
            },
            {
              "id": "TS 23.501",
              "note": "5G QoS 模型与标准 5QI"
            }
          ],
          "quiz": [
            {
              "q": "为什么 VoLTE 的语音专用承载由网络发起，而不让终端自己申请？",
              "a": "只有 IMS 业务层知道真实的会话编码、带宽和媒体端口，由 P-CSCF 把这些信息经 Rx 交给 PCRF 生成策略，可以防止终端私自申请高优先级 GBR 资源，让 QoS 与计费和真实 SIP 会话绑定，并在会话结束（STR）时立即回收资源。"
            },
            {
              "q": "SDP 中 a=curr:qos local none 和 a=des:qos mandatory local sendrecv 一起出现，说明什么？",
              "a": "写这条 SDP 的一方本端资源当前还没有预留（curr 为 none），而它期望本端双向资源必须就绪（mandatory sendrecv）才能继续。在前提满足之前被叫不会振铃；本端承载建好后会用 UPDATE 把 curr 改为 sendrecv。"
            },
            {
              "q": "核心网侧语音 GBR 为什么明显高于编码速率？空口为什么不需要那么多？",
              "a": "每 20 ms 一个语音包，RTP + UDP + IPv6 头共 60 字节，比 30 多字节的语音负载还大，所以 IP 层速率约为编码速率的近 3 倍。空口上 ROHC 能把这些头压到几个字节，实际占用远小于核心网按未压缩包计算的 GBR。"
            }
          ],
          "practice": "按 4.2 的方法自己计算 AMR-WB 23.85 kbps 和 EVS 24.4 kbps 在 IPv4 与 IPv6 下的 IP 层速率（示例计算，不计 RTCP），列成表格；再找一份公开的 Diameter Rx 抓包样例或规范 TS 29.213 中的示例，对照 SDP 写出每个 AVP 的来源。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-bearer",
              "note": "EPS 承载与 QCI"
            },
            {
              "t": "lte",
              "m": "lte-pcc",
              "note": "PCC 策略控制"
            }
          ]
        },
        {
          "id": "ims-codec",
          "title": "AMR-WB / EVS 编解码与 RTP / RTCP",
          "hours": 4,
          "goals": [
            "能比较 AMR-NB、AMR-WB、EVS 的带宽、速率和主要特性",
            "能读懂 SDP 中的 rtpmap / fmtp 编码参数并判断协商结果",
            "掌握 RTP 头各字段与 RTCP 报告的含义，能据此分析丢包、抖动和时延",
            "了解 CMR、RTCP-APP、ANBR 等速率自适应手段"
          ],
          "concepts": [
            "AMR-WB 九种模式",
            "EVS 带宽与速率、信道感知模式",
            "EVS AMR-WB IO",
            "带宽高效 / 八位组对齐负载格式",
            "动态负载类型与 rtpmap",
            "RTP 序号、时间戳、SSRC",
            "RTCP SR / RR 与 b=RS / b=RR",
            "DTX / SID 与抖动缓冲",
            "CMR 与 ANBR"
          ],
          "specs": [
            {
              "id": "TS 26.114",
              "note": "IMS 多媒体电话的媒体处理与交互"
            },
            {
              "id": "RFC 3550",
              "note": "RTP / RTCP"
            },
            {
              "id": "RFC 4867",
              "note": "AMR / AMR-WB 的 RTP 负载格式"
            },
            {
              "id": "TS 26.445",
              "note": "EVS 编码详细说明（含 RTP 负载格式附录）"
            }
          ],
          "quiz": [
            {
              "q": "SDP 中 EVS 的 rtpmap 写成 EVS/16000/1，是否意味着它只能工作在宽带？",
              "a": "不是。EVS 的 RTP 时钟频率固定为 16000，与实际音频带宽无关；实际带宽由 fmtp 中的 bw 参数（如 nb-swb）和编码器决定，可以是窄带、宽带、超宽带或全带。"
            },
            {
              "q": "RTP 序号连续但时间戳出现大的跳变，一定是丢包吗？",
              "a": "不一定。语音启用 DTX 时，静音期只周期性发 SID 帧，序号仍连续，时间戳会按实际采样时刻跳变。判断丢包应看序号是否断档，并结合 RTCP RR 中的丢包统计。"
            }
          ],
          "practice": "用 Wireshark 打开一份公开的 RTP 语音样例包（或 Linphone 通话抓包），在 Telephony → RTP → RTP Streams 中查看丢包、抖动和时间戳增量，确认 20 ms 一帧的时间戳步长；再在 SDP 中找出协商选中的编码和 fmtp 参数。"
        },
        {
          "id": "ims-mmtel",
          "title": "MMTel 补充业务",
          "hours": 4,
          "goals": [
            "说清 MMTel 补充业务由 TAS 经 iFC 触发实现的方式，以及主被叫两侧各触发什么业务",
            "能说明号码显示 / 限制、呼叫前转、保持、等待、会议在 SIP 层面的实现机制",
            "理解 Ut 接口（XCAP + GBA）在终端设置业务中的作用与常见问题"
          ],
          "concepts": [
            "MMTel 与 ICSI",
            "TAS 与 iFC 触发",
            "P-Asserted-Identity 与 Privacy",
            "CDIV 与 History-Info",
            "HOLD：sendonly / recvonly",
            "CW 与 Alert-Info",
            "会议工厂 URI 与 REFER",
            "呼叫限制与 ACR",
            "Ut / XCAP / GBA"
          ],
          "specs": [
            {
              "id": "TS 24.173",
              "note": "IMS 多媒体电话业务与补充业务总体"
            },
            {
              "id": "TS 24.604",
              "note": "通信转移（CDIV）"
            },
            {
              "id": "TS 24.623",
              "note": "Ut 接口上的 XCAP 业务配置"
            },
            {
              "id": "TS 24.610",
              "note": "通信保持（HOLD）"
            }
          ],
          "quiz": [
            {
              "q": "用户开启了主叫号码隐藏，网络是否会把 P-Asserted-Identity 删除？",
              "a": "在信任域内不会删除，P-Asserted-Identity 仍要用于计费、紧急呼叫等；请求带 Privacy: id，只有送往不可信的一方或按被叫 OIP 签约不应呈现时，才由网络去掉身份信息。From 头通常同时改为匿名格式。"
            },
            {
              "q": "VoLTE 中呼叫保持是如何实现的？",
              "a": "保持方发 re-INVITE 或 UPDATE，SDP 方向属性改为 sendonly（或 inactive），对端回 recvonly；恢复时改回 sendrecv。网络可由 MRF 放保持音，语音专用承载一般保留不释放。"
            },
            {
              "q": "VoLTE 下“不可达前转”为什么常常比电路域接续更慢？",
              "a": "终端在弱覆盖时可能既不响应 INVITE 也没有注销注册，TAS 无法立即知道用户不可达，只能等待定时器超时或错误响应（408 / 480 / 503 等）后才前转，所以等待时间较长。"
            }
          ],
          "practice": "在一部 VoLTE 手机上进入呼叫转移设置页，观察设置是否成功（如有条件，用手机抓包工具或电脑共享网络抓包，看是否出现到 XCAP 服务器的 HTTP 请求）；阅读 TS 24.604 中 CDIV 的 History-Info 示例，自己画出一次遇忙前转的信令时序。"
        },
        {
          "id": "ims-sms",
          "title": "短信：SMS over IMS 与 SGs",
          "hours": 3,
          "goals": [
            "比较 SMS over SGs、SMS in MME、SMS over IP 和 5G SMS over NAS 的路径与适用场景",
            "能画出 IMS 主叫、被叫短信流程，区分 SIP 层确认与 RP 层确认",
            "理解 IP-SM-GW 的角色与被叫域选择，能定位“能打电话不能发短信”类问题"
          ],
          "concepts": [
            "SIP MESSAGE 与 application/vnd.3gpp.sms",
            "RP-DATA / RP-ACK / RP-ERROR",
            "+g.3gpp.smsip 特性标签",
            "IP-SM-GW",
            "202 Accepted 与投递报告",
            "被叫域选择与回退",
            "传输层互通 / 业务层互通",
            "SMS over SGs 与 SGd"
          ],
          "specs": [
            {
              "id": "TS 23.204",
              "note": "IP 接入上的短信业务架构"
            },
            {
              "id": "TS 24.341",
              "note": "IMS 短信的终端与网络流程"
            },
            {
              "id": "TS 23.272",
              "note": "SMS over SGs（CSFB 规范中定义）"
            }
          ],
          "quiz": [
            {
              "q": "IMS 主叫短信收到 202 Accepted，是否说明短信已经提交到短信中心？",
              "a": "不是。202 只说明 IP-SM-GW 收到了 SIP MESSAGE。短信是否提交成功要看随后 IP-SM-GW 发来的新 MESSAGE 里装的是 RP-ACK 还是 RP-ERROR。"
            },
            {
              "q": "被叫短信时，短信中心怎么知道要把短信交给 IP-SM-GW？",
              "a": "用户 IMS 注册后，IP-SM-GW 经第三方注册得知用户能力，并把自己的地址登记到 HSS / HLR。短信中心做路由查询时得到 IP-SM-GW 地址，把短信交给它，再由 IP-SM-GW 决定走 IMS 还是回退到电路域、SGs 或 MME。"
            }
          ],
          "practice": "在公开的 SIP 抓包样例或规范 TS 24.341 的示例中找到一条 SIP MESSAGE，确认 Content-Type 和 Request-URI；用在线 PDU 解码工具解析一段自己编写的 SMS-SUBMIT TPDU（内容和号码均为示例），理解 RP 层与 TP 层的嵌套关系。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-csfb",
              "note": "SGs 接口与联合附着"
            }
          ]
        },
        {
          "id": "ims-emergency",
          "title": "紧急呼叫",
          "hours": 3,
          "goals": [
            "说清 IMS 紧急呼叫与普通呼叫在 PDN 连接、注册、路由和承载上的区别",
            "掌握终端识别紧急号码的几种来源和网络兜底（380 Alternative Service）",
            "理解 E-CSCF、LRF、PSAP 的分工，以及紧急 SRVCC、5G 紧急业务回落"
          ],
          "concepts": [
            "紧急 PDN 连接与 EPS 紧急附着",
            "ims-EmergencySupport 与 EMC BS 指示",
            "Emergency Number List",
            "紧急注册（sos 参数）",
            "urn:service:sos",
            "E-CSCF 与 LRF",
            "PSAP",
            "EATF 与 E-STN-SR",
            "紧急业务回落"
          ],
          "specs": [
            {
              "id": "TS 23.167",
              "note": "IMS 紧急会话架构"
            },
            {
              "id": "TS 24.229",
              "note": "终端与 CSCF 的紧急呼叫流程"
            },
            {
              "id": "TS 23.401",
              "note": "EPS 紧急承载业务"
            },
            {
              "id": "RFC 5031",
              "note": "紧急业务 URN"
            }
          ],
          "quiz": [
            {
              "q": "为什么 IMS 紧急呼叫由服务网（拜访网）的 E-CSCF 处理，而不回归属网 S-CSCF？",
              "a": "紧急呼叫要按用户当前位置路由到当地的 PSAP，而且要求快速、可靠，甚至在没有有效签约时也可能需要接通。服务网掌握位置信息和当地 PSAP 路由，由 P-CSCF 直接交给本网 E-CSCF，借助 LRF 确定 PSAP，避免绕回归属网。"
            },
            {
              "q": "终端没识别出紧急号码、把它当普通呼叫发出，网络可以怎么处理？",
              "a": "P-CSCF 检测到紧急号码后，可以回 380 Alternative Service（消息体指示为紧急），让终端重新按紧急流程（紧急 PDN、紧急注册）发起；也可以由网络直接把它作为紧急呼叫路由，取决于运营商策略。"
            }
          ],
          "practice": "阅读 TS 23.167 的架构图，自己画出“受限状态终端发起 IMS 紧急呼叫”从紧急附着到 PSAP 应答的全过程；在手机工程模式或日志中（不要真正拨打紧急号码）查看 Attach / TAU Accept 中下发的 Emergency Number List 与 EMC BS 指示。"
        }
      ]
    },
    {
      "id": "I5",
      "title": "语音连续性与互通",
      "summary": "IMS 语音离不开与其他网络的衔接：通话中离开 LTE 时的 SRVCC / eSRVCC 与主被叫域选择，与电路域和 PSTN 的信令媒体互通，漫游时 IMS 放在哪一边，以及 5G SA 下 VoNR 与 EPS Fallback 的取舍。",
      "modules": [
        {
          "id": "ims-srvcc",
          "title": "SRVCC / eSRVCC 与 T-ADS 域选择",
          "hours": 4,
          "goals": [
            "从 IMS 视角理解会话锚定：接入腿与远端腿、SCC AS 在 AS 链中的位置",
            "能说清 ATCF 在注册时如何进入路径、STN-SR 如何被更新，以及 eSRVCC 切换时 IMS 侧的动作",
            "了解 mid-call、aSRVCC 等增强与终端特性标签的关系",
            "掌握主叫域选择的终端参数和 T-ADS 被叫域选择的网络流程"
          ],
          "concepts": [
            "接入腿 / 远端腿",
            "SCC AS 锚定",
            "STN-SR 与 C-MSISDN",
            "ATCF / ATGW 与 Path",
            "ATU-STI",
            "mid-call / aSRVCC 特性标签",
            "IMS VoPS 与语音域偏好",
            "T-ADS 与 S6a T-ADS 数据请求",
            "CSRN"
          ],
          "specs": [
            {
              "id": "TS 23.237",
              "note": "IMS 业务连续性（SCC AS、ATCF、T-ADS）"
            },
            {
              "id": "TS 23.216",
              "note": "SRVCC 的 EPC 与电路域部分"
            },
            {
              "id": "TS 24.237",
              "note": "IMS 业务连续性的终端与网络 SIP 流程"
            },
            {
              "id": "TS 23.221",
              "note": "终端域选择相关参数"
            }
          ],
          "quiz": [
            {
              "q": "为什么 SCC AS 在主叫会话中应是第一个被触发的 AS、在被叫会话中应是最后一个？",
              "a": "这样 SCC AS 位于 AS 链中最靠近终端的位置，SRVCC 时只需替换它到终端之间的接入腿，其余 AS 和远端腿都不受影响；若其他 AS 位于它与终端之间，切换后这些 AS 的会话状态会与实际路径不一致。"
            },
            {
              "q": "eSRVCC 中 HSS 里的 STN-SR 是怎么变成指向 ATCF 的？",
              "a": "注册时 ATCF 进入 Path 并分配指向自己的 STN-SR；SCC AS 经第三方注册得到该信息后，通过 Sh 接口更新 HSS 中的 STN-SR，HSS 再把它推送给 MME。SRVCC 时 MSC Server 用这个 STN-SR 发起转移，INVITE 就到达 ATCF。"
            },
            {
              "q": "T-ADS 如何知道被叫当前所在区域是否支持 IMS 语音？",
              "a": "SCC AS 经 Sh 向 HSS 请求 T-ADS 信息，HSS 通过 S6a 的 IDR（带 T-ADS 数据请求）向 MME 查询，MME 返回 IMS VoPS 支持情况、RAT 类型和最近活动时间，SCC AS 据此决定送 IMS 还是电路域。"
            }
          ],
          "practice": "画一张对比图：同一次 SRVCC 在“锚定在 SCC AS”和“锚定在 ATCF / ATGW”两种情况下，切换前后各段 SIP 对话和媒体路径的变化；再在手机设置或工程模式中查看语音域偏好、VoLTE 开关等参数，说明它们对主叫域选择的影响。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-srvcc",
              "note": "无线侧 SRVCC 切换"
            }
          ]
        },
        {
          "id": "ims-interwork",
          "title": "与 CS / PSTN 互通",
          "hours": 4,
          "goals": [
            "能说明 ENUM 查询失败后 S-CSCF → BGCF → MGCF 的出局路由过程",
            "掌握 SIP 与 ISUP 主要消息和原因值的映射关系",
            "理解 IM-MGW 在转码、回铃音、DTMF 方面的作用，能定界互通问题"
          ],
          "concepts": [
            "ENUM 与 NAPTR",
            "BGCF 出局选择",
            "MGCF 信令转换",
            "IM-MGW 与 H.248（Mn）",
            "INVITE↔IAM、180↔ACM、200↔ANM、BYE↔REL",
            "ISUP 原因值映射",
            "转码与 G.711",
            "早期媒体与带内回铃音",
            "号码规整与 phone-context"
          ],
          "specs": [
            {
              "id": "TS 29.163",
              "note": "IMS 与电路域网络的互通"
            },
            {
              "id": "TS 29.332",
              "note": "MGCF 与 IM-MGW 之间的 Mn 接口"
            },
            {
              "id": "RFC 3398",
              "note": "ISUP 与 SIP 的映射"
            },
            {
              "id": "RFC 6116",
              "note": "ENUM"
            }
          ],
          "quiz": [
            {
              "q": "S-CSCF 什么时候把呼叫交给 BGCF？",
              "a": "当被叫 Tel URI 经 ENUM 查询得不到 SIP URI（号码不属于 IMS 用户）时，S-CSCF 认为被叫在电路域或 PSTN，就把请求交给 BGCF；BGCF 再选择本网 MGCF 出局，或交给另一网络的 BGCF。"
            },
            {
              "q": "IMS 用户呼叫固话，振铃时听到的回铃音是从哪里来的？",
              "a": "通常来自电路域侧：被叫交换机在带内送回铃音，IM-MGW 透传到 IMS 侧，MGCF 发 183 带 SDP（配合 P-Early-Media 等）让 IMS 终端播放早期媒体，而不是终端本地生成。"
            }
          ],
          "practice": "按 RFC 6116 的规则，把示例号码 +8615500000003 转换成 ENUM 查询域名；再用 Wireshark 打开一份公开的 ISUP 或 SIP-I 样例抓包（如有），对照本模块表格写出每条 ISUP 消息对应的 SIP 消息。"
        },
        {
          "id": "ims-roaming",
          "title": "漫游：S8HR 与 LBO",
          "hours": 3,
          "goals": [
            "说清 VoLTE 漫游中 IMS APN 的 PGW、P-CSCF 和媒体放在哪一边会形成哪些架构",
            "比较 LBO 与 S8HR 的优缺点，理解 S8HR 成为主流的原因",
            "了解 S8HR 下紧急呼叫、合法监听、SRVCC、VoPS 指示等需要额外处理的问题"
          ],
          "concepts": [
            "拜访网 VPLMN / 归属网 HPLMN",
            "LBO-HR / LBO-VR",
            "S8HR",
            "P-Visited-Network-ID",
            "IBCF 与 IPX",
            "漫游 VoPS 指示",
            "本地紧急呼叫",
            "5G 归属路由"
          ],
          "specs": [
            {
              "id": "GSMA IR.65",
              "note": "IMS 漫游与互通指南"
            },
            {
              "id": "GSMA IR.88",
              "note": "LTE 漫游指南"
            },
            {
              "id": "TS 23.228",
              "note": "IMS 架构中的漫游相关描述"
            }
          ],
          "quiz": [
            {
              "q": "S8HR 为什么比 LBO 更容易部署？",
              "a": "S8HR 中 IMS APN 和普通数据一样经 S8 回到归属网 PGW，P-CSCF 也在归属网，拜访网 IMS 不参与普通呼叫，只需拜访网支持 QCI 1 / QCI 5 的漫游承载并正确设置 VoPS 指示；LBO 则要求双方部署 IMS 互联并对齐大量 SIP 细节，互通测试成本高。"
            },
            {
              "q": "S8HR 方案下紧急呼叫怎么处理？",
              "a": "紧急呼叫必须本地处理，不能回归属网。终端在拜访网建立本地紧急 PDN 连接并做本地 IMS 紧急注册，由拜访网 E-CSCF 路由到当地 PSAP；拜访网不支持 IMS 紧急时，终端走电路域。"
            }
          ],
          "practice": "画两张图分别表示 LBO 与 S8HR 下一次漫游 VoLTE 呼叫的信令路径和媒体路径，标出每个网元所在的网络；对照 GSMA IR.65 的公开版本，列出 S8HR 需要拜访网配合的事项清单。"
        },
        {
          "id": "ims-vonr",
          "title": "VoNR 与 EPS Fallback",
          "hours": 4,
          "goals": [
            "能画出 VoNR 呼叫中 P-CSCF → PCF → SMF → AMF → gNB 的 5QI 1 QoS 流建立过程",
            "能说清 EPS Fallback 的触发点、有无 N26 两种回落路径和 IMS 会话如何延续",
            "比较 VoNR 与 EPS Fallback 在时延、网络要求和移动性上的差别",
            "掌握 SA 语音常见问题的定界思路"
          ],
          "concepts": [
            "5GS 网络特性中的 IMS VoPS",
            "ims DNN 与 5QI 5",
            "N5 / Rx 与 N7",
            "PDU Session Resource Modify",
            "QFI 与 SDAP 映射",
            "EPS Fallback 拒绝原因",
            "N26 切换与重定向",
            "SMF+PGW-C 合设与 IP 保持",
            "VoNR 转 VoLTE 切换"
          ],
          "specs": [
            {
              "id": "TS 23.502",
              "note": "5GS 流程（含 EPS Fallback 与 PDU 会话修改）"
            },
            {
              "id": "TS 23.501",
              "note": "5GS 架构、QoS 模型与 IMS 语音支持"
            },
            {
              "id": "TS 23.503",
              "note": "5G 策略控制框架"
            },
            {
              "id": "GSMA NG.114",
              "note": "5G IMS 语音与视频业务配置"
            }
          ],
          "flow": "sequenceDiagram\n    participant UE\n    participant gNB\n    participant AMF\n    participant SMF as SMF+PGW-C\n    participant PCF\n    participant P as P-CSCF\n    UE->>P: INVITE（经 5QI 5 QoS 流）\n    Note over P: 被叫侧返回 183（SDP answer）\n    P->>PCF: N5 或 Rx：媒体描述\n    PCF->>SMF: N7：新增 5QI 1 策略\n    SMF->>AMF: N1N2 消息传递\n    AMF->>gNB: PDU Session Resource Modify Request（5QI 1）\n    gNB->>UE: RRCReconfiguration（语音 DRB）\n    UE-->>gNB: RRCReconfigurationComplete\n    gNB->>AMF: PDU Session Resource Modify Response\n    Note over gNB: 若配置 EPS Fallback，则在此拒绝 5QI 1 并把 UE 送往 LTE\n    P->>UE: 183 / 180 / 200 OK\n    UE->>P: PRACK / UPDATE / ACK",
          "quiz": [
            {
              "q": "采用 EPS Fallback 的 SA 网络，为什么在注册时仍把 IMS VoPS 指示为支持？",
              "a": "因为在该网络中 IMS 语音确实可以完成，只是语音媒体在呼叫建立时被送到 LTE 承载。指示为支持，终端才会在 NR 上建立 IMS PDU 会话、完成 IMS 注册并在 NR 上发起或接收呼叫，由 gNB 在 5QI 1 建立时触发回落。"
            },
            {
              "q": "EPS Fallback 有无 N26 有什么区别？",
              "a": "有 N26 时，gNB 触发 5GS 到 EPS 的系统间切换，会话上下文经 N26 传递，中断短；无 N26 时，gNB 释放 RRC 并重定向到 LTE，终端在 EPS 做 TAU 或附着，借助 HSS+UDM 中保存的 SMF+PGW-C 信息恢复 IMS PDN（同一 IP），时延更长。"
            },
            {
              "q": "VoNR 通话中用户走出 NR 覆盖，通话怎样保持？",
              "a": "通常经 N26 做 NR 到 LTE 的系统间切换，5QI 1 QoS 流映射为 QCI 1 EPS 承载，IMS 会话不变，相当于 VoNR 转成 VoLTE；到 LTE 后再出覆盖，则由 LTE 侧 eSRVCC 等机制兜底。"
            }
          ],
          "practice": "对照本模块的两张时序图，在 5G 手机工程模式或路测日志中（若有条件）找出一次 SA 下的呼叫，判断它是 VoNR 还是 EPS Fallback：看 PDU Session Resource Modify 是否建立 5QI 1、是否出现到 LTE 的切换或重定向；没有现网条件时，用规范 TS 23.502 的流程图完成同样的分段标注。",
          "xref": [
            {
              "t": "5g",
              "m": "s5-voice",
              "note": "5G 路线的语音章节"
            },
            {
              "t": "lte",
              "m": "lte-interwork",
              "note": "4G / 5G 互操作"
            }
          ]
        }
      ]
    },
    {
      "id": "I6",
      "title": "语音质量与优化",
      "track": "网优方向",
      "summary": "站在端到端的角度做 VoLTE / VoNR 优化：先建立跨无线、EPC / 5GC、IMS 的 KPI 体系，再掌握 SIP 信令关联分析方法，最后按“终端 / 无线 / 分组核心网 / IMS”分段定界接通、质量和掉话三类问题。",
      "modules": [
        {
          "id": "ims-kpi",
          "title": "VoLTE / VoNR KPI 体系",
          "hours": 4,
          "goals": [
            "能按注册、接通、保持、质量、时延、连续性六类列出 VoLTE / VoNR 的核心 KPI",
            "会写出 IMS 注册成功率、呼叫接通率、掉话率、接通时延的常见统计口径，并说清分子分母里排除了什么",
            "理解同一项指标在无线侧、分组核心网侧、IMS 侧、路测侧口径不同的原因",
            "能用“全网 → 维度下钻 → 原因码”的方法从 KPI 波动找到问题方向"
          ],
          "concepts": [
            "IMS 注册成功率",
            "VoLTE 呼叫接通率（网络侧 / 用户侧）",
            "用户行为类响应码剔除",
            "IMS 掉话率与 QCI1 E-RAB 掉线率",
            "接通时延（Post Dial Delay）",
            "EPS Fallback 成功率与时延",
            "eSRVCC 切换比例与成功率",
            "xDR 与 Call-ID / ICID 关联",
            "KPI 下钻维度"
          ],
          "specs": [
            {
              "id": "TS 32.409",
              "note": "IMS 性能测量项定义"
            },
            {
              "id": "TS 32.425",
              "note": "E-UTRAN 性能测量（QCI1 E-RAB 等计数器）"
            },
            {
              "id": "TS 28.552",
              "note": "5G 系统性能测量"
            },
            {
              "id": "GSMA IR.92",
              "note": "VoLTE 终端与网络能力要求"
            }
          ],
          "quiz": [
            {
              "q": "统计 VoLTE 网络侧呼叫接通率时，为什么要把 486 Busy Here、487 Request Terminated、603 Decline 等响应从“失败”中剔除？",
              "a": "这些响应反映的是用户行为（被叫正忙、主叫在振铃前挂机、被叫拒接），网络本身工作正常。如果计为失败，接通率会随用户习惯波动，无法反映网络质量。常见做法是把这类响应计为“成功”或从分子分母同时剔除，具体口径因运营商而异。"
            },
            {
              "q": "无线侧 QCI1 E-RAB 掉线率很低，但 IMS 侧统计的掉话率偏高，可能是什么原因？",
              "a": "两者口径不同：无线侧只统计 QCI1 承载异常释放；IMS 侧还会统计 RTP 超时发出的 BYE、会话刷新失败、对端网络异常、mid-dialog 请求 408/481 等。若无线指标正常而 IMS 掉话高，应把问题方向转向分组核心网、IMS 网元、互通对端或终端，同时检查两个口径是否对齐。"
            },
            {
              "q": "VoNR 网络里，为什么还要单独统计 EPS Fallback 成功率和 EPS Fallback 接通时延？",
              "a": "未开通 VoNR 或策略要求回落的区域，语音要在呼叫建立过程中从 NR 切换或重定向到 LTE，再在 LTE 上建立 QCI1 承载。这一步多了一次跨系统移动，既可能失败也会显著拉长接通时延，是 5G 语音用户感知的关键环节，必须单独监控。"
            }
          ],
          "practice": "用一组自拟的示例计数（如注册请求 100000 次、其中 401 质询 98000 次、最终 200 OK 99200 次；INVITE 50000 次、各类响应若干），按本模块给出的两种口径分别计算注册成功率和呼叫接通率，比较结果差异，并写下每种口径适合回答什么问题。"
        },
        {
          "id": "ims-trace",
          "title": "IMS 信令分析方法",
          "hours": 4,
          "goals": [
            "知道 IMS 信令可以从终端日志、路测软件、核心网接口抓包、xDR 平台等哪些地方获取，各有什么局限",
            "会用 Call-ID、From / To tag、CSeq、Via branch、ICID 把一次呼叫在多个接口的信令关联起来",
            "能用 Wireshark 的 SIP 过滤、VoIP Calls、Flow Sequence 和 RTP Stream Analysis 完成一次基本分析",
            "会从时间戳拆分接通时延、从 Reason 头和 P-Access-Network-Info 读出关键定界信息"
          ],
          "concepts": [
            "Gm / Mw / ISC / Mg 接口抓包点",
            "IPsec 对 Gm 抓包的影响",
            "Call-ID 与对话标识",
            "Via branch 与事务",
            "P-Charging-Vector 中的 icid-value",
            "P-Access-Network-Info 小区信息",
            "Reason 头（SIP / Q.850 原因）",
            "Wireshark VoIP Calls 与 RTP 分析",
            "信令时间轴拆分"
          ],
          "specs": [
            {
              "id": "RFC 3261",
              "note": "SIP 事务、对话与头字段"
            },
            {
              "id": "TS 24.229",
              "note": "IMS SIP 及 P- 头字段用法"
            },
            {
              "id": "RFC 3326",
              "note": "Reason 头字段"
            },
            {
              "id": "RFC 3550",
              "note": "RTP / RTCP"
            }
          ],
          "quiz": [
            {
              "q": "在 P-CSCF 之前（Gm 接口）抓到的 SIP 包为什么有时看不到明文？如何解决？",
              "a": "注册完成后 UE 与 P-CSCF 之间建立了 IPsec SA，SIP 走 ESP 保护。若只做完整性保护、加密算法为 null，Wireshark 配好参数可以看到明文；若启用了加密，则需要拿到密钥或改在 P-CSCF 解封装之后的 Mw 侧、终端日志侧看信令。"
            },
            {
              "q": "一次呼叫经过 P-CSCF、S-CSCF、TAS 和对端网络，Call-ID 可能在 B2BUA 处改变，这时用什么关联各段信令？",
              "a": "可用 P-Charging-Vector 中的 icid-value，它在 IMS 域内多数网元间保持不变，是计费和跨网元关联的常用键；再辅以主被叫号码、时间窗口、SDP 中的媒体地址端口。xDR 平台通常就是按这些字段做多接口拼接。"
            }
          ],
          "practice": "用免费 SIP 软电话（如 Linphone）在本机或局域网内两个账号间打一通电话，用 Wireshark 抓包，依次完成：用 sip 过滤找出 INVITE 事务，用 VoIP Calls 画出流程图，计算 INVITE 到 180 的时延，再用 RTP Stream Analysis 看丢包和抖动。"
        },
        {
          "id": "ims-setup-opt",
          "title": "接通率问题定界",
          "hours": 4,
          "goals": [
            "能按“主叫 / 被叫 × 终端 / 无线 / 分组核心网 / IMS”的矩阵给一次未接通定界",
            "熟悉注册失败与呼叫失败中常见 SIP 响应码的含义和典型原因",
            "理解专用承载建立失败、寻呼失败、precondition 未满足如何体现在 SIP 信令上",
            "能给出接通时延长的分段排查方法"
          ],
          "concepts": [
            "失败点定位（最后一条成功信令）",
            "403 / 404 / 408 / 480 / 488 / 500 / 503 / 504 / 580",
            "主叫侧与被叫侧拆分",
            "专用承载建立与 Rx / N5",
            "IMS 被叫寻呼",
            "precondition 与 UPDATE",
            "T-ADS 与 CS 域终结",
            "接通时延分段",
            "终端与网络能力不匹配"
          ],
          "specs": [
            {
              "id": "RFC 3261",
              "note": "SIP 响应码"
            },
            {
              "id": "RFC 3312",
              "note": "资源预留 precondition"
            },
            {
              "id": "TS 24.229",
              "note": "IMS 呼叫流程与 P-CSCF 行为"
            },
            {
              "id": "TS 23.203",
              "note": "PCC 与专用承载"
            }
          ],
          "flow": "sequenceDiagram\n    participant UEa as UE-A\n    participant PC as P-CSCF\n    participant SC as S-CSCF / TAS\n    participant PCRF\n    participant EPC as PGW / MME / eNB\n    participant UEb as UE-B 侧\n    UEa->>PC: INVITE (SDP offer)\n    PC-->>UEa: 100 Trying\n    PC->>SC: INVITE\n    SC->>UEb: INVITE（经被叫侧 IMS，触发寻呼）\n    UEb-->>SC: 183 Session Progress (SDP answer)\n    SC-->>PC: 183\n    PC->>PCRF: AAR（媒体信息）\n    PCRF->>EPC: 下发 QCI1 规则\n    EPC-->>UEa: 建立 QCI1 专用承载\n    PC-->>UEa: 183\n    UEa->>UEb: PRACK / UPDATE（本端资源就绪）\n    UEb-->>UEa: 180 Ringing\n    UEb-->>UEa: 200 OK (INVITE)\n    UEa->>UEb: ACK",
          "quiz": [
            {
              "q": "主叫用户投诉“拨号后很久才提示无法接通”，信令显示 INVITE 发出后约 30 多秒收到 408，应如何定界？",
              "a": "408 表示请求超时，说明某一跳没有在定时器内收到最终响应。应先看主叫侧是否收到 100 Trying 和 183：没有 100 说明主叫到 P-CSCF 这段就有问题（无线、IPsec、P-CSCF）；有 183 但迟迟没有 180，问题多在被叫侧（寻呼失败、被叫无线差、被叫专载失败）。再结合被叫侧信令和 Reason 头确认具体网元。"
            },
            {
              "q": "被叫回 488 Not Acceptable Here 通常意味着什么？",
              "a": "488 表示被叫侧无法接受 SDP 中的会话描述，常见是编解码或其参数不匹配（如 Offer 只带对端不支持的编码、带宽或模式参数），也可能是视频、数据通道等媒体类型被策略拒绝。排查时对比 Offer 与被叫能力、中间网元（SBC、MGCF）的编码配置。"
            }
          ],
          "practice": "画一张“主叫 / 被叫 × 终端、无线、分组核心网、IMS”的 2×4 定界矩阵，给每格写出 2 个能判断该段有问题的信令证据（例如“有 INVITE 无 100 Trying”），并用一个自拟的示例案例走一遍定界过程。"
        },
        {
          "id": "ims-quality",
          "title": "MOS、丢包、时延与抖动",
          "hours": 4,
          "goals": [
            "理解主观 MOS、POLQA 客观 MOS 和 E-model 估算 MOS 的区别与适用场景",
            "能说清丢包、抖动、端到端时延如何相互转化并共同影响 MOS",
            "会读 RTCP 报告中的丢包率、累计丢包和到达间隔抖动，并能计算 RTT",
            "能对单通、断续、回声、杂音等语音质量问题做分段定界"
          ],
          "concepts": [
            "MOS 1–5 分",
            "POLQA（P.863）与 PESQ（P.862）",
            "E-model 与 R 值（G.107）",
            "丢包与 PLC",
            "抖动缓冲（JBM）",
            "口到耳时延（G.114）",
            "RTCP SR / RR 与 RTT 计算",
            "单通与 TFT / NAT / SDP 地址",
            "编码速率自适应（CMR / ANBR）"
          ],
          "specs": [
            {
              "id": "ITU-T P.863",
              "note": "POLQA 客观语音质量评估"
            },
            {
              "id": "ITU-T G.107",
              "note": "E-model 传输规划模型"
            },
            {
              "id": "ITU-T G.114",
              "note": "单向传输时延建议"
            },
            {
              "id": "TS 26.114",
              "note": "IMS 多媒体电话的媒体处理与抖动缓冲要求"
            }
          ],
          "quiz": [
            {
              "q": "为什么说“抖动最终会变成时延或丢包”？",
              "a": "接收端用抖动缓冲把到达时间不均的包重新排齐后匀速播放。缓冲调大，晚到的包也能等到，但每个包都多等了一段时间，端到端时延增加；缓冲调小，时延小，但超过缓冲深度才到的包只能当作丢失。所以抖动对用户而言只会表现为时延增加或丢包增加。"
            },
            {
              "q": "通话中一方能听到另一方、另一方听不到（单通），可以从哪几段排查？",
              "a": "先确认是哪个方向的 RTP 中断：看发送端是否发包、接收端是否收包、中间 SBC / ATGW 是否转发。常见原因有：SDP 中 c= 地址或端口错误、NAT 或 SBC 媒体锚定异常、专用承载 TFT 与实际媒体端口不匹配导致包被丢、RoHC 上下文异常、上行覆盖受限等。"
            }
          ],
          "practice": "用 Wireshark 打开公开的 RTP 示例抓包（或自己用软电话抓的包），找到一条 RTCP RR，手工计算 RTT（A − LSR − DLSR），再用 RTP Stream Analysis 对比丢包和抖动；最后用本模块的示例时延预算表，估算你的场景下的口到耳时延。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-volte-opt",
              "note": "无线侧 VoLTE 质量优化"
            }
          ]
        },
        {
          "id": "ims-drop-opt",
          "title": "掉话与 SRVCC 优化",
          "hours": 4,
          "goals": [
            "能区分无线侧 QCI1 掉线、IMS 侧异常释放和用户感知掉话三种口径",
            "掌握 RTP 超时、会话刷新失败、无线链路失败、切换失败等掉话根因的信令特征",
            "能按准备阶段与执行阶段定位 SRVCC / eSRVCC 失败，并知道 Sv 接口与 ATCF 在其中的作用",
            "能给出掉话与 SRVCC 优化的优先级和常用手段"
          ],
          "concepts": [
            "异常 BYE 与 Reason 头",
            "RTP / RTCP 超时",
            "Session-Expires 会话刷新（RFC 4028）",
            "RLF 与重建",
            "SRVCC 准备失败 / 执行失败",
            "STN-SR、C-MSISDN 与 Sv 接口",
            "ATCF / ATGW 锚定（eSRVCC）",
            "aSRVCC / bSRVCC",
            "VoNR 掉话与 EPS Fallback"
          ],
          "specs": [
            {
              "id": "TS 23.216",
              "note": "SRVCC 架构与流程"
            },
            {
              "id": "TS 23.237",
              "note": "IMS 业务连续性（eSRVCC、ATCF）"
            },
            {
              "id": "TS 29.280",
              "note": "Sv 接口"
            },
            {
              "id": "RFC 4028",
              "note": "SIP 会话定时器"
            }
          ],
          "quiz": [
            {
              "q": "SRVCC 准备阶段失败和执行阶段失败分别是什么现象？优化方向有何不同？",
              "a": "准备阶段失败：eNB 发出带 SRVCC 指示的切换请求后，MME 经 Sv 让 MSC 准备 CS 目标资源失败，eNB 收到准备失败，UE 留在 LTE，若覆盖继续变差可能掉话；方向是查 Sv、MSC、目标 2G / 3G 资源和邻区数据。执行阶段失败：UE 收到切换命令后接入 CS 目标失败，方向是查目标小区覆盖、干扰、频点和邻区参数。"
            },
            {
              "q": "eSRVCC 引入 ATCF / ATGW 解决了什么问题？",
              "a": "普通 SRVCC 由用户归属地的 SCC AS 完成远端会话更新，媒体路径重定向要经过归属网络，切换中断时间长（漫游时更明显）。eSRVCC 在服务网络中把信令锚定在 ATCF、媒体锚定在 ATGW，切换时只在本地把媒体从 PS 侧切到 CS 侧，远端无感知，从而缩短语音中断。"
            }
          ],
          "practice": "以一次自拟的长呼测试日志（示例）为对象：标出掉话时刻前 10 秒的 RSRP / SINR、测量报告、切换或 SRVCC 事件和最后几条 SIP 信令，按本模块的根因表判断属于哪一类掉话，并给出两条优化建议。",
          "xref": [
            {
              "t": "lte",
              "m": "lte-mobility-opt",
              "note": "切换与掉线优化"
            }
          ]
        }
      ]
    },
    {
      "id": "I7",
      "title": "演进",
      "summary": "IMS 的价值在于与接入无关、业务可扩展：同一套核心既能承载 WiFi 上的语音，也能承载 RCS / 5G 消息，并正在云化、服务化，通过 IMS 数据通道把通话变成可交互的应用入口。",
      "modules": [
        {
          "id": "ims-vowifi",
          "title": "VoWiFi",
          "hours": 3,
          "goals": [
            "说清 VoWiFi 经由不可信非 3GPP 接入、ePDG 和 SWu IPsec 隧道接入 IMS 的架构",
            "掌握 ePDG 发现、IKEv2 + EAP-AKA 鉴权、IMS 注册的先后顺序",
            "理解 VoWiFi 与 VoLTE 之间切换时 IP 地址保持的原理与终端策略的作用",
            "知道 VoWiFi 在位置信息、紧急呼叫和语音质量上的特殊问题"
          ],
          "concepts": [
            "不可信非 3GPP 接入",
            "ePDG 与 SWu（IKEv2 / IPsec）",
            "EAP-AKA 与 3GPP AAA",
            "S2b 接口与 PGW 锚定",
            "ePDG 发现（DNS FQDN）",
            "双重 IPsec（SWu + IMS-AKA）",
            "WiFi / 蜂窝切换与 IP 保持",
            "接入类型 IEEE-802.11",
            "5G 下的 N3IWF"
          ],
          "specs": [
            {
              "id": "TS 23.402",
              "note": "非 3GPP 接入 EPC 架构（ePDG、S2b）"
            },
            {
              "id": "TS 33.402",
              "note": "非 3GPP 接入安全（EAP-AKA、IKEv2）"
            },
            {
              "id": "TS 24.302",
              "note": "非 3GPP 接入的终端过程（ePDG 选择等）"
            },
            {
              "id": "GSMA IR.51",
              "note": "不可信 WiFi 上的 IMS 语音、视频与短信要求"
            }
          ],
          "flow": "sequenceDiagram\n    participant UE\n    participant AP as WiFi AP\n    participant EPDG as ePDG\n    participant AAA as 3GPP AAA / HSS\n    participant PGW\n    participant PC as P-CSCF\n    UE->>AP: 接入 WiFi，获得本地 IP\n    UE->>UE: DNS 解析 ePDG FQDN\n    UE->>EPDG: IKE_SA_INIT\n    EPDG-->>UE: IKE_SA_INIT 响应\n    UE->>EPDG: IKE_AUTH（身份标识，请求 IMS APN）\n    EPDG->>AAA: 获取鉴权向量（EAP-AKA）\n    AAA-->>EPDG: EAP-Request/AKA-Challenge\n    EPDG-->>UE: IKE_AUTH（EAP 质询）\n    UE->>EPDG: IKE_AUTH（EAP 响应）\n    EPDG->>AAA: 转发 EAP 响应校验\n    AAA-->>EPDG: EAP-Success\n    EPDG->>PGW: Create Session Request（S2b）\n    PGW-->>EPDG: 分配 IP / P-CSCF 地址\n    EPDG-->>UE: IKE_AUTH 完成，SWu 隧道建立\n    UE->>PC: REGISTER（经隧道，接入类型 IEEE-802.11）",
          "quiz": [
            {
              "q": "VoWiFi 用户的 SIP 信令为什么会经过两层 IPsec？",
              "a": "第一层是 UE 与 ePDG 之间的 SWu IPsec 隧道，保护不可信 WiFi 上的所有流量，并让流量进入运营商 EPC；第二层是 IMS-AKA 在 UE 与 P-CSCF 之间建立的 IPsec SA，保护 SIP 信令。两层的端点和目的不同，所以叠加在一起。"
            },
            {
              "q": "VoWiFi 通话切换到 VoLTE 时，通话为什么可以不中断？",
              "a": "ePDG 经 S2b 接到的 PGW 与 LTE 下的 PGW 可以是同一个 IMS APN 锚点。切换时终端请求保持原有 PDN 连接，PGW 保持 UE 的 IP 地址不变，IMS 层看到的联系地址不变，只需更新接入类型等信息，媒体继续流动。何时切换由终端策略和网络下发的门限决定，因厂家而异。"
            }
          ],
          "practice": "在手机上开启 WiFi 通话（若运营商和机型支持），在工程模式或设置界面观察注册状态与接入类型；再查阅 TS 23.003 中 ePDG FQDN 的格式，用你所在网络的 MCC / MNC（公开信息）写出对应的 FQDN 示例。"
        },
        {
          "id": "ims-rcs",
          "title": "RCS 与 5G 消息",
          "hours": 3,
          "goals": [
            "说出 RCS 的定位、GSMA Universal Profile 的作用以及 5G 消息与 RCS 的关系",
            "理解 RCS 的能力发现、寻呼模式（SIP MESSAGE）与会话模式（MSRP）消息、文件传输的实现方式",
            "了解 Chatbot / MaaP 的架构角色和行业消息的基本流程",
            "知道 RCS 不可达时回落短信的机制与互通问题"
          ],
          "concepts": [
            "RCS 与 Universal Profile",
            "能力发现（SIP OPTIONS / Presence）",
            "Pager Mode：SIP MESSAGE",
            "Large Message / Session Mode：MSRP",
            "CPIM 封装与 IMDN 状态报告",
            "HTTP 文件传输",
            "群聊与会议焦点",
            "Chatbot 与 MaaP",
            "回落短信"
          ],
          "specs": [
            {
              "id": "GSMA RCC.07",
              "note": "RCS 高级通信业务与客户端规范"
            },
            {
              "id": "GSMA RCC.71",
              "note": "RCS Universal Profile"
            },
            {
              "id": "RFC 4975",
              "note": "MSRP 消息会话中继协议"
            },
            {
              "id": "RFC 3428",
              "note": "SIP MESSAGE 即时消息扩展"
            }
          ],
          "quiz": [
            {
              "q": "RCS 的一对一消息有哪两种承载方式？各适合什么场景？",
              "a": "一是寻呼模式，用 SIP MESSAGE 直接在信令里携带内容，适合短小、偶发的消息，没有会话建立开销；二是会话模式，先用 INVITE 建立会话，再用 MSRP 在媒体通道里传消息，适合连续聊天和较大内容。文件通常走 HTTP 上传下载，消息里只传链接和元数据。"
            },
            {
              "q": "5G 消息和传统短信相比，网络实现上的本质区别是什么？",
              "a": "传统短信是信令通道里的一段短数据（SMS over SGs / IMS，见 4.5），长度和格式受限；5G 消息基于 IMS 上的 RCS，用 SIP / MSRP / HTTP 承载富媒体、卡片、菜单和 Chatbot 交互，依赖终端 RCS 客户端和 RCS 业务平台。对方不支持时可以回落为短信。"
            }
          ],
          "practice": "查阅 GSMA 官网公开的 RCS Universal Profile 文档目录，整理一张表：功能名称（如一对一聊天、群聊、文件传输、Chatbot）、使用的协议、是否依赖 IMS 注册；再用 Wireshark 打开公开的 SIP MESSAGE 示例包观察其结构。"
        },
        {
          "id": "ims-cloud",
          "title": "云化 IMS 与 IMS 数据通道",
          "hours": 3,
          "goals": [
            "理解 IMS 从专用硬件到 NFV 虚拟化、再到云原生容器化的演进路线和收益",
            "知道 5G 时代 IMS 与 5GC 交互方式的变化（P-CSCF 发现、N5 / Rx、服务化接口）",
            "掌握 IMS 数据通道的基本原理：在通话中建立基于 SCTP over DTLS 的数据通道",
            "能说出数据通道的典型应用和部署中的问题"
          ],
          "concepts": [
            "NFV 与 MANO",
            "云原生（容器、微服务、弹性伸缩）",
            "控制面与媒体面分离",
            "IMS 与 5GC 的服务化交互",
            "N5（P-CSCF ↔ PCF）",
            "IMS 数据通道（Rel-16 起）",
            "SCTP over DTLS over UDP",
            "Bootstrap 数据通道与应用数据通道",
            "DCSF / 媒体功能（Rel-18 架构增强）"
          ],
          "specs": [
            {
              "id": "TS 23.228",
              "note": "IMS 架构（含数据通道相关架构增强）"
            },
            {
              "id": "TS 26.114",
              "note": "IMS 多媒体电话媒体处理（含数据通道媒体）"
            },
            {
              "id": "TS 23.501",
              "note": "5G 系统架构（IMS 与 5GC 交互）"
            },
            {
              "id": "ETSI GS NFV 002",
              "note": "NFV 架构框架"
            }
          ],
          "quiz": [
            {
              "q": "IMS 云化后，为什么常说“控制面适合弹性伸缩、媒体面要关注转发性能”？",
              "a": "CSCF、TAS 等控制面网元处理的是信令事务，状态可以外置、实例可以按负荷增减，适合微服务化和弹性伸缩；SBC 媒体面、ATGW、MRF 处理的是持续的 RTP 流，对时延、抖动和包转发性能敏感，在通用服务器上需要用加速技术或专用资源保障，不能简单按信令模式伸缩。"
            },
            {
              "q": "IMS 数据通道和普通的 App 内数据传输相比，有什么不同？",
              "a": "数据通道作为通话的一部分，在 SDP 中协商、随呼叫建立，可以使用 IMS 的 QoS 承载和号码身份，用户无需另装 App 即可在通话中共享屏幕、位置、文件或打开交互界面；普通 App 走互联网数据，没有与通话绑定的身份与 QoS 保障。代价是需要终端和网络都支持新能力。"
            }
          ],
          "practice": "画一张对比图：传统 ATCA 专用硬件 IMS、NFV 虚拟机化 IMS、云原生容器化 IMS 三种形态在部署单元、扩容方式、升级方式、故障恢复上的差异；再写出一个你设想的 IMS 数据通道应用（如通话中远程协助），说明它需要哪些网络能力。"
        }
      ]
    }
  ]
};
