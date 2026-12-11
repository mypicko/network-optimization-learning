// IMS 路径 · 阶段 1 SIP 与 SDP：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 1.1 SIP 消息、事务与响应码 ─────────────
  "ims-sip": {
    sections: [
      {
        h: "SIP 是什么：一个“文本版的打电话协议”",
        p: [
          "**SIP（Session Initiation Protocol，RFC 3261）** 是 IETF 定义的应用层信令协议，用来建立、修改和结束多媒体会话。它本身不传语音，只负责“约定”：谁和谁通话、用什么编码、媒体发到哪个地址端口（这部分写在 SDP 里，见 1.3）。",
          "SIP 借鉴了 HTTP 的风格：**文本格式**、**请求/响应模型**、头域 + 消息体。好处是人眼可读、易扩展；代价是报文大：一条 VoLTE 的 INVITE 动辄一两千字节。3GPP 早期定义过 SigComp 信令压缩，但 VoLTE 现网一般不使用它（以 IR.92 等 Profile 和运营商要求为准），报文大带来的影响主要体现在传输方式选择上（见本模块“事务”一节）。"
        ],
        table: {
          head: ["角色", "说明", "IMS 中的例子"],
          rows: [
            ["UAC（用户代理客户端）", "发起请求的一方", "主叫 UE 发 INVITE 时"],
            ["UAS（用户代理服务器）", "接收请求并给出响应的一方", "被叫 UE 收到 INVITE 时"],
            ["代理（Proxy）", "转发请求和响应，可修改部分头域，不终结对话", "P-CSCF、I-CSCF、S-CSCF（多数场景）"],
            ["注册服务器（Registrar）", "接受 REGISTER，记录 AOR 与 Contact 的绑定", "S-CSCF"],
            ["B2BUA（背靠背用户代理）", "对两侧各自作为 UAS 和 UAC，两侧是两个独立对话", "TAS（部分业务）、SBC、MGCF"]
          ]
        },
        tip: "代理与 B2BUA 的差别在抓包上很明显：经过代理，Call-ID 和 tag 前后不变；经过 B2BUA，两侧的 Call-ID、tag 通常不同，需要靠时间和号码去关联。"
      },
      {
        h: "报文结构：逐行读一条 INVITE",
        p: ["SIP 消息由**起始行**、**头域**、**空行**、**消息体**四部分组成。下面是一条简化的示意 INVITE（主叫 UE 发往 P-CSCF，号码与地址均为虚构，已省略部分 IMS 头域）："],
        list: [
          "INVITE tel:+8613900005678 SIP/2.0",
          "Via: SIP/2.0/UDP [2001:db8::10]:5060;branch=z9hG4bK1a2b3c",
          "Max-Forwards: 70",
          "Route: <sip:pcscf1.ims.mnc000.mcc460.3gppnetwork.org:5060;lr>, <sip:orig@scscf1.ims.mnc000.mcc460.3gppnetwork.org;lr>",
          "From: <sip:+8613900001234@ims.mnc000.mcc460.3gppnetwork.org>;tag=a73kszlfl",
          "To: <tel:+8613900005678>",
          "Call-ID: f81d4fae7dec11d0a765@2001:db8::10",
          "CSeq: 1 INVITE",
          "Contact: <sip:[2001:db8::10]:5060>;+g.3gpp.icsi-ref=\"urn%3Aurn-7%3A3gpp-service.ims.icsi.mmtel\"",
          "Supported: 100rel, precondition, timer",
          "Content-Type: application/sdp",
          "Content-Length: 512",
          "（空行）",
          "v=0 …（SDP 消息体，见 1.3）"
        ],
        table: {
          head: ["部分", "内容", "说明"],
          rows: [
            ["请求行", "方法 + Request-URI + 版本", "Request-URI 是请求的目标，路由过程中可能被改写"],
            ["Via", "传输协议、发送方地址、branch", "记录请求经过的路径，响应据此原路返回；branch 标识事务"],
            ["Max-Forwards", "剩余跳数", "每经过一个代理减 1，防环路"],
            ["From / To", "主叫 / 被叫的逻辑标识 + tag", "tag 用于标识对话的两端（见 1.2）"],
            ["Call-ID", "全局唯一的呼叫标识", "同一对话内所有消息相同"],
            ["CSeq", "序号 + 方法", "排序与请求/响应匹配"],
            ["Contact", "“以后直接找我请用这个地址”", "成为对话中对端请求的目标（remote target）"],
            ["Content-Type / Length", "消息体类型与长度", "VoLTE 呼叫中多为 application/sdp"]
          ]
        },
        after: ["RFC 3261 规定请求必须携带 To、From、CSeq、Call-ID、Max-Forwards、Via 六个头域，INVITE 还必须带 Contact。响应的起始行是**状态行**，如 SIP/2.0 180 Ringing，响应会复制请求中的 Via、From、To、Call-ID、CSeq。"]
      },
      {
        h: "方法：IMS 里常用的请求",
        p: [
          "SIP 用**方法**区分请求类型：RFC 3261 定义了 REGISTER、INVITE、ACK、BYE、CANCEL、OPTIONS 六种基础方法，PRACK、UPDATE、SUBSCRIBE / NOTIFY、MESSAGE、REFER、INFO 等由后续 RFC 扩展。"
        ],
        table: {
          head: ["方法", "定义规范", "用途", "IMS 典型场景"],
          rows: [
            ["REGISTER", "RFC 3261", "把 AOR（IMPU）与 Contact 绑定", "IMS 注册、重注册、注销（见 3.2）"],
            ["INVITE", "RFC 3261", "建立会话；对话中再发即 re-INVITE，用于修改会话", "主叫呼叫、保持、加视频"],
            ["ACK", "RFC 3261", "确认 INVITE 的最终响应", "200 OK 之后"],
            ["BYE", "RFC 3261", "结束已建立的会话", "挂机"],
            ["CANCEL", "RFC 3261", "取消尚未得到最终响应的请求", "振铃中主叫挂断"],
            ["OPTIONS", "RFC 3261", "查询能力 / 探测对端存活", "SBC、网元间心跳"],
            ["PRACK", "RFC 3262", "确认可靠临时响应", "确认 183 / 180（见 1.4）"],
            ["UPDATE", "RFC 3311", "在对话中（含早期对话）修改会话参数", "precondition 资源就绪通知"],
            ["SUBSCRIBE / NOTIFY", "RFC 6665", "订阅事件与通知", "订阅注册状态 reg 事件（见 3.4）"],
            ["MESSAGE", "RFC 3428", "传递即时消息", "SMS over IP 的封装（见 4.5）"],
            ["REFER", "RFC 3515", "让对端向第三方发起请求", "呼叫转接、会议邀请"],
            ["INFO", "RFC 6086", "在对话中传递应用层信息", "部分网络用于传 DTMF 等（因网络而异）"]
          ]
        }
      },
      {
        h: "事务：请求与响应怎么配对、怎么重传？",
        p: [
          "**事务（Transaction）** 是 SIP 可靠性的基本单位：一个请求加上它引发的所有响应构成一个事务，由 Via 顶部的 **branch** 参数（RFC 3261 规定以魔术串 z9hG4bK 开头）和 CSeq 方法共同标识。UDP 不可靠，SIP 自己在事务层做重传。"
        ],
        table: {
          head: ["定时器", "RFC 3261 默认值", "含义"],
          rows: [
            ["T1", "500 ms", "往返时延估计值，重传间隔的起点"],
            ["T2", "4 s", "非 INVITE 请求和 INVITE 响应的最大重传间隔"],
            ["T4", "5 s", "消息在网络中的最大存活时间"],
            ["Timer A", "初值 T1，逐次翻倍", "UDP 上 INVITE 请求的重传间隔"],
            ["Timer B", "64×T1（默认 32 s）", "INVITE 事务超时：到时仍无任何响应即判失败"],
            ["Timer E / F", "E 从 T1 起翻倍封顶 T2；F 为 64×T1", "非 INVITE 请求的重传间隔与事务超时"]
          ]
        },
        list: [
          "**INVITE 事务**：收到任何 1xx 后，UAC 停止重传 INVITE（所以代理通常立即回 100 Trying 来“止住”重传）。",
          "**对非 2xx 最终响应的 ACK** 属于原 INVITE 事务，逐跳处理；**对 2xx 的 ACK** 是端到端的独立请求，200 OK 由 UAS 的 TU 层负责重传，直到收到 ACK。",
          "**非 INVITE 事务**（BYE、REGISTER、UPDATE 等）不需要 ACK，收到最终响应即结束。",
          "TCP / TLS 等可靠传输上不做请求重传，但 Timer B / F 等超时仍然有效。"
        ],
        after: ["无线侧时延比固网大，TS 24.229 对 UE 与 P-CSCF 之间的定时器取值另有建议，现网取值以规范和运营商配置为准。定时器是“超时类失败”的根源：例如 Timer B 到时，UE 会认为呼叫失败，用户感知为“呼叫一段时间后自动挂断”。"],
        tip: "RFC 3261 还规定：请求大小接近路径 MTU（规范给出的参考是超过 1300 字节，或距 MTU 不足 200 字节）时应改用 TCP 等有拥塞控制的传输。IMS 的 INVITE 头域多、SDP 长，经常超过这个门限，因此现网常能看到 SIP over TCP。"
      },
      {
        h: "响应码：六类与 IMS 中的常见码",
        p: [
          "**SIP 响应码**按首位数字分为六类：1xx 临时响应、2xx 成功、3xx 重定向、4xx 客户端错误、5xx 服务器错误、6xx 全局失败，其中只有 1xx 不是最终响应。"
        ],
        table: {
          head: ["类别", "含义", "常见码与 IMS 中的典型场景"],
          rows: [
            ["1xx 临时响应", "请求已收到，正在处理", "100 Trying（逐跳，止住重传）、180 Ringing（被叫振铃）、181 Call Is Being Forwarded（呼叫正在前转）、183 Session Progress（携带 SDP / 早期媒体、precondition）"],
            ["2xx 成功", "请求成功", "200 OK（接通、注册成功、BYE 成功）、202 Accepted（如 REFER 被接受）"],
            ["3xx 重定向", "需要换个地址再试", "302 Moved Temporarily（IMS 中较少用，前转一般由 TAS 直接改写目标）"],
            ["4xx 客户端错误", "请求有问题或该目标无法处理", "401 Unauthorized（注册鉴权挑战）、403 Forbidden（禁止，如签约限制）、404 Not Found（用户不存在）、408 Request Timeout、480 Temporarily Unavailable（被叫暂时不可达）、486 Busy Here（被叫忙）、487 Request Terminated（被 CANCEL）、488 Not Acceptable Here（媒体协商失败）"],
            ["5xx 服务器错误", "服务器处理失败", "500 Server Internal Error、503 Service Unavailable（过载或不可用）、504 Server Time-out（下游无响应）、580 Precondition Failure（资源预留失败）"],
            ["6xx 全局失败", "所有地方都无法完成", "600 Busy Everywhere、603 Decline（用户拒接）、604 Does Not Exist Anywhere、606 Not Acceptable"]
          ]
        },
        after: [
          "另有几个与扩展协商相关、IMS 里常见的码：420 Bad Extension、421 Extension Required、422 Session Interval Too Small（会话定时器，见 1.2）、481 Call/Transaction Does Not Exist（对话或事务已不存在）、491 Request Pending（Offer 冲突，见 1.3）、494 Security Agreement Required（安全协商，见 3.3）。",
          "很多失败响应会带 **Reason** 头（RFC 3326）或 3GPP 定义的扩展信息说明细节，例如携带 Q.850 原因值，定位时要一并看。"
        ],
        tip: "看到 4xx/5xx 先问“是谁回的”：看响应最初从哪个节点产生（可结合 Server 头、Warning、Reason 以及抓包点判断）。同样是 480，可能是被叫 S-CSCF 发现用户未注册回的，也可能是 TAS 回的，含义完全不同。"
      },
      {
        h: "一次完整呼叫中的事务划分",
        p: ["一次最简单的 SIP 呼叫包含 INVITE 事务、对 2xx 的独立 ACK 和 BYE 事务；CANCEL 自成事务，而 487 及其 ACK 仍属于原 INVITE 事务。", "把一次最简单的呼叫（不含 precondition）按事务拆开，有助于理解“为什么有些消息要 ACK、有些不要”："],
        table: {
          head: ["消息序列", "所属事务", "说明"],
          rows: [
            ["INVITE → 100 Trying → 180 Ringing → 200 OK", "INVITE 事务（CSeq 1 INVITE）", "100 逐跳产生；180、200 来自被叫"],
            ["ACK", "独立的端到端请求（CSeq 1 ACK）", "对 2xx 的 ACK，序号与 INVITE 相同、方法为 ACK"],
            ["BYE → 200 OK", "非 INVITE 事务（CSeq 2 BYE 或对端自己的序号）", "谁挂机谁发 BYE，CSeq 用发送方自己的计数"],
            ["CANCEL → 200 OK，随后 INVITE ← 487，ACK", "CANCEL 自成事务；487 与其 ACK 属原 INVITE 事务", "CANCEL 的 Via branch 与被取消的 INVITE 相同"]
          ]
        },
        after: ["注意：CSeq 序号在每个方向上独立递增。主叫发 INVITE 用 1，后来发 re-INVITE 用 2；被叫若发 BYE，用的是被叫自己维护的序号。"]
      }
    ]
  },

  // ───────────── 1.2 对话、路由与 Route / Record-Route ─────────────
  "ims-dialog": {
    sections: [
      {
        h: "对话：两端之间的“持久关系”",
        p: [
          "**对话（Dialog）** 是两个 SIP UA 之间持续存在的点对点关系，由 **Call-ID + 本端 tag + 对端 tag** 三元组唯一标识，一通电话中的对话内请求都依靠它保存的状态发送。",
          "事务只管一问一答，而一通电话从建立到挂机要跨越很多事务，所以需要对话。三元组中 From tag 由 UAC 生成，To tag 由 UAS 在响应中生成。",
          "对话中保存了几样关键状态：双方的 CSeq 序号、对端目标地址（remote target，来自对端的 Contact）、**路由集（route set，来自 Record-Route）**。后续所有对话内请求都依靠这些状态发送。"
        ],
        table: {
          head: ["对话状态", "何时形成", "特点"],
          rows: [
            ["早期对话（early）", "收到带 To tag 的 1xx（如 180、183）", "可在其中发 PRACK、UPDATE，交换早期媒体信息"],
            ["确认对话（confirmed）", "收到 2xx", "可发 re-INVITE、UPDATE、BYE、INFO 等"],
            ["终止", "BYE 完成、或 INVITE 以非 2xx 结束", "此后的对话内请求会得到 481"]
          ]
        },
        tip: "抓包关联同一通电话时，按 Call-ID 过滤即可拿到代理两侧的全部消息；但经过 B2BUA（TAS、SBC、MGCF）后 Call-ID 会变，需要按号码和时间去拼接。"
      },
      {
        h: "五个与“去哪里”有关的头域",
        p: ["SIP 中与路由有关的五个头域各管一段：Request-URI 是终点，Route 是必经节点，Record-Route 为对话建立路由集，Via 让响应原路返回，Contact 是 UA 自己的地址。", "这五个头域是 SIP 路由中最容易混淆的部分，下表逐一对比："],
        table: {
          head: ["头域", "谁写", "作用", "生命周期"],
          rows: [
            ["Request-URI", "UAC，代理可改写", "请求的最终目标", "每个请求"],
            ["Route", "UAC（或代理）", "请求在到达目标前必须依次经过的节点", "每个请求，逐跳被消耗"],
            ["Record-Route", "想留在路径上的代理", "为对话建立路由集", "初始请求及其响应中，确定后整个对话有效"],
            ["Via", "每个转发请求的节点", "让响应原路返回", "单个事务"],
            ["Contact", "UA", "告诉对端以后直接找我的地址", "注册绑定 / 对话的 remote target"]
          ]
        },
        after: ["一句话记忆：**Request-URI 是终点，Route 是必经站，Record-Route 是“以后也要经过我”，Via 是回程票，Contact 是自己的门牌。**"]
      },
      {
        h: "松散路由：Route 头怎么被消耗",
        p: [
          "**松散路由（loose routing）** 是 RFC 3261 采用的路由方式：请求的 Request-URI 始终保持终点不变，路径上的节点按 Route 头逐条转发，并删掉指向自己的那一条。",
          "URI 带 lr 参数的节点表示支持松散路由，各节点按以下步骤处理 Route 头："
        ],
        steps: [
          "代理收到请求，检查最上面的 Route 是否指向自己；若是，删掉这一条。",
          "若还剩 Route 头，就把请求发往新的最上面一条 Route 指向的节点。",
          "若 Route 已空，就按 Request-URI 路由（查 DNS、查注册信息或交给其他逻辑）。",
          "若该代理需要留在对话路径中，在转发前插入一条指向自己的 Record-Route。"
        ],
        after: ["老的 RFC 2543 采用**严格路由**（把下一跳写进 Request-URI，终点挪到 Route 末尾），RFC 3261 为兼容定义了处理规则。IMS 网元都使用松散路由，现网极少遇到严格路由。"]
      },
      {
        h: "初始请求与对话内请求有什么区别？",
        p: ["SIP 初始请求按预置路由由沿途节点逐跳决定下一跳，可能触发 AS；对话内请求以对端 Contact 为 Request-URI，只经过插入了 Record-Route 的节点。", "同样是 SIP 请求，“开启新对话的”与“在已有对话里的”路由方式完全不同："],
        table: {
          head: ["对比项", "初始请求（如首个 INVITE、SUBSCRIBE）", "对话内请求（ACK、BYE、re-INVITE、UPDATE、PRACK）"],
          rows: [
            ["Request-URI", "被叫的 AOR，如 tel:+8613900005678", "对端 Contact（remote target）"],
            ["Route", "预置路由（IMS 中为 P-CSCF + Service-Route）", "路由集（由 Record-Route 生成）"],
            ["To tag", "无", "有"],
            ["路径", "沿途各节点逐个决定下一跳，可能触发 AS", "只经过插入了 Record-Route 的节点"]
          ]
        },
        list: [
          "**UAC 生成路由集**：取 2xx（或带 tag 的 1xx）响应中的 Record-Route，**逆序**排列。",
          "**UAS 生成路由集**：取请求中的 Record-Route，**按原顺序**排列。",
          "路由集一旦在对话建立时确定，后续 re-INVITE 的响应里即使 Record-Route 变化也不改变路由集（但 Contact 可以通过 target refresh 请求更新）。"
        ],
        tip: "IMS 中 P-CSCF 和 S-CSCF 都会插入 Record-Route，所以 BYE、re-INVITE 一定经过双方的 P-CSCF 和 S-CSCF；I-CSCF 一般不插入，所以对话内请求不经过 I-CSCF。"
      },
      {
        h: "IMS 的路径固定：Path 与 Service-Route",
        p: [
          "IMS 用注册时记录的 **Path**（RFC 3327）和 **Service-Route**（RFC 3608）固定初始请求的路径：被叫请求按 Path 经 P-CSCF 到达 UE，主叫请求以 Service-Route 为预置 Route 经过 S-CSCF。",
          "IMS 要求：主叫请求必须经过主叫的 P-CSCF 和 S-CSCF（执行主叫业务），被叫请求必须经过被叫的 S-CSCF 和 P-CSCF（执行被叫业务、到达 UE）。光靠 Record-Route 只能管对话内请求，初始请求要靠注册时记录下来的两个头域："
        ],
        table: {
          head: ["头域", "规范", "何时产生", "用途"],
          rows: [
            ["Path", "RFC 3327", "注册时 P-CSCF 在 REGISTER 中插入自己的地址", "S-CSCF 保存下来；被叫时按 Path 把初始请求经 P-CSCF 送到 UE"],
            ["Service-Route", "RFC 3608", "注册成功时 S-CSCF 在 200 OK 中返回", "UE 和 P-CSCF 保存；主叫时作为预置 Route，使请求经过 S-CSCF"]
          ]
        },
        steps: [
          "注册：UE → P-CSCF（插入 Path）→ I-CSCF → S-CSCF；S-CSCF 保存 Contact 和 Path，在 200 OK 里返回 Service-Route（常见做法是在其中带一个让 S-CSCF 识别“主叫方向”的标记，如示例中的 orig）。",
          "主叫：UE 发 INVITE，Route = P-CSCF 地址 + Service-Route，请求依次到 P-CSCF、S-CSCF。",
          "被叫：被叫 S-CSCF 把 Request-URI 改写为 UE 注册的 Contact，并把 Path 中的 P-CSCF 作为 Route，请求经 P-CSCF 到达 UE。"
        ],
        after: ["这样无论 UE 想不想，请求都绕不开 S-CSCF，保证了归属网络对业务和计费的控制。注册的详细流程见 3.2。"]
      },
      {
        h: "分叉、会话定时器与对话维护",
        table: {
          head: ["机制", "要点", "IMS 中的表现"],
          rows: [
            ["分叉（forking）", "代理把一个请求同时或依次发给多个目标，可能形成多个早期对话", "一号多终端、同振 / 顺振业务（多由 TAS 实现）"],
            ["re-INVITE / UPDATE", "目标刷新请求，可更新 Contact 和媒体参数", "保持 / 恢复、加视频、编解码切换、eSRVCC 后的媒体更新"],
            ["会话定时器（RFC 4028）", "Session-Expires 指定会话刷新周期，Min-SE 为下限，过小时回 422", "防止一方异常掉线后另一方和网元资源永远挂着"],
            ["481", "对话或事务不存在", "网元重启、对话已被一侧清除后再收到 BYE / re-INVITE"]
          ]
        },
        p: ["SIP 对话建立后还要靠几种机制维护：分叉可能形成多个早期对话，re-INVITE / UPDATE 刷新目标和媒体参数，会话定时器（RFC 4028）防止一方异常掉线后资源一直被占用。", "会话定时器的取值（如 Session-Expires 常见配置为数百秒到 1800 秒）因运营商而异。刷新由协商出的 refresher（uac 或 uas）负责，到期未刷新则双方可发 BYE 释放会话。"],
        tip: "通话固定在某个时长左右断开，是会话定时器刷新失败的典型现象：重点看刷新用的 re-INVITE / UPDATE 是否发出、是否得到 2xx、是否因路由集错误而 481。"
      }
    ]
  },

  // ───────────── 1.3 SDP 与 Offer/Answer ─────────────
  "ims-sdp": {
    sections: [
      {
        h: "SDP 的定位：描述“媒体怎么传”",
        p: [
          "**SDP（Session Description Protocol，RFC 4566，后由 RFC 8866 更新）** 不是一个独立传输的协议，而是一种文本格式，作为 SIP 的消息体（Content-Type: application/sdp）描述媒体会话：媒体类型、编码、IP 地址、端口、带宽、方向等。",
          "SDP 每行都是 类型=值 的形式，类型是一个字母，行的顺序有固定要求：会话级在前（v、o、s、c、t 等），随后是一个或多个以 m= 开头的媒体级描述，每个媒体级下面可以有自己的 c=、b=、a= 行。"
        ],
        table: {
          head: ["行", "名称", "说明"],
          rows: [
            ["v=", "版本", "固定为 0"],
            ["o=", "发起者与会话标识", "用户名、会话 ID、会话版本、网络类型、地址类型、地址；每次修改 SDP 时会话版本要加 1"],
            ["s=", "会话名", "VoLTE 中常填 - 或简单字符串"],
            ["c=", "连接信息", "媒体接收地址，如 c=IN IP6 2001:db8::10"],
            ["t=", "时间", "VoLTE 中为 t=0 0（不限时）"],
            ["m=", "媒体描述", "媒体类型、端口、传输协议、负载类型列表"],
            ["b=", "带宽", "b=AS 为应用层带宽（kbit/s）；b=RS / b=RR 为 RTCP 发送方 / 接收方带宽"],
            ["a=", "属性", "rtpmap、fmtp、ptime、方向属性、precondition 属性等"]
          ]
        }
      },
      {
        h: "逐行读一份 VoLTE 语音 Offer",
        p: ["VoLTE 语音 Offer 的核心是 m=audio 行及其下的 a=rtpmap / a=fmtp：前者给出接收端口和按优先级排列的负载类型，后者把动态负载类型绑定到 AMR-WB、AMR、telephone-event 等具体编码和参数。", "下面是一份示意的语音 Offer（数值为示例，地址为文档保留地址），主叫同时提供 AMR-WB（两种封装格式）、AMR-NB 和 DTMF 事件："],
        list: [
          "v=0",
          "o=- 1186 1186 IN IP6 2001:db8::10",
          "s=-",
          "c=IN IP6 2001:db8::10",
          "t=0 0",
          "m=audio 49152 RTP/AVP 116 107 97 111 110",
          "b=AS:41",
          "b=RS:0",
          "b=RR:1500",
          "a=rtpmap:116 AMR-WB/16000/1",
          "a=fmtp:116 mode-change-capability=2;max-red=0",
          "a=rtpmap:107 AMR-WB/16000/1",
          "a=fmtp:107 octet-align=1;mode-change-capability=2;max-red=0",
          "a=rtpmap:97 AMR/8000/1",
          "a=fmtp:97 mode-change-capability=2;max-red=0",
          "a=rtpmap:111 telephone-event/16000",
          "a=fmtp:111 0-15",
          "a=rtpmap:110 telephone-event/8000",
          "a=fmtp:110 0-15",
          "a=ptime:20",
          "a=maxptime:240",
          "a=sendrecv"
        ],
        table: {
          head: ["关注点", "解读"],
          rows: [
            ["m=audio 49152 RTP/AVP …", "在 49152 端口收 RTP，后面的数字是按优先级排列的负载类型"],
            ["负载类型 116、107 等", "96–127 为动态负载类型，具体编码由 a=rtpmap 绑定，数值本身没有固定含义"],
            ["AMR-WB/16000/1", "编码名 / 时钟频率 / 声道数；AMR-WB 采样率 16 kHz"],
            ["octet-align=1", "字节对齐格式；不带该参数（或为 0）表示带宽高效格式。同一编码两种格式要用两个负载类型分别提供"],
            ["mode-change-capability=2", "表示能把模式变化限制在相邻模式之间（RFC 4867 参数）"],
            ["telephone-event", "RFC 4733 的 DTMF 事件；其时钟频率应与所配对的语音编码一致"],
            ["ptime / maxptime", "每个 RTP 包的语音时长（20 ms）和可接受的最大值"],
            ["b=AS / RS / RR", "应用层带宽与 RTCP 带宽；部分网络在通话中把 RTCP 设为很小或关闭，因运营商而异"]
          ]
        },
        tip: "EVS 的写法类似 a=rtpmap:96 EVS/16000，fmtp 中有 br（码率范围）、bw（带宽范围）等参数（详见 4.3）。看到 EVS 协商失败时，先对照双方 fmtp 的 br / bw 是否有交集。"
      },
      {
        h: "Offer/Answer 模型的基本规则",
        p: ["**RFC 3264** 定义了用 SDP 协商媒体的 Offer/Answer 模型：一方给出 Offer（我能接受什么、我在哪里收），另一方给出 Answer（我从中选了什么、我在哪里收）。规则看似简单，却是很多“488 / 无声”问题的根源："],
        list: [
          "**每一方都描述自己的接收参数**：Offer 中的 c= 和 m= 端口是 Offer 方的接收地址，Answer 中的是 Answer 方的接收地址。",
          "**m= 行数量和顺序必须一致**：Answer 的 m= 行与 Offer 一一对应，不能增删。",
          "**拒绝媒体流用端口 0**：例如不接受视频，则对应 m=video 行端口置 0。",
          "**Answer 从 Offer 中选择**：只能选 Offer 里出现过的编码；RFC 3264 建议对同一编码沿用 Offer 中的负载类型编号。",
          "**方向属性对应**：Offer 为 sendonly，Answer 应为 recvonly 或 inactive；Offer 为 sendrecv，Answer 可为四种之一。",
          "**修改要升版本**：再次发送 SDP 时 o= 行的会话版本号加 1；版本不变表示内容未变。"
        ],
        table: {
          head: ["Offer 方向属性", "Answer 可选的方向属性"],
          rows: [
            ["sendrecv", "sendrecv / sendonly / recvonly / inactive"],
            ["sendonly", "recvonly / inactive"],
            ["recvonly", "sendonly / inactive"],
            ["inactive", "inactive"]
          ]
        },
        after: ["Answer 里如果编码列表仍有多个，说明 Answer 方都能接受，此时双方实际上可以在这些编码之间切换。为避免歧义，IMS 中常见做法是 Answer 只保留一个语音编码（外加 telephone-event）。"]
      },
      {
        h: "Offer/Answer 承载在哪些 SIP 消息里？",
        table: {
          head: ["场景", "Offer 在", "Answer 在", "说明"],
          rows: [
            ["早期 Offer（最常见）", "INVITE", "可靠的 183（或 180、200 OK）", "VoLTE 主叫通常在 INVITE 中带 SDP"],
            ["延迟 Offer", "200 OK（对不带 SDP 的 INVITE）", "ACK", "INVITE 不带 SDP，常见于某些互通、B2BUA 场景"],
            ["可靠临时响应带 Offer", "可靠的 1xx", "PRACK", "较少见"],
            ["早期对话中修改", "UPDATE", "UPDATE 的 200 OK", "precondition 资源状态更新（见 1.4）"],
            ["确认对话中修改", "re-INVITE 或 UPDATE", "相应的 2xx（re-INVITE 无 SDP 时为 2xx 带 Offer、ACK 带 Answer）", "保持、恢复、加视频"]
          ]
        },
        p: [
          "VoLTE 最常见的是早期 Offer：INVITE 携带 SDP Offer，可靠的 183（或 180、200 OK）携带 Answer；INVITE 不带 SDP 时为延迟 Offer，由 200 OK 带 Offer、ACK 带 Answer。",
          "关键约束：**同一对话中同一时刻只能有一个未完成的 Offer**。若双方几乎同时发出 re-INVITE / UPDATE（称为 glare），收到对方请求的一方回 **491 Request Pending**，双方随机退避后重试（RFC 3261 给出了退避时长规则）。",
          "**不可靠的 1xx 中的 SDP** 不算正式的 Answer（只能视为预览），这也是 IMS 要求 183 用 100rel 可靠传输的原因之一（见 1.4）。"
        ]
      },
      {
        h: "保持、加视频与编解码变更",
        p: [
          "SIP 呼叫保持、语音升级视频、视频降回语音和媒体地址变化，都是通过 re-INVITE（或 UPDATE）重新进行一轮 SDP Offer/Answer 来完成的。"
        ],
        steps: [
          "**呼叫保持**：保持方发 re-INVITE，SDP 中 a=sendonly（只发不收，以便播放保持音乐）或 a=inactive；对端 Answer 为 a=recvonly 或 a=inactive。恢复时再协商为 a=sendrecv（MMTel 中的保持详见 4.4）。",
          "**语音升级视频**：发 re-INVITE，在原 m=audio 之后新增 m=video 行；对方不同意则把 m=video 端口置 0。网络侧还要为视频建立 QCI 2（5G 为 5QI 2）专用承载。",
          "**视频降回语音**：再次 re-INVITE，把 m=video 端口置 0（m= 行仍保留，后续再升级可复用该行位置）。",
          "**媒体地址变化**：如 eSRVCC 后媒体锚点改变、SBC 媒体面切换，需要通过 re-INVITE / UPDATE 告知对端新的 c= 地址和端口。"
        ],
        tip: "单通（一方听不到）时，先核对双方最终生效的 SDP：Answer 里的 c= 地址和端口是否就是对端实际发包的目标、方向属性是否被误设为 sendonly / recvonly。很多单通问题出在 SBC / ATGW 改写 SDP 后地址不一致。"
      },
      {
        h: "常见协商失败与排查",
        p: [
          "SDP 协商失败最常表现为 488 / 606、接通无声或单通、首选编码未被选中，根因多出在编码或 fmtp 参数无交集、c= 地址端口或方向属性错误，以及 SBC 等网元改写 SDP。"
        ],
        table: {
          head: ["现象", "常见原因", "排查方向"],
          rows: [
            ["488 Not Acceptable Here", "Answer 方找不到能接受的编码或参数组合", "对比 Offer 编码列表与被叫支持能力；注意互通侧（MGCF）支持的编码"],
            ["606 Not Acceptable", "全局性的媒体不可接受", "同上，看由谁产生"],
            ["接通无声 / 单通", "c= 地址或端口错误、方向属性错误、NAT / SBC 改写问题、承载未建好", "比对 SDP 与实际 RTP 五元组"],
            ["EVS / AMR-WB 未被选中", "Offer 排序、对端不支持、fmtp 参数无交集", "看 m= 行负载类型顺序和 fmtp"],
            ["491 后呼叫异常", "glare 后重试失败", "看双方 re-INVITE / UPDATE 时序"]
          ]
        },
        after: ["此外，IMS 中网络节点也可能参与 SDP 处理：P-CSCF 可依据本地策略检查 SDP（例如限制编码或带宽），MGCF 与 IM-MGW 在互通时可能做编码转换。看 SDP 要分清“UE 原始的”和“被网元改写后的”。"]
      }
    ]
  },

  // ───────────── 1.4 IMS 里的 SIP 扩展 ─────────────
  "ims-sip-ext": {
    sections: [
      {
        h: "扩展协商：Supported、Require 与 option tag",
        p: [
          "SIP 用 **option tag** 机制（RFC 3261）协商扩展：Supported 声明自己支持哪些扩展，Require 要求对方必须支持，对方不支持时回 420 Bad Extension。",
          "标准 SIP 之上有大量扩展，option tag 就是写在这些头域里的扩展名字。"
        ],
        table: {
          head: ["头域", "含义", "对方不支持时"],
          rows: [
            ["Supported", "“我支持这些扩展，你可以用”", "无影响，对方忽略"],
            ["Require", "“你必须支持这些扩展才能处理本消息”", "UAS 回 420 Bad Extension（并在 Unsupported 中列出）"],
            ["Proxy-Require", "要求路径上的代理支持", "代理回 420"],
            ["Unsupported", "在 420 中列出不支持的扩展", "—"],
            ["421 Extension Required", "UAS 要求 UAC 必须使用某扩展", "—"]
          ]
        },
        list: [
          "**100rel**：可靠临时响应（RFC 3262）",
          "**precondition**：资源预留前提条件（RFC 3312）",
          "**timer**：会话定时器（RFC 4028，见 1.2）",
          "**path**：注册时的 Path 头（RFC 3327）",
          "**gruu**：GRUU 分配（RFC 5627，见 0.3）",
          "**sec-agree**：安全机制协商（RFC 3329，见 3.3）",
          "**replaces**、**norefersub** 等用于转接、会议的扩展"
        ],
        tip: "看到 420 或 421 时，第一反应是去比对 Require / Supported / Unsupported 三个头域，往往能直接定位到“某一侧没开某个扩展功能”。"
      },
      {
        h: "身份类头域：P-Preferred-Identity 与 P-Asserted-Identity",
        p: [
          "**P-Asserted-Identity（PAI）** 是 IMS 网络认证过的用户身份，由主叫侧 P-CSCF 校验后插入；UE 只能用 P-Preferred-Identity 表达希望使用的 IMPU（RFC 3325）。",
          "From 头由用户自填，不可信。IMS 采用 **RFC 3325** 的可信域身份机制："
        ],
        table: {
          head: ["头域", "谁添加", "含义"],
          rows: [
            ["P-Preferred-Identity", "UE", "“我希望用这个 IMPU 作为身份”，可选"],
            ["P-Asserted-Identity（PAI）", "P-CSCF（主叫侧）", "网络认证过的身份；P-CSCF 校验 UE 指定的 IMPU 已注册后插入，否则用默认 IMPU"],
            ["Privacy", "UE 或 AS", "隐私要求（RFC 3323），如 id 表示隐藏 PAI，用于主叫号码限制显示"],
            ["P-Associated-URI", "S-CSCF（注册 200 OK）", "隐式注册集中的 IMPU 列表（见 0.3）"],
            ["P-Called-Party-ID", "被叫 P-CSCF", "被叫 UE 据此知道对方呼叫的是自己哪个 IMPU（Request-URI 已被改为 Contact）"],
            ["P-Served-User", "S-CSCF → AS", "告诉 AS 本次服务的是哪个用户、主叫还是被叫方向（RFC 5502）"]
          ]
        },
        after: ["可信域（Trust Domain）内的节点信任 PAI；PAI 离开可信域（如送往不可信的第三方网络）时，若有 Privacy: id 则需删除。主叫号码显示业务（OIP/OIR）就是建立在 PAI 和 Privacy 之上的（见 4.4）。"]
      },
      {
        h: "网络信息与计费类 P- 头",
        p: ["IMS 网络信息与计费类 P- 头中最常用的是 **P-Access-Network-Info（PANI）** 和 **P-Charging-Vector**：前者携带接入类型和小区信息，后者携带本次会话的计费关联 ID icid-value。", "3GPP 为 IMS 定义了一批 P- 头，原载于 RFC 3455，后被 **RFC 7315** 取代。最常用的几个："],
        table: {
          head: ["头域", "谁添加 / 谁用", "作用"],
          rows: [
            ["P-Access-Network-Info（PANI）", "UE 添加，P-CSCF 可补充网络提供的版本", "接入类型和小区信息，用于计费、紧急呼叫定位、业务策略"],
            ["P-Visited-Network-ID", "P-CSCF 在 REGISTER 中添加", "告诉归属网络用户所在的拜访网络"],
            ["P-Charging-Vector", "首个 IMS 节点（通常是 P-CSCF）生成", "携带 icid-value（本次会话的计费关联 ID）以及 orig-ioi / term-ioi"],
            ["P-Charging-Function-Addresses", "归属网络节点添加", "计费功能（CDF / OCS 等）地址"],
            ["P-Early-Media", "被叫侧网元或 UE", "授权 / 指示早期媒体（RFC 5009），与彩铃、回铃音有关"]
          ]
        },
        list: [
          "PANI 示例（虚构）：P-Access-Network-Info: 3GPP-E-UTRAN-FDD;utran-cell-id-3gpp=460001234000ABC1",
          "其中 utran-cell-id-3gpp 的值在 E-UTRAN 下由 MCC + MNC + TAC（16 进制）+ ECI（16 进制）拼接而成；示例中 MCC=460、MNC=00、TAC=1234（4 位）、ECI=000ABC1（7 位，示例值）。",
          "NR 接入时接入类型为 3GPP-NR-FDD 或 3GPP-NR-TDD，小区信息格式有所不同，以 TS 24.229 为准。",
          "P-Charging-Vector 示例（虚构）：P-Charging-Vector: icid-value=AyretyU0dm+6O2IrT5tAFrbHLso=;orig-ioi=ims.mnc000.mcc460.3gppnetwork.org"
        ],
        tip: "现网信令分析时，PANI 是把 IMS 信令和无线小区关联起来的桥梁：拿到某通失败呼叫的 PANI，就知道 UE 当时在哪个小区，可以去查该小区的无线指标。注意 PANI 由 UE 填写，P-CSCF 可能另加网络侧提供的版本，两者可能不一致。"
      },
      {
        h: "100rel：让临时响应可靠",
        p: [
          "**100rel（RFC 3262）** 让 SIP 临时响应可靠传输：UAS 发带 RSeq 的可靠 1xx 并重传，UAC 用携带 RAck 的 PRACK 确认，IMS 靠它保证携带 SDP 的 183 不丢失。",
          "普通 1xx 不需要确认，在 UDP 上丢了就丢了，但 IMS 的 183 Session Progress 常携带 SDP Answer 和 precondition 状态，丢不起。具体过程："
        ],
        steps: [
          "UAC 在 INVITE 中带 Supported: 100rel（或 Require: 100rel）。",
          "UAS 发 183 时带 Require: 100rel 和 **RSeq** 头（临时响应序号，每个可靠 1xx 递增）。",
          "UAS 以 T1 起、翻倍增长的间隔重传该 1xx，直到收到确认（总时长上限为 64×T1）。",
          "UAC 收到后发 **PRACK**，其中 **RAck** 头 = 被确认响应的 RSeq + CSeq 序号与方法，例如 RAck: 1 1 INVITE。",
          "UAS 对 PRACK 回 200 OK。PRACK 属于早期对话中的独立非 INVITE 事务。",
          "上一个可靠 1xx 未被确认前，UAS 不应再发新的携带 SDP 的可靠 1xx。"
        ],
        after: ["IR.92 等 Profile 要求 VoLTE 终端支持 100rel。现网中 180 Ringing 是否也可靠发送因网络和终端而异。"]
      },
      {
        h: "UPDATE 与 precondition：为什么要先预留资源、再振铃？",
        p: [
          "**precondition（RFC 3312，RFC 4032 更新）** 是在双方资源都就绪之前被叫不提醒用户的机制，VoLTE 用它保证专用承载建好之后才振铃，避免“接起来没声音”。",
          "VoLTE 的语音媒体需要 QCI 1（5G 为 5QI 1）专用承载。如果被叫先振铃、用户摘机后才发现某一侧承载没建好，就会出现“接起来没声音”或“振铃后呼叫失败”，precondition 解决的就是这个问题。",
          "precondition 用 SDP 属性表达资源状态。IMS 使用 **segmented（分段）** 模型，每一侧只关心自己的接入段（local）和对方的接入段（remote）："
        ],
        table: {
          head: ["属性", "含义", "示例"],
          rows: [
            ["a=curr", "当前状态（current status）", "a=curr:qos local none（本端未预留）、a=curr:qos local sendrecv（本端双向已预留）"],
            ["a=des", "期望状态（desired status）及强度", "a=des:qos mandatory local sendrecv（本端双向资源是必需条件）"],
            ["a=conf", "请求对方在状态变化时确认", "a=conf:qos remote sendrecv（请对方本端资源就绪时告诉我）"]
          ]
        },
        flow: `sequenceDiagram
    participant A as UE-A
    participant IMS as IMS 核心
    participant B as UE-B
    A->>IMS: INVITE（SDP: curr local none, des mandatory local/remote sendrecv）
    IMS->>B: INVITE（主叫侧专用承载开始建立）
    B->>A: 183（Require 100rel/precondition, SDP Answer, conf remote sendrecv）
    A->>B: PRACK
    B->>A: 200 OK（PRACK）
    Note over A,B: 被叫侧专用承载建立，主叫侧承载建立完成
    A->>B: UPDATE（SDP: curr local sendrecv）
    B->>A: 200 OK（UPDATE, SDP: curr local sendrecv）
    Note over B: 双方资源均就绪，被叫才振铃
    B->>A: 180 Ringing
    B->>A: 200 OK（INVITE）
    A->>B: ACK`,
        after: [
          "若资源预留失败（例如承载建立被拒），可回 **580 Precondition Failure** 结束呼叫。",
          "precondition 的代价是多了 183 / PRACK / UPDATE 几次往返，呼叫建立时延增加。IR.92 要求终端支持 precondition，但网络是否启用、以及在无线承载已提前就绪时的简化处理，因运营商而异。专用承载的建立过程见 4.2。"
        ],
        tip: "读 precondition 信令时，重点盯住每条 SDP 中 a=curr 的变化：从 none 变成 sendrecv 的时刻，就是那一侧承载建好的时刻。若主叫一直发不出 UPDATE，多半是主叫侧 QCI 1 承载没建起来。"
      },
      {
        h: "其他常见扩展与 IMS 特有用法",
        table: {
          head: ["扩展 / 头域", "作用", "相关模块"],
          rows: [
            ["Security-Client / Security-Server / Security-Verify（RFC 3329）", "UE 与 P-CSCF 协商 IPsec 安全机制和参数", "3.3"],
            ["Path / Service-Route", "注册时固定 P-CSCF 与 S-CSCF 路径", "1.2、3.2"],
            ["Accept-Contact / Contact 中的特性标签（RFC 3840 / 3841）", "如 +g.3gpp.icsi-ref 标识 MMTel 业务、video 标识视频能力，用于 iFC 触发和设备选择", "2.3、4.4"],
            ["P-Preferred-Service / P-Asserted-Service（RFC 6050）", "声明 / 确认请求所属的 IMS 通信业务（如 MMTel）", "4.4"],
            ["Reason（RFC 3326）", "携带释放或失败原因（SIP 码或 Q.850 原因值）", "6.2"],
            ["Feature-Caps（RFC 6809）", "网元声明自身能力，如 ATCF 在 eSRVCC 场景中使用", "5.1"]
          ]
        },
        p: ["IMS 在 SIP 上叠加了大量扩展和规则，除前文几类外还有 Security-Client 等安全协商头域、特性标签、P-Asserted-Service、Reason、Feature-Caps 等，全部集中在 **TS 24.229**。", "初学时不必记住每个头域，但要养成习惯：看到不认识的头，先判断它是 IETF 通用扩展还是 3GPP 专用 P- 头，再查对应 RFC 或 24.229。"]
      }
    ]
  }
});
