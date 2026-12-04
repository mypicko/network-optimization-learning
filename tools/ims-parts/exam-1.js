module.exports = [
  // ───────── 1.1 SIP 消息、事务与响应码 ─────────
  { id: "ims-sip-1", m: "ims-sip", t: "single", q: "SIP 中 Via 头 branch 参数的主要作用是？", o: ["标识一次呼叫的全局唯一 ID", "标识事务，并让响应能匹配到对应请求", "指示对话内请求的路由集", "携带被叫的注册地址"], a: 1, e: "branch（以 z9hG4bK 开头）与 CSeq 方法一起标识事务。标识呼叫的是 Call-ID；路由集来自 Record-Route；被叫注册地址是 Contact。" },
  { id: "ims-sip-2", m: "ims-sip", t: "single", q: "主叫在被叫振铃期间挂机，主叫发出 CANCEL 并收到 200 OK 后，原 INVITE 通常会收到哪个最终响应？", o: ["486 Busy Here", "603 Decline", "408 Request Timeout", "487 Request Terminated"], a: 3, e: "被 CANCEL 的 INVITE 以 487 Request Terminated 结束，主叫再对 487 回 ACK。486 表示被叫忙，603 表示拒接，408 表示请求超时。" },
  { id: "ims-sip-3", m: "ims-sip", t: "multi", q: "根据 RFC 3261，下列哪些头域是每个 SIP 请求都必须携带的？", o: ["Call-ID", "CSeq", "Via", "Record-Route"], a: [0, 1, 2], e: "必备头域为 To、From、CSeq、Call-ID、Max-Forwards、Via（INVITE 还需 Contact）。Record-Route 由希望留在对话路径上的代理按需插入，并非必备。" },
  { id: "ims-sip-4", m: "ims-sip", t: "judge", q: "对 INVITE 的 2xx 响应所回的 ACK 属于原 INVITE 事务，由沿途各有状态代理逐跳处理。", a: false, e: "对非 2xx 最终响应的 ACK 才属于原 INVITE 事务；对 2xx 的 ACK 是端到端的独立请求，按对话路由集发送，200 OK 的可靠性由 UAS 重传保证。" },

  // ───────── 1.2 对话、路由与 Route / Record-Route ─────────
  { id: "ims-dialog-1", m: "ims-dialog", t: "single", q: "SIP 对话（Dialog）由哪三项共同唯一标识？", o: ["Call-ID、From tag、To tag", "Call-ID、CSeq、Via branch", "Request-URI、Contact、Route", "From、To、Max-Forwards"], a: 0, e: "对话标识为 Call-ID 加两端 tag（From tag 由 UAC 生成，To tag 由 UAS 生成）。CSeq 与 branch 用于事务；其余组合不构成对话标识。" },
  { id: "ims-dialog-2", m: "ims-dialog", t: "single", q: "IMS 注册成功后，S-CSCF 在 200 OK 中返回、供 UE 后续发起主叫请求时作为预置路由使用的头域是？", o: ["Path", "Record-Route", "Service-Route", "P-Associated-URI"], a: 2, e: "Service-Route（RFC 3608）由 S-CSCF 在注册 200 OK 中返回，UE 主叫时把它放进 Route，保证请求经过 S-CSCF。Path 是 P-CSCF 在 REGISTER 中插入、用于被叫方向；P-Associated-URI 是隐式注册集 IMPU 列表。" },
  { id: "ims-dialog-3", m: "ims-dialog", t: "multi", q: "关于对话内请求（如 BYE、re-INVITE），说法正确的有？", o: ["Request-URI 为对端的 Contact（remote target）", "按对话建立时由 Record-Route 生成的路由集路由", "一定经过 I-CSCF", "未插入 Record-Route 的代理不再出现在其路径上"], a: [0, 1, 3], e: "I-CSCF 一般不插入 Record-Route，因此对话内请求不经过 I-CSCF。其余三项正确。" },
  { id: "ims-dialog-4", m: "ims-dialog", t: "judge", q: "UAC 根据 2xx 响应中的 Record-Route 生成路由集时，需要将其按逆序排列。", a: true, e: "UAC 取响应中的 Record-Route 逆序作为路由集；UAS 取请求中的 Record-Route 按原顺序作为路由集。" },

  // ───────── 1.3 SDP 与 Offer/Answer ─────────
  { id: "ims-sdp-1", m: "ims-sdp", t: "single", q: "SDP Answer 中，某条 m=video 行的端口被设置为 0，表示？", o: ["视频使用默认端口", "视频流被拒绝", "视频端口稍后通过 UPDATE 告知", "视频复用语音端口"], a: 1, e: "Answer 不能删除 m= 行，拒绝某个媒体流的方法是把该行端口置 0。" },
  { id: "ims-sdp-2", m: "ims-sdp", t: "single", q: "SDP 中 a=rtpmap:116 AMR-WB/16000/1 里的 116 是？", o: ["RTP 端口号", "AMR-WB 的固定静态负载类型", "码率 11.6 kbit/s", "动态负载类型编号，由 rtpmap 绑定到 AMR-WB"], a: 3, e: "96–127 为动态负载类型，数字本身没有固定含义，由 a=rtpmap 绑定到具体编码。端口在 m= 行中给出；AMR-WB 没有静态负载类型。" },
  { id: "ims-sdp-3", m: "ims-sdp", t: "multi", q: "关于 Offer/Answer 模型（RFC 3264），正确的有？", o: ["Answer 的 m= 行数量和顺序必须与 Offer 一致", "Offer 中 c= 和 m= 端口是 Offer 方自己的接收地址", "Answer 可以选择 Offer 中没有出现过的编码", "同一对话同一时刻只能有一个未完成的 Offer"], a: [0, 1, 3], e: "Answer 只能从 Offer 提供的编码中选择，不能引入新编码。其余三项正确；Offer 冲突时回 491 Request Pending。" },
  { id: "ims-sdp-4", m: "ims-sdp", t: "judge", q: "当 Offer 中的方向属性为 a=sendonly 时，Answer 可以回 a=sendrecv。", a: false, e: "Offer 为 sendonly（Offer 方只发不收）时，Answer 只能是 recvonly 或 inactive。呼叫保持就是典型场景。" },

  // ───────── 1.4 IMS 里的 SIP 扩展 ─────────
  { id: "ims-sip-ext-1", m: "ims-sip-ext", t: "single", q: "在 IMS 主叫流程中，校验 UE 身份并插入 P-Asserted-Identity 的通常是？", o: ["P-CSCF", "I-CSCF", "HSS", "被叫 UE"], a: 0, e: "P-CSCF 校验 UE 的 P-Preferred-Identity 属于已注册的 IMPU 后，删除它并插入 P-Asserted-Identity（否则使用默认 IMPU）。" },
  { id: "ims-sip-ext-2", m: "ims-sip-ext", t: "single", q: "UAC 对一个可靠的 183 发送 PRACK 时，用哪个头域标明所确认的临时响应？", o: ["RSeq", "CSeq", "RAck", "Require"], a: 2, e: "RAck 携带被确认响应的 RSeq 以及 CSeq 序号与方法，如 RAck: 1 1 INVITE。RSeq 是 UAS 在可靠 1xx 中携带的序号；Require: 100rel 表示要求可靠传输。" },
  { id: "ims-sip-ext-3", m: "ims-sip-ext", t: "multi", q: "关于 VoLTE 中的 precondition 机制，正确的有？", o: ["目的是在双方资源都就绪前不让被叫振铃", "用 SDP 中的 a=curr、a=des、a=conf 表达资源状态", "资源预留失败时可回 580 Precondition Failure", "precondition 能缩短呼叫建立时延"], a: [0, 1, 2], e: "precondition 增加了 183 / PRACK / UPDATE 往返，会延长而非缩短呼叫建立时延。其余三项正确。" },
  { id: "ims-sip-ext-4", m: "ims-sip-ext", t: "judge", q: "P-Access-Network-Info 头携带接入类型和小区信息，可用于把 IMS 信令与无线小区关联起来。", a: true, e: "PANI 由 UE 添加（P-CSCF 可补充网络提供的版本），包含接入类型和如 utran-cell-id-3gpp 等小区信息，用于计费、紧急呼叫定位和信令分析。" }
];
