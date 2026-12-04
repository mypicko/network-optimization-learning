// 阶段 2 IMS 核心网元
module.exports = {
  id: "I2", title: "IMS 核心网元", summary: "逐个拆开 IMS 里的关键网元：三种 CSCF 怎么分工、HSS 存了什么、业务如何经 iFC 触发到应用服务器、怎样与电路域互通，以及 SBC / IBCF / ATCF 这些“边界”网元各自守住哪道门。",
  modules: [
    {
      id: "ims-cscf",
      title: "P-CSCF / I-CSCF / S-CSCF",
      hours: 4,
      goals: [
        "说清 P-CSCF、I-CSCF、S-CSCF 各自的职责、所在网络和对外接口",
        "能根据一条 SIP 消息的 Via / Route / Path / Service-Route 判断它经过了哪些 CSCF",
        "理解 S-CSCF 选择、P-CSCF 恢复等容灾机制的基本思路",
        "知道 E-CSCF、P-CSCF 与 PCRF / PCF 的配合关系"
      ],
      concepts: [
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
      specs: [
        { id: "TS 23.228", note: "IMS 架构与各 CSCF 功能定义" },
        { id: "TS 24.229", note: "各 CSCF 对 SIP 消息的处理规则" },
        { id: "TS 23.380", note: "IMS 恢复流程（P-CSCF / S-CSCF 故障后的恢复）" }
      ],
      quiz: [
        { q: "为什么 IMS 要把 CSCF 拆成 P、I、S 三种，而不是做成一个大网元？", a: "三者所在位置和关注点不同：P-CSCF 贴近接入网，负责安全关联、压缩、QoS 授权和紧急呼叫识别，漫游时可以在拜访网；I-CSCF 是归属网对外的统一入口，负责查 HSS 选 S-CSCF；S-CSCF 保存注册状态并执行业务触发。拆开后可以独立扩容、漫游时分属不同网络，也便于隐藏归属网内部拓扑。" },
        { q: "注册完成后，UE 发起的 INVITE 还会经过 I-CSCF 吗？为什么？", a: "主叫 INVITE 一般不经过 I-CSCF。注册 200 OK 中的 Service-Route 告诉 UE 和 P-CSCF 后续请求直接路由到分配的 S-CSCF，P-CSCF 把它作为预置 Route 加在主叫请求上。I-CSCF 主要出现在注册和被叫方向（需要查 HSS 找被叫的 S-CSCF）。" },
        { q: "P-Asserted-Identity 由谁插入？为什么 UE 自己填的身份不能直接被信任？", a: "P-CSCF 根据注册时与 UE 建立的安全关联确认 UE 的身份，在请求中插入 P-Asserted-Identity（UE 可用 P-Preferred-Identity 表达偏好）。UE 自己写的 From 头可以任意填写，只有在信任域内由网络断言的身份才可用于计费、来电显示和业务判断。" }
      ],
      practice: "用 Wireshark 打开一份公开的 VoLTE / IMS 示例抓包（或用 Linphone 连接任意免费 SIP 服务自己抓一份 REGISTER），逐条记下 Via、Route、Record-Route、Path、Service-Route 头，画出消息经过的节点链，并标出哪个节点扮演 P-CSCF 角色。"
    },
    {
      id: "ims-hss",
      title: "HSS 与 Cx / Sh 接口",
      hours: 3,
      goals: [
        "说出 HSS 中 IMS 签约数据的组织结构（IMPI、IMPU、业务配置、iFC）",
        "能对应注册与呼叫流程，讲出 UAR / MAR / SAR / LIR 各在什么时机出现",
        "理解 Sh 接口让应用服务器读写用户数据、订阅变化的用途",
        "会根据 Cx 的结果码初步判断注册失败原因"
      ],
      concepts: [
        "IMS 签约：IMPI / IMPU / Service Profile",
        "隐式注册集（Implicit Registration Set）",
        "Cx：UAR / MAR / SAR / LIR / RTR / PPR",
        "Sh：UDR / PUR / SNR / PNR",
        "Server-Assignment-Type",
        "SLF 与多 HSS 部署",
        "Diameter 结果码与 Experimental-Result",
        "透明数据（Repository Data）"
      ],
      specs: [
        { id: "TS 29.228", note: "Cx / Dx 接口的信令流程与信息元素" },
        { id: "TS 29.229", note: "Cx / Dx 的 Diameter 协议细节" },
        { id: "TS 29.328", note: "Sh 接口信令流程与可访问的数据" },
        { id: "TS 29.329", note: "Sh 的 Diameter 协议细节" }
      ],
      quiz: [
        { q: "一次完整的 IMS 初始注册，HSS 至少会收到哪些 Cx 请求？各自的作用是什么？", a: "I-CSCF 发 UAR（两次 REGISTER 各一次），用于确认用户可注册并获得已分配的 S-CSCF 名称或能力集；S-CSCF 发 MAR 拉取鉴权向量；鉴权成功后 S-CSCF 发 SAR，登记自己为服务该用户的 S-CSCF 并下载用户的业务配置（含 iFC）。" },
        { q: "Cx 和 Sh 都连 HSS，它们的使用者和用途有什么区别？", a: "Cx 的使用者是 I-CSCF 和 S-CSCF，服务于注册、鉴权、寻址和业务配置下载；Sh 的使用者是应用服务器（如 TAS），用于读取用户数据（如注册状态、所在 S-CSCF、MSISDN）、写入业务透明数据，并订阅数据变化通知。" },
        { q: "为什么同一个隐式注册集里的 IMPU 要“一起注册、一起注销”？", a: "隐式注册集里的 IMPU 在 HSS 中被绑定为一组，任一个被注册，其余的同时进入注册状态，S-CSCF 会在 200 OK 的 P-Associated-URI 和 reg 事件中告诉 UE 全部身份。典型例子是 SIP URI 与 Tel URI 两种形式的同一个号码，必须同时可达，否则用 Tel URI 呼入时会找不到用户。" }
      ],
      practice: "在一份公开 IMS 抓包或厂商无关的 Diameter 示例中过滤 diameter.cmd.code，找出 300–305 号命令，列表记录每条消息的 Session-Id、User-Name、Public-Identity 和 Result-Code / Experimental-Result-Code，并对照讲解说明它在注册流程中的位置。"
    },
    {
      id: "ims-as",
      title: "应用服务器与 iFC 触发",
      hours: 4,
      goals: [
        "说出 TAS、SCC AS、IM-SSF 等应用服务器的定位，以及 AS 在 SIP 中的五种工作方式",
        "能读懂一条 iFC：优先级、触发点、目标 AS、缺省处理",
        "理解 S-CSCF 如何按优先级逐条评估 iFC 并把请求“绕”到 AS 再回来",
        "能分析“业务不生效”类问题时先查 iFC、再查 AS"
      ],
      concepts: [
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
      specs: [
        { id: "TS 23.218", note: "IMS 会话处理与 iFC 评估模型" },
        { id: "TS 29.228", note: "iFC 的数据结构（附录中的 XML 定义）" },
        { id: "TS 24.229", note: "S-CSCF 与 AS 之间 ISC 上的 SIP 处理" },
        { id: "TS 24.173", note: "MMTel 业务与 TAS 相关行为" }
      ],
      quiz: [
        { q: "iFC 存在哪里、由谁执行？UE 能否修改？", a: "iFC 作为用户业务配置的一部分存放在 HSS，注册时经 Cx 的 SAR/SAA 下载到 S-CSCF，由 S-CSCF 对初始请求逐条评估执行。UE 看不到也不能修改 iFC，业务开通/关闭由运营商改签约数据完成。" },
        { q: "DefaultHandling 设为 SESSION_CONTINUED 和 SESSION_TERMINATED 有什么区别？各适合什么业务？", a: "当 S-CSCF 联系不上该 AS（超时或错误）时，SESSION_CONTINUED 表示跳过这个 AS 继续评估下一条 iFC，呼叫照常进行，适合补充业务、彩铃等“有最好、没有也能打”的业务；SESSION_TERMINATED 表示直接终止会话，适合预付费计费、业务控制等“不经过就不能放行”的业务。" },
        { q: "为什么 TAS 通常以 B2BUA 方式工作，而不是纯代理？", a: "很多 MMTel 补充业务需要 TAS 主动改变会话：呼叫前转要改目标、呼叫等待和保持要修改 SDP、会议要拆分合并会话。B2BUA 把一条呼叫拆成两段独立对话，可以自由修改头域、生成新请求；纯代理只能转发和少量修改，无法实现这些逻辑。" }
      ],
      practice: "用文字或表格为一位示例用户设计 3 条 iFC：主叫 INVITE 触发 TAS、被叫已注册 INVITE 触发 TAS、REGISTER 触发第三方注册到 TAS。为每条写出 Priority、SessionCase、Method 条件和 DefaultHandling，并说明优先级排列的理由。"
    },
    {
      id: "ims-mgw",
      title: "互通网元：MGCF / IM-MGW / BGCF / MRF",
      hours: 4,
      goals: [
        "说清 IMS 呼叫 CS / PSTN 时 BGCF、MGCF、IM-MGW 的分工与接口",
        "理解 SIP 与 ISUP / BICC 互通的信令映射和媒体转换原理",
        "知道 MRFC / MRFP 在放音、会议、收号中的作用",
        "能判断一次“打固话失败”应先看哪个互通环节"
      ],
      concepts: [
        "BGCF：出局网络选择",
        "MGCF：SIP 与 ISUP / BICC 互通",
        "IM-MGW：媒体面转换与编解码转换",
        "Mn 接口与 H.248",
        "Mi / Mj / Mk / Mg 接口",
        "MRFC / MRFP 与 Mp 接口",
        "MRB 媒体资源代理",
        "ENUM / 号码分析与出局判断"
      ],
      specs: [
        { id: "TS 23.228", note: "BGCF、MGCF、IM-MGW、MRF 的功能与参考点" },
        { id: "TS 29.163", note: "IMS 与 CS 网络（ISUP / BICC）的互通" },
        { id: "TS 29.332", note: "Mn 接口（MGCF–IM-MGW）H.248 规范" },
        { id: "TS 23.218", note: "MRFC 相关的会话处理" }
      ],
      quiz: [
        { q: "S-CSCF 什么时候会把呼叫交给 BGCF？", a: "当被叫号码经号码分析 / ENUM 查询后判定不是 IMS 用户（例如 ENUM 查不到对应 SIP URI，或是固话、他网 CS 号码），需要出局到 CS / PSTN 时，S-CSCF 把请求路由到 BGCF，由 BGCF 决定在本网哪个 MGCF 出局，或转给另一个网络的 BGCF。" },
        { q: "MGCF 和 IM-MGW 为什么要分开？", a: "这是控制与承载分离：MGCF 只处理信令（SIP 与 ISUP/BICC 转换），通过 H.248（Mn 接口）控制 IM-MGW；IM-MGW 处理媒体（RTP 与 TDM 或 IuCS/Nb 承载转换、编解码转换、回声消除等）。分开后信令和媒体可独立扩容、分设在不同地点。" },
        { q: "VoLTE 用户加入三方会议时，MRF 起什么作用？", a: "TAS（会议 AS）作为业务控制者，通过 SIP 让 MRFC 分配会议资源，MRFC 再经 H.248（Mp 接口）控制 MRFP 完成混音。各方的媒体流都汇聚到 MRFP，由 MRFP 混合后再分发给每个参与方。" }
      ],
      practice: "画一张“VoLTE 用户拨打固定电话”的端到端示意图，标出 UE、P-CSCF、S-CSCF、BGCF、MGCF、IM-MGW、PSTN 交换机，以及每段使用的协议（SIP、ISUP、H.248、RTP、TDM），再写出被叫忙时 ISUP 释放原因如何映射回 SIP 响应码。"
    },
    {
      id: "ims-sbc",
      title: "SBC、IBCF 与 ATCF / ATGW",
      hours: 3,
      goals: [
        "说清“SBC”这个工程叫法与 3GPP 标准网元（P-CSCF / IMS-AGW、IBCF / TrGW）的对应关系",
        "掌握接入侧 SBC 的核心功能：NAT 穿越、媒体锚定、拓扑隐藏、安全防护",
        "理解 ATCF / ATGW 在 eSRVCC 中锚定会话与媒体的作用",
        "知道网间互通（Inter-IMS NNI）在边界上要做哪些处理"
      ],
      concepts: [
        "接入 SBC = P-CSCF + IMS-ALG / IMS-AGW",
        "互通 SBC = IBCF + TrGW",
        "Iq / Ix 接口（H.248）",
        "NAT 穿越与媒体锚定",
        "拓扑隐藏",
        "信令规整（SIP 互通适配）",
        "ATCF / ATGW 与 STN-SR",
        "Inter-IMS NNI"
      ],
      specs: [
        { id: "TS 23.228", note: "IBCF、TrGW 等边界功能定义" },
        { id: "TS 23.334", note: "IMS-ALG 与 IMS-AGW 及 Iq 接口" },
        { id: "TS 29.165", note: "IMS 网间互通（Inter-IMS NNI）" },
        { id: "TS 23.237", note: "IMS 业务连续性，含 ATCF / ATGW" }
      ],
      quiz: [
        { q: "现网说的“SBC”在 3GPP 里对应什么？", a: "SBC 是业界产品叫法，不是 3GPP 网元名。接入侧 SBC 通常集成了 P-CSCF 与 IMS-ALG（信令面）以及 IMS-AGW（媒体面）；网间互通侧 SBC 通常集成 IBCF（信令面）和 TrGW（媒体面）。很多厂家还把 ATCF / ATGW 也合设在接入 SBC 上。" },
        { q: "为什么接入 SBC 要做媒体锚定，而不是让两个 UE 直接互发 RTP？", a: "媒体锚定后，对外只暴露 SBC 的媒体地址，能隐藏终端和网络内部地址、解决 NAT 后地址不可达问题，并在 SBC 上做带宽控制、防攻击、统计质量和合法监听。同时 eSRVCC 等业务也依赖在服务网有一个固定的媒体锚点。" },
        { q: "eSRVCC 中 STN-SR 为什么指向 ATCF？", a: "切换时 MSC Server 用 STN-SR 发起会话转移请求。STN-SR 指向服务网的 ATCF，转移就在本地完成：ATCF 让 ATGW 把媒体从 LTE 侧切到 CS 侧，无需把信令绕回归属网的 SCC AS、也无需更新远端用户的媒体地址，从而缩短语音中断。" }
      ],
      practice: "在一份公开 IMS 抓包里找出 INVITE 和 200 OK 的 SDP，比较 c= 行和 m= 行中的地址端口在经过边界节点前后是否变化，说明哪个节点做了媒体锚定；若没有合适抓包，就用文字画出 UE—SBC—核心网—SBC—对端 的地址替换示意。"
    }
  ]
};
