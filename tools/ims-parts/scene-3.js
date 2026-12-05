// IMS 场景题 · 阶段 3 IMS 注册与安全（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 3.1 IMS APN 与 P-CSCF 发现 ─────────
  { id: "ims-pdn-s1", m: "ims-pdn", t: "single", q: "【场景】（示例数据）IMS PDN 建立时 PCO 下发了 pcscf-1、pcscf-2 两个地址。pcscf-1 宕机后，挂在它下面的终端仍显示 VoLTE 图标，被叫长时间呼不通，用户主叫失败一次后终端才自动重注册到 pcscf-2。哪项调整最能缩短被叫不可达的时间？", o: ["在 PGW / PCRF 侧启用 P-CSCF 恢复，由网络更新 P-CSCF 地址或重建 IMS PDN，触发终端重注册", "把 IMS 默认承载从 QCI 5 改为 QCI 1，提高信令优先级", "在 HSS 发起 RTR 注销这批用户，由 S-CSCF 发 NOTIFY 让终端重注册", "在 PCO 中再增加几个备用 P-CSCF 地址"], a: 0, e: "终端的注册和 IPsec SA 都绑定在 pcscf-1，终端自己要等到主叫或重注册失败才换地址；TS 23.380 定义的 P-CSCF 恢复由网络侧感知故障后主动通知终端，可显著缩短不可达时间。NOTIFY 要经过已宕机的 pcscf-1 才能到终端，RTR 方案无效；改 QCI 不解决节点故障；增加地址只是扩充备选，触发时机仍取决于终端自己发现失败。" },

  // ───────── 3.2 IMS 注册流程 ─────────
  { id: "ims-register-s1", m: "ims-register", t: "single", q: "【场景】（示例数据）某批新开户用户 VoLTE 注册成功，IMS 用户之间互打正常，但从固话或 2G/3G 用号码呼入时总是失败。注册 200 OK 中的 P-Associated-URI 只有 sip:+8613700001111@ims.mnc000.mcc460.3gppnetwork.org;user=phone 一项。最可能的原因是？", o: ["终端与 P-CSCF 之间承载被叫请求的那一对 IPsec SA 不通", "终端没有订阅 reg 事件，收不到网络通知", "HSS 中没有把该号码的 Tel URI 与 SIP URI 配置在同一隐式注册集", "S-CSCF 发往 TAS 的第三方注册失败"], a: 2, e: "P-Associated-URI 只列出 SIP URI、缺少 tel:+8613700001111，说明隐式注册集中没有 Tel URI；经 MGCF 从 CS 侧入局的请求常以 Tel URI 寻址，网络认为该身份未注册，呼入失败。IMS 用户互打正常，说明被叫方向的 IPsec SA 和 TAS 被叫处理都没有问题；reg 订阅只影响终端获知状态变化，不决定能否被叫。" },

  // ───────── 3.3 IMS-AKA 与 IPsec ─────────
  { id: "ims-aka-s1", m: "ims-aka", t: "multi", q: "【场景】（示例数据）终端注册卡在第二步：第一次 REGISTER 收到携带 Security-Server 的 401，终端抓包可见第二次 REGISTER 已以 ESP 报文从自己的 port-c 发往 P-CSCF 的 port-s 并多次重传，但 P-CSCF 侧始终没有得到可解析的 REGISTER，最终终端超时。下列排查方向哪些合理？", o: ["核对双方使用的 SPI 与端口是否与 Security-Client / Security-Server 协商值一致", "检查中间设备是否过滤或丢弃 ESP 报文", "核对终端与 P-CSCF 选用的完整性算法是否一致", "核查卡与 HSS 中的 K / OPc 是否一致", "先查第一次 REGISTER 为什么没有走 IPsec"], a: [0, 1, 2], e: "终端已计算结果并发出第二次 REGISTER，说明 AUTN 中的 MAC 校验通过；K / OPc 不一致会导致 MAC 失败，终端不会计算 RES，可以排除。第一次 REGISTER 和 401 本就不受保护，第二次 REGISTER 才是第一条走 IPsec 的消息。ESP 发出却到不了或解不开，应查 SPI / 端口、中间设备是否丢弃 ESP、算法是否一致（TS 33.203）。" },

  // ───────── 3.4 SUBSCRIBE / NOTIFY 与注册状态 ─────────
  { id: "ims-subscribe-s1", m: "ims-subscribe", t: "single", q: "【场景】（示例数据）运营商在 HSS 取消某用户的 IMS 签约，HSS 发 RTR，S-CSCF 随后向终端发 NOTIFY：registration 状态为 terminated，contact 的 event=deactivated。此后该终端每隔几秒发起一次初始注册，均收到 403 Forbidden，形成持续的信令冲击。哪项调整最合理？", o: ["让终端忽略 deactivated 事件，不再据此重注册", "把 contact 事件改为 shortened，让终端稍后再注册", "关闭终端的 reg 事件订阅，避免收到注销通知", "签约取消场景下 S-CSCF 应使用 event=rejected，终端收到后不应立即自动重注册"], a: 3, e: "deactivated 的含义是网络撤销绑定但希望终端立即重新发起初始注册，用在签约取消上就会造成“注销—重注册—403”循环。rejected 表示网络拒绝该绑定，终端不应立即自动重注册，才符合签约已取消的意图（RFC 3680、TS 24.229）。忽略 deactivated 会破坏正常的重注册场景；shortened 用于提前重鉴权，绑定仍有效；关闭订阅会让终端无法感知网络注销。" }
];
