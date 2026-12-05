// IMS 场景题 · 阶段 2 IMS 核心网元（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 2.1 P-CSCF / I-CSCF / S-CSCF ─────────
  { id: "ims-cscf-s1", m: "ims-cscf", t: "single", q: "【场景】（示例数据）用户 B 主叫正常，被叫总是失败，重启手机后恢复。故障期间跟踪：B 的主叫 INVITE 按 Service-Route 到达 scscf-1；而呼叫 B 的 INVITE 到达 I-CSCF 后，LIA 返回的 S-CSCF 名称为 scscf-2，scscf-2 上查不到 B 的注册绑定。最可能的原因是？", o: ["P-CSCF 在 B 的主叫 INVITE 中没有插入 P-Asserted-Identity", "B 的主叫 INVITE 没有经过 I-CSCF，说明 Service-Route 配置错误", "HSS 记录的服务 S-CSCF 与实际持有 B 注册的 S-CSCF 不一致", "B 与 P-CSCF 之间承载被叫请求的那一对 IPsec SA 不通"], a: 2, e: "被叫路由依赖 HSS 中登记的 S-CSCF 名称：LIA 指向 scscf-2，而 B 的注册实际在 scscf-1，请求被送到没有绑定的节点；重启后重新注册刷新了 HSS 记录，所以恢复。主叫 INVITE 按 Service-Route 直达 S-CSCF、不经过 I-CSCF 属于正常；PAI 只影响主叫身份；被叫请求连 B 的 P-CSCF 都没到，与 IPsec SA 无关。" },

  // ───────── 2.2 HSS 与 Cx / Sh 接口 ─────────
  { id: "ims-hss-s1", m: "ims-hss", t: "multi", q: "【场景】（示例数据）新开户用户 VoLTE 注册失败。跟踪：第一次 REGISTER 到达 I-CSCF，I-CSCF 发 UAR，UAA 中 Experimental-Result 为 DIAMETER_ERROR_IDENTITIES_DONT_MATCH，随后 UE 收到 403 Forbidden，全程没有出现 401。下列判断哪些成立？", o: ["HSS 中该 IMPI 与注册所用的 IMPU 不属于同一签约，应核查开户时的关联关系", "失败发生在 I-CSCF 选择 S-CSCF 之前，S-CSCF 没有发出 MAR", "终端与 HSS 的 SQN 不同步，应等待 MAR 重同步", "HSS 中完全没有该用户的数据"], a: [0, 1], e: "IDENTITIES_DONT_MATCH 表示 IMPI 与 IMPU 不在同一签约，应检查 HSS 中两者的关联。UAR 是 I-CSCF 选择 S-CSCF 之前的查询，失败即回 403，因此没有 MAR 和 401。SQN 不同步要在 401 之后由 UE 携带 auts 才会暴露；完全没有数据应返回 DIAMETER_ERROR_USER_UNKNOWN（TS 29.229）。" },

  // ───────── 2.3 应用服务器与 iFC 触发 ─────────
  { id: "ims-as-s1", m: "ims-as", t: "single", q: "【场景】（示例数据）用户 B 已在 TAS 设置无条件前转，但呼叫 B 时手机直接振铃，前转不生效。跟踪：B 注册后 S-CSCF 发往 TAS 的第三方 REGISTER 收到 200 OK；呼叫 B 的 INVITE 到达 B 的 S-CSCF 后直接发往 P-CSCF，Route 中从未出现 TAS 地址。下一步应先查什么？", o: ["TAS 中 B 的前转号码与前转条件数据", "HSS 中 B 被叫方向的 iFC（Method、SessionCase）是否存在且正确", "把该 iFC 的 DefaultHandling 改为 SESSION_TERMINATED", "S-CSCF 到 TAS 的 ISC 链路是否可达"], a: 1, e: "被叫 INVITE 从未被送往 TAS，说明 S-CSCF 评估 iFC 时没有匹配，应先查 HSS 中 B 是否有 Method=INVITE、SessionCase=Terminating_Registered 的条目。请求根本没到 TAS，查 TAS 前转数据为时过早；DefaultHandling 只在 AS 无响应时起作用；第三方 REGISTER 已成功，说明 ISC 链路可达。" },

  // ───────── 2.4 互通网元：MGCF / IM-MGW / BGCF / MRF ─────────
  { id: "ims-mgw-s1", m: "ims-mgw", t: "multi", q: "【场景】（示例数据）VoLTE 用户拨打固话，接通正常，VoLTE 用户能听到固话方，但固话方听不到 VoLTE 用户。200 OK 携带的 SDP 来自 MGCF：c=IN IP4 192.0.2.30，m=audio 40100 RTP/AVP 107。下列判断哪些成立？", o: ["呼叫已成功出局并接通，BGCF 选路不是首要排查对象", "核对 IM-MGW 在 IMS 侧实际分配的接收地址端口是否与该 SDP 一致", "检查 IM-MGW 在 AMR 到 G.711 方向的编解码转换是否正常", "应先查 S-CSCF 的 ENUM 查询结果", "应先查 ISUP 释放原因值到 SIP 响应码的映射"], a: [0, 1, 2], e: "呼叫能接通、单方向无声，属于媒体面问题。按“BGCF 选路、MGCF 翻译信令、IM-MGW 处理媒体”的分工，应查 IM-MGW：若 MGCF 经 H.248 获得的端点地址与下发给 IMS 侧的 SDP 不一致，UE 的 RTP 会发错地方；单方向转码异常也会造成单通。ENUM 与选路已经完成；呼叫并未释放，谈不上原因值映射。" },

  // ───────── 2.5 SBC、IBCF 与 ATCF / ATGW ─────────
  { id: "ims-sbc-s1", m: "ims-sbc", t: "single", q: "【场景】（示例数据）某区域传输中断 20 分钟后恢复，约 5 万部终端同时重新注册，接入 SBC 的 CPU 迅速升至 95%，注册成功率跌到 30%，SBC 已开始对部分 REGISTER 返回 503 Service Unavailable 并携带 Retry-After。哪项调整最合理？", o: ["关闭过载控制，让所有 REGISTER 直接放行到 I-CSCF", "缩短终端的注册有效期，让终端更快完成刷新", "对超出处理能力的 REGISTER 直接丢弃、不回任何响应，以节省 SBC 资源", "保持 503 加 Retry-After 的过载控制，让终端错峰重试，并观察注册成功率回升"], a: 3, e: "注册风暴中接入 SBC 承担全部注册和 IPsec 建立，用 503 加 Retry-After 让终端分散重试是常见的过载控制手段，成功率会逐步恢复。关闭过载控制会把压力传给 I-CSCF、S-CSCF 和 HSS，可能扩大故障；缩短注册有效期只会增加后续重注册信令；直接丢弃会让终端按 SIP 定时器重传并很快再次重试，反而放大信令量。" }
];
