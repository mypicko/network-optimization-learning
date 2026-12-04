module.exports = [
  // ───────── 3.1 IMS APN 与 P-CSCF 发现 ─────────
  { id: "ims-pdn-1", m: "ims-pdn", t: "single", q: "VoLTE 中 IMS PDN 连接的默认承载通常使用哪个 QCI？", o: ["QCI 1", "QCI 2", "QCI 5", "QCI 9"], a: 2, e: "IMS 信令走 QCI 5 的 Non-GBR 默认承载；QCI 1 是语音专用承载，QCI 2 是视频，QCI 9 一般是上网默认承载。5G 对应 5QI 5。" },
  { id: "ims-pdn-2", m: "ims-pdn", t: "single", q: "VoLTE 终端获取 P-CSCF 地址最常用的方式是？", o: ["PDN 连接建立时通过 PCO 由 PGW 下发", "注册 200 OK 中的 Service-Route", "从 SIB 系统消息中读取", "向 HSS 发 UAR 查询"], a: 0, e: "PCO 方式随 PDN 连接建立一次完成，是 VoLTE / VoNR 的标准做法。Service-Route 是注册后得到的 S-CSCF 路由；SIB 不携带 P-CSCF 地址；UAR 是 I-CSCF 与 HSS 间的命令。" },
  { id: "ims-pdn-3", m: "ims-pdn", t: "multi", q: "终端 VoLTE 图标不亮时，在 IMS PDN 层面应检查哪些项目？", o: ["Attach / TAU Accept 中是否指示 IMS VoPS", "IMS PDN 是否建立成功及拒绝原因", "PCO 中是否返回可用的 P-CSCF 地址", "QCI 1 专用承载是否已经建立"], a: [0, 1, 2], e: "QCI 1 专用承载在通话时才建立，与注册无关。注册前需要网络指示 IMS VoPS、IMS PDN 建立成功并拿到 P-CSCF 地址。" },
  { id: "ims-pdn-4", m: "ims-pdn", t: "judge", q: "PGW 可以在 PCO 中返回多个 P-CSCF 地址，终端在第一个不可用时尝试下一个。", a: true, e: "返回多个 P-CSCF 地址是一种简单容灾，终端按顺序尝试。" },

  // ───────── 3.2 IMS 注册流程 ─────────
  { id: "ims-register-1", m: "ims-register", t: "single", q: "IMS 初始注册中，第一次 REGISTER 收到 401 Unauthorized 表示？", o: ["用户不存在", "正常的鉴权挑战，UE 需带鉴权结果再次 REGISTER", "P-CSCF 过载", "IPsec 建立失败"], a: 1, e: "401 携带 RAND / AUTN 等鉴权参数，是正常流程的一部分。用户不存在一般返回 403 / 404；过载多为 503。" },
  { id: "ims-register-2", m: "ims-register", t: "single", q: "注册 200 OK 中哪个头域列出了与注册身份关联的全部 IMPU（含隐式注册的 Tel URI）？", o: ["Service-Route", "Path", "Contact", "P-Associated-URI"], a: 3, e: "P-Associated-URI 列出关联的公有身份。Service-Route 是后续主叫路由；Path 是被叫方向回到 P-CSCF 的路径；Contact 是终端地址绑定。" },
  { id: "ims-register-3", m: "ims-register", t: "multi", q: "一次正常的 IMS 初始注册（无 SQN 重同步）中，会出现下列哪些交互？", o: ["I-CSCF 向 HSS 发 UAR（两次 REGISTER 各一次）", "S-CSCF 向 HSS 发 MAR 获取鉴权向量", "S-CSCF 向 HSS 发 SAR 并下载业务配置", "I-CSCF 向 HSS 发 LIR 查询 S-CSCF"], a: [0, 1, 2], e: "LIR 用于被叫初始请求（如 INVITE）到达时查询被叫的 S-CSCF，注册中使用 UAR。" },
  { id: "ims-register-4", m: "ims-register", t: "judge", q: "注册成功后，S-CSCF 可根据 iFC 向 TAS 发送第三方 REGISTER，让 TAS 得知用户已上线。", a: true, e: "用户 iFC 中匹配 REGISTER 方法的条目会触发 S-CSCF 向 AS 发送第三方注册。" },

  // ───────── 3.3 IMS-AKA 与 IPsec ─────────
  { id: "ims-aka-1", m: "ims-aka", t: "single", q: "IMS-AKA 中，401 里由 S-CSCF 附带的 CK、IK 在哪个节点被移除？", o: ["I-CSCF", "HSS", "P-CSCF", "UE"], a: 2, e: "P-CSCF 保存 CK、IK 用于与 UE 建立 IPsec，并从 401 中删除后再发给 UE。UE 可自行由 K 和 RAND 算出 CK、IK，不需要网络下发。" },
  { id: "ims-aka-2", m: "ims-aka", t: "single", q: "UE 在第二次 REGISTER 中携带 auts 参数，说明发生了什么？", o: ["SQN 同步失败，需要 HSS 重新同步", "MAC 校验失败，网络不可信", "用户密码错误", "IPsec 算法不匹配"], a: 0, e: "auts 用于 SQN 同步失败：MAC 校验通过但 SQN 不在可接受范围。S-CSCF 经 MAR 把 RAND 和 AUTS 交给 HSS 重同步，再发新的 401。" },
  { id: "ims-aka-3", m: "ims-aka", t: "multi", q: "关于 UE 与 P-CSCF 之间的 IPsec，下列说法正确的有？", o: ["采用 ESP 传输模式", "建立两对 SA，分别对应 UE 和 P-CSCF 发起的请求", "第一次 REGISTER 就已经通过 IPsec 发送", "Security-Verify 用于回显 Security-Server，防止降级攻击"], a: [0, 1, 3], e: "第一次 REGISTER 和 401 不受保护，SA 在 UE 收到 401 后建立，第二次 REGISTER 才是第一条走 IPsec 的消息。" },
  { id: "ims-aka-4", m: "ims-aka", t: "judge", q: "IMS-AKA 与 LTE 附着时的 EPS-AKA 是同一次鉴权，IMS 注册直接复用 EPS-AKA 产生的密钥。", a: false, e: "两者是独立的鉴权：EPS-AKA 由 MME 执行、鉴权 IMSI；IMS-AKA 由 S-CSCF 执行、鉴权 IMPI，密钥体系互不依赖。" },

  // ───────── 3.4 SUBSCRIBE / NOTIFY 与注册状态 ─────────
  { id: "ims-subscribe-1", m: "ims-subscribe", t: "single", q: "IMS 中 UE 订阅自身注册状态时，SUBSCRIBE 的 Event 头取值为？", o: ["presence", "dialog", "reg", "message-summary"], a: 2, e: "reg 事件包（RFC 3680）用于注册状态。presence 是在线状态，dialog 是对话状态，message-summary 用于语音信箱提示。" },
  { id: "ims-subscribe-2", m: "ims-subscribe", t: "single", q: "网络发起注销时，NOTIFY 中 contact 事件为下列哪个值时，UE 应立即发起新的初始注册？", o: ["rejected", "deactivated", "unregistered", "refreshed"], a: 1, e: "deactivated 表示网络撤销绑定但期望 UE 重新注册；rejected 表示拒绝，UE 不应立即自动重注册；unregistered 是用户主动注销完成；refreshed 是重注册刷新。" },
  { id: "ims-subscribe-3", m: "ims-subscribe", t: "multi", q: "关于 IMS 中的 reg 事件订阅，下列说法正确的有？", o: ["UE 和 P-CSCF 都会订阅 reg 事件", "订阅成功后 S-CSCF 立即发送一次携带当前状态的 NOTIFY", "UE 可以订阅任意其他用户的注册状态", "NOTIFY 中 reginfo 的 version 单调递增，用于发现漏收"], a: [0, 1, 3], e: "S-CSCF 会校验订阅权限，UE 只能订阅属于自己的身份。其余三项正确。" },
  { id: "ims-subscribe-4", m: "ims-subscribe", t: "judge", q: "NOTIFY 是由通知者（如 S-CSCF）发起的 SIP 请求，在 IMS 中经 P-CSCF 发给 UE。", a: true, e: "NOTIFY 是对话内请求，由 S-CSCF 发起，经 P-CSCF 走 P-CSCF 发起方向的那一对 IPsec SA 送到 UE。" }
];
