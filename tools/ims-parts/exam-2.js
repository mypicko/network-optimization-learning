module.exports = [
  // ───────── 2.1 P-CSCF / I-CSCF / S-CSCF ─────────
  { id: "ims-cscf-1", m: "ims-cscf", t: "single", q: "在 IMS 中，负责向 PCRF / PCF 申请语音承载资源（经 Rx / N5）的 CSCF 是？", o: ["P-CSCF", "I-CSCF", "S-CSCF", "E-CSCF"], a: 0, e: "P-CSCF 最先看到 SDP 且与接入网同侧，由它经 Rx（5G 为 N5）向 PCRF / PCF 做 QoS 授权。I-CSCF 负责查 HSS 选 S-CSCF；S-CSCF 负责注册和业务触发；E-CSCF 处理紧急会话。" },
  { id: "ims-cscf-2", m: "ims-cscf", t: "single", q: "注册时 I-CSCF 收到的 UAA 中只有 S-CSCF 能力集而没有 S-CSCF 名称，说明什么？", o: ["用户不存在", "用户已注册在别的 S-CSCF 上", "用户尚未分配 S-CSCF，需要 I-CSCF 按能力集自行选择", "HSS 故障"], a: 2, e: "首次注册时 HSS 返回 DIAMETER_FIRST_REGISTRATION 并附能力集，I-CSCF 据此选择满足必备能力的 S-CSCF；已分配时才返回 S-CSCF 名称。用户不存在会返回错误结果码。" },
  { id: "ims-cscf-3", m: "ims-cscf", t: "multi", q: "关于 IMS 路由头，下列说法正确的有？", o: ["Path 由 P-CSCF 在 REGISTER 中加入，供 S-CSCF 在被叫方向使用", "Service-Route 由 S-CSCF 在注册 200 OK 中返回，供主叫请求直达 S-CSCF", "注册成功后主叫 INVITE 必须先经过 I-CSCF 查 HSS", "P-Asserted-Identity 由 P-CSCF 根据注册与安全关联插入"], a: [0, 1, 3], e: "主叫请求按 Service-Route 直达 S-CSCF，一般不经过 I-CSCF；I-CSCF 主要出现在注册和被叫方向。其余三项均正确。" },
  { id: "ims-cscf-4", m: "ims-cscf", t: "judge", q: "一个已注册的 IMS 用户在任一时刻只由一个 S-CSCF 服务，HSS 中记录着该 S-CSCF 的名称。", a: true, e: "S-CSCF 经 SAR 在 HSS 登记自己，I-CSCF 被叫时通过 LIR 查询该名称把请求送到正确的 S-CSCF。" },

  // ───────── 2.2 HSS 与 Cx / Sh 接口 ─────────
  { id: "ims-hss-1", m: "ims-hss", t: "single", q: "S-CSCF 向 HSS 请求鉴权向量使用的 Cx 命令是？", o: ["UAR", "LIR", "SAR", "MAR"], a: 3, e: "MAR / MAA（Multimedia-Auth）用于获取鉴权向量，也用于 SQN 重同步。UAR 由 I-CSCF 在注册时发；LIR 用于被叫查 S-CSCF；SAR 在鉴权成功后登记 S-CSCF 并下载业务配置。" },
  { id: "ims-hss-2", m: "ims-hss", t: "single", q: "TAS 需要读取用户当前的 IMS 注册状态，应通过哪个接口和命令？", o: ["Cx 接口 UAR", "Sh 接口 UDR", "Sh 接口 PNR", "Cx 接口 PPR"], a: 1, e: "Sh 是 AS 访问 HSS 的接口，UDR / UDA 用于读取用户数据。PNR 是 HSS 向 AS 推送变化通知；Cx 是 CSCF 与 HSS 之间的接口。" },
  { id: "ims-hss-3", m: "ims-hss", t: "multi", q: "下列 Cx / Sh 命令中，由 HSS 主动发起的有？", o: ["RTR（Registration-Termination）", "PPR（Push-Profile）", "PNR（Push-Notification）", "SAR（Server-Assignment）"], a: [0, 1, 2], e: "RTR 要求 S-CSCF 注销用户，PPR 推送新的业务配置给 S-CSCF，PNR 向已订阅的 AS 推送数据变化，三者都由 HSS 发起。SAR 由 S-CSCF 发起。" },
  { id: "ims-hss-4", m: "ims-hss", t: "judge", q: "同一隐式注册集中的 IMPU，只要注册其中一个，其余的也同时进入注册状态。", a: true, e: "隐式注册集在 HSS 中绑定为一组，任一注册全组生效，典型例子是同一号码的 SIP URI 与 Tel URI，网络在 P-Associated-URI 和 reg 事件中告知 UE。" },

  // ───────── 2.3 应用服务器与 iFC 触发 ─────────
  { id: "ims-as-1", m: "ims-as", t: "single", q: "iFC 保存在哪里、由谁执行？", o: ["保存在 HSS，由 S-CSCF 执行", "保存在 TAS，由 TAS 执行", "保存在 UE，由 P-CSCF 执行", "保存在 S-CSCF 本地，由 I-CSCF 执行"], a: 0, e: "iFC 是用户业务配置的一部分，存放在 HSS，注册时经 SAR / SAA 下载到 S-CSCF，由 S-CSCF 对初始请求逐条评估。共享 iFC 的内容虽预配置在 S-CSCF，但用户关联关系仍来自 HSS。" },
  { id: "ims-as-2", m: "ims-as", t: "single", q: "某条 iFC 的 DefaultHandling 为 SESSION_TERMINATED，当 S-CSCF 联系不上该 AS 时会怎样？", o: ["跳过该 AS，继续评估下一条 iFC", "改为联系 I-CSCF", "终止该会话", "把请求转给 BGCF"], a: 2, e: "SESSION_TERMINATED 表示 AS 不可达时终止会话，适合计费控制等必须经过的业务；SESSION_CONTINUED 才是跳过继续。" },
  { id: "ims-as-3", m: "ims-as", t: "multi", q: "下列哪些可以作为 iFC 中 SPT（Service Point Trigger）的匹配条件？", o: ["SIP 方法（Method）", "SessionCase（主叫、被叫已注册等）", "Request-URI", "终端所在小区的 RSRP"], a: [0, 1, 2], e: "SPT 可匹配 Request-URI、Method、SIP 头域、SessionCase 和 SDP 内容。RSRP 是无线测量量，S-CSCF 看不到，也不在 iFC 定义中。" },
  { id: "ims-as-4", m: "ims-as", t: "judge", q: "S-CSCF 对对话内的 re-INVITE 和 BYE 也会重新逐条评估 iFC。", a: false, e: "iFC 只对初始请求评估。对话内请求沿对话建立时形成的路由集（Record-Route）转发，不再评估 iFC。" },

  // ───────── 2.4 互通网元：MGCF / IM-MGW / BGCF / MRF ─────────
  { id: "ims-mgw-1", m: "ims-mgw", t: "single", q: "MGCF 与 IM-MGW 之间的 Mn 接口使用什么协议？", o: ["SIP", "Diameter", "ISUP", "H.248"], a: 3, e: "Mn 接口使用 H.248（TS 29.332），MGCF 通过它控制 IM-MGW 建立媒体上下文。SIP 用在 MGCF 与 CSCF / BGCF 之间；ISUP 用在 MGCF 与 CS 网之间。" },
  { id: "ims-mgw-2", m: "ims-mgw", t: "single", q: "IMS 用户拨打外地固话时，负责决定在本网哪个 MGCF 出局或交给其他网络出局的网元是？", o: ["S-CSCF", "BGCF", "IM-MGW", "MRFC"], a: 1, e: "S-CSCF 判定需要出局后把请求交给 BGCF，BGCF 选择本网 MGCF（Mj）或转给其他网络的 BGCF（Mk）。IM-MGW 只处理媒体，MRFC 控制媒体资源。" },
  { id: "ims-mgw-3", m: "ims-mgw", t: "multi", q: "下列哪些是 IM-MGW 的功能？", o: ["RTP 与 TDM 等 CS 承载之间的媒体转换", "编解码转换（如 AMR-WB 与 G.711）", "SIP 与 ISUP 的信令映射", "回声消除"], a: [0, 1, 3], e: "SIP 与 ISUP 的信令映射由 MGCF 完成，IM-MGW 只处理媒体面：承载转换、编解码转换、回声消除等。" },
  { id: "ims-mgw-4", m: "ims-mgw", t: "judge", q: "在 IMS 与 CS 互通中，ISUP 释放原因值 17（用户忙）通常映射为 SIP 486 Busy Here。", a: true, e: "TS 29.163 定义了 ISUP 原因值与 SIP 响应码的映射，原因值 17 对应 486，原因值 1（空号）对应 404。" },

  // ───────── 2.5 SBC、IBCF 与 ATCF / ATGW ─────────
  { id: "ims-sbc-1", m: "ims-sbc", t: "single", q: "现网接入侧 SBC 通常集成了哪些 3GPP 功能？", o: ["IBCF 与 TrGW", "P-CSCF、IMS-ALG 与 IMS-AGW", "BGCF 与 MGCF", "S-CSCF 与 HSS"], a: 1, e: "接入 SBC = P-CSCF + IMS-ALG（信令）+ IMS-AGW（媒体），两者间为 Iq 接口。IBCF + TrGW 是互通侧 SBC 的组成。" },
  { id: "ims-sbc-2", m: "ims-sbc", t: "single", q: "eSRVCC 中，STN-SR 指向哪个网元，从而使切换在服务网本地完成？", o: ["SCC AS", "S-CSCF", "MGCF", "ATCF"], a: 3, e: "eSRVCC 的 STN-SR 指向服务网的 ATCF，MSC Server 用它发起转移，ATCF 让 ATGW 本地切换媒体，无需绕回归属网 SCC AS，也无需更新远端媒体地址。" },
  { id: "ims-sbc-3", m: "ims-sbc", t: "multi", q: "下列哪些是接入 SBC 的典型功能？", o: ["NAT 穿越", "媒体锚定", "拓扑隐藏", "为用户生成 IMS-AKA 鉴权向量"], a: [0, 1, 2], e: "鉴权向量由 HSS 生成、S-CSCF 使用。接入 SBC 负责 NAT 穿越、媒体锚定、拓扑隐藏、安全防护、QoS 授权等。" },
  { id: "ims-sbc-4", m: "ims-sbc", t: "judge", q: "SBC 是 3GPP TS 23.228 中定义的标准网元名称。", a: false, e: "SBC 是业界产品叫法，3GPP 中对应的是 P-CSCF、IMS-ALG、IMS-AGW、IBCF、TrGW 等标准功能的组合。" }
];
