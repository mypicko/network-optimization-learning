// IMS 路径 · 阶段 2 IMS 核心网元：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["ims"] = window.LESSONS["ims"] || {};

Object.assign(window.LESSONS["ims"], {
  // ───────────── 2.1 P-CSCF / I-CSCF / S-CSCF ─────────────
  "ims-cscf": {
    sections: [
      {
        h: "一张表看懂三种 CSCF",
        p: [
          "CSCF（Call Session Control Function，呼叫会话控制功能）是 IMS 的信令核心，本质上都是 **SIP 服务器**（代理或注册服务器），但 3GPP 按“离用户多远、关注什么”把它拆成三种角色。理解它们的关键是记住一句话：**P-CSCF 管接入，I-CSCF 管入口，S-CSCF 管用户和业务。**",
          "三者不一定是三台物理设备：现网常见 I-CSCF 与 S-CSCF 合设（同一产品不同逻辑功能），P-CSCF 则多与接入 SBC 合设（见 2.5）。但逻辑上它们的职责边界非常清楚，信令分析时要按逻辑角色看。"
        ],
        table: {
          head: ["网元", "所在网络", "核心职责", "主要接口"],
          rows: [
            ["P-CSCF（Proxy）", "UE 接入所在网络（漫游 LBO 时在拜访网）", "UE 的第一个 SIP 接触点：安全关联、身份断言、QoS 授权、紧急呼叫识别", "Gm（UE）、Mw（I/S-CSCF）、Rx / N5（PCRF / PCF）"],
            ["I-CSCF（Interrogating）", "归属网", "归属网对外的 SIP 入口：查 HSS，选择或定位 S-CSCF", "Mw、Cx（HSS）、Dx（SLF）"],
            ["S-CSCF（Serving）", "归属网", "注册服务器、鉴权执行者、会话控制与 iFC 业务触发", "Mw、Cx、ISC（AS）、Mi（BGCF）、Mr（MRFC）"],
            ["E-CSCF（Emergency）", "UE 接入所在网络", "处理紧急会话，选择 PSAP 路由（详见 4.6）", "Mw、Mi / Ml（LRF）"]
          ]
        },
        tip: "看抓包时不要被主机名误导：很多厂家的节点名并不包含 pcscf、scscf 字样，应根据它在 Via / Route / Path 中出现的位置和行为来判断逻辑角色。"
      },
      {
        h: "P-CSCF：守在用户门口的代理",
        p: [
          "P-CSCF 是 UE 在 IMS 里看到的唯一一个 SIP 服务器（地址在 IMS PDN 建立时获得，见 3.1）。UE 发出的所有 SIP 请求都先到 P-CSCF，所有发往 UE 的请求也最后经过 P-CSCF。它承担的工作远比“转发”多："
        ],
        table: {
          head: ["功能", "做什么", "为什么必须在 P-CSCF 做"],
          rows: [
            ["安全关联", "与 UE 建立 IPsec SA（或 TLS），对 Gm 上的 SIP 做完整性保护（见 3.3）", "空口 / 接入网不可信，必须在第一跳保护信令"],
            ["身份断言", "根据注册结果和 SA，插入 P-Asserted-Identity，删除 UE 伪造的同名头", "只有 P-CSCF 能把“这个 IP / 这个 SA”和“这个已注册身份”对应起来"],
            ["QoS 授权", "解析 SDP，经 Rx（5G 为 N5）向 PCRF / PCF 申请语音、视频承载", "P-CSCF 最先看到媒体描述，且与 UE 所在接入网同侧"],
            ["接入信息", "插入或校验 P-Access-Network-Info、P-Visited-Network-ID", "后续计费、紧急呼叫定位、业务判断需要这些信息"],
            ["紧急呼叫识别", "识别紧急号码或紧急 URN，转给 E-CSCF", "未注册用户的紧急呼叫也只能先到 P-CSCF"],
            ["状态维护", "保存 Path / Service-Route 相关信息，订阅 reg 事件", "需要知道用户何时被网络注销以清理资源"]
          ]
        },
        after: [
          "P-CSCF 还是 IMS 信任域（Trust Domain）的边界：从 UE 到 P-CSCF 之间是不可信的，P-CSCF 往网络内部发出的消息中由网络断言的头域（如 P-Asserted-Identity、P-Charging-Vector）才被后续节点信任。"
        ]
      },
      {
        h: "I-CSCF：归属网的“前台”",
        p: [
          "**I-CSCF** 是归属网对外的 SIP 入口：收到注册或被叫初始请求时经 Cx 查询 HSS（UAR / LIR），据此选择或定位服务该用户的 S-CSCF。",
          "I-CSCF 的作用可以用酒店前台类比：外面来的人（其他网络的请求、拜访网 P-CSCF 转来的注册）都先到前台，前台查登记簿（HSS），告诉你该去哪个房间（S-CSCF）。归属域名的 DNS 记录（NAPTR / SRV）通常解析到 I-CSCF。"
        ],
        table: {
          head: ["场景", "I-CSCF 查 HSS 用的命令", "HSS 回什么", "I-CSCF 接着做什么"],
          rows: [
            ["注册（REGISTER）", "UAR / UAA", "已分配的 S-CSCF 名称；或尚未分配时返回 S-CSCF 能力集", "有名称直接转发；只有能力集则自行选择一个满足能力要求的 S-CSCF"],
            ["被叫（INVITE 等初始请求）", "LIR / LIA", "被叫当前的 S-CSCF 名称（未注册用户可能返回能力集）", "把请求转给被叫的 S-CSCF"],
            ["用户不存在", "UAR 或 LIR", "错误结果码（如用户未知）", "返回 403 / 404 等最终响应"]
          ]
        },
        after: [
          "**S-CSCF 选择**是 I-CSCF 最有技术含量的工作：HSS 中为每类用户配置了“必备能力”和“可选能力”（Server-Capabilities），I-CSCF 本地配置了每个 S-CSCF 支持哪些能力，两者匹配后再结合负荷等因素选择。这让运营商可以把不同业务类型的用户分配到不同的 S-CSCF 池。",
          "早期规范还定义过 THIG（拓扑隐藏网间网关）功能放在 I-CSCF 上，后续版本中拓扑隐藏归到 IBCF（见 2.5）。"
        ],
        tip: "注册成功后的主叫请求不再经过 I-CSCF（按 Service-Route 直达 S-CSCF），所以主叫 INVITE 中看不到 I-CSCF 是正常的；被叫方向和每次 REGISTER 才会经过它。"
      },
      {
        h: "S-CSCF：用户的大管家",
        p: [
          "S-CSCF 是 IMS 里状态最多、逻辑最重的节点。一个已注册用户在任一时刻只由一个 S-CSCF 服务，HSS 记录着“这个用户归哪个 S-CSCF”。S-CSCF 的主要工作："
        ],
        list: [
          "**注册服务器（Registrar）**：保存 IMPU 与 Contact 的绑定、注册有效期，以及 P-CSCF 插入的 Path。",
          "**鉴权执行者**：经 MAR 从 HSS 取鉴权向量，发 401 挑战，校验 UE 的 response（见 3.3）。",
          "**下载业务配置**：经 SAR 从 HSS 获取用户的 Service Profile（含 iFC），并在 HSS 登记自己。",
          "**业务触发**：对初始请求逐条评估 iFC，把请求经 ISC 送到对应 AS（见 2.3）。",
          "**路由决策**：被叫是本网 IMS 用户则转给对端 I-CSCF / S-CSCF；被叫号码需要出局则交 BGCF（见 2.4）；Tel URI 一般先做 ENUM / 号码分析转换。",
          "**通知与状态管理**：作为 reg 事件的通知方，向 UE 和 P-CSCF 发 NOTIFY（见 3.4）；处理 HSS 发来的注销（RTR）和数据更新（PPR）。"
        ],
        after: [
          "从“主叫 / 被叫”的视角看，一次 IMS 用户互打的呼叫会出现两个 S-CSCF：主叫的 S-CSCF 执行主叫侧业务（Originating），被叫的 S-CSCF 执行被叫侧业务（Terminating），各自触发自己用户的 AS。"
        ]
      },
      {
        h: "怎么从路由头看出消息走过哪些 CSCF？",
        p: [
          "判断消息经过哪些 CSCF 主要看 Path、Service-Route、Record-Route、Route、Via 五个头域：Path 和 Service-Route 在注册时建立被叫与主叫路由，Record-Route 决定对话内请求的路径。",
          "IMS 路由大量依赖 SIP 的路由头（基础见 1.2）。下面这几个头域是判断“消息经过了哪个 CSCF、为什么这样走”的依据："
        ],
        table: {
          head: ["头域", "由谁写入", "出现在哪里", "作用"],
          rows: [
            ["Path", "P-CSCF（REGISTER 经过时加入）", "REGISTER 请求", "S-CSCF 保存，被叫请求按 Path 先回到这个 P-CSCF"],
            ["Service-Route", "S-CSCF", "REGISTER 的 200 OK", "UE 和 P-CSCF 保存，主叫请求预置该路由直达 S-CSCF"],
            ["Record-Route", "需要留在后续对话路径上的代理", "对话建立请求及其响应", "形成对话内请求（ACK、BYE、re-INVITE）的路由集"],
            ["Route", "UE / P-CSCF / S-CSCF 等", "请求", "指定下一跳；S-CSCF 触发 AS 时在 Route 中放入 AS 地址和自身地址"],
            ["Via", "每个转发请求的节点", "请求与响应", "响应原路返回的依据"]
          ]
        },
        steps: [
          "示例主叫 INVITE：UE 按 Service-Route 写 Route 指向 S-CSCF，并以 P-CSCF 为第一跳发出。",
          "P-CSCF 校验 Route 与保存的 Service-Route 一致，插入 P-Asserted-Identity，Record-Route 自己后转发到 S-CSCF。",
          "S-CSCF 评估 iFC，把请求绕到 TAS，再回到自己，最后按被叫查找结果路由出去。"
        ]
      },
      {
        h: "容灾与 5G 下的变化",
        p: [
          "CSCF 故障恢复（TS 23.380）的核心是让用户重新注册到可用节点：P-CSCF 故障需 UE 重新注册，S-CSCF 故障由 I-CSCF 重选；5G 下 IMS 基本不变，P-CSCF 改经 N5 接 PCF。",
          "CSCF 承载的是“有状态”的注册数据，故障后恢复速度直接影响用户能否被叫通。TS 23.380 定义了 IMS 恢复流程，现网常见做法组合如下："
        ],
        table: {
          head: ["故障点", "常见恢复手段", "说明"],
          rows: [
            ["P-CSCF 故障", "P-CSCF 恢复：网络通知 UE（如经 PGW / SMF 下发新的 P-CSCF 地址或释放 IMS PDN 重新建立），UE 重新注册", "UE 原有 IPsec SA 绑定在旧 P-CSCF 上，必须重新注册"],
            ["S-CSCF 故障", "I-CSCF 重新选择 S-CSCF；被叫来时可触发恢复，让用户重新注册到新 S-CSCF", "HSS 中仍记录旧 S-CSCF 名称时，需要机制覆盖"],
            ["池化部署", "多台 CSCF 组成池，DNS / 负载均衡分发", "因厂家和组网而异"]
          ]
        },
        after: [
          "5G 下 IMS 本身基本不变，变化主要在 P-CSCF 的“北向”：EPC 中 P-CSCF 经 **Rx** 接 PCRF，5GC 中 P-CSCF 经 **N5**（或通过 Rx 与 PCF 互通）接 PCF，SMF 负责在 PDU 会话中下发 P-CSCF 地址。VoNR 细节见 5.4。"
        ],
        tip: "“能打不能接”而重启终端就好的问题，常常与 S-CSCF / P-CSCF 状态不一致有关：网络侧已换节点或丢了注册，但 UE 仍认为自己在网。排查时对比 HSS 中记录的 S-CSCF 与实际处理节点。"
      }
    ]
  },

  // ───────────── 2.2 HSS 与 Cx / Sh 接口 ─────────────
  "ims-hss": {
    sections: [
      {
        h: "HSS 里存了什么？",
        p: [
          "HSS（Home Subscriber Server）是 IMS 用户数据的总库。对 IMS 来说，它的签约数据以 **IMS 签约（IMS Subscription）** 为单位组织，一个签约下有一个或多个私有身份 IMPI，每个 IMPI 关联若干公有身份 IMPU，IMPU 再挂到“业务配置（Service Profile）”上。身份的概念见 0.3。"
        ],
        table: {
          head: ["数据", "内容", "谁用"],
          rows: [
            ["IMPI 及鉴权数据", "私有身份、鉴权方案（如 Digest-AKAv1-MD5）、生成鉴权向量所需的密钥与 SQN（常由 HSS 内的鉴权中心功能处理）", "S-CSCF 经 MAR 获取鉴权向量"],
            ["IMPU 列表", "SIP URI、Tel URI 形式的公有身份，是否可单独注册、是否被禁用（Barring）", "I-CSCF、S-CSCF"],
            ["Service Profile", "一组 IMPU 共用的业务配置：iFC、共享 iFC 集合编号、核心网业务授权等", "S-CSCF 经 SAR 下载"],
            ["注册状态", "每个 IMPU 当前是已注册、未注册（有被叫业务）还是不在网", "I-CSCF、AS"],
            ["S-CSCF 名称 / 能力集", "当前服务该用户的 S-CSCF；或选 S-CSCF 时要求的能力", "I-CSCF"],
            ["透明数据与业务数据", "AS 写入的业务数据（如前转号码），HSS 不解析", "AS 经 Sh 读写"]
          ]
        },
        after: [
          "**隐式注册集**：运营商可以把多个 IMPU 绑成一组，注册其中任一个，全组同时生效。最典型的是把 sip:+8613800000001@ims.mnc000.mcc460.3gppnetwork.org 和 tel:+8613800000001（示例号码）放在同一集里，保证用 Tel URI 呼入也能找到用户。"
        ]
      },
      {
        h: "Cx 接口：六组命令",
        p: [
          "Cx 是 I-CSCF / S-CSCF 与 HSS 之间的 Diameter 接口（Diameter 应用标识为 3GPP Cx）。全部只有六组请求 / 应答，记住它们的方向和时机，就能看懂绝大多数注册类问题："
        ],
        table: {
          head: ["命令", "方向", "Diameter 命令码", "触发时机", "主要内容"],
          rows: [
            ["UAR / UAA（User-Authorization）", "I-CSCF → HSS", "300", "每次收到 REGISTER", "用户是否允许注册、是否允许在该拜访网漫游；返回 S-CSCF 名称或能力集"],
            ["SAR / SAA（Server-Assignment）", "S-CSCF → HSS", "301", "鉴权成功后、注销时、为未注册用户提供被叫业务时", "登记 / 清除 S-CSCF；下载用户业务配置"],
            ["LIR / LIA（Location-Info）", "I-CSCF → HSS", "302", "被叫初始请求到达归属网", "查询被叫的 S-CSCF"],
            ["MAR / MAA（Multimedia-Auth）", "S-CSCF → HSS", "303", "需要鉴权时（初始注册、重鉴权、SQN 重同步）", "请求鉴权向量；重同步时携带 RAND 与 AUTS"],
            ["RTR / RTA（Registration-Termination）", "HSS → S-CSCF", "304", "运营商注销用户、销户、更换 SIM", "要求 S-CSCF 注销指定身份"],
            ["PPR / PPA（Push-Profile）", "HSS → S-CSCF", "305", "签约数据变化（如开通新业务）", "把新的业务配置推给 S-CSCF"]
          ]
        },
        after: [
          "注意 RTR 和 PPR 是 HSS 主动发起的，这是 Diameter 中“服务器也能发请求”的体现。用户被网络注销时，往往能看到 HSS 发 RTR → S-CSCF 发 NOTIFY（见 3.4）这样一条链。"
        ],
        tip: "抓包过滤可用 diameter.cmd.code 结合请求 / 应答标志位；注册慢时先看 UAR、MAR、SAR 三段各自的时延，HSS 响应慢在大话务时段很常见。"
      },
      {
        h: "SAR 的“类型”与结果码",
        p: [
          "**Server-Assignment-Type** 是 SAR 中标明 S-CSCF 这次向 HSS 登记或注销原因的字段，HSS 据此更新用户状态；Cx 应答则多用 **Experimental-Result** 携带 3GPP 自定义结果码，是排查注册失败的关键。",
          "Server-Assignment-Type 常见取值（名称以 TS 29.229 为准）："
        ],
        table: {
          head: ["Server-Assignment-Type", "含义", "典型场景"],
          rows: [
            ["REGISTRATION", "首次注册，登记 S-CSCF 并下载配置", "初始注册鉴权成功后"],
            ["RE_REGISTRATION", "重注册", "UE 周期性刷新注册"],
            ["UNREGISTERED_USER", "为未注册用户提供服务", "未注册用户有被叫呼入，需执行被叫未注册业务（如前转到语音信箱）"],
            ["USER_DEREGISTRATION", "用户主动注销", "UE 发 Expires 为 0 的 REGISTER"],
            ["TIMEOUT_DEREGISTRATION", "注册超时注销", "UE 未按时重注册"],
            ["ADMINISTRATIVE_DEREGISTRATION", "管理性注销", "S-CSCF 侧由于运营管理原因注销"]
          ]
        },
        after: [
          "Cx 的很多应答用 **Experimental-Result**（而不是基础 Result-Code）携带 3GPP 自定义结果。看注册失败时，下面几个最常见："
        ],
        list: [
          "**DIAMETER_FIRST_REGISTRATION / DIAMETER_SUBSEQUENT_REGISTRATION**（UAA 中）：成功类，分别表示用户尚未分配 S-CSCF（附带能力集）和已有 S-CSCF（附带名称）。",
          "**DIAMETER_ERROR_USER_UNKNOWN**：HSS 中没有这个身份，常见于签约未开通或 IMPI 推导错误。",
          "**DIAMETER_ERROR_IDENTITIES_DONT_MATCH**：IMPI 与 IMPU 不属于同一签约。",
          "**DIAMETER_ERROR_ROAMING_NOT_ALLOWED**：不允许在该拜访网使用 IMS。"
        ]
      },
      {
        h: "Sh 接口：给应用服务器开的窗口",
        p: [
          "**Sh 接口**是应用服务器访问 HSS 的 Diameter 接口，共四组命令（UDR、PUR、SNR、PNR），用于读取用户数据、写入透明数据和订阅数据变化。",
          "应用服务器（TAS 等，见 2.3）不在注册路径上，却经常需要知道用户的状态、或保存自己的业务数据，于是通过 Sh 访问 HSS："
        ],
        table: {
          head: ["命令", "方向", "Diameter 命令码", "用途"],
          rows: [
            ["UDR / UDA（User-Data）", "AS → HSS", "306", "读取用户数据：如 IMS 注册状态、所在 S-CSCF 名称、MSISDN、透明数据、iFC 等"],
            ["PUR / PUA（Profile-Update）", "AS → HSS", "307", "写入数据：通常是 AS 自己的透明数据（如用户设置的前转号码）"],
            ["SNR / SNA（Subscribe-Notifications）", "AS → HSS", "308", "订阅某类数据的变化"],
            ["PNR / PNA（Push-Notification）", "HSS → AS", "309", "所订阅数据发生变化时推送通知"]
          ]
        },
        after: [
          "HSS 对每个 AS 能读写哪些数据有访问控制。**透明数据（Repository Data）** 是 Sh 很有用的设计：HSS 只负责存，不理解内容，让 AS 可以“无状态”地把业务配置放在 HSS，方便 AS 池化和容灾。",
          "SRVCC 相关的 T-ADS（终端接入域选择，见 5.1）也会用 Sh 查询用户当前接入是否支持 IMS 语音，这是 Sh 的一个典型现网用途。"
        ]
      },
      {
        h: "多 HSS 与 SLF、与 5G 的关系",
        p: [
          "HSS 分成多套时，CSCF 和 AS 先通过 **SLF**（或 DRA 按号段路由）找到用户所在的 HSS；5GC 时代用户数据中心演进为 UDM / UDR，但 IMS 侧仍保留 HSS 功能，IMS-AKA 鉴权不变。",
          "用户量大时 HSS 会分成多套。CSCF 怎么知道某用户在哪套 HSS？3GPP 定义了 **SLF（Subscription Locator Function）**：I-CSCF / S-CSCF 经 **Dx** 接口、AS 经 **Dh** 接口先问 SLF，得到对应 HSS 地址。现网也常用 Diameter 路由代理（DRA）按号段路由替代独立 SLF，属常见做法。"
        ],
        table: {
          head: ["对比项", "EPC 时代", "5GC 时代"],
          rows: [
            ["用户数据中心", "HSS（同时服务 EPC 的 S6a 和 IMS 的 Cx / Sh）", "UDM / UDR；IMS 侧仍保留 HSS 功能，常与 UDM 合设"],
            ["IMS 访问方式", "Cx / Sh（Diameter）", "仍可用 Cx / Sh；后续版本也定义了基于服务化接口访问 HSS 的方式"],
            ["鉴权", "IMS-AKA 向量由 HSS 生成", "IMS-AKA 不变，与 5G 接入层的鉴权相互独立"]
          ]
        },
        tip: "同一个用户在 EPC 和 IMS 里各有一套签约（EPS 签约与 IMS 签约），开户时两边都要配。“能上网但 VoLTE 不开”常常就是 IMS 签约缺失或 IMPU 未激活。"
      }
    ]
  },

  // ───────────── 2.3 应用服务器与 iFC 触发 ─────────────
  "ims-as": {
    sections: [
      {
        h: "为什么业务放在 AS 上？",
        p: [
          "**应用服务器（AS）** 是 IMS 中实现具体业务逻辑的网元，S-CSCF 通过 ISC 接口（基于 SIP）把请求交给它；这样新增业务只需增加 AS、修改 iFC，不必改动核心网。",
          "电路域时代，补充业务写在 MSC 里，新业务要改交换机软件。IMS 的设计思想是**会话控制与业务逻辑分离**：S-CSCF 只负责“把请求交给谁”，具体业务（前转、彩铃、会议、计费控制……）由应用服务器 AS 实现，S-CSCF 与 AS 之间用标准 SIP 接口 **ISC** 连接。新业务只需新增 AS 并修改用户签约中的 iFC，核心网不动。"
        ],
        table: {
          head: ["AS 类型", "作用", "常见例子"],
          rows: [
            ["SIP AS", "直接用 SIP 实现业务逻辑", "TAS / MMTel AS（补充业务）、SCC AS（业务连续性）、IP-SM-GW（短信，见 4.5）、会议 AS"],
            ["IM-SSF", "把 SIP 会话转换成 CAMEL 业务触发，复用电路域智能网业务", "接入原有智能网平台（如预付费）"],
            ["OSA SCS", "通过开放 API 让第三方实现业务", "早期规范定义，现网较少见"]
          ]
        },
        after: ["**TAS（Telephony Application Server）** 是 VoLTE 中最重要的 AS，实现 TS 24.173 定义的 MMTel 补充业务（呼叫前转、呼叫等待、呼叫保持、主叫号码显示限制、三方通话等，见 4.4），很多厂家把 SCC AS 功能也合设在 TAS 中。"]
      },
      {
        h: "AS 在 SIP 中的五种工作方式",
        p: [
          "AS 处理请求时可以扮演五种 SIP 角色：终结 UA、重定向服务器、SIP 代理、发起 UA 和 B2BUA（TS 23.218），VoLTE 的 TAS 通常以 B2BUA 方式工作。理解它们有助于在抓包里看懂 AS 前后消息为什么变了："
        ],
        table: {
          head: ["方式", "行为", "典型业务"],
          rows: [
            ["终结 UA（Terminating UA）", "AS 自己就是请求的终点，直接响应", "语音信箱接听、IVR"],
            ["重定向服务器", "返回 3xx，让请求改发到新目标", "简单的号码改向"],
            ["SIP 代理", "转发请求，可改少量头域、可分叉", "被叫多终端同振、业务鉴权后放行"],
            ["发起 UA（Originating UA）", "AS 主动发出请求（代表用户或自身）", "回呼、自动外呼、网络发起的通知"],
            ["B2BUA（背靠背用户代理）", "终结入局对话，再发起一条新对话，可任意修改两侧", "呼叫前转、呼叫保持、会议、第三方呼叫控制"]
          ]
        },
        after: ["TAS 通常以 **B2BUA** 方式参与 VoLTE 呼叫：从 S-CSCF 进来的是一段对话，TAS 送回 S-CSCF 的是另一段对话，Call-ID 和 tag 可能都不同。抓包分析时要注意这两段对话的对应关系。"]
      },
      {
        h: "iFC 的结构",
        p: [
          "**iFC（initial Filter Criteria，初始过滤准则）** 是用户业务配置的一部分，保存在 HSS，注册时经 SAR / SAA 下载到 S-CSCF。它回答的问题是：**哪些请求、在什么条件下、按什么顺序、送给哪个 AS。** 结构上一条 iFC 由以下部分组成（XML 定义在 TS 29.228 附录中）："
        ],
        table: {
          head: ["元素", "含义", "示例"],
          rows: [
            ["Priority", "优先级，数值越小越先评估", "0、10、20"],
            ["TriggerPoint", "触发条件，由若干 SPT 组合而成，组合方式为合取范式或析取范式（ConditionTypeCNF）", "Method 为 INVITE 且 SessionCase 为主叫"],
            ["SPT（Service Point Trigger）", "单个条件，可匹配 Request-URI、Method、SIP 头域及内容、SessionCase、SDP 内容，可取反", "SIPHeader 中 Accept-Contact 含某个 ICSI"],
            ["ApplicationServer", "目标 AS 的 SIP URI 与缺省处理", "sip:tas1.ims.mnc000.mcc460.3gppnetwork.org"],
            ["DefaultHandling", "AS 不可达时怎么办：SESSION_CONTINUED 或 SESSION_TERMINATED", "补充业务用继续，计费控制用终止"],
            ["ServiceInfo", "可选，透传给 AS 的附加信息", "业务包编号"],
            ["ProfilePartIndicator", "该 iFC 适用于已注册部分还是未注册部分", "REGISTERED / UNREGISTERED"]
          ]
        },
        after: [
          "**SessionCase** 是最常用的 SPT 之一，用来区分请求方向：主叫（Originating）、被叫已注册（Terminating_Registered）、被叫未注册（Terminating_Unregistered）、主叫未注册（Originating_Unregistered，例如 AS 代表未注册用户发起），以及前转后的主叫（Originating_CDIV）。"
        ]
      },
      {
        h: "S-CSCF 如何执行 iFC",
        flow: `sequenceDiagram
    participant UE as 主叫 UE
    participant S as S-CSCF
    participant AS1 as AS 1（Priority 0）
    participant AS2 as AS 2 / TAS（Priority 1）
    participant N as 被叫方向
    UE->>S: INVITE（初始请求，经 P-CSCF）
    Note over S: 取主叫方向 iFC，按 Priority 排序<br/>第 1 条 TriggerPoint 匹配
    S->>AS1: INVITE（Route：AS1，S-CSCF 带 ODI）
    AS1->>S: INVITE（送回 S-CSCF）
    Note over S: 凭 ODI 认出原请求，继续评估第 2 条
    S->>AS2: INVITE（Route：AS2，S-CSCF 带 ODI）
    AS2->>S: INVITE（送回）
    Note over S: iFC 评估完毕
    S->>N: INVITE（按正常路由发往被叫侧）
    Note over S,AS2: AS 无应答或报错时按该条 DefaultHandling 继续或终止`,
        p: [
          "S-CSCF 对每个初始请求按 Priority 从小到大逐条匹配 iFC，匹配一条就把请求经 ISC 绕到对应的 AS，AS 送回后再继续下一条，全部评估完才发往被叫方向。",
          "iFC 只对**初始请求**（建立对话的 INVITE、独立的 MESSAGE、SUBSCRIBE、REGISTER 等）评估，对话内请求（re-INVITE、BYE）沿已建立的路由走，不再评估。执行过程："
        ],
        steps: [
          "S-CSCF 收到初始请求，判断是主叫还是被叫方向，取出该用户对应部分的 iFC，按 Priority 从小到大排序。",
          "从第一条开始，检查 TriggerPoint 是否匹配。不匹配则看下一条。",
          "匹配时，S-CSCF 在请求的 Route 头中先放 AS 地址，再放自己的地址并带上一个 **ODI（Original Dialog Identifier）** 标记，然后把请求发给 AS。",
          "AS 处理后（代理或 B2BUA）把请求送回 S-CSCF，S-CSCF 凭 ODI 认出这是“刚才那个请求回来了”，从下一条 iFC 继续评估。",
          "所有 iFC 评估完毕，S-CSCF 按正常路由把请求发往被叫方向（或交给被叫用户）。",
          "若某 AS 无应答或返回错误，按该条 DefaultHandling 决定继续评估还是终止会话。"
        ],
        after: ["因此一个请求可能依次“绕”过多台 AS：例如主叫侧先到计费控制 AS、再到 TAS。iFC 优先级的排列直接决定业务之间的交互顺序，配置错误会导致业务冲突或计费漏洞。"],
        tip: "“某业务不生效”时的排查顺序：先确认 HSS 中该用户的 iFC 是否有这条、ProfilePartIndicator 和 SessionCase 是否正确；再看 S-CSCF 是否把请求发给了 AS（Route 里有没有 AS 地址）；最后才查 AS 本身的业务数据。"
      },
      {
        h: "第三方注册与共享 iFC",
        p: [
          "**第三方注册**是用户注册成功后，S-CSCF 按 iFC 代为向 AS 发送的 REGISTER，用来让 AS 知道用户已在网；**共享 iFC** 是把大量用户共用的 iFC 预先配置在 S-CSCF、HSS 只下发编号的做法。",
          "第三方注册依赖 iFC 也可以匹配 **REGISTER**：用户注册成功后，S-CSCF 对匹配 Method 为 REGISTER 的 iFC，以自己的名义向 AS 发送一个 **第三方 REGISTER**（From 是 S-CSCF 或用户、To 是用户 IMPU，Contact 是 S-CSCF），AS 由此得知该用户已注册（流程见 3.2）。"
        ],
        table: {
          head: ["机制", "作用", "备注"],
          rows: [
            ["第三方注册", "通知 AS 用户注册状态，AS 可借机经 Sh 拉取用户数据、建立业务状态", "可选择把原始 REGISTER 或 200 OK 内容一并带给 AS（规范中有相应机制）"],
            ["注销的第三方通知", "用户注销时 S-CSCF 同样发 Expires 为 0 的第三方 REGISTER", "AS 据此清理状态"],
            ["共享 iFC（Shared iFC）", "大量用户共用的 iFC 集合预先配置在 S-CSCF，HSS 只下发集合编号", "减少 SAA 中的数据量，便于统一修改"]
          ]
        },
        tip: "用户能注册但补充业务异常时，可以看注册后是否有发往 TAS 的第三方 REGISTER 及其 200 OK；TAS 没收到第三方注册，常常意味着 TAS 不认为用户在网。"
      },
      {
        h: "一个示例：主叫与被叫各自触发 TAS",
        p: [
          "设示例用户 A（sip:+8613800000001@ims.mnc000.mcc460.3gppnetwork.org）呼叫用户 B，两人都签约了 TAS 业务。下表为示例配置与触发结果："
        ],
        table: {
          head: ["iFC（示例）", "条件", "目标", "在本次呼叫中"],
          rows: [
            ["A 的 iFC，Priority 0", "Method = REGISTER", "TAS1，SESSION_CONTINUED", "A 注册时触发第三方注册"],
            ["A 的 iFC，Priority 10", "Method = INVITE 且 SessionCase = Originating", "TAS1，SESSION_CONTINUED", "A 的 S-CSCF 把 INVITE 绕到 TAS1，执行主叫号码显示等主叫业务"],
            ["B 的 iFC，Priority 10", "Method = INVITE 且 SessionCase = Terminating_Registered", "TAS2，SESSION_CONTINUED", "B 的 S-CSCF 把 INVITE 绕到 TAS2，执行呼叫等待、无条件前转等被叫业务"],
            ["B 的 iFC，Priority 20", "SessionCase = Terminating_Unregistered", "TAS2", "若 B 未注册，由 TAS2 执行未注册前转（如转语音信箱）"]
          ]
        },
        after: ["这样一次 A 呼 B，信令会依次经过 A 的 S-CSCF → TAS1 → A 的 S-CSCF → B 的 I-CSCF → B 的 S-CSCF → TAS2 → B 的 S-CSCF → B 的 P-CSCF → B。完整呼叫流程见 4.1。"]
      }
    ]
  },

  // ───────────── 2.4 互通网元：MGCF / IM-MGW / BGCF / MRF ─────────────
  "ims-mgw": {
    sections: [
      {
        h: "为什么需要互通网元？",
        p: [
          "**互通网元**（BGCF、MGCF、IM-MGW）让 IMS 能与电路域 / PSTN 通话，分别解决出局选路、信令翻译和媒体转换；放音、会议等媒体处理则由 **MRF** 承担。",
          "IMS 用户并不只打给 IMS 用户：固定电话、尚未迁移到 IMS 的 2G/3G 用户、其他运营商的电路域网络都还在。IMS 是 SIP + RTP 的世界，电路域是 ISUP / BICC 信令 + TDM 或分组化的电路承载，两边要能通话，就需要一组**互通网元**分别解决“往哪出局”“信令怎么翻译”“媒体怎么转换”三个问题。另外，放音、会议这类需要处理媒体流的功能，由 **MRF** 承担。"
        ],
        table: {
          head: ["网元", "一句话定位", "信令 / 媒体"],
          rows: [
            ["BGCF（Breakout Gateway Control Function）", "决定在哪里出局到 CS / PSTN", "纯信令（SIP）"],
            ["MGCF（Media Gateway Control Function）", "SIP 与 ISUP / BICC 双向翻译，并控制 IM-MGW", "纯信令"],
            ["IM-MGW（IMS Media Gateway）", "RTP 与 TDM / CS 承载之间转换，必要时编解码转换", "纯媒体"],
            ["MRFC（Media Resource Function Controller）", "接收 SIP 指令，控制媒体资源", "信令"],
            ["MRFP（Media Resource Function Processor）", "放音、混音、收号等媒体处理", "媒体"]
          ]
        }
      },
      {
        h: "BGCF：出局选路",
        p: [
          "**BGCF（出局网关控制功能）** 决定 IMS 呼叫在哪里出局到电路域：S-CSCF 经 Mi 接口把需要出局的请求交给它，它选择本网的 MGCF，或转交其他网络的 BGCF。",
          "S-CSCF 对被叫做号码分析（Tel URI 常先查 ENUM），如果发现被叫不是 IMS 用户、需要出局到电路域，就把请求通过 **Mi** 接口交给 BGCF。BGCF 的决策只有两种："
        ],
        list: [
          "**在本网出局**：选择本网一个合适的 MGCF（经 **Mj** 接口），一般按被叫号码所属地区、互通关口位置选择离对端最近的出局点。",
          "**交给别的网络出局**：把请求转给另一个 IMS 网络的 BGCF（经 **Mk** 接口），由对方网络就近出局。"
        ],
        table: {
          head: ["接口", "两端", "协议"],
          rows: [
            ["Mi", "S-CSCF – BGCF", "SIP"],
            ["Mj", "BGCF – MGCF", "SIP"],
            ["Mk", "BGCF – 其他网络的 BGCF（通常经 IBCF）", "SIP"],
            ["Mg", "MGCF – CSCF（入局方向：CS 呼 IMS）", "SIP"]
          ]
        },
        tip: "“打本地固话正常、打外地固话失败”这类问题，通常是 BGCF 的出局路由数据（号段 → MGCF / 关口）问题，而不是 MGCF 或终端问题。"
      },
      {
        h: "MGCF 与 IM-MGW：控制与承载分离",
        p: [
          "MGCF 与 IM-MGW 是一对典型的“控制与承载分离”组合，它们之间是 **Mn** 接口，使用 **H.248** 协议（TS 29.332）：MGCF 告诉 IM-MGW“建立一个上下文，一侧是 RTP 端点（IP、端口、编解码），另一侧是某条电路”，IM-MGW 执行媒体转换。"
        ],
        table: {
          head: ["对比项", "MGCF", "IM-MGW"],
          rows: [
            ["处理对象", "信令：SIP ↔ ISUP / BICC（也可能是 SIP-I）", "媒体：RTP ↔ TDM 时隙 / Nb 等 CS 承载"],
            ["IMS 侧接口", "Mg（与 CSCF）、Mj（与 BGCF）", "Mb（IP 媒体）"],
            ["CS 侧", "与 MSC Server / PSTN 交换机之间的 ISUP / BICC", "与 CS 媒体网关或交换机之间的承载"],
            ["附加能力", "SDP 能力与 CS 承载能力的映射、号码格式转换", "编解码转换（如 AMR-WB ↔ G.711）、回声消除、DTMF 转换"]
          ]
        },
        after: [
          "信令映射以 TS 29.163 为准。直观例子：IMS 侧 INVITE 映射为 ISUP 的 IAM，ISUP 的 ACM / ANM 映射为 SIP 的 180 / 200，ISUP REL 与 SIP BYE 相互映射。释放原因也要映射，例如 ISUP 原因值 17（用户忙）对应 SIP 486 Busy Here，原因值 1（空号）对应 404 Not Found。"
        ]
      },
      {
        h: "入局与出局两个方向",
        p: [
          "IMS 与电路域互通分出局和入局两个方向：出局经 S-CSCF、BGCF 到 MGCF 向 CS 发 IAM，入局由 MGCF 把 IAM 转成 INVITE 送往 I-CSCF，且入局时 MGCF 要自行生成 SDP Offer。"
        ],
        steps: [
          "出局（IMS → CS）：UE 发 INVITE → 主叫 S-CSCF 执行主叫业务后判定需出局 → BGCF 选择 MGCF → MGCF 经 H.248 在 IM-MGW 上分配资源，并向 CS 发 IAM → CS 回 ACM、ANM → MGCF 回 180、200 → 媒体经 IM-MGW 转换。",
          "入局（CS → IMS）：CS 交换机向 MGCF 发 IAM → MGCF 生成 INVITE，经 Mg 送给本网 I-CSCF（若被叫号码属本网 IMS 用户）→ I-CSCF 查 HSS（LIR）找到被叫 S-CSCF → 按正常被叫流程到达 UE。",
          "入局方向的特别之处：CS 侧没有 SDP，MGCF 要根据 IM-MGW 能力自己生成 SDP Offer，并按 precondition 等 IMS 规则（见 1.4）与被叫 UE 协商。"
        ],
        tip: "互通呼叫的单通、无声问题，首先看 MGCF 下发给 IM-MGW 的 H.248 命令里 RTP 端点地址和编解码是否与 SDP 一致，再看 IM-MGW 的编解码转换是否成功。与 CS / PSTN 互通的更多细节见 5.2。"
      },
      {
        h: "MRF：放音、会议与收号",
        p: [
          "**MRF（媒体资源功能）** 为 IMS 提供放音、多方会议混音、DTMF 收号等媒体处理，由负责控制的 MRFC 和负责媒体处理的 MRFP 组成。",
          "MRFC 与 MRFP 之间是 **Mp** 接口（H.248）。上层通过 SIP 指挥 MRFC：S-CSCF 经 **Mr** 接口、AS 经 **Mr'** 接口（也可通过 MRB 间接分配，接口名因版本而异）。"
        ],
        table: {
          head: ["用途", "谁发起", "MRF 做什么"],
          rows: [
            ["放音（通知音、提示音）", "TAS / S-CSCF", "按指令播放录音，如“您拨打的号码是空号”类提示（具体内容由运营商定制）"],
            ["多方会议", "会议 AS", "为每个参与方分配端点，在 MRFP 上混音"],
            ["收号（DTMF）", "IVR 类 AS", "检测用户按键并上报"],
            ["编解码转换、录音等", "AS", "因厂家能力而异"]
          ]
        },
        after: ["**MRB（Media Resource Broker）** 用于在多台 MRF 之间分配资源，AS 不必直接管理每台 MRF。三方通话 / 会议的完整流程见 4.4。"]
      },
      {
        h: "现网定位小结",
        table: {
          head: ["现象", "先看哪个网元", "关注点"],
          rows: [
            ["拨固话 / 他网号码立即失败", "S-CSCF → BGCF", "号码分析与 ENUM 结果、BGCF 出局路由"],
            ["拨固话有回铃但接通后无声", "MGCF / IM-MGW", "H.248 端点、编解码转换、媒体地址"],
            ["固话打 VoLTE 用户失败", "MGCF → I-CSCF", "入局 INVITE 是否到达 I-CSCF、LIR 结果"],
            ["提示音不播放或播错", "TAS → MRF", "放音指令与资源分配"]
          ]
        },
        p: ["互通网元把 IMS 和“旧世界”连起来，是 IMS 呼叫中最容易出现编解码不匹配、信令映射不一致的地方。分析时始终记住：BGCF 只管选路，MGCF 只管信令翻译，IM-MGW 只管媒体。"]
      }
    ]
  },

  // ───────────── 2.5 SBC、IBCF 与 ATCF / ATGW ─────────────
  "ims-sbc": {
    sections: [
      {
        h: "“SBC”到底是什么？",
        p: [
          "**SBC（Session Border Controller，会话边界控制器）** 是业界对“守在网络边界、同时处理信令和媒体”的一类设备的叫法，3GPP 规范里并没有一个叫 SBC 的网元。现网 SBC 通常是把几个标准功能合在一台设备上："
        ],
        table: {
          head: ["SBC 类型", "对应的 3GPP 功能（信令面）", "对应的 3GPP 功能（媒体面）", "两者之间"],
          rows: [
            ["接入 SBC（A-SBC）", "P-CSCF + IMS-ALG", "IMS-AGW（IMS Access Gateway）", "Iq 接口（H.248，TS 23.334）"],
            ["互通 SBC（I-SBC）", "IBCF（Interconnection Border Control Function）", "TrGW（Transition Gateway）", "Ix 接口（H.248）"],
            ["合设的 eSRVCC 锚点", "ATCF", "ATGW", "与上面的接入 SBC 共用控制方式（因厂家而异）"]
          ]
        },
        tip: "看到“SBC”时先问一句：它是接入侧还是互通侧？接入侧面对用户终端，互通侧面对其他运营商或其他 IMS 网络，两者关注的问题差别很大。"
      },
      {
        h: "接入 SBC 的核心功能",
        p: [
          "**接入 SBC** 面对成千上万的终端和不可信的接入网，核心功能是 NAT 穿越、媒体锚定、拓扑隐藏、安全防护、QoS 策略和信令规整。",
          "各项功能的做法和解决的问题如下："
        ],
        table: {
          head: ["功能", "做法", "解决的问题"],
          rows: [
            ["NAT 穿越", "根据报文实际源地址回送信令和媒体，维持 NAT 绑定（VoWiFi 等场景尤为重要）", "终端在 NAT 后，SIP / SDP 里写的私网地址外部不可达"],
            ["媒体锚定", "把 SDP 中的 c= / m= 地址替换为 IMS-AGW 的地址，媒体经网关中转", "隐藏内部地址、可控带宽、统计质量、支持合法监听"],
            ["拓扑隐藏", "删除或改写暴露内部节点的头域（Via、Record-Route 等）", "防止外部得知核心网结构"],
            ["安全防护", "IPsec / TLS 终结、信令速率限制、畸形报文过滤、黑白名单", "防 DoS、防注册风暴、防攻击"],
            ["QoS 与策略", "与 PCRF / PCF 配合做资源授权（P-CSCF 功能）", "保证语音承载"],
            ["信令规整", "修正不同终端的 SIP 实现差异", "终端兼容性"]
          ]
        },
        after: ["由于接入 SBC 承载了所有用户的注册和 IPsec，它是 IMS 中最容易受“注册风暴”冲击的节点：大面积断网恢复后大量终端同时重新注册，SBC 需要做过载控制，常见做法是返回 503 并带 Retry-After 让终端错峰重试。"]
      },
      {
        h: "IBCF / TrGW：网间的关口",
        p: [
          "**IBCF + TrGW** 是部署在 IMS 网间边界的信令与媒体关口，负责拓扑隐藏、信令过滤与适配、IPv4 / IPv6 互通和可选的编解码转换（TS 29.165）。",
          "两个 IMS 网络（不同运营商之间，或同一运营商不同区域之间）互通，或者 IMS 与外部 SIP 网络对接时，边界上部署 **IBCF + TrGW**。网间互通规范见 TS 29.165（Inter-IMS NNI）。"
        ],
        list: [
          "**拓扑隐藏**：对外只暴露 IBCF 的地址，隐藏本网 CSCF 的名称和数量（规范早期把这项功能叫 THIG）。",
          "**信令过滤与适配**：删除不应出网的头域（如本网的计费关联信息按协议处理）、对 P-Asserted-Identity 等信任域头域按对端是否可信决定保留或删除。",
          "**IPv4 / IPv6 互通**：TrGW 完成媒体面的地址族转换。",
          "**编解码转换（可选）**：两网支持的编解码不同时，由 TrGW 转码。",
          "**网间结算相关的记录**与流量控制。"
        ],
        table: {
          head: ["对比", "接入 SBC", "互通 SBC"],
          rows: [
            ["面对谁", "用户终端", "其他网络的 IBCF / SBC"],
            ["规模特征", "海量连接、IPsec、NAT", "连接数少，单连接话务量大"],
            ["信任关系", "终端不可信", "依据双方协议决定是否信任"],
            ["典型问题", "注册风暴、终端兼容", "头域不兼容、编解码不匹配、网间路由"]
          ]
        }
      },
      {
        h: "ATCF / ATGW：为 eSRVCC 而生",
        p: [
          "**ATCF 与 ATGW** 是 R10 eSRVCC（TS 23.237）在服务网引入的信令锚点与媒体锚点，切换时在本地把媒体从 LTE 侧转到 CS 侧，不必绕回归属网。",
          "R8 SRVCC 的会话锚点在归属网的 SCC AS，切换时要把信令绕回归属网并更新远端的媒体地址，语音中断较长。R10 的 **eSRVCC**（TS 23.237）在服务网引入 **ATCF（Access Transfer Control Function）** 与 **ATGW（Access Transfer Gateway）**，把锚点挪到用户附近。SRVCC 流程本身见 5.1，这里只讲这两个网元。"
        ],
        table: {
          head: ["要素", "说明"],
          rows: [
            ["位置", "服务网，通常与 P-CSCF / 接入 SBC 或 IBCF 合设（因厂家和组网而异）"],
            ["ATCF 何时介入", "UE 注册时，ATCF 位于注册路径上，决定是否为该用户锚定，并把 STN-SR（指向自己）等信息告诉 SCC AS / HSS 侧"],
            ["呼叫时", "ATCF 留在信令路径上，必要时让 ATGW 锚定媒体"],
            ["切换时", "MSC Server 用 STN-SR 向 ATCF 发起转移，ATCF 指示 ATGW 把媒体从 LTE 侧切到 MSC / CS 侧，远端用户无感"],
            ["与 SCC AS 的关系", "ATCF 完成本地切换后再通知 SCC AS 更新会话状态"]
          ]
        },
        after: ["关键标识：**STN-SR**（会话转移号码）在 eSRVCC 中指向 ATCF；**C-MSISDN** 用于关联用户；**ATU-STI**（接入转移更新的会话转移标识）用于 ATCF 通知 SCC AS。"],
        tip: "eSRVCC 切换后单通或无声，除无线侧原因外，要检查 ATGW 是否真的锚定了媒体（看注册与呼叫阶段 SDP 是否被 ATGW 地址替换），以及 STN-SR 配置是否指向正确的 ATCF。"
      },
      {
        h: "怎么从 SDP 判断边界网元做了什么？",
        p: [
          "判断一个边界节点有没有做媒体锚定，最直接的办法是对比它两侧的 SDP。下面是一个示例（地址均为文档示例地址）："
        ],
        table: {
          head: ["位置", "c= 行（示例）", "m= 行（示例）", "说明"],
          rows: [
            ["UE 发出的 INVITE", "c=IN IP6 2001:db8:10::1", "m=audio 49152 RTP/AVP 116 107 97", "终端自己的地址和端口"],
            ["接入 SBC 送往核心网", "c=IN IP6 2001:db8:20::5", "m=audio 30000 RTP/AVP 116 107 97", "已替换为 IMS-AGW 的地址，媒体被锚定"],
            ["互通 SBC 送往对端网络", "c=IN IP4 192.0.2.10", "m=audio 40000 RTP/AVP 116 107 97", "TrGW 地址，同时完成 IPv6 → IPv4 转换"]
          ]
        },
        after: ["如果 SDP 经过某节点后地址不变，就说明该节点只处理信令、不在媒体路径上。端到端的媒体路径应是 UE → IMS-AGW →（核心网内）→ TrGW → 对端，单通问题要逐段确认每一跳的地址端口。"]
      }
    ]
  }
});
