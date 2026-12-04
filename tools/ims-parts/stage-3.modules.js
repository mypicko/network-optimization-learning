// 阶段 3 注册与鉴权
module.exports = {
  id: "I3", title: "注册与鉴权", summary: "从终端建立 IMS PDN 连接、找到 P-CSCF 开始，完整走一遍 IMS 注册：两次 REGISTER、IMS-AKA 双向鉴权、IPsec 安全关联、第三方注册和 reg 事件订阅。注册是一切 IMS 业务的前提，也是现网“VoLTE 图标不亮”类问题的第一现场。",
  modules: [
    {
      id: "ims-pdn",
      title: "IMS APN 与 P-CSCF 发现",
      hours: 3,
      goals: [
        "说清 IMS PDN 连接（5G 为 IMS DNN 的 PDU 会话）的建立时机、承载与地址类型",
        "掌握 PCO、DHCP、本地配置三种 P-CSCF 发现方式及其优先使用场景",
        "理解 IMS VoPS 指示对终端语音域选择的影响",
        "了解 P-CSCF 故障后的恢复思路"
      ],
      concepts: [
        "IMS APN / DNN",
        "IMS 默认承载 QCI 5（5G 为 5QI 5）",
        "PCO / ePCO 中的 P-CSCF 地址",
        "DHCP 与本地配置发现",
        "IPv4v6 双栈",
        "IMS VoPS 指示",
        "UE 语音域偏好与使用设置",
        "P-CSCF 恢复"
      ],
      specs: [
        { id: "TS 23.228", note: "P-CSCF 发现的几种方式" },
        { id: "TS 24.008", note: "PCO 信元及 P-CSCF 地址请求容器" },
        { id: "TS 23.401", note: "EPS 附着、PDN 连接与 IMS VoPS 指示" },
        { id: "GSMA IR.92", note: "VoLTE 终端与网络的 IMS 配置要求" }
      ],
      quiz: [
        { q: "UE 在 PDN 连接请求的 PCO 里请求 P-CSCF 地址，网络在哪条消息里返回？", a: "UE 在 PDN Connectivity Request（附着时随 Attach Request 一起发送）的 PCO 中携带 P-CSCF 地址请求容器，PGW 把配置的 P-CSCF 地址填进 PCO，经 SGW、MME 在 Activate Default EPS Bearer Context Request 中返回给 UE。5G 中对应 PDU Session Establishment Request / Accept 的 ePCO。" },
        { q: "终端 IMS 注册不成功、VoLTE 图标不亮时，在 IMS PDN 层面应先确认哪几件事？", a: "确认 IMS PDN 是否建立成功（APN 名称是否正确、是否被拒及原因值）、默认承载是否为 QCI 5、PCO 是否带回了可用的 P-CSCF 地址、地址类型与终端协议栈是否匹配，以及网络是否在附着 / TAU 接受中指示了 IMS VoPS 支持。" },
        { q: "为什么 IMS 要单独用一个 APN，而不是复用上网的 APN？", a: "单独 APN 可以让 IMS 信令走独立的 PDN 连接和 QCI 5 默认承载，获得更高优先级和稳定的 IP 地址；PGW 可以只对 IMS APN 下发 P-CSCF 地址、对接 PCRF 做语音 QoS 控制，并与互联网业务隔离，便于安全和计费。" }
      ],
      practice: "如果手头有安卓手机，在开发者选项或工程模式中查看 VoLTE / IMS 状态与 APN 配置（无法查看时改为阅读 GSMA IR.92 公开版本中关于 IMS APN 与 P-CSCF 发现的要求），整理成一张“IMS APN 名称、PDN 类型、P-CSCF 发现方式”的配置清单。"
    },
    {
      id: "ims-register",
      title: "IMS 注册流程",
      hours: 5,
      goals: [
        "能完整画出 IMS 初始注册的信令流程，并说出每一步的作用",
        "能逐行读懂第一次 REGISTER、401、第二次 REGISTER 和 200 OK 的关键头域",
        "理解第三方注册和 reg 事件订阅在注册之后的作用",
        "掌握重注册、注销与常见注册失败响应码的含义"
      ],
      concepts: [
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
      specs: [
        { id: "TS 24.229", note: "UE 与各 CSCF 的注册处理规则" },
        { id: "TS 23.228", note: "注册信息流与 S-CSCF 分配" },
        { id: "TS 29.228", note: "注册过程中的 Cx 交互" },
        { id: "GSMA IR.92", note: "VoLTE 终端的注册相关要求" }
      ],
      flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant I as I-CSCF
    participant HSS
    participant S as S-CSCF
    participant TAS
    UE->>P: REGISTER（无鉴权结果，带 Security-Client）
    P->>I: REGISTER（加 Path，按归属域名路由）
    I->>HSS: UAR
    HSS->>I: UAA（S-CSCF 能力集或名称）
    I->>S: REGISTER
    S->>HSS: MAR
    HSS->>S: MAA（鉴权向量 RAND / AUTN / XRES / CK / IK）
    S->>I: 401 Unauthorized（WWW-Authenticate 含 nonce、ck、ik）
    I->>P: 401 Unauthorized
    P->>UE: 401（移除 ck / ik，带 Security-Server）
    Note over UE,P: UE 校验 AUTN、算出 RES，双方建立 IPsec SA
    UE->>P: REGISTER（经 IPsec，Authorization 含 response，带 Security-Verify）
    P->>I: REGISTER
    I->>HSS: UAR
    HSS->>I: UAA（已分配的 S-CSCF 名称）
    I->>S: REGISTER
    Note over S: 比较 response 与 XRES，鉴权通过
    S->>HSS: SAR
    HSS->>S: SAA（用户业务配置与 iFC）
    S->>I: 200 OK（Service-Route、P-Associated-URI）
    I->>P: 200 OK
    P->>UE: 200 OK
    S->>TAS: 第三方 REGISTER（iFC 触发）
    TAS->>S: 200 OK
    UE->>P: SUBSCRIBE（Event: reg）
    P->>S: SUBSCRIBE（按 Service-Route）
    S->>P: 200 OK
    P->>UE: 200 OK
    S->>P: NOTIFY（reginfo，active）
    P->>UE: NOTIFY
    UE->>P: 200 OK
    P->>S: 200 OK
    P->>S: P-CSCF 也订阅 reg 事件（SUBSCRIBE / NOTIFY）`,
      quiz: [
        { q: "第一次 REGISTER 收到 401 是失败吗？为什么 IMS 注册要两次 REGISTER？", a: "不是失败，401 是正常的鉴权挑战。第一次 REGISTER 只声明身份，S-CSCF 从 HSS 取得鉴权向量后用 401 下发 RAND 和 AUTN；UE 校验网络并计算 RES 后，第二次 REGISTER 带回结果，同时双方用 CK/IK 建立 IPsec。两次交互完成了双向鉴权和安全关联建立。" },
        { q: "200 OK 中的 Service-Route 和 Path 分别解决什么问题？", a: "Path 由 P-CSCF 在 REGISTER 中加入并由 S-CSCF 保存，使 S-CSCF 在被叫方向知道要先把请求送到哪个 P-CSCF；Service-Route 由 S-CSCF 在 200 OK 中返回，UE 和 P-CSCF 保存后，主叫方向的请求直接路由到这个 S-CSCF，不必再经过 I-CSCF 查 HSS。" },
        { q: "注册成功后 UE 为什么还要订阅 reg 事件？", a: "通过 reg 事件，UE 能获得完整的已注册身份列表（含隐式注册的 IMPU）和注册状态变化；网络需要注销、要求重新鉴权或缩短注册时长时，S-CSCF 用 NOTIFY 通知 UE，UE 据此重新注册或停止使用 IMS。没有订阅时，UE 对网络侧状态变化一无所知。" }
      ],
      practice: "找一份公开的 VoLTE 注册抓包（或用 Linphone 向免费 SIP 服务注册并抓包，体会 401 挑战），按时间顺序列出每条消息，填写一张表：消息、方向、关键头域（Authorization / WWW-Authenticate / Security-* / Path / Service-Route / P-Associated-URI / Expires）、作用。"
    },
    {
      id: "ims-aka",
      title: "IMS-AKA 与 IPsec",
      hours: 4,
      goals: [
        "说清 IMS-AKA 的双向鉴权原理：网络如何鉴权 UE、UE 如何鉴权网络",
        "能读懂 401 中的 nonce 结构和第二次 REGISTER 中的 response、auts",
        "掌握 Security-Client / Security-Server / Security-Verify 协商 IPsec 的过程",
        "能定位 SQN 同步失败、MAC 失败、IPsec 不通等常见鉴权问题"
      ],
      concepts: [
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
      specs: [
        { id: "TS 33.203", note: "IMS 接入安全，IMS-AKA 与 IPsec" },
        { id: "TS 33.102", note: "3G 安全架构与 AKA 算法框架" },
        { id: "RFC 3310", note: "HTTP Digest AKA" },
        { id: "RFC 3329", note: "SIP 安全机制协商（sec-agree）" }
      ],
      quiz: [
        { q: "IMS-AKA 中，UE 是怎样确认“网络是真的”的？", a: "UE 用 ISIM/USIM 中的密钥 K 和收到的 RAND 计算期望的 MAC，与 AUTN 中的 MAC 比较，一致才说明网络持有同一个 K；同时检查 AUTN 中的 SQN 是否在可接受范围内，防止重放。只有这两项都通过，UE 才计算 RES 并继续注册。" },
        { q: "为什么 CK / IK 在 401 中要由 P-CSCF 截下，不能发给 UE？", a: "CK 和 IK 是 UE 与 P-CSCF 之间建立 IPsec 的密钥材料。UE 自己能从 RAND 和 K 算出 CK/IK，不需要网络下发；而 S-CSCF 要把它们交给 P-CSCF 才能建 SA。若在空口明文发送，就等于泄露了密钥，所以 P-CSCF 保存后从 401 中删除。" },
        { q: "终端收到 401 后回了带 auts 参数的 REGISTER，说明什么？网络怎么处理？", a: "说明 UE 校验 MAC 通过但 SQN 不在可接受范围（同步失败）。S-CSCF 把 RAND 和 AUTS 通过 MAR 交给 HSS，HSS 据此重新同步 SQN 并生成新的鉴权向量，S-CSCF 再发一次 401 挑战。频繁同步失败需检查 HSS 与卡的 SQN 管理。" }
      ],
      practice: "对照 RFC 3310 和 TS 33.203 的公开文本，用一张表写出“401 中的 nonce 由哪些字段拼成、UE 用什么计算 response、Security-Client 里每个参数的含义”，并自拟一组示例的 spi-c / spi-s / port-c / port-s，画出 UE 与 P-CSCF 之间两对 SA 的方向和端口。"
    },
    {
      id: "ims-subscribe",
      title: "SUBSCRIBE / NOTIFY 与注册状态",
      hours: 3,
      goals: [
        "理解 SIP 事件框架：订阅、通知、刷新与终止",
        "能读懂 reg 事件 NOTIFY 中 reginfo 的状态和 contact 事件",
        "掌握网络发起注销、强制重鉴权在 NOTIFY 中的表现与 UE 的应对",
        "了解 IMS 中其他常见事件包（如 dialog、message-summary、conference）"
      ],
      concepts: [
        "SIP 事件框架（RFC 6665）",
        "reg 事件包（RFC 3680）",
        "Event / Subscription-State 头",
        "reginfo 文档：full / partial",
        "registration 状态与 contact 事件",
        "网络发起注销：deactivated 与 rejected",
        "P-CSCF 的 reg 订阅",
        "其他事件包"
      ],
      specs: [
        { id: "RFC 6665", note: "SIP 事件通知框架（替代 RFC 3265）" },
        { id: "RFC 3680", note: "注册状态事件包 reg" },
        { id: "TS 24.229", note: "UE、P-CSCF 订阅 reg 事件及网络发起注销" }
      ],
      quiz: [
        { q: "网络发起注销时，NOTIFY 中 contact 事件为 deactivated 和 rejected 有什么区别？UE 应如何处理？", a: "deactivated 表示网络暂时撤销了这个绑定，期望 UE 重新注册，UE 应发起新的初始注册；rejected 表示网络拒绝该绑定，UE 不应立即自动重新注册。两者区别决定了终端是“马上重注册恢复业务”还是“停止 IMS 业务”。" },
        { q: "P-CSCF 为什么也要订阅 reg 事件？", a: "P-CSCF 需要知道用户当前完整的已注册身份（含隐式注册的 IMPU）以便校验和断言身份，并在 S-CSCF 注销用户时及时清除自身的注册状态和 IPsec 安全关联、释放资源，避免保留失效的状态。" },
        { q: "订阅 reg 事件后多久要刷新？刷新失败会怎样？", a: "订阅有自己的有效期，由 SUBSCRIBE 的 Expires 和 200 OK / NOTIFY 中 Subscription-State 的 expires 决定，UE 需在到期前重新发送 SUBSCRIBE 刷新。刷新失败或订阅终止后，UE 收不到网络侧的注册状态变化，可能出现网络已注销而终端仍以为在网的情况。具体时长因运营商配置而异。" }
      ],
      practice: "根据 RFC 3680 的公开示例格式，自己写一份示例 reginfo 文档的结构说明（registration 的 aor、id、state，contact 的 state、event、uri），分别模拟“首次注册成功”“网络要求重注册”“网络注销”三种 NOTIFY，并说明 UE 对每种的预期动作。"
    }
  ]
};
