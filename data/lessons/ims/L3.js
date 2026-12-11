// IMS 路径 · 阶段 3 注册与鉴权：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 3.1 IMS APN 与 P-CSCF 发现 ─────────────
  "ims-pdn": {
    sections: [
      {
        h: "注册之前：先要有一条 IMS 的 IP 通道",
        p: [
          "**IMS PDN 连接**（5G 中为 DNN 为 IMS 的 PDU 会话）是终端注册 IMS 前必须先建立的专用 IP 通道，用来获得 IP 地址和 P-CSCF 地址；VoLTE 按 GSMA IR.92 使用名为 IMS 的 APN，与上网 APN 分开。",
          "IMS 是跑在 IP 之上的应用层系统，终端要注册 IMS，首先得有一个能到达 IMS 网络的 IP 地址，以及知道“第一个 SIP 服务器（P-CSCF）在哪里”。在 LTE 里，这由一条专门的 **IMS PDN 连接**完成；在 5G 里，是一个 DNN 为 IMS 的 **PDU 会话**。",
          "GSMA IR.92 规定 VoLTE 使用公认的 IMS APN（名称为 IMS），与上网用的 APN 分开。分开的好处是：IMS 信令有独立的默认承载和 QoS、独立的 IP 地址，PGW 可以只对这个 APN 下发 P-CSCF 地址并对接 PCRF，安全和计费也与互联网业务隔离。"
        ],
        table: {
          head: ["项目", "LTE / EPC", "5G / 5GC"],
          rows: [
            ["连接形态", "IMS PDN 连接（APN = IMS）", "PDU 会话（DNN = IMS）"],
            ["默认承载 / QoS 流", "QCI 5，Non-GBR，承载 SIP 信令", "5QI 5，Non-GBR"],
            ["P-CSCF 地址由谁给", "PGW（经 PCO）", "SMF（经 ePCO / PCO）"],
            ["语音媒体", "通话时另建 QCI 1 专用承载（见 4.2）", "通话时另建 5QI 1 的 QoS 流"],
            ["是否支持 IMS 语音的指示", "Attach / TAU Accept 中的 IMS VoPS 指示", "Registration Accept 中的 IMS VoPS 指示"]
          ]
        },
        tip: "QCI 5 的优先级在标准 QCI 中最高（优先级数值为 1），因为 SIP 信令一旦丢失，整个呼叫就会失败。"
      },
      {
        h: "IMS PDN 什么时候建立？",
        p: [
          "**IMS PDN** 通常在附着（或 5G 注册）完成、网络指示支持 IMS VoPS 之后，由终端单独发起一次 APN 为 IMS 的 PDN 连接来建立，P-CSCF 地址随 PCO 一并下发。",
          "常见做法是终端开机附着时先建立上网的默认 PDN 连接，附着完成后终端发现自己支持 VoLTE、网络也指示了 IMS VoPS，就再发起一次 **UE 请求的 PDN 连接**，APN 填 IMS。也有运营商把 IMS 配置为附着时的默认 APN，具体因运营商而异。"
        ],
        steps: [
          "UE 附着（或 5G 注册）成功，收到网络的 IMS VoPS 指示。",
          "UE 发送 PDN Connectivity Request（APN = IMS，PDN 类型通常为 IPv4v6），并在 PCO 中请求 P-CSCF 地址。",
          "MME 选择 SGW / PGW，PGW 分配 IP 地址，向 PCRF 建立 Gx 会话获取策略，把 P-CSCF 地址填入 PCO。",
          "MME 下发 Activate Default EPS Bearer Context Request，eNB 建立对应的 DRB，UE 得到 IP 地址和 P-CSCF 地址列表。",
          "UE 向 P-CSCF 发起 IMS 注册（见 3.2）。"
        ],
        after: ["IMS PDN 的地址类型要与网络 P-CSCF 部署匹配。IR.92 要求终端同时支持 IPv4 和 IPv6，现网 IMS 普遍走向 IPv6；若终端只拿到 IPv6 地址而 PCO 只给了 IPv4 的 P-CSCF，注册就无法进行。"]
      },
      {
        h: "P-CSCF 发现的三种方式",
        p: [
          "**P-CSCF 发现**是终端获知第一个 SIP 服务器地址的过程，TS 23.228 定义了 PCO、DHCP 和本地配置三种方式，VoLTE 中 PCO 方式是绝对主流。",
          "三种方式的做法和适用场景对比如下："
        ],
        table: {
          head: ["方式", "做法", "优点", "适用场景"],
          rows: [
            ["PCO（协议配置选项）", "UE 在 PDN / PDU 会话请求的 PCO 中请求 P-CSCF IPv4 / IPv6 地址，网关在接受消息的 PCO 中返回", "随承载建立一次完成，无额外交互", "VoLTE、VoNR 的标准做法"],
            ["DHCP", "UE 获得 IP 后用 DHCPv4 / DHCPv6 选项请求 P-CSCF 域名或地址，再做 DNS 解析", "与接入方式无关", "固网、部分非 3GPP 接入"],
            ["本地配置", "ISIM 中的 P-CSCF 地址文件，或终端预置 / 设备管理下发", "不依赖网络下发", "测试、特殊场景；VoWiFi 中常见 ePDG 下发或配置"]
          ]
        },
        after: [
          "PCO 中的 P-CSCF 地址请求在 TS 24.008 中定义为独立的容器（IPv4 与 IPv6 各有一个容器标识）。网关通常会返回**多个** P-CSCF 地址，终端按顺序尝试，第一个不可用时用下一个，这是一种简单的容灾。"
        ]
      },
      {
        h: "IMS VoPS 与终端的语音域选择",
        p: [
          "**IMS VoPS 指示**由 MME（或 AMF）在附着 / TAU / 注册接受消息中下发，终端把它与自身的语音优先或数据优先设置结合，决定语音走 VoLTE / VoNR、CSFB，还是离开 LTE。",
          "网络是否支持在当前接入上做 IMS 语音，由 MME（或 AMF）在 Attach Accept / TAU Accept（5G 为 Registration Accept）的“网络特性支持”信元中告诉终端，这就是 **IMS VoPS（IMS Voice over PS Session）指示**。终端会结合自身设置决定语音走哪里："
        ],
        table: {
          head: ["网络指示", "终端设置为语音优先（Voice centric）", "终端设置为数据优先（Data centric）"],
          rows: [
            ["IMS VoPS 支持", "在 LTE / NR 上注册 IMS，用 VoLTE / VoNR", "同样可注册 IMS 使用 VoLTE / VoNR"],
            ["IMS VoPS 不支持，CSFB 可用", "使用 CSFB（需联合附着）", "使用 CSFB"],
            ["两者都不可用", "可能离开 LTE，去能提供语音的 2G/3G（重选 / 关闭 E-UTRA 能力）", "留在 LTE 只做数据"]
          ]
        },
        after: ["MME 下发 IMS VoPS 的依据通常包括：用户签约是否允许 IMS 语音、当前 TA 是否部署了 VoLTE、终端能力等（判断逻辑因运营商配置而异）。这个指示也与 HSS 中的 T-ADS 信息相关，见 5.1。"],
        tip: "VoLTE 图标不亮时，第一步看 Attach / TAU Accept 里的 IMS VoPS 位：如果网络都没说支持，终端根本不会去注册 IMS。"
      },
      {
        h: "P-CSCF 故障与恢复",
        p: [
          "**P-CSCF 恢复**（TS 23.380）用于解决 P-CSCF 故障后终端迟迟不察觉、被叫长时间打不通的问题，主要做法是网络经网关向 UE 下发新的 P-CSCF 地址或重建 IMS PDN，促使 UE 重新注册。",
          "终端的 IPsec SA 和注册都绑定在某一台 P-CSCF 上。若这台 P-CSCF 故障，终端并不会立即发现（它可能要等到下一次重注册甚至呼叫失败才察觉），被叫就会长时间打不通。TS 23.380 定义了 **P-CSCF 恢复** 机制，常见思路有："
        ],
        list: [
          "PCRF / PGW 感知到 P-CSCF 故障后，经网关向 UE 发起 PDN 连接修改，带上新的 P-CSCF 地址列表，UE 据此重新注册。",
          "或网络释放 IMS PDN 并要求 UE 重新激活，UE 重建连接时获得新的 P-CSCF 地址。",
          "UE 侧也有自救：注册 / 重注册请求超时后换用列表中的下一个 P-CSCF。"
        ],
        table: {
          head: ["故障", "用户感知", "恢复关键"],
          rows: [
            ["P-CSCF 宕机且无恢复机制", "主叫失败后终端才会重注册；被叫长时间不可达", "依赖 UE 下次重注册"],
            ["P-CSCF 宕机且启用恢复", "短时中断后自动重注册", "网关与 PCRF / PCF 支持并启用恢复流程"]
          ]
        }
      },
      {
        h: "常见问题速查",
        table: {
          head: ["现象", "可能原因", "查看位置"],
          rows: [
            ["IMS PDN 建立被拒", "APN 未签约、APN 名称写错、PGW 选择失败", "PDN Connectivity Reject 原因值、HSS 中 EPS 签约的 APN 列表"],
            ["PDN 建立成功但不注册", "IMS VoPS 未指示、终端 VoLTE 开关关闭、终端未拿到 P-CSCF 地址", "TAU / Attach Accept、PCO 内容、终端设置"],
            ["注册请求发出但无响应", "P-CSCF 地址不可达、地址族不匹配、防火墙策略", "UE 侧抓包、P-CSCF 侧是否收到"],
            ["注册时好时坏", "多个 P-CSCF 中部分异常", "PCO 返回的地址列表与终端实际使用的地址"]
          ]
        },
        p: ["IMS 注册前的常见问题包括 PDN 建立被拒、PDN 建立后不注册、注册无响应和注册时好时坏，原因多出在 APN 签约、IMS VoPS 指示和 P-CSCF 地址三处。", "把“PDN 层”和“SIP 层”分开查，是定位 IMS 注册问题的基本功：PDN 层的问题看 NAS 和 PCO，SIP 层的问题看 REGISTER 及其响应（见 3.2）。"]
      }
    ]
  },

  // ───────────── 3.2 IMS 注册流程 ─────────────
  "ims-register": {
    sections: [
      {
        h: "注册要完成的五件事",
        p: [
          "**IMS 注册**通过两次 REGISTER 一次完成五件事：绑定 IMPU 与终端地址、双向鉴权、建立 Gm 上的安全关联、分配 S-CSCF 并下载业务配置、建立后续路由。",
          "理解每件事由谁完成，才能看懂每条消息为什么要带那些头域："
        ],
        table: {
          head: ["要完成的事", "由谁完成", "体现在哪里"],
          rows: [
            ["把 IMPU 与终端当前地址绑定", "S-CSCF（注册服务器）", "REGISTER 的 Contact、Expires"],
            ["双向鉴权", "S-CSCF 与 UE（HSS 提供鉴权向量）", "401 的 WWW-Authenticate、第二次 REGISTER 的 Authorization"],
            ["建立 Gm 上的安全关联", "UE 与 P-CSCF", "Security-Client / Security-Server / Security-Verify，IPsec SA"],
            ["分配 S-CSCF、下载业务配置", "I-CSCF 选择，S-CSCF 经 SAR 下载", "UAR / UAA、SAR / SAA"],
            ["建立后续路由", "P-CSCF 与 S-CSCF", "Path、Service-Route"]
          ]
        },
        after: ["完整流程见本模块顶部的信令流程图。下面按消息顺序逐条拆解。"]
      },
      {
        h: "第一次 REGISTER：声明身份",
        p: ["**第一次 REGISTER** 由 UE 在拿到 P-CSCF 地址后发出，用来声明要注册的 IMPU 和用于鉴权的 IMPI，并经 Security-Client 带上终端的安全参数；此时 Authorization 中的 nonce、response 为空。", "下面是一个示例（号码、地址、参数值均为虚构示例，省略了部分头域）："],
        list: [
          "REGISTER sip:ims.mnc000.mcc460.3gppnetwork.org SIP/2.0",
          "Via: SIP/2.0/UDP [2001:db8:10::1]:5060;branch=z9hG4bK-reg1",
          "From: <sip:+8613800000001@ims.mnc000.mcc460.3gppnetwork.org>;tag=a1",
          "To: <sip:+8613800000001@ims.mnc000.mcc460.3gppnetwork.org>",
          "Contact: <sip:[2001:db8:10::1]:5060>;+sip.instance=\"<urn:gsma:imei:35000000-000000-0>\";+g.3gpp.icsi-ref=\"urn%3Aurn-7%3A3gpp-service.ims.icsi.mmtel\"",
          "Authorization: Digest username=\"460001234567890@ims.mnc000.mcc460.3gppnetwork.org\", realm=\"ims.mnc000.mcc460.3gppnetwork.org\", uri=\"sip:ims.mnc000.mcc460.3gppnetwork.org\", nonce=\"\", response=\"\"",
          "Security-Client: ipsec-3gpp;alg=hmac-sha-1-96;ealg=null;spi-c=1111;spi-s=2222;port-c=5062;port-s=5064",
          "Require: sec-agree / Proxy-Require: sec-agree / Supported: path, sec-agree",
          "Expires: 600000",
          "P-Access-Network-Info: 3GPP-E-UTRAN-FDD;utran-cell-id-3gpp=（示例小区标识）"
        ],
        table: {
          head: ["头域", "要点"],
          rows: [
            ["Request-URI", "归属网络域名，P-CSCF 据此用 DNS 找到归属网的 I-CSCF"],
            ["From / To", "要注册的 IMPU（To 是被注册的身份）；无 ISIM 时可能是由 IMSI 推导的临时 IMPU"],
            ["Authorization", "第一次只携带 IMPI（username）和 realm，nonce、response 为空，用于让网络知道用哪个私有身份鉴权"],
            ["Contact", "终端地址；+sip.instance 标识设备，+g.3gpp.icsi-ref 声明支持 MMTel 业务"],
            ["Security-Client", "终端支持的安全机制和自己的 SPI、端口（详见 3.3）"],
            ["Expires", "期望的注册时长；IR.92 要求 VoLTE 终端在初始注册中填写较长的值（600000 秒）"]
          ]
        },
        after: ["无 ISIM 只有 USIM 时，IMPI 由 IMSI 推导，格式为“IMSI@ims.mnc<MNC>.mcc<MCC>.3gppnetwork.org”（标识推导规则见 0.3）。P-CSCF 收到后加入 Path 头和 P-Visited-Network-ID，转给 I-CSCF。"]
      },
      {
        h: "HSS 交互与 401 挑战",
        flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant I as I-CSCF
    participant HSS
    participant S as S-CSCF
    UE->>P: REGISTER（未保护端口，带 Security-Client）
    P->>I: REGISTER（加 Path）
    I->>HSS: UAR
    HSS-->>I: UAA（首次注册，返回 S-CSCF 能力集）
    I->>S: REGISTER（按能力集选出 S-CSCF）
    S->>HSS: MAR
    HSS-->>S: MAA（鉴权向量 RAND、XRES、CK、IK、AUTN）
    S-->>I: 401 Unauthorized（nonce，ck，ik）
    I-->>P: 401
    Note over P: 取下 ck、ik 保存，加入 Security-Server
    P-->>UE: 401（不再带 ck、ik）
    Note over UE: 校验 AUTN，算出 RES、CK、IK<br/>与 P-CSCF 建立 IPsec SA
    UE->>P: REGISTER（经 IPsec SA，Authorization 带 response，Security-Verify）
    P->>I: REGISTER
    I->>HSS: UAR
    HSS-->>I: UAA（后续注册，返回已分配的 S-CSCF）
    I->>S: REGISTER
    Note over S: 用 XRES 校验 response
    S->>HSS: SAR（REGISTRATION）
    HSS-->>S: SAA（业务配置：IMPU 列表、iFC）
    S-->>P: 200 OK（Service-Route、P-Associated-URI）
    P-->>UE: 200 OK`,
        steps: [
          "I-CSCF 向 HSS 发 **UAR**（携带 IMPI、IMPU、拜访网标识）。HSS 校验身份匹配、是否允许漫游，因用户首次注册尚未分配 S-CSCF，返回 DIAMETER_FIRST_REGISTRATION 和 S-CSCF 能力集。",
          "I-CSCF 根据能力集选出一个 S-CSCF，转发 REGISTER。",
          "S-CSCF 发现请求中没有有效的鉴权结果，向 HSS 发 **MAR** 请求鉴权向量，HSS 返回一个或多个向量（RAND、XRES、CK、IK、AUTN）。同时 HSS 记下该 S-CSCF 名称（状态为“鉴权中”）。",
          "S-CSCF 保存 XRES，返回 **401 Unauthorized**，WWW-Authenticate 中的 nonce 是 RAND 与 AUTN 拼接后的 Base64 编码，algorithm 为 AKAv1-MD5，并以 ck、ik 参数附带 CK、IK。",
          "401 原路返回到 P-CSCF。P-CSCF **取下 ck、ik 保存**，从消息中删除，加入 Security-Server（自己的 SPI、端口和支持的算法），再把 401 发给 UE。",
          "UE 用 ISIM / USIM 校验 AUTN、算出 RES、CK、IK，与 P-CSCF 分别建立 IPsec SA（见 3.3）。"
        ],
        p: ["收到第一次 REGISTER 后，I-CSCF 经 UAR 向 HSS 查询并选出 S-CSCF，S-CSCF 经 MAR 取得鉴权向量后返回 **401 Unauthorized** 发起挑战，401 是注册正常流程的一部分。", "401 示例中的关键头域（参数值为示例）："],
        list: [
          "WWW-Authenticate: Digest realm=\"ims.mnc000.mcc460.3gppnetwork.org\", nonce=\"（RAND 与 AUTN 的 Base64）\", algorithm=AKAv1-MD5, qop=\"auth\"",
          "Security-Server: ipsec-3gpp;q=0.1;alg=hmac-sha-1-96;ealg=null;spi-c=3333;spi-s=4444;port-c=5066;port-s=5068"
        ],
        tip: "401 是正常流程的一部分，统计“注册失败”时不能把 401 算进去。真正要关注的是第二次 REGISTER 之后的最终响应。"
      },
      {
        h: "第二次 REGISTER 与 200 OK",
        p: [
          "第二次 REGISTER 已经**通过 IPsec SA 发送**（从 UE 的保护端口发往 P-CSCF 的保护端口），Authorization 中带上 nonce 和用 RES 计算出的 response，同时用 **Security-Verify** 原样回显 401 里的 Security-Server，防止降级攻击。"
        ],
        steps: [
          "P-CSCF 校验报文来自正确的 SA，转发给 I-CSCF。",
          "I-CSCF 再次发 UAR，这次 HSS 返回 DIAMETER_SUBSEQUENT_REGISTRATION 和已分配的 S-CSCF 名称，I-CSCF 直接转给该 S-CSCF。",
          "S-CSCF 用保存的 XRES 校验 response，一致则鉴权通过。",
          "S-CSCF 发 **SAR**（类型为 REGISTRATION），HSS 把用户置为已注册，并在 SAA 中返回用户的业务配置（IMPU 列表、iFC 等）。",
          "S-CSCF 保存 Contact 与 Path，返回 **200 OK**。"
        ],
        table: {
          head: ["200 OK 中的头域", "含义", "谁使用"],
          rows: [
            ["Service-Route", "S-CSCF 的地址，后续主叫请求的预置路由", "UE、P-CSCF"],
            ["P-Associated-URI", "与注册身份关联的所有 IMPU（隐式注册集，如 SIP URI 与 Tel URI）", "UE 知道自己有哪些身份可用"],
            ["Contact 与 expires", "网络最终接受的注册时长（可能小于请求值）", "UE 据此安排重注册"],
            ["Path", "回显 S-CSCF 保存的路径", "确认被叫路由"]
          ]
        },
        after: ["至此 UE 已经可以发起和接收呼叫。按 TS 24.229，UE 在注册有效期大于 1200 秒时于到期前 600 秒发起重注册，否则在有效期过半时重注册；重注册是否重新鉴权由网络决定。"]
      },
      {
        h: "注册之后：第三方注册与 reg 事件订阅",
        p: [
          "IMS 注册的 200 OK 之后还有两条“尾巴”：S-CSCF 按 iFC 向 AS 发**第三方 REGISTER**，UE 和 P-CSCF 分别向 S-CSCF **订阅 reg 事件**；它们不影响 UE 是否注册成功，却决定业务是否正常。",
          "各动作的发起方、目的和依据如下："
        ],
        table: {
          head: ["动作", "发起方 → 接收方", "目的", "依据"],
          rows: [
            ["第三方 REGISTER", "S-CSCF → TAS 等 AS", "让 AS 得知用户上线，准备补充业务等", "用户 iFC 中匹配 REGISTER 的条目（见 2.3）"],
            ["SUBSCRIBE（Event: reg）", "UE → S-CSCF（经 P-CSCF，按 Service-Route）", "获取完整注册状态，接收网络发起的注销 / 重鉴权通知", "TS 24.229 要求 UE 订阅"],
            ["SUBSCRIBE（Event: reg）", "P-CSCF → S-CSCF", "P-CSCF 掌握用户注册状态，及时清理 SA 与资源", "TS 24.229"],
            ["NOTIFY（reginfo）", "S-CSCF → UE / P-CSCF", "首次通知携带完整注册信息", "RFC 3680（见 3.4）"]
          ]
        },
        tip: "终端注册成功但无法使用补充业务，看第三方注册是否成功；终端被网络注销却毫无反应，看它是否成功订阅了 reg 事件。"
      },
      {
        h: "注销、隐式注册与常见失败码",
        p: [
          "IMS 注销既可由 UE 发送 Expires 为 0 的 REGISTER 发起，也可由网络经 reg 事件的 NOTIFY 发起；注册失败的常见响应有 403、404、423、480 / 500 / 503 和 504。",
          "UE 主动注销时发送 Expires 为 0 的 REGISTER（同样经过 IPsec），S-CSCF 发 SAR（USER_DEREGISTRATION）并向 AS 发注销的第三方 REGISTER。网络发起注销则通过 reg 事件的 NOTIFY 告知 UE（见 3.4）。注册过程中常见的失败响应如下（具体原因需结合 Cx 结果码判断）："
        ],
        table: {
          head: ["响应码", "常见含义", "排查方向"],
          rows: [
            ["403 Forbidden", "鉴权失败或用户不允许注册（如 HSS 返回用户未知、身份不匹配、不允许漫游）", "UAA / MAA 的 Experimental-Result、IMS 签约"],
            ["404 Not Found", "身份在归属网中不存在（部分实现用 403）", "IMPU 是否开户"],
            ["423 Interval Too Brief", "请求的注册时长小于网络允许的最小值，响应中带 Min-Expires", "终端 Expires 设置"],
            ["480 / 500 / 503", "下游节点不可用或过载（503 常带 Retry-After）", "CSCF / HSS 状态、过载控制"],
            ["504 Server Time-out", "I-CSCF、S-CSCF 或 HSS 响应超时", "逐段时延，Diameter 链路"],
            ["无响应（终端超时）", "P-CSCF 不可达或 IPsec 不通", "SA 参数、端口、地址族"]
          ]
        },
        after: ["**隐式注册**的效果在 200 OK 的 P-Associated-URI 和 reg 事件的 NOTIFY 中可以同时看到：终端只注册了 SIP URI，但网络告诉它 Tel URI 也已注册。若隐式注册集配置缺失，常见现象是“用 SIP URI 能呼通，从 CS 侧用号码呼入不通”。"]
      }
    ]
  },

  // ───────────── 3.3 IMS-AKA 与 IPsec ─────────────
  "ims-aka": {
    sections: [
      {
        h: "IMS-AKA 解决什么问题？",
        p: [
          "**IMS-AKA** 是 IMS 层的接入鉴权机制（TS 33.203），复用 3G 的 AKA 实现用户与网络的双向鉴权，并配合 IPsec 保护 UE 与 P-CSCF 之间的 SIP 信令。",
          "IMS 接入安全（TS 33.203）要回答两个问题：**网络如何确认用户是真的、用户如何确认网络是真的**（双向鉴权），以及 **鉴权之后 UE 与 P-CSCF 之间的 SIP 信令如何防篡改、防窃听**（安全关联）。",
          "注意 IMS-AKA 与接入网的鉴权（LTE 的 EPS-AKA、5G 的 5G-AKA）是**两次独立的鉴权**：附着时鉴权的是 EPS / 5GS 签约，注册时鉴权的是 IMS 签约，密钥体系互不依赖。"
        ],
        table: {
          head: ["对比项", "EPS-AKA（接入层）", "IMS-AKA（IMS 层）"],
          rows: [
            ["鉴权的身份", "IMSI", "IMPI"],
            ["卡上应用", "USIM", "ISIM（无 ISIM 时用 USIM）"],
            ["执行者", "MME（向量来自 HSS）", "S-CSCF（向量来自 HSS，经 Cx MAR）"],
            ["承载协议", "NAS", "SIP（HTTP Digest AKA）"],
            ["保护对象", "NAS 信令与空口数据", "UE 与 P-CSCF 之间的 SIP 信令"]
          ]
        }
      },
      {
        h: "AKA 原理：一个共享密钥，五个参数",
        p: [
          "**AKA** 建立在卡与 HSS 共享的长期密钥 K 和序列号 SQN 之上：HSS 生成含 RAND、AUTN、XRES、CK、IK 五个参数的鉴权向量，UE 用 AUTN 鉴权网络，网络用 XRES 比对 UE 的结果来鉴权用户。",
          "ISIM（或 USIM）与 HSS 中预先存有同一个长期密钥 **K** 和序列号 **SQN**。鉴权时 HSS 用 K、SQN 和一个随机数 RAND 通过算法族（如 MILENAGE）生成一个**鉴权向量**："
        ],
        table: {
          head: ["参数", "含义", "去向"],
          rows: [
            ["RAND", "网络生成的随机挑战", "经 401 的 nonce 发给 UE"],
            ["AUTN", "网络鉴权令牌：由 SQN（与匿名密钥 AK 异或隐藏）、AMF、MAC 组成", "经 401 的 nonce 发给 UE，UE 用它鉴权网络"],
            ["XRES", "期望的用户响应", "S-CSCF 保存，与 UE 的结果比对"],
            ["CK", "加密密钥", "S-CSCF 经 401 交给 P-CSCF，用于 IPsec 加密（若启用）"],
            ["IK", "完整性密钥", "同上，用于 IPsec 完整性保护"]
          ]
        },
        steps: [
          "UE 收到 RAND 和 AUTN，用 K 和 RAND 算出 AK，解出 SQN，再算出 XMAC。",
          "XMAC 与 AUTN 中的 MAC 比较：不同说明网络不知道 K（**MAC 失败**），UE 拒绝该网络。",
          "检查 SQN 是否在可接受范围：不在则说明可能是重放或双方 SQN 不同步（**同步失败**），UE 生成 AUTS。",
          "两项都通过，UE 算出 RES、CK、IK，用 RES 计算 Digest response 发回网络。",
          "S-CSCF 比较结果与 XRES，一致则鉴权用户成功。"
        ]
      },
      {
        h: "装进 SIP：HTTP Digest AKA",
        p: [
          "AKA 的参数通过 HTTP Digest 机制（RFC 3310 定义的 AKAv1-MD5）装进 SIP 头域。它的巧妙之处在于：把 AKA 的 RES 当作 Digest 的“密码”，这样 SIP 原有的 Digest 鉴权框架就能直接复用。"
        ],
        table: {
          head: ["消息", "头域", "关键参数"],
          rows: [
            ["第一次 REGISTER", "Authorization", "username（IMPI）、realm、uri；nonce 与 response 为空"],
            ["401", "WWW-Authenticate", "nonce（RAND、AUTN 等拼接后 Base64）、algorithm=AKAv1-MD5、qop；发往 P-CSCF 时另带 ck、ik"],
            ["第二次 REGISTER（正常）", "Authorization", "nonce 原样带回、response（以 RES 为密码按 Digest 规则计算）、qop、nc、cnonce"],
            ["第二次 REGISTER（同步失败）", "Authorization", "带 auts 参数，response 按规范要求计算（RFC 3310）"]
          ]
        },
        after: [
          "**同步失败的处理**：S-CSCF 收到带 auts 的 REGISTER，向 HSS 发 MAR 并携带 RAND 与 AUTS（重同步信息），HSS 校验后更新 SQN 并返回新的鉴权向量，S-CSCF 重新发 401。这在用户换卡、HSS 数据迁移后偶有发生；若大量出现，需查 HSS 与卡的 SQN 管理。",
          "**MAC 失败**时 UE 认为网络不可信，按 TS 24.229 的规定处理（不会计算 RES），注册无法完成，常见原因是卡与 HSS 中的 K / OPc 数据不一致。"
        ],
        tip: "看到“401 → 带 auts 的 REGISTER → 401 → REGISTER → 200 OK”的序列，就是一次正常的 SQN 重同步，不是故障。"
      },
      {
        h: "安全机制协商：Security-Client / Server / Verify",
        p: [
          "IPsec 的参数靠 RFC 3329 定义的 **sec-agree** 机制协商，UE 和 P-CSCF 都要声明 Require / Proxy-Require: sec-agree。三个头域的分工："
        ],
        table: {
          head: ["头域", "出现在", "内容", "作用"],
          rows: [
            ["Security-Client", "第一次 REGISTER（UE 发）", "机制 ipsec-3gpp，支持的完整性算法 alg、加密算法 ealg，UE 的 spi-c、spi-s、port-c、port-s", "告诉 P-CSCF 终端能力和终端侧参数"],
            ["Security-Server", "401（P-CSCF 发）", "P-CSCF 选定的算法，P-CSCF 的 spi-c、spi-s、port-c、port-s，以及偏好 q 值", "告诉 UE 网络侧参数"],
            ["Security-Verify", "第二次及以后的请求（UE 发）", "原样回显收到的 Security-Server", "让 P-CSCF 校验协商结果未被中间人篡改（防降级）"]
          ]
        },
        after: [
          "完整性算法常见为 hmac-md5-96、hmac-sha-1-96；加密算法 ealg 可为 null（仅完整性保护）或规范允许的加密算法（如 AES-CBC，具体以 TS 33.203 对应版本为准）。现网很多运营商只开启完整性保护、ealg=null，因为 LTE / NR 空口本身已有加密，属常见做法。"
        ]
      },
      {
        h: "两对 SA 与受保护端口",
        p: [
          "UE 与 P-CSCF 之间建立**两对** IPsec 安全关联（每对含两个方向的 SA，共四个单向 SA）：第一对承载 UE 发起的请求及其响应，第二对承载 P-CSCF 发起的请求及其响应。",
          "IPsec 使用 **ESP 传输模式**，密钥由 IK（以及 CK）派生，端口和 SPI 取自协商结果。以前面示例参数为例（UE：spi-c=1111、spi-s=2222、port-c=5062、port-s=5064；P-CSCF：spi-c=3333、spi-s=4444、port-c=5066、port-s=5068）："
        ],
        table: {
          head: ["SA 对", "端口关系", "承载什么", "示例中的 SPI（接收方定义）"],
          rows: [
            ["第一对", "UE port-c 5062 ↔ P-CSCF port-s 5068", "UE 发起的请求及其响应（如 REGISTER、主叫 INVITE）", "发往 P-CSCF 方向用 4444，发往 UE 方向用 1111"],
            ["第二对", "P-CSCF port-c 5066 ↔ UE port-s 5064", "P-CSCF 发起的请求及其响应（如被叫 INVITE、NOTIFY）", "发往 UE 方向用 2222，发往 P-CSCF 方向用 3333"]
          ]
        },
        list: [
          "第二次 REGISTER 是第一条走 IPsec 的消息；第一次 REGISTER 和 401 是不受保护的。",
          "SA 的生存期与注册关联，重注册重新鉴权时会建立新的 SA，旧 SA 在过渡后删除。",
          "TCP 与 UDP 都可以走这些受保护端口；RFC 3261 要求报文较大时改用 TCP 等拥塞控制传输，因此 SA 要覆盖两种传输协议。"
        ],
        tip: "“注册第二步超时”最常见的原因就是 IPsec 不通：SPI / 端口写错、中间设备丢弃 ESP 报文、终端与 P-CSCF 算法不一致。抓包时看第二次 REGISTER 是否以 ESP 形式发出、P-CSCF 是否收到。"
      },
      {
        h: "其他 IMS 安全机制与 5G",
        p: [
          "除 IMS-AKA + IPsec 外，IMS 还允许 SIP Digest（+ TLS）、GIBA、NBA 等安全机制，以适应无卡终端、早期终端和固网接入；5G 下 IMS 安全机制不变，VoNR 仍用 IMS-AKA 和 IPsec。",
          "IMS-AKA + IPsec 是 3GPP 移动接入的标准方案，TS 33.203 及相关规范允许的各机制对比如下："
        ],
        table: {
          head: ["机制", "要点", "典型场景"],
          rows: [
            ["IMS-AKA + IPsec", "双向鉴权，基于卡", "VoLTE、VoNR、VoWiFi（ePDG 之后仍走 IMS-AKA）"],
            ["SIP Digest（+ TLS）", "用户名口令鉴权，可选 TLS 保护", "无卡终端、固网 IMS 终端"],
            ["GIBA（早期 IMS 安全）", "依据接入层已鉴权的 IP 地址绑定身份，不再单独鉴权", "早期不支持 IMS-AKA 的终端，过渡方案"],
            ["NBA", "固网接入中依据线路信息绑定身份", "固网"]
          ]
        },
        after: ["5G 下 IMS 安全机制不变：VoNR 终端在 5G-AKA 完成接入鉴权、建立 IMS PDU 会话后，仍用 IMS-AKA 注册 IMS、在 UE 与 P-CSCF 间建 IPsec。5G 路线的安全模块另有详解。"]
      }
    ]
  },

  // ───────────── 3.4 SUBSCRIBE / NOTIFY 与注册状态 ─────────────
  "ims-subscribe": {
    sections: [
      {
        h: "SIP 事件框架",
        p: [
          "**SIP 事件通知框架**（RFC 6665，替代早期的 RFC 3265）让订阅者用 SUBSCRIBE 订阅某个**事件包**，通知者在订阅建立时和状态变化时用 NOTIFY 告知，具体通知什么由各事件包定义。",
          "SIP 的请求-响应模型适合“问一次答一次”，但很多场景需要“状态一变就告诉我”：注册状态、对方是否在线、语音信箱有没有新留言、会议里谁加入了。"
        ],
        table: {
          head: ["要素", "说明"],
          rows: [
            ["SUBSCRIBE", "订阅者发送，Event 头指明事件包，Expires 指明订阅时长；Expires 为 0 表示退订（或单次查询）"],
            ["NOTIFY", "通知者在订阅建立后**立即**发一次（携带当前状态），之后每次状态变化再发"],
            ["Event 头", "事件包名称，如 reg、dialog、presence、message-summary、conference"],
            ["Subscription-State 头", "NOTIFY 中携带：active（可带 expires）、pending、terminated（可带 reason）"],
            ["订阅对话", "SUBSCRIBE 建立一个对话，NOTIFY 是对话内请求，沿 Record-Route 路由"],
            ["刷新", "订阅者在到期前重发 SUBSCRIBE 延长订阅"]
          ]
        },
        tip: "NOTIFY 是由网络（通知者）发起的请求，要发给 UE 时经 P-CSCF 走第二对 IPsec SA（P-CSCF 的 port-c 到 UE 的 port-s，见 3.3）。"
      },
      {
        h: "IMS 中的 reg 事件订阅",
        p: [
          "RFC 3680 定义了 **reg 事件包**，用于订阅某个地址记录（AOR，即 IMPU）的注册状态。TS 24.229 要求 IMS 中有两个订阅者在注册后订阅："
        ],
        table: {
          head: ["订阅者", "订阅时机", "关心什么"],
          rows: [
            ["UE", "初始注册 200 OK 之后", "自己所有 IMPU 的注册状态（含隐式注册的身份）、网络发起的注销与重鉴权要求"],
            ["P-CSCF", "转发初始注册 200 OK 之后", "该用户何时被注销，以便清理注册状态和 IPsec SA；获取隐式注册身份用于身份断言"]
          ]
        },
        steps: [
          "UE 发 SUBSCRIBE，Request-URI 为自己的 IMPU，Event: reg，Accept: application/reginfo+xml，按 Service-Route 经 P-CSCF 送到 S-CSCF。",
          "S-CSCF 校验订阅者有权订阅（UE 只能订阅自己的身份），回 200 OK。",
          "S-CSCF 立即发 NOTIFY，Subscription-State: active，消息体为完整（full）的 reginfo 文档。",
          "UE 回 200 OK。此后注册状态每次变化，S-CSCF 发一次 NOTIFY（一般为 partial，只含变化部分）。",
          "UE 在订阅到期前刷新；常见做法是订阅时长与注册时长相当，具体因运营商和终端而异。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant S as S-CSCF
    UE->>P: REGISTER（鉴权过程略）
    P->>S: REGISTER
    S-->>P: 200 OK（Service-Route、P-Associated-URI）
    P-->>UE: 200 OK
    P->>S: SUBSCRIBE（Event：reg，P-CSCF 为自己订阅）
    S-->>P: 200 OK
    S->>P: NOTIFY（active，reginfo full）
    P-->>S: 200 OK
    UE->>P: SUBSCRIBE（Event：reg，Request-URI 为自己的 IMPU）
    P->>S: SUBSCRIBE（按 Service-Route 转发）
    S-->>UE: 200 OK（Expires 为订阅时长）
    S->>UE: NOTIFY（Subscription-State：active，reginfo full，version 0）
    UE-->>S: 200 OK
    Note over UE,S: 注册状态变化时 S-CSCF 再发 NOTIFY（通常为 partial，version 递增）
    UE->>S: SUBSCRIBE 刷新（到期前，经 P-CSCF）
    S-->>UE: 200 OK
    S->>UE: NOTIFY（当前状态）
    UE-->>S: 200 OK`
      },
      {
        h: "读懂 reginfo 文档",
        p: [
          "reginfo 是一份 XML 文档，层次为：reginfo（带 version、state）→ registration（一个 IMPU）→ contact（该 IMPU 的一个绑定）。下表把一份示例文档的主要字段展开说明："
        ],
        table: {
          head: ["层级 / 字段", "示例值", "含义"],
          rows: [
            ["reginfo 的 version", "0、1、2……", "单调递增，接收方据此判断是否漏收或乱序"],
            ["reginfo 的 state", "full / partial", "完整状态还是增量"],
            ["registration 的 aor", "sip:+8613800000001@ims.mnc000.mcc460.3gppnetwork.org", "被描述的 IMPU"],
            ["registration 的 state", "init / active / terminated", "该 IMPU 整体注册状态"],
            ["contact 的 state", "active / terminated", "该绑定是否有效"],
            ["contact 的 event", "registered、created、refreshed、shortened、expired、deactivated、probation、unregistered、rejected", "导致状态变化的事件"],
            ["contact 的 expires", "例如 600000", "该绑定剩余有效时间"],
            ["contact 的 uri", "sip:[2001:db8:10::1]:5060", "终端注册的 Contact 地址"]
          ]
        },
        after: ["一份首次 NOTIFY 中通常有多个 registration：用户注册的 SIP URI、隐式注册的 Tel URI 各占一个，state 都是 active。终端可以由此知道自己哪些身份可用。若网络分配了 GRUU（见 0.3），也会在 contact 中携带 pub-gruu、temp-gruu。"]
      },
      {
        h: "网络发起注销与重鉴权",
        p: [
          "网络发起注销或重鉴权时，S-CSCF 通过 reg 事件的 NOTIFY 告知 UE 和 P-CSCF，UE 按 contact 事件采取不同行为，例如 deactivated 要立即重新注册，rejected 则不应立即自动重注册。",
          "不同的 contact 事件对应不同的 UE 行为，这是终端开发和现网排障都必须掌握的："
        ],
        table: {
          head: ["contact 事件", "典型触发", "UE 预期行为"],
          rows: [
            ["registered / created / refreshed", "注册、首次绑定、重注册", "无需动作"],
            ["shortened", "网络缩短了注册有效期，常用于要求 UE 尽快重新鉴权", "按新的 expires 提前重注册"],
            ["deactivated", "网络撤销绑定但希望 UE 重新注册（如 S-CSCF 需要用户重新注册到其他节点）", "立即发起新的初始注册"],
            ["rejected", "网络拒绝该绑定（如签约被取消）", "不应立即自动重注册"],
            ["expired", "绑定超时", "视情况重新注册"],
            ["unregistered", "用户主动注销完成", "无需动作"]
          ]
        },
        steps: [
          "示例：运营商在 HSS 中注销某用户 → HSS 向 S-CSCF 发 RTR（见 2.2）。",
          "S-CSCF 删除注册，向 UE 发 NOTIFY：registration 状态 terminated，contact 事件 deactivated 或 rejected。",
          "S-CSCF 同样通知 P-CSCF，P-CSCF 删除注册状态和 IPsec SA。",
          "S-CSCF 向 AS 发注销的第三方 REGISTER，订阅随之终止（Subscription-State: terminated）。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant P as P-CSCF
    participant S as S-CSCF
    participant HSS
    participant AS
    HSS->>S: RTR（运营商注销该用户）
    S-->>HSS: RTA
    S->>UE: NOTIFY（registration terminated，contact 事件 deactivated 或 rejected）
    UE-->>S: 200 OK
    S->>P: NOTIFY（同一份注销状态）
    P-->>S: 200 OK
    Note over P: 删除注册状态和 IPsec SA
    S->>AS: 第三方 REGISTER（Expires 0）
    AS-->>S: 200 OK
    Note over UE: deactivated：立即发起新的初始注册<br/>rejected：不立即自动重注册`,
        tip: "“终端显示已注册但打不进来”，要检查网络侧是否发过注销 NOTIFY 而终端没处理；“终端被注销后反复狂注册”，要检查 NOTIFY 中用的是 deactivated 还是 rejected。"
      },
      {
        h: "IMS 里的其他事件包",
        table: {
          head: ["事件包", "定义", "IMS 中的用途"],
          rows: [
            ["reg", "RFC 3680", "注册状态（本模块重点）"],
            ["message-summary", "RFC 3842", "语音信箱留言提示（MWI）"],
            ["dialog", "RFC 4235", "对话状态，用于部分补充业务和呼叫拾取类功能"],
            ["conference", "RFC 4575", "会议成员与状态（见 4.4）"],
            ["presence", "RFC 3856", "在线状态，RCS 中使用（见 7.2）"],
            ["refer", "RFC 3515", "REFER 隐式订阅，呼叫转接时报告进展"]
          ]
        },
        p: ["除 reg 外，IMS 中常用的事件包还有 message-summary（语音信箱提示）、dialog、conference、presence 和 refer。", "这些事件包都遵循同一套 SUBSCRIBE / NOTIFY 框架，掌握了 reg 事件的读法，其余事件包只是消息体格式不同。"]
      },
      {
        h: "订阅相关的常见问题",
        p: [
          "订阅问题最常表现为 SUBSCRIBE 被拒或无响应、终端收不到 NOTIFY、状态失步，根因多出在 Request-URI 身份、路由与 IPsec 端口、订阅刷新三处。"
        ],
        table: {
          head: ["现象", "可能原因", "查看位置"],
          rows: [
            ["SUBSCRIBE 收到 403 / 404", "订阅了不属于自己的身份，或 Request-URI 写成了临时 IMPU", "SUBSCRIBE 的 Request-URI 与 P-Associated-URI 对比"],
            ["SUBSCRIBE 一直无响应", "路由未按 Service-Route，或在 IPsec 上发错端口", "Route 头、SA 端口"],
            ["终端收不到 NOTIFY", "P-CSCF 到 UE 的第二对 SA 不通、终端 NAT 绑定失效（VoWiFi 场景）", "P-CSCF 侧发送记录、ESP 报文"],
            ["NOTIFY 的 version 跳变", "漏收中间通知", "终端应能按 full 状态重新同步"],
            ["订阅到期后状态失步", "终端未刷新订阅", "SUBSCRIBE 刷新时间与 Subscription-State 的 expires"]
          ]
        },
        after: ["注册（3.2）、鉴权（3.3）、事件订阅（本模块）三者合起来才是一个“健康的在网状态”。到这里，终端已经准备好发起和接收呼叫，呼叫流程见阶段 4。"]
      }
    ]
  }
});
