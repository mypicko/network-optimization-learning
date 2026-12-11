// IMS 路径 · 阶段 5 语音连续性与互通：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 5.1 SRVCC / eSRVCC 与 T-ADS 域选择 ─────────────
  "ims-srvcc": {
    sections: [
      {
        h: "从 IMS 视角重新看 SRVCC",
        p: [
          "从 IMS 视角看，**SRVCC** 的关键是会话在呼叫建立时就有锚点，切换时只改锚点到终端的接入腿，远端腿尽量不动（TS 23.237 / TS 23.216）。",
          "LTE 路线 5.3 从无线和 EPC 角度讲了 SRVCC：B2 测量、Sv 接口、MME 拆分承载。本模块换到 **IMS 视角**：会话在呼叫建立时如何被“锚定”、切换那一刻 IMS 里发生了什么、多会话和振铃态怎么处理，以及与之配套的**域选择**问题。",
          "IMS 业务连续性的总规范是 **TS 23.237**，SRVCC 的 EPC / 电路域部分在 **TS 23.216**。贯穿二者的思想是：**会话必须在呼叫建立时就有一个锚点**，切换时只需改锚点到终端这一段（接入腿），远端那一段（远端腿）尽量不动。"
        ],
        table: {
          head: ["概念", "含义"],
          rows: [
            ["接入腿（access leg）", "锚点到本端终端的一段，SRVCC 时从 PS 换成 CS"],
            ["远端腿（remote leg）", "锚点到对端的一段，理想情况下切换时不变"],
            ["SCC AS", "归属网中的业务连续性 AS，按 iFC 触发，作为会话锚点"],
            ["ATCF / ATGW", "服务网中的信令 / 媒体锚点（eSRVCC，R10）"],
            ["STN-SR", "MSC Server 发起会话转移时使用的号码，指向 SCC AS 或 ATCF"],
            ["C-MSISDN", "用于关联电路域与 IMS 中同一用户的号码"]
          ]
        }
      },
      {
        h: "锚定：SCC AS 要站在离终端最近的位置",
        p: [
          "**SCC AS** 通过 iFC 触发进入会话并充当锚点，它在主叫会话中应第一个被触发、在被叫会话中应最后一个，即在 AS 链中最靠近终端。"
        ],
        list: [
          "SCC AS 通过 iFC 触发进入会话。为了切换时只改接入腿，它在**主叫会话中应是第一个被触发的 AS，在被叫会话中应是最后一个**，即在 AS 链中最靠近终端，常见做法是与 TAS 合设或排序紧邻。",
          "SCC AS 在 IMS 注册时通过第三方注册了解用户的能力（如是否支持振铃态 SRVCC、通话中 SRVCC），这些能力由终端在 Contact 中用特性标签声明，例如 +g.3gpp.srvcc-alerting、+g.3gpp.mid-call。",
          "基本 SRVCC 中，HSS 签约的 STN-SR 指向 SCC AS。切换时 MSC Server 用 STN-SR 发 INVITE，SCC AS 找到对应会话，再向远端发 re-INVITE / UPDATE 把媒体改到电路域侧的 CS-MGW，所以**要更新远端腿**，路径长时中断明显。"
        ],
        tip: "SCC AS 没有被锚定进会话（iFC 顺序错、没触发）时，MSC 的转移 INVITE 找不到会话，SRVCC 会在 IMS 侧失败，表现为无线侧切换成功但通话断了。"
      },
      {
        h: "eSRVCC：注册时就把 ATCF 放进路径",
        p: [
          "**eSRVCC** 在 UE 注册时就把服务网的 ATCF 加入路径、让 STN-SR 指向 ATCF，切换时由 ATCF 指示 ATGW 把媒体改到 CS-MGW，远端腿不变，中断更短。"
        ],
        steps: [
          "UE 注册时，P-CSCF 把 REGISTER 先交给本网 **ATCF**（常与 P-CSCF / SBC 合设）。ATCF 决定是否为该用户提供锚定，若提供则把自己加入 **Path** 头，并分配一个**指向自己的 STN-SR**。",
          "S-CSCF 向 SCC AS 做第三方注册，SCC AS 拿到 ATCF 的信息后，经 **Sh** 把 HSS 中该用户的 STN-SR 更新为 ATCF 分配的值；HSS 再把新 STN-SR 推给 MME。",
          "SCC AS 把会话转移标识（ATU-STI）和 C-MSISDN 提供给 ATCF，以便日后 ATCF 识别用户、通知 SCC AS。",
          "呼叫建立时，ATCF 决定是否在媒体路径中插入 **ATGW**，把媒体锚定在服务网。",
          "SRVCC 发生时，MSC Server 用 STN-SR 发的 INVITE 到达 ATCF；ATCF 通过 C-MSISDN 找到会话，指示 ATGW 把媒体从终端的 LTE 地址改到 CS-MGW 地址，**远端腿不变**；随后 ATCF 通知 SCC AS 更新会话状态。"
        ],
        table: {
          head: ["比较", "SRVCC（锚在 SCC AS）", "eSRVCC（锚在 ATCF / ATGW）"],
          rows: [
            ["STN-SR 指向", "归属网 SCC AS", "服务网 ATCF"],
            ["切换时要改的媒体段", "远端腿（对端的媒体地址）", "仅 ATGW 到终端一侧"],
            ["漫游 / 跨网时中断", "受远端路径影响，较长", "本地完成，较短"],
            ["前提", "SCC AS 锚定", "注册时 ATCF 在路径中、STN-SR 已更新"]
          ]
        }
      },
      {
        h: "多会话、振铃态与 SRVCC 之后",
        p: [
          "基本 SRVCC 只转移当前活动会话；有保持通话时需要 mid-call SRVCC，振铃中的会话需要 aSRVCC，振铃前的主叫会话需要 bSRVCC。"
        ],
        table: {
          head: ["场景", "所需能力", "IMS 侧要点"],
          rows: [
            ["只有一路通话", "基本 SRVCC", "转移当前活动会话"],
            ["一路通话 + 一路保持", "mid-call SRVCC（终端标签 +g.3gpp.mid-call）", "SCC AS / ATCF 把保持会话的状态一并传给 MSC Server，MSC 在电路域重建保持状态"],
            ["会议中", "mid-call 增强", "会议状态信息转给 MSC，因实现而异"],
            ["主叫已振铃 / 被叫正在振铃", "aSRVCC（+g.3gpp.srvcc-alerting）", "转移处于早期对话的会话，避免振铃中出覆盖就失败"],
            ["振铃前（仅主叫）", "bSRVCC（pre-alerting）", "R11 起的进一步增强"]
          ]
        },
        after: [
          "SRVCC 之后，终端在电路域通话，MSC Server 在 IMS 中“代表”用户维持会话（MSC 通常需支持 IMS 集中业务相关能力，或至少能作为 SIP 用户代理）。通话结束、终端回到 LTE 后，终端需要恢复 IMS 注册状态，期间被叫可能经 T-ADS 被送往电路域。",
          "反方向的 **rSRVCC**（电路域回到 LTE 上的 IMS）、视频的 **vSRVCC** 与 **5G-SRVCC**（NR 到 UTRAN）规范中都有定义，但现网部署很少；随着 2G/3G 退网，SRVCC 的重要性在下降，NR 到 LTE 的 VoNR 移动性靠 PS 切换完成（见 5.4）。"
        ]
      },
      {
        h: "主叫域选择：终端怎么决定用 IMS 还是电路域？",
        p: ["主叫域选择在终端，依据 TS 23.221 / TS 24.301 / TS 24.167 中的若干参数："],
        table: {
          head: ["输入", "取值", "影响"],
          rows: [
            ["IMS VoPS 指示", "MME / AMF 在附着、TAU、注册接受中下发", "为否时终端不在该网络上发起 IMS 语音"],
            ["语音域偏好", "仅 CS / CS 优先 IMS 次之 / IMS 优先 CS 次之 / 仅 IMS", "决定首选域与回退方式"],
            ["终端使用设置", "语音为主 / 数据为主", "语音为主的终端在 LTE 上拿不到语音能力时，会离开 LTE 去能打电话的系统"],
            ["IMS 注册状态", "已注册 / 未注册 MMTel", "未注册时无法用 IMS 发起语音"]
          ]
        },
        tip: "“打电话总是 CSFB”的终端侧排查顺序：VoPS 指示 → 语音域偏好 → IMS 是否注册成功且带 MMTel 的 ICSI。"
      },
      {
        h: "T-ADS：被叫域选择",
        p: [
          "被叫的域选择在网络侧，叫 **T-ADS（Terminating Access Domain Selection）**，一般由 SCC AS 执行。它要回答：这通来电送到用户的 IMS（PS）接入，还是送到电路域？"
        ],
        steps: [
          "SCC AS 先看用户的 IMS 注册状态：未注册 MMTel，直接走电路域（例如借助电路域路由号码 CSRN 或把呼叫送往 MSC）。",
          "已注册时，SCC AS 可经 **Sh** 向 HSS 请求 T-ADS 信息；HSS 再经 S6a 的 **IDR（带 T-ADS 数据请求）**向 MME 查询，MME 返回当前的 IMS VoPS 支持情况、RAT 类型和最近活动时间。",
          "若用户当前所在的 TA 不支持 IMS 语音（比如在不支持 VoPS 的区域或 RAT），SCC AS 选择电路域；否则送 IMS。",
          "IMS 投递失败（超时、480 等）时，部分实现会再尝试电路域，具体策略因运营商而异。"
        ],
        after: ["T-ADS 与被叫 CSFB 是配套的：送往电路域的来电会经 MSC / SGs 寻呼终端，终端随后 CSFB 回落接听。"]
      }
    ]
  },

  // ───────────── 5.2 与 CS / PSTN 互通 ─────────────
  "ims-interwork": {
    sections: [
      {
        h: "什么时候需要互通？",
        p: [
          "**IMS 与 CS / PSTN 互通**是在 IMS 与电路域之间转换信令（SIP ↔ ISUP / BICC）和媒体，由 BGCF、MGCF、IM-MGW 共同完成，主要规范是 TS 29.163。",
          "IMS 用户的被叫如果不是 IMS 用户——固定电话、2G/3G 电路域用户、尚未开通 VoLTE 的手机、其他运营商的电路域网络——呼叫就必须离开 IMS，转换成 ISUP / BICC 等电路域信令和 TDM 或电路域媒体。反方向的来电同理。**BGCF、MGCF、IM-MGW** 的网元介绍见 2.4。"
        ],
        table: {
          head: ["网元 / 接口", "作用"],
          rows: [
            ["BGCF", "决定在哪里“出局”：本网 MGCF，还是交给另一网络的 BGCF"],
            ["MGCF", "信令转换：SIP ↔ ISUP / BICC；控制 IM-MGW"],
            ["IM-MGW", "媒体转换：RTP ↔ TDM 或电路域承载，按需转码、放音、收发 DTMF"],
            ["Mi / Mj / Mk", "CSCF→BGCF / BGCF→MGCF / BGCF→BGCF，均为 SIP"],
            ["Mg", "MGCF → I-CSCF / CSCF（入局方向），SIP"],
            ["Mn", "MGCF ↔ IM-MGW，H.248（TS 29.332）"]
          ]
        }
      },
      {
        h: "出局路由：ENUM 查不到就交给 BGCF",
        p: [
          "S-CSCF 对 Tel URI 被叫先做 ENUM（DNS NAPTR）查询，查到 SIP URI 就按 IMS 路由，查不到就交给 BGCF 选出局点，再由 MGCF 转成 ISUP IAM 送往电路域。"
        ],
        flow: `sequenceDiagram
    participant S as 主叫 S-CSCF
    participant DNS as ENUM / DNS
    participant BG as BGCF
    participant MG as MGCF
    participant MGW as IM-MGW
    participant CS as 电路域交换机
    Note over S: 收到 Request-URI 为 Tel URI 的 INVITE
    S->>DNS: NAPTR 查询（号码倒序加 ENUM 域）
    DNS-->>S: 无记录（号码不在 IMS）
    S->>BG: INVITE
    Note over BG: 号码分析，选本网 MGCF 出局
    BG->>MG: INVITE（SDP offer）
    MG->>MGW: H.248 Add（建立 RTP 端点和 TDM 端点）
    MGW-->>MG: Reply
    MG->>CS: ISUP IAM
    CS-->>MG: ACM / ANM
    MG-->>S: 18x / 200 OK（经 BGCF）`,
        steps: [
          "主叫 S-CSCF 收到 Request-URI 为 Tel URI 的 INVITE（如 tel:+8615500000003，示例虚构）。",
          "S-CSCF 把号码倒序加点、加 ENUM 域名后缀，做 DNS **NAPTR** 查询（ENUM，RFC 6116），例如 3.0.0.0.0.0.0.0.5.5.1.6.8 加运营商 ENUM 域。运营商一般使用私有 ENUM 树而非公共 e164.arpa。",
          "查到 E2U+sip 类型的记录，就得到 SIP URI，如 sip:+8615500000003@ims.mnc001.mcc001.3gppnetwork.org，说明对方是 IMS 用户，按域名路由到其 I-CSCF。",
          "查不到（如返回不存在），说明号码在电路域 / PSTN，S-CSCF 把请求交给 **BGCF**。",
          "BGCF 按号码分析选出口：本网有对应 MGCF 就选本网 MGCF；需要从别的网络出局就交给对方 BGCF（或经 IBCF 互联）。",
          "MGCF 把 INVITE 转换成 ISUP **IAM** 送往电路域交换机，并通过 H.248 在 IM-MGW 上建立 RTP 端点和 TDM 端点。"
        ],
        tip: "“打固话 / 异网号码失败而打 VoLTE 用户正常”，优先看 ENUM 查询结果和 BGCF 路由数据；号码规整（是否带国家码、区号前缀）出错会让 ENUM 和 BGCF 都匹配失败。"
      },
      {
        h: "SIP 与 ISUP 消息映射",
        p: [
          "MGCF 在 SIP 与 ISUP 之间逐条映射呼叫消息：INVITE 对应 IAM，180 对应 ACM，200 OK 对应 ANM，BYE 对应 REL。"
        ],
        table: {
          head: ["IMS 侧（SIP）", "电路域侧（ISUP）", "说明"],
          rows: [
            ["INVITE", "IAM（初始地址消息）", "号码、主叫号码、承载能力等参数互相映射"],
            ["180 Ringing", "ACM（被叫空闲指示）", "被叫开始振铃"],
            ["183 Session Progress", "ACM（无指示）或 CPG", "常伴随早期媒体（回铃音、提示音带内送达）"],
            ["200 OK（INVITE）", "ANM（应答）", "开始计费"],
            ["BYE", "REL（释放）", "携带原因值"],
            ["200 OK（BYE）", "RLC（释放完成）", "—"]
          ]
        },
        after: [
          "precondition 也要互通：ISUP 中的**连续性检验（COT）**概念上与资源预留前提相似，TS 29.163 规定了二者如何对应，MGCF 在电路一侧准备就绪前不会让呼叫进入振铃。",
          "主叫号码显示限制（Privacy）与 ISUP 中的地址显示指示互相映射；前转信息（History-Info）与 ISUP 改号信息互相映射。"
        ]
      },
      {
        h: "原因值映射：排障的“字典”",
        p: [
          "MGCF 把 ISUP 原因值映射为 SIP 响应码，例如原因值 1（空号）对应 404、17（用户忙）对应 486，典型映射见 RFC 3398。"
        ],
        table: {
          head: ["ISUP 原因值", "含义", "映射到 SIP（RFC 3398 示意）"],
          rows: [
            ["1", "空号（未分配号码）", "404 Not Found"],
            ["16", "正常清除", "BYE（正常释放）"],
            ["17", "用户忙", "486 Busy Here"],
            ["18", "用户未响应", "408 Request Timeout"],
            ["19", "用户已振铃无应答", "480 Temporarily Unavailable"],
            ["21", "呼叫被拒绝", "403 Forbidden"],
            ["34", "无可用电路", "503 Service Unavailable"]
          ]
        },
        after: ["上表是 RFC 3398 中的典型映射，TS 29.163 在 IMS 场景下有细化，各厂家 MGCF 也允许配置。统计接通率时，要先确认 486 / 480 这类“用户原因”是否由电路域原因值映射而来，再决定是否计入网络失败。"]
      },
      {
        h: "媒体面：转码、回铃音与 DTMF",
        p: [
          "**IM-MGW** 在互通媒体面上做三件事：AMR-WB / EVS 与 G.711 之间转码、透传回铃音和提示音、在 RTP telephone-event 与带内 DTMF 之间转换。"
        ],
        table: {
          head: ["问题", "IM-MGW 的处理"],
          rows: [
            ["编码不同", "IMS 侧 AMR-WB / EVS 与 PSTN 侧 G.711（国内通常为 A 律）之间**转码**，高清语音降为窄带"],
            ["回铃音 / 提示音", "电路域在带内送回铃音或“您拨打的号码是空号”等提示，IM-MGW 透传，MGCF 发 183 带 SDP 让 IMS 终端播放早期媒体"],
            ["DTMF", "IMS 侧常用 RTP telephone-event（RFC 4733），PSTN 侧为带内双音多频，IM-MGW 互相转换"],
            ["与 3G 电路域 AMR 互通", "若两侧编码兼容，可通过 TrFO / TFO 等手段减少转码，实际效果因网络而异"]
          ]
        },
        tip: "IMS 用户呼叫固话时听不到回铃音，常见原因是 183 的 SDP 与 P-Early-Media 处理不当，或终端在 180 之后才打开下行媒体；先看 IM-MGW 是否在 ANM 之前就向 IMS 侧发出了 RTP。"
      },
      {
        h: "入局方向与号码规整",
        p: [
          "来自电路域的呼叫由 MGCF 转成 INVITE、经 Mg 送到 I-CSCF，之后与普通被叫一致；IMS 内部统一使用带国家码的 E.164 Tel URI，本地拨号需要规整。"
        ],
        list: [
          "来自电路域的呼叫到达 MGCF，MGCF 把 IAM 转成 INVITE，经 Mg 接口送到 I-CSCF，I-CSCF 查 HSS 找到被叫的 S-CSCF，之后与普通被叫一致（含 T-ADS，见 5.1）。",
          "IMS 内部统一使用全局 E.164 格式的 Tel URI（+ 国家码），用户拨的本地号码（如不带区号的固话、短号码）需要规整：终端可在 Tel URI 中带 phone-context 表示号码所属的上下文，网络（S-CSCF / TAS）再按号码分析规则转换。",
          "运营商之间的 IMS 互联可以直接用 SIP（经 IBCF / II-NNI，规范 TS 29.165），也可能仍经 SIP-I 或 ISUP 互联，取决于双方网络。"
        ],
        tip: "互通问题定界：先看 INVITE 是否到达 MGCF（IMS 路由问题），再看 IAM 是否发出、电路域回了什么原因值（电路域问题），最后看 IM-MGW 媒体是否双向（媒体问题）。"
      }
    ]
  },

  // ───────────── 5.3 漫游：S8HR 与 LBO ─────────────
  "ims-roaming": {
    sections: [
      {
        h: "VoLTE 漫游的核心问题：IMS 放在哪一边？",
        p: [
          "VoLTE 漫游要决定 **IMS APN 的 PGW、P-CSCF 和媒体路径**放在哪一边：放在拜访网是 **LBO（本地疏导）**，放在归属网是 **S8HR（S8 归属路由）**。",
          "用户漫游到别的运营商网络（拜访网 VPLMN）时，无线和 MME / SGW 一定在拜访网，S-CSCF、TAS、HSS 一定在归属网（HPLMN）。悬而未决的是中间三样：**IMS APN 的 PGW、P-CSCF、媒体路径**放在哪一边。不同的选择形成两大类架构，GSMA IR.65（IMS 漫游与互通指南）和 IR.88（LTE 漫游指南）对此有描述。"
        ],
        table: {
          head: ["组件", "LBO（本地疏导）", "S8HR（S8 归属路由）"],
          rows: [
            ["IMS APN 的 PGW", "拜访网", "归属网"],
            ["P-CSCF", "拜访网", "归属网"],
            ["PCRF（承载策略）", "拜访网，经 S9 与归属网交互（如部署）", "归属网"],
            ["IMS 信令路径", "拜访网 P-CSCF →（IBCF / IPX）→ 归属网 I/S-CSCF", "终端 → 拜访网 SGW → S8 隧道 → 归属网 PGW → 归属网 P-CSCF"],
            ["拜访网 IMS 是否参与", "参与", "普通呼叫不参与"]
          ]
        }
      },
      {
        h: "LBO：拜访网提供 P-CSCF",
        p: [
          "**LBO（本地疏导）** 架构中终端使用拜访网的 PGW 和 P-CSCF，信令经 IBCF / IPX 送到归属网；它便于本地紧急呼叫、合法监听和就近媒体，但双方互通测试成本高。"
        ],
        list: [
          "终端在拜访网 PGW 上建立 IMS PDN 连接，拿到拜访网的 P-CSCF 地址，REGISTER 经拜访网 P-CSCF、IBCF、IPX 送到归属网 I-CSCF。",
          "P-CSCF 在请求中加 **P-Visited-Network-ID** 头，归属网 S-CSCF 据此检查是否与该拜访网有漫游协议。",
          "媒体路径有两种：回到归属网再出去（**LBO-HR**，媒体经归属网）或由拜访网直接路由（**LBO-VR**，借助 TRF 等功能，媒体就近），后者能节省国际传输和时延。",
          "优点：拜访网掌握信令和媒体，便于本地紧急呼叫、合法监听、eSRVCC（ATCF 在拜访网）和就近媒体。",
          "缺点：双方都要部署 IMS 互联、对齐大量 SIP 细节（P- 头、编码、业务），互通测试成本高，实际推进慢。"
        ]
      },
      {
        h: "S8HR：把 IMS 流量当成普通数据送回家",
        p: [
          "S8HR 的思路是让拜访网“只做 LTE 漫游”：IMS APN 和普通数据一样走 S8 回归属网 PGW，所有 SIP 信令和 RTP 媒体都在 GTP-U 隧道里，拜访网 IMS 完全不参与普通呼叫。它复用已有的 LTE 数据漫游通道，部署快，因此成为业界主流的 VoLTE 漫游方案。"
        ],
        table: {
          head: ["S8HR 要额外解决的问题", "常见思路（因方案而异）"],
          rows: [
            ["拜访网要支持 QCI 1 / QCI 5 漫游承载", "拜访网 MME / SGW 接受归属网 PGW 发起的 QCI 1 专用承载，并按协议配置 IMS VoPS 指示"],
            ["紧急呼叫必须本地处理", "终端建立拜访网本地的紧急 PDN 和本地 IMS 紧急注册，或拜访网不支持时走电路域（见 4.6）"],
            ["拜访网合法监听要求", "需要在拜访网承载层实现监听能力，3GPP 有针对 S8HR 的监听方案"],
            ["SRVCC 的锚点", "ATCF 若只能在归属网，切换时远端更新路径变长，中断时间可能增加"],
            ["时延", "媒体绕回归属网，国际漫游时端到端时延上升"]
          ]
        },
        tip: "S8HR 下拜访网 MME 的 IMS VoPS 指示是“按漫游伙伴”配置的：指示为否，漫游用户就会 CSFB 或不能打电话，这是漫游 VoLTE 不可用最常见的原因之一。"
      },
      {
        h: "LBO 与 S8HR 的漫游信令有什么区别？",
        p: [
          "LBO 与 S8HR 的信令差异主要在 P-CSCF 由哪一侧 PGW 下发、QCI 1 承载由哪一侧 PCRF 触发以及计费方式，P-Access-Network-Info 则都携带拜访网小区信息。"
        ],
        table: {
          head: ["环节", "LBO", "S8HR"],
          rows: [
            ["P-CSCF 发现", "拜访网 PGW 经 PCO 下发拜访网 P-CSCF", "归属网 PGW 经 PCO 下发归属网 P-CSCF"],
            ["P-Access-Network-Info", "拜访网小区信息", "同样携带拜访网小区信息，由终端填写"],
            ["QCI 1 承载触发", "拜访网 P-CSCF → 拜访网 PCRF", "归属网 P-CSCF → 归属网 PCRF → 归属网 PGW → S8 → 拜访网"],
            ["号码规整", "拜访网本地号码需在归属网按拜访国上下文处理", "同左，依赖 phone-context 与归属网号码分析"],
            ["计费", "双方 IMS 都产生计费记录", "主要按数据漫游方式结算，IMS 计费在归属网"]
          ]
        }
      },
      {
        h: "5G 漫游与常见问题",
        p: [
          "5G SA 下 IMS DNN 可采用与 S8HR 思路一致的归属路由（常称 N9HR）；漫游语音的常见问题集中在接续时延、被叫 T-ADS 信息缺失和本地紧急号码识别。"
        ],
        list: [
          "5G SA 下 IMS DNN 同样可以采用归属路由（Home Routed）：PDU 会话的锚点 SMF / UPF 在归属网，思路与 S8HR 一致，业界也常称 N9HR；语音 QoS 由归属网 PCF 决定，拜访网 SMF / AMF / gNB 执行。",
          "漫游接续时延比本地长：IPX 往返、国际传输、IPsec 下的 SIP 重传都会叠加，抓包时要看每一跳的时间戳。",
          "漫游时的被叫：主叫在归属网 TAS 处理后，被叫 T-ADS 依然要查询拜访网 MME 的 VoPS 状态（经 HSS），漫游接口不通会导致 T-ADS 信息缺失，被叫可能被错误地送往电路域。",
          "漫游用户的本地紧急号码识别依赖拜访网下发的紧急号码列表（见 4.6）。"
        ],
        tip: "评估一个漫游伙伴的 VoLTE 是否可用，按顺序核对：漫游协议是否包含 IMS APN、拜访网 VoPS 指示、QCI 1 承载能否建立、紧急呼叫方案。"
      }
    ]
  },

  // ───────────── 5.4 VoNR 与 EPS Fallback ─────────────
  "ims-vonr": {
    sections: [
      {
        h: "5G SA 下 VoNR 与 EPS Fallback 有什么区别？",
        p: [
          "5G SA 语音有两种承载方式：**VoNR** 直接在 NR 上建立 5QI 1 QoS 流承载语音，**EPS Fallback（EPS FB）** 则在呼叫建立时把终端送回 LTE、用 VoLTE 完成。",
          "5G SA 没有电路域，语音只能靠 IMS，两种方式的区别只在于**语音媒体由谁承载**。两者对 IMS 是透明的：SIP / SDP 不变，变的是承载层和接入网。"
        ],
        table: {
          head: ["比较项", "VoNR", "EPS Fallback"],
          rows: [
            ["语音媒体承载", "NR，5QI 1 QoS 流", "LTE，QCI 1 EPS 承载"],
            ["网络要求", "NR 连续覆盖、gNB 语音特性、5GC 与 IMS 对接", "NR 与 LTE 互操作；最好有 N26"],
            ["接续时延", "与 VoLTE 相当", "多一次系统间转换，额外时延明显，取决于有无 N26 和是否先测量"],
            ["通话中数据", "保持在 5G", "降到 4G"],
            ["通话中移动出 NR", "经 N26 切换到 LTE 继续通话", "已在 LTE，无此问题"],
            ["演进定位", "目标方案", "SA 早期过渡方案"]
          ]
        }
      },
      {
        h: "注册阶段：VoPS 指示与 IMS PDU 会话",
        p: [
          "5G 注册时 AMF 在 Registration Accept 中下发 **IMS VoPS** 指示，终端再建立 DNN 为 ims 的 PDU 会话并完成 IMS 注册；采用 EPS Fallback 的网络同样指示支持 VoPS。"
        ],
        steps: [
          "终端在 5G 注册，AMF 在 Registration Accept 的 5GS 网络特性中下发 **IMS VoPS** 指示（分 3GPP 接入和非 3GPP 接入），以及紧急业务（EMC）、紧急回落（EMF）、是否有 N26 互通（IWK N26）等。",
          "注意：采用 EPS Fallback 的网络也会把 IMS VoPS 指示为“支持”，因为语音确实能通过回落完成；终端才会在 NR 上注册 IMS、发起呼叫。",
          "终端建立 DNN 为 ims 的 PDU 会话，SMF 选择 P-CSCF 并经 PCO 下发地址，5QI 5 的 QoS 流承载 SIP 信令。",
          "终端完成 IMS 注册（见 3.2），P-Access-Network-Info 为 3GPP-NR-FDD 或 3GPP-NR-TDD 类型。"
        ],
        tip: "SMF 一般与 PGW-C 合设（SMF+PGW-C），IMS PDU 会话在 4G / 5G 之间移动时 IP 地址保持，IMS 注册不需要重做，这是 EPS FB 和 VoNR 移动性的基础。"
      }
      ,
      {
        h: "VoNR 呼叫：5G 侧的承载建立",
        p: [
          "VoNR 呼叫中，P-CSCF 经 N5 或 Rx 把媒体描述交给 PCF，PCF 经 SMF、AMF 让 gNB 建立 5QI 1 QoS 流和语音专用 DRB，流程与 LTE 建立 QCI 1 承载一一对应。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant SMF as SMF+PGW-C
    participant PCF
    participant P as P-CSCF
    UE->>P: INVITE（SDP offer，经 5QI 5 QoS 流）
    P-->>UE: 100 Trying
    Note over P: 被叫侧返回 183（SDP answer）
    P->>PCF: N5 或 Rx：上报媒体描述
    PCF->>SMF: N7：策略更新（新增 5QI 1 规则）
    SMF->>AMF: N11：N1N2 消息（N2 QoS 流信息 + N1 PDU 会话修改命令）
    AMF->>gNB: PDU Session Resource Modify Request（5QI 1，GFBR / MFBR）
    gNB->>UE: RRCReconfiguration（新增语音 DRB，SDAP 映射 QFI）
    UE-->>gNB: RRCReconfigurationComplete
    gNB->>AMF: PDU Session Resource Modify Response
    UE->>SMF: PDU Session Modification Complete（经 AMF）
    P->>UE: 183（SDP answer）
    UE->>P: PRACK / UPDATE（资源就绪）
    P->>UE: 180 Ringing / 200 OK
    UE->>P: ACK`,
        list: [
          "与 4.2 的 LTE 流程一一对应：Rx/Gx → N5/N7，Create Bearer → N1N2 消息传递，E-RAB Setup → PDU Session Resource Modify，EPS 承载 → QoS 流。",
          "5G 的 QoS 流靠 **QFI** 标识，gNB 用 SDAP 把 5QI 1 的 QoS 流映射到专用语音 DRB；多个 QoS 流可以映射到同一 DRB，但语音通常单独一条。",
          "空口语音优化与 LTE 思路相同：RLC UM、ROHC、语音专用 DRX；上行覆盖增强可用 PUSCH 重复传输（时隙聚合）、配置授权等，具体特性和名称因厂家而异。",
          "P-CSCF 对接 PCF 可以用 5G 服务化的 N5，也可以继续用 Rx（PCF 支持 Rx 时），后者便于 IMS 平滑演进。"
        ]
      },
      {
        h: "EPS Fallback：在哪一步回落？",
        p: [
          "**EPS Fallback** 发生在 gNB 收到 5QI 1 QoS 流建立请求时：gNB 以 EPS 回落原因拒绝该 QoS 流，有 N26 时切换、无 N26 时重定向到 LTE，再在 LTE 建立 QCI 1 承载完成呼叫。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant SMF as SMF+PGW-C
    participant eNB
    participant MME
    Note over UE,SMF: INVITE 已发出，PCF 经 SMF 请求建立 5QI 1 QoS 流
    AMF->>gNB: PDU Session Resource Modify Request（5QI 1）
    gNB-->>AMF: Response：拒绝该 QoS 流，原因为 IMS 语音触发 EPS 回落
    gNB->>UE: 可选：下发 LTE 测量
    gNB->>UE: 有 N26：切换命令到 LTE，无 N26：RRCRelease 重定向到 LTE
    UE->>eNB: 接入 LTE
    UE->>MME: TAU（或无 N26 时附着 / 切换类 PDN 连接）
    SMF->>MME: Create Bearer Request（QCI 1，经 SGW）
    MME->>eNB: E-RAB Setup（建立 VoLTE 语音承载）
    Note over UE,MME: IMS 会话继续：PRACK / UPDATE / 180 / 200 / ACK`,
        steps: [
          "gNB 收到 5QI 1 QoS 流建立请求，根据终端能力、N26 是否可用、配置和无线条件决定执行 EPS FB，并以“IMS 语音 EPS 回落或 RAT 回落已触发”为原因拒绝该 QoS 流。",
          "**有 N26**：走 5GS 到 EPS 的系统间切换，PDU 会话映射为 PDN 连接，上下文经 N26 从 AMF 传给 MME，中断短。",
          "**无 N26**：gNB 释放 RRC 并重定向到 LTE，终端在 EPS 做 TAU / 附着，依赖 HSS+UDM 中保存的 SMF+PGW-C 信息恢复 IMS PDN 连接（同一 IP），时延更长。",
          "终端到 LTE 后，PCF 的语音策略在 EPS 侧生效，SMF+PGW-C 发起 QCI 1 专用承载；IMS 信令接着完成 183 之后的 PRACK / UPDATE / 180 / 200 / ACK。",
          "通话结束后，终端通过 LTE 侧重选、释放重定向或基于测量的切换回到 5G，“快速返回 5G”的实现因厂家而异。"
        ],
        after: ["规范中还定义了 **RAT Fallback**：从 NR 回落到连接 5GC 的 E-UTRA（ng-eNB），国内现网较少见。紧急呼叫的回落是另一个流程（紧急业务回落，见 4.6）。"]
      },
      {
        h: "VoNR 通话中的移动性",
        p: [
          "VoNR 通话中，NR 内移动靠 NR 切换；离开 NR 覆盖时经 N26 切换到 LTE，5QI 1 QoS 流映射为 QCI 1 承载，IMS 会话不变。"
        ],
        table: {
          head: ["场景", "机制", "要点"],
          rows: [
            ["NR 内移动", "NR 切换（Xn / N2）", "5QI 1 QoS 流随 PDU 会话迁移，关注切换中断与语音专用门限"],
            ["NR → LTE（出 NR 覆盖）", "经 N26 的系统间切换", "5QI 1 QoS 流映射为 QCI 1 承载，IMS 会话不变，即“VoNR 转 VoLTE”"],
            ["LTE → NR", "系统间切换", "通话中回到 NR 的策略因运营商而异，多数在通话结束后再回"],
            ["NR → UTRAN 电路域", "5G-SRVCC（R16）", "仅在仍有 3G 电路域的网络有意义"]
          ]
        },
        after: ["因此 VoNR 网络强烈依赖 N26 和 LTE 侧的 VoLTE 能力作为“兜底”：VoNR 用户在覆盖边缘被切到 LTE，接下来就是 VoLTE 的世界（以及 LTE 侧可能的 eSRVCC）。"]
      },
      {
        h: "排障要点",
        p: [
          "VoNR / EPS FB 问题多表现为呼叫都回落 4G、回落接续慢、回落后失败或长时间停留 4G，定界关键是看 gNB 对 5QI 1 QoS 流是建立成功还是以 EPS 回落原因拒绝。"
        ],
        table: {
          head: ["现象", "可能原因", "排查方向"],
          rows: [
            ["SA 下打电话都回落到 4G", "网络按 EPS FB 配置，或终端不支持 VoNR、VoNR 开关未开", "gNB 是否以 EPS 回落原因拒绝 5QI 1；终端能力 ims-VoiceOverNR"],
            ["EPS FB 接续时延长", "无 N26 走重定向、回落前先做测量、LTE 侧 TAU 慢", "按信令时间戳分段：拒绝 QoS 流 → 接入 LTE → TAU → QCI 1 建立"],
            ["回落后呼叫失败", "LTE 侧 QCI 1 建立失败、PDN 未恢复导致 IP 变化", "MME 侧 TAU 结果、IMS PDN 是否保持同一 IP"],
            ["通话结束后长时间停留 4G", "缺少快速返回 5G 的策略", "LTE 侧 NR 重选优先级、释放重定向配置"],
            ["VoNR 通话中断续", "NR 上行覆盖不足、DRX / 调度配置不当", "上行 BLER、RTP 丢包（见 6.4）"]
          ]
        },
        tip: "区分 VoNR 与 EPS FB 最直接的办法：看呼叫期间 NR 侧的 PDU Session Resource Modify 是成功建立了 5QI 1，还是被 gNB 以 EPS 回落原因拒绝。"
      }
    ]
  }
});
