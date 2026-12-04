// 阶段 1 SIP 与 SDP
module.exports = {
  id: "I1", title: "SIP 与 SDP",
  summary: "IMS 的“语言”是 SIP 和 SDP。本阶段从报文结构、事务和响应码讲起，再讲对话与路由、SDP Offer/Answer 编解码协商，最后讲 IMS 对 SIP 的专有扩展（P- 头、100rel、precondition），学完能读懂一份完整的 VoLTE 信令。",
  modules: [
    {
      id: "ims-sip",
      title: "SIP 消息、事务与响应码",
      hours: 5,
      goals: [
        "能逐行读懂一条 SIP 请求和响应，说出起始行、必备头域和消息体的作用",
        "说清 INVITE、ACK、BYE、CANCEL、REGISTER、PRACK、UPDATE 等方法的用途",
        "理解 INVITE 事务与非 INVITE 事务的区别、重传与超时机制（T1、Timer B 等）",
        "熟记 1xx–6xx 常见响应码在 IMS 中的典型含义，能据此初步定界失败原因"
      ],
      concepts: ["请求行与状态行", "Via / From / To / Call-ID / CSeq / Max-Forwards", "Contact 与 Content-Type", "UAC / UAS / 代理 / B2BUA", "事务与 branch 参数（z9hG4bK）", "INVITE 事务 / 非 INVITE 事务", "T1 / T2 / Timer B / Timer F", "1xx–6xx 响应码", "CANCEL 与 487"],
      specs: [
        { id: "RFC 3261", note: "SIP 基础协议：消息、事务、定时器、响应码" },
        { id: "TS 24.229", note: "IMS 中 SIP 的使用规则（含定时器取值建议）" },
        { id: "RFC 3665", note: "SIP 基本呼叫流程示例（参考）" }
      ],
      quiz: [
        { q: "SIP 请求中哪些头域是必须携带的？Call-ID 和 CSeq 各起什么作用？", a: "RFC 3261 要求请求至少带 To、From、CSeq、Call-ID、Max-Forwards、Via（INVITE 还需 Contact）。Call-ID 全局唯一地标识一次呼叫（或一次注册关系），同一对话内所有消息 Call-ID 相同；CSeq 由序号和方法组成，用于对同一对话内的请求排序、匹配请求与响应，以及区分重传和新请求。" },
        { q: "主叫在被叫振铃时挂机，信令上会出现哪些消息？", a: "主叫发 CANCEL（与原 INVITE 的 Request-URI、Call-ID、CSeq 序号、Via branch 相同），对端对 CANCEL 回 200 OK，随后对原 INVITE 回 487 Request Terminated，主叫再对 487 回 ACK。CANCEL 只能取消尚未收到最终响应的 INVITE；若已收到 200 OK，就要用 BYE 结束。" },
        { q: "为什么对 2xx 的 ACK 和对非 2xx 的 ACK 处理方式不同？", a: "对非 2xx 最终响应的 ACK 属于原 INVITE 事务，逐跳由各有状态代理生成或吸收；对 2xx 的 ACK 是端到端的独立请求，由 UAC 沿对话路由直接发给 UAS，因为 2xx 可能来自分叉后的多个对端，且 2xx 的可靠传输由 UAS 重传 200 OK、UAC 回 ACK 来保证。" }
      ],
      practice: "安装两个免费 SIP 软电话（如 Linphone），在同一局域网内用 IP 直拨，或注册到一个自建的开源 SIP 服务器，同时用 Wireshark 抓包（过滤 sip）。分别完成：正常接通后挂机、振铃时主叫挂断、被叫拒接三种场景，在 Flow Sequence 图里找出每条消息的 CSeq 和 Via branch，验证事务匹配规则。"
    },
    {
      id: "ims-dialog",
      title: "对话、路由与 Route / Record-Route",
      hours: 4,
      goals: [
        "说清对话（Dialog）的标识（Call-ID + 两端 tag），区分早期对话和确认对话",
        "理解初始请求与对话内请求的路由差别，掌握 Route、Record-Route、Via、Contact、Request-URI 各自的作用",
        "能推演 IMS 中 Path、Service-Route 如何让主被叫请求必然经过 P-CSCF 和 S-CSCF",
        "了解分叉（forking）、会话定时器（Session-Expires）和 re-INVITE / UPDATE 在对话维护中的作用"
      ],
      concepts: ["对话标识：Call-ID + From tag + To tag", "早期对话与确认对话", "初始请求与对话内请求", "Request-URI 与 Contact（remote target）", "Route / Record-Route 与路由集", "松散路由（lr）", "Path 与 Service-Route", "分叉（forking）", "会话定时器（Session-Expires / Min-SE）"],
      specs: [
        { id: "RFC 3261", note: "对话、路由集、松散路由" },
        { id: "RFC 3327", note: "Path 头（注册时记录 P-CSCF 路径）" },
        { id: "RFC 3608", note: "Service-Route 头（注册时返回 S-CSCF 路由）" },
        { id: "RFC 4028", note: "SIP 会话定时器" }
      ],
      flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant S as S-CSCF
    participant B as 对端
    UE->>P: INVITE（Route: P-CSCF, S-CSCF 预置路由）
    P->>S: INVITE（P 加入 Record-Route）
    S->>B: INVITE（S 加入 Record-Route）
    B->>S: 200 OK（To 带 tag, 回带 Record-Route）
    S->>P: 200 OK
    P->>UE: 200 OK（UE 据 Record-Route 生成路由集）
    UE->>P: ACK（对话内请求，按路由集路由）
    P->>S: ACK
    S->>B: ACK`,
      quiz: [
        { q: "Via 和 Record-Route 都记录了经过的节点，二者有什么区别？", a: "Via 记录的是“这个请求走过的路”，只用于把响应原路送回，作用范围是单个事务；Record-Route 由希望留在后续路径上的代理插入，用于为整个对话建立路由集，影响后续的对话内请求（ACK、BYE、re-INVITE 等）。没有插入 Record-Route 的代理，对话内请求就不再经过它。" },
        { q: "UE 注册后发起呼叫，INVITE 为什么一定会经过自己的 S-CSCF？", a: "注册时 S-CSCF 在 200 OK 中返回 Service-Route 头，UE 记下它。之后 UE 发初始请求时，把 P-CSCF 地址和 Service-Route 中的 S-CSCF 地址作为预置 Route 头放进请求（P-CSCF 也会检查或补正），请求便按松散路由依次经过 P-CSCF 和 S-CSCF，S-CSCF 据此执行主叫侧业务。" },
        { q: "什么情况下一个 INVITE 会产生多个早期对话？UAC 应如何处理？", a: "当 INVITE 被分叉（例如同一 IMPU 在多台设备注册）时，不同 UAS 各自回带不同 To tag 的 1xx，形成多个早期对话。UAC 要按 To tag 分别维护；最终通常只有一个 200 OK 被接受，其余早期对话随之终止。若收到多个 200 OK，UAC 需对每个都回 ACK，并对不想保留的用 BYE 结束。" }
      ],
      practice: "在 Wireshark 中打开一个公开的 SIP 呼叫示例包（或自己用软电话经开源 SIP 代理抓一个），找出 INVITE、200 OK、ACK、BYE 中的 Request-URI、Route、Record-Route、Via、Contact，列一张表说明每个头域在每条消息中的值，并解释 BYE 为什么走这条路径。"
    },
    {
      id: "ims-sdp",
      title: "SDP 与 Offer/Answer 编解码协商",
      hours: 4,
      goals: [
        "能逐行读懂 VoLTE 中的 SDP，说出 v / o / s / c / t / m / b / a 各行含义",
        "掌握 Offer/Answer 模型的基本规则：谁提供、谁选择、媒体行数量与顺序、端口为 0 的含义",
        "知道 Offer/Answer 可以出现在哪些 SIP 消息组合中，理解 491 Request Pending 冲突",
        "看懂 AMR-WB、EVS、telephone-event 的 rtpmap / fmtp 参数，以及保持（hold）时的方向属性"
      ],
      concepts: ["SDP 行结构与顺序", "c= 连接地址与 m= 媒体行", "静态 / 动态负载类型（96–127）", "rtpmap 与 fmtp", "b=AS / b=RS / b=RR 带宽", "ptime / maxptime", "sendrecv / sendonly / recvonly / inactive", "Offer/Answer 规则（RFC 3264）", "早期 Offer 与延迟 Offer"],
      specs: [
        { id: "RFC 4566", note: "SDP 会话描述协议（已被 RFC 8866 更新）" },
        { id: "RFC 3264", note: "SDP Offer/Answer 模型" },
        { id: "TS 26.114", note: "IMS 多媒体电话的媒体处理与 SDP 用法" },
        { id: "GSMA IR.92", note: "VoLTE 的编解码与 SDP 要求" }
      ],
      quiz: [
        { q: "SDP Answer 中把某条 m= 行的端口设为 0 是什么意思？能否直接删掉这条 m= 行？", a: "端口为 0 表示拒绝该媒体流。Answer 必须与 Offer 的 m= 行数量相同、顺序一致，不能删除，只能用端口 0 拒绝。例如视频呼叫被只支持语音的一方接听时，Answer 保留视频 m= 行但端口置 0。" },
        { q: "VoLTE 呼叫保持时，SDP 会怎样变化？", a: "保持方发起 re-INVITE（或 UPDATE），把媒体方向属性改为 a=sendonly（对方则在 Answer 中回 a=recvonly），双方都停止向对方发语音时可用 a=inactive。恢复通话时再协商回 a=sendrecv。保持期间可能由 TAS/MRF 向被保持方放音。" },
        { q: "Offer/Answer 可以承载在哪些 SIP 消息组合中？", a: "常见组合有：INVITE 带 Offer、可靠的 183 或 200 OK 带 Answer；INVITE 不带 SDP（延迟 Offer），200 OK 带 Offer、ACK 带 Answer；可靠的 1xx 带 Offer、PRACK 带 Answer；UPDATE 带 Offer、其 200 OK 带 Answer。同一对话同一时刻只能有一个未完成的 Offer，冲突时回 491 Request Pending。" }
      ],
      practice: "自己编写一份 VoLTE 语音 Offer（AMR-WB 两种格式 + AMR-NB + telephone-event）和一份只选择 AMR-WB 带宽高效格式的 Answer，逐行注释含义。再用两个软电话设置不同的编解码优先级通话，抓包对比 INVITE 和 200 OK 中的 SDP，看最终选中了哪个编码。"
    },
    {
      id: "ims-sip-ext",
      title: "IMS 里的 SIP 扩展：P- 头、100rel、precondition",
      hours: 4,
      goals: [
        "说出 P-Asserted-Identity、P-Access-Network-Info、P-Charging-Vector、P-Associated-URI 等常见 P- 头的作用和由谁添加",
        "理解 Supported / Require / Proxy-Require 的扩展协商机制和 IMS 中常见的 option tag",
        "掌握 100rel（PRACK、RSeq、RAck）和 UPDATE 的用途",
        "能画出带 precondition（资源预留）的 VoLTE 呼叫建立信令，并读懂 a=curr / a=des / a=conf"
      ],
      concepts: ["P-Asserted-Identity / P-Preferred-Identity", "P-Access-Network-Info", "P-Charging-Vector（icid）", "P-Associated-URI / P-Called-Party-ID", "Supported / Require 与 option tag", "100rel：PRACK / RSeq / RAck", "UPDATE 方法", "precondition：a=curr / a=des / a=conf", "Security-Client / Security-Server / Security-Verify"],
      specs: [
        { id: "TS 24.229", note: "IMS 中 SIP 扩展的使用规则" },
        { id: "RFC 7315", note: "3GPP 专用 P- 头（取代 RFC 3455）" },
        { id: "RFC 3262 / RFC 3311", note: "可靠临时响应（100rel）与 UPDATE 方法" },
        { id: "RFC 3312 / RFC 4032", note: "SIP 中的资源预留前提条件（precondition）" }
      ],
      flow: `sequenceDiagram
    participant A as UE-A
    participant IMS as IMS 核心
    participant B as UE-B
    A->>IMS: INVITE（SDP Offer, des:qos mandatory, curr:qos none）
    IMS->>B: INVITE
    B->>IMS: 183 Session Progress（SDP Answer, Require: 100rel, precondition）
    IMS->>A: 183
    A->>B: PRACK
    B->>A: 200 OK（PRACK）
    Note over A,B: 双方各自完成本端专用承载建立
    A->>B: UPDATE（curr:qos local sendrecv）
    B->>A: 200 OK（UPDATE, 双方资源就绪）
    B->>A: 180 Ringing
    B->>A: 200 OK（INVITE）
    A->>B: ACK`,
      quiz: [
        { q: "P-Preferred-Identity 和 P-Asserted-Identity 有什么区别？分别由谁添加？", a: "P-Preferred-Identity 由 UE 填写，表示“我希望用哪个 IMPU 作为身份”；P-CSCF 校验它属于该用户已注册的 IMPU 后，删除 P-Preferred-Identity 并插入 P-Asserted-Identity，表示网络认证过的身份。可信域内各节点据 P-Asserted-Identity 识别主叫，From 头只是用户自报的。" },
        { q: "为什么 VoLTE 呼叫要用 precondition？不用会有什么问题？", a: "precondition 让被叫在双方语音承载都建好之前不振铃。若不用，被叫可能先振铃并摘机，而此时某一侧专用承载还没建好或建失败，造成接通后无声、或振铃后才失败的“鬼振铃”。代价是信令多了 183/PRACK/UPDATE 往返，接续时延增加。是否启用因运营商而异。" },
        { q: "183 Session Progress 携带 SDP Answer 时为什么必须可靠传输？", a: "SDP Answer 决定了媒体参数，precondition 的状态协商也依赖它；普通 1xx 不重传、可能在 UDP 上丢失，丢了 UAC 就不知道协商结果。100rel 让 183 带 RSeq，由 UAS 按定时器重传直到收到携带 RAck 的 PRACK，从而保证可靠交付。" }
      ],
      practice: "在一份公开的 VoLTE 呼叫示例流程（或 TS 24.229、IR.92 中的流程描述）里，依次找出：主叫 INVITE 中的 Supported 头、183 中的 Require 和 RSeq、PRACK 中的 RAck、UPDATE 中 a=curr 的变化，以及 P-Access-Network-Info 中的小区信息，自己画出一张带注释的时序图。"
    }
  ]
};
