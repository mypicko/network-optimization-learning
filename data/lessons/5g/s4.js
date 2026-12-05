// 5G 路径 · 阶段 4 5G 核心网：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["5g"] = window.LESSONS["5g"] || {};

Object.assign(window.LESSONS["5g"], {
  // ───────────── 4.1 服务化架构与网元 ─────────────
  "s4-sba": {
    sections: [
      {
        h: "5GC 的设计原则",
        list: [
          "**控制面与用户面彻底分离**：SMF 管控制，UPF 管转发，UPF 可以灵活下沉。",
          "**服务化**：网元功能做成服务，通过统一的 API 互相调用。",
          "**网元功能解耦**：移动性（AMF）和会话（SMF）分开；鉴权（AUSF）和数据（UDM）分开。",
          "**无状态化**：业务逻辑与数据存储分离，数据集中存在 UDR / UDSF，网元故障时容易接管。",
          "**接入无关**：同一个核心网同时支持 5G 无线接入和非 3GPP 接入（如 Wi-Fi，经 N3IWF）。",
          "**原生支持网络切片和边缘计算**。"
        ]
      },
      {
        h: "网元功能",
        table: {
          head: ["网元", "主要功能"],
          rows: [
            ["AMF", "注册管理、连接管理、移动性管理、NAS 信令终结与加密、接入鉴权中的 SEAF 角色、为 SMS 和定位等转发消息"],
            ["SMF", "PDU 会话建立 / 修改 / 释放、IP 地址分配、UPF 选择与控制（N4）、下行数据到达通知、计费数据收集"],
            ["UPF", "数据包路由转发、QoS 执行、用量上报、下行数据缓存、作为移动性锚点"],
            ["AUSF", "执行 5G-AKA / EAP-AKA' 鉴权"],
            ["UDM", "签约数据管理、生成鉴权向量（ARPF）、SUCI 解密（SIDF）、记录服务终端的 AMF"],
            ["UDR", "统一数据存储：签约数据、策略数据、开放数据"],
            ["PCF", "统一策略框架：会话策略（QoS、计费）、接入和移动性策略、终端路由策略（URSP）"],
            ["NRF", "网元注册、服务发现、为服务调用颁发访问令牌"],
            ["NSSF", "网络切片选择"],
            ["NEF", "向外部应用安全地开放网络能力"],
            ["SCP（R16）", "服务通信代理，网元之间间接通信、负载均衡"],
            ["NWDAF", "网络数据分析，为其他网元提供分析结果"],
            ["CHF", "融合计费"]
          ]
        }
      },
      {
        h: "两种表示法与主要接口",
        p: ["5GC 架构有两种画法：**服务化表示**（控制面网元都挂在一条服务总线上，接口名为 Namf、Nsmf 等）和**参考点表示**（网元之间两两连线，接口名为 N1、N2 等）。用户面和终端、基站相关的接口仍是点对点的。"],
        table: {
          head: ["参考点", "连接", "协议"],
          rows: [
            ["N1", "UE ↔ AMF", "NAS（5GMM / 5GSM）"],
            ["N2", "gNB ↔ AMF", "NGAP"],
            ["N3", "gNB ↔ UPF", "GTP-U"],
            ["N4", "SMF ↔ UPF", "PFCP"],
            ["N6", "UPF ↔ 数据网络", "IP"],
            ["N9", "UPF ↔ UPF", "GTP-U"],
            ["N11", "AMF ↔ SMF", "SBI"],
            ["N8 / N10", "AMF / SMF ↔ UDM", "SBI"],
            ["N12", "AMF ↔ AUSF", "SBI"],
            ["N7", "SMF ↔ PCF", "SBI"],
            ["N22", "AMF ↔ NSSF", "SBI"],
            ["N26", "AMF ↔ MME", "GTPv2-C（4G/5G 互操作）"]
          ]
        }
      },
      {
        h: "服务化接口是怎么工作的",
        p: [
          "每个网元对外提供若干**服务**，命名规则是“N + 网元名 + _ + 服务名”，例如 Namf_Communication、Nsmf_PDUSession、Nudm_SDM（签约数据管理）、Nudm_UECM（终端上下文管理）、Nausf_UEAuthentication、Npcf_SMPolicyControl、Nnrf_NFDiscovery。",
          "接口基于 **HTTP/2 + JSON**，用 RESTful 风格（资源 + GET/POST/PUT/PATCH/DELETE），接口定义用 OpenAPI 描述，见 TS 29.5xx 系列。网元之间用 TLS 保护，用 NRF 签发的 OAuth2 令牌鉴权。",
          "服务调用有两种模式：**请求 / 响应**（消费者发 HTTP 请求，生产者回结果，如 SMF 向 UDM 取签约数据）和**订阅 / 通知**（消费者先订阅某类事件，事件发生时生产者主动回调，如 AMF 订阅 UDM 的签约变更，签约一改 UDM 就推送通知）。提供服务的一方叫**生产者（Producer）**，调用方叫**消费者（Consumer）**，同一个网元在不同流程里可以兼任两种角色。"
        ],
        flow: `sequenceDiagram
    participant SMF
    participant NRF
    participant UDM
    SMF->>NRF: 启动时注册（Nnrf_NFManagement，上报自己提供的服务）
    UDM->>NRF: 启动时注册
    SMF->>NRF: 需要签约数据时发现 UDM（Nnrf_NFDiscovery）
    NRF-->>SMF: 返回可用 UDM 实例列表
    SMF->>UDM: 直接调用 Nudm_SDM_Get`
      },
      {
        h: "4G/5G 融合组网",
        p: [
          "现网的 5GC 普遍与 EPC 融合部署：**SMF + PGW-C、UPF + PGW-U、UDM + HSS、PCF + PCRF** 做成合一网元，终端在 4G 和 5G 之间移动时 IP 地址保持不变。AMF 与 MME 之间通过 N26 接口传递终端上下文，支持系统间切换。"
        ],
        tip: "学核心网最好的方法是动手：用 Open5GS 或 free5GC 搭一套实验网，看每个网元的日志和 SBI 抓包，比读规范直观得多。"
      },
      {
        h: "SBA 与传统点对点接口有什么不同",
        p: [
          "4G EPC 的接口是“一对一定制”的：MME 和 HSS 之间用 Diameter（S6a），MME 和 SGW 之间用 GTPv2-C（S11），每个接口有自己的协议和状态机，新增一个网元往往要和多个老网元逐一对接、联调（EPC 网元与接口见 LTE 路线 4.1）。5GC 把控制面统一成服务化接口，网元只要“会说 HTTP/2”，按 OpenAPI 定义调用别人的服务即可。"
        ],
        table: {
          head: ["对比项", "4G 点对点接口", "5G 服务化接口"],
          rows: [
            ["协议", "Diameter、GTPv2-C 等，接口各不相同", "统一 HTTP/2 + JSON，底层 TCP，通常加 TLS"],
            ["寻址", "静态配置对端地址，或靠 DNS 解析", "向 NRF 动态发现，可按切片、DNN、位置等条件筛选"],
            ["扩展新功能", "新增接口，逐一对接", "新网元注册到 NRF 后即可被发现和调用"],
            ["复用", "一个接口只服务一对网元", "一个服务可被任何获得授权的消费者调用"],
            ["容灾", "主备倒换多靠静态配置", "同一 NF Set 内的实例可互相接管，配合无状态化"],
            ["工具链", "专用协议栈与解码器", "通用 Web 技术，便于云原生部署、灰度升级和自动化测试"]
          ]
        },
        after: ["代价也很明显：HTTP/2 + JSON 的报文比二进制编码的 Diameter / GTP 更大，解析开销更高；调用链变长后，一次注册可能涉及十几次 SBI 交互，任何一跳超时都会拖慢整个流程。所以现网非常重视 SBI 的时延监控以及超时、重试和过载控制策略。"]
      },
      {
        h: "NRF：服务注册、发现与授权",
        steps: [
          "**注册**：网元启动后调用 Nnrf_NFManagement_NFRegister，上报自己的 **NFProfile**——NF 类型、实例 ID、IP 地址或 FQDN、支持的服务列表、所服务的切片（S-NSSAI）和 DNN、容量与负荷、优先级等。",
          "**心跳**：注册后按 NRF 规定的周期发送心跳（NFUpdate），NRF 长时间收不到心跳就把该实例标记为不可用，之后的发现结果不再返回它。",
          "**发现**：消费者调用 Nnrf_NFDiscovery，带上目标 NF 类型和筛选条件（如“支持某个 S-NSSAI 和 DNN 的 SMF”），NRF 返回符合条件的实例列表，消费者按优先级、容量和负荷挑选。发现结果可以缓存，有效期由 NRF 给出。",
          "**授权**：启用 OAuth2 时，消费者先向 NRF 申请访问令牌（Nnrf_AccessToken），调用生产者时把令牌放在 HTTP 头里，生产者校验通过才提供服务。",
          "**状态订阅**：消费者还可以订阅 NRF 的 NF 状态通知，某个实例上线、下线或负荷变化时及时得知，不用反复查询。"
        ],
        after: ["**间接通信（R16 起）**：网元也可以不自己去发现，而是把请求交给 SCP，由 SCP 代为发现、挑选实例并转发，适合网元数量多、需要统一做负载均衡和流量控制的大网。直接通信和间接通信可以在同一张网里并存。"]
      },
      {
        h: "现网怎么看：SBI 排障思路",
        list: [
          "**看 HTTP 状态码和 ProblemDetails**：SBI 用标准 HTTP 状态码表达结果，如 201 创建成功、204 成功无内容、400 参数错误、403 被拒绝、404 资源不存在（如上下文已被删除）、503 服务不可用、504 网关超时。出错时响应体里一般带 ProblemDetails，其中的 cause 字段给出具体原因，比状态码更有价值。",
          "**抓包要解密**：SBI 通常走 TLS，直接抓到的是密文；实验网可以关闭 TLS，或导出会话密钥后再用 Wireshark 解码。HTTP/2 的头部压缩依赖连接上下文，最好从连接建立时开始抓。",
          "**发现失败**：消费者找不到生产者，常见原因是生产者注册不成功、NFProfile 里的切片或 DNN 与查询条件不一致、心跳中断被 NRF 摘除。先到 NRF 上查注册实例列表。",
          "**偶发超时**：某个实例过载或网络抖动时，SBI 请求超时会让上层流程失败，例如注册卡在获取签约这一步。结合各网元的 SBI 成功率、时延指标和重试配置定位。",
          "**4G 对照记忆**：AMF 约等于 MME 的移动性部分；SMF 约等于 MME 的会话部分加 SGW-C / PGW-C；UPF 约等于 SGW-U / PGW-U；UDM + AUSF 约等于 HSS；PCF 约等于 PCRF。"
        ],
        tip: "画 5GC 架构图时，先画用户面主线（UE—gNB—UPF—数据网络），再画控制面服务总线，最后标出 N1、N2、N4 这几根不走 SBI 的连线，结构会清楚很多。"
      }
    ]
  },

  // ───────────── 4.2 注册流程 ─────────────
  "s4-registration": {
    sections: [
      {
        h: "注册的类型",
        table: {
          head: ["类型", "什么时候发生"],
          rows: [
            ["初始注册", "开机、或从未注册状态接入"],
            ["移动性注册更新", "移动到 TAI 列表以外的跟踪区；终端能力或参数变化"],
            ["周期性注册更新", "周期定时器 T3512 到期，让网络知道终端还在"],
            ["紧急注册", "仅为紧急呼叫接入"]
          ]
        },
        after: [
          "注册类型写在 Registration Request 的 **5GS registration type** 字段里。后续版本还增加了一些特定场景的类型，如 R17 的 SNPN 入网（onboarding）注册、灾难漫游注册，学习时先掌握上表四种即可。",
          "周期注册定时器 T3512 的取值由网络在 Registration Accept 中下发，终端回到空闲态后开始计时。如果网络在约定时间内收不到周期注册，会先把终端视为不可达（移动可达定时器到期），再经过一段时间做隐式注销，释放该终端的上下文。"
        ]
      },
      {
        h: "终端的身份标识",
        table: {
          head: ["标识", "含义", "用途"],
          rows: [
            ["SUPI", "用户永久标识，通常是 IMSI", "核心网内部识别用户，不在空口明文传"],
            ["SUCI", "加密后的 SUPI", "首次注册等需要表明身份的场合"],
            ["5G-GUTI", "GUAMI（标识 AMF）+ 5G-TMSI", "AMF 分配的临时身份，注册后代替 SUPI 使用"],
            ["5G-S-TMSI", "5G-GUTI 的缩短形式", "寻呼、RRC 建立"],
            ["PEI", "终端设备标识，如 IMEI", "设备识别"]
          ]
        },
        after: [
          "**SUCI 的组成**：SUPI 类型 + 归属网络标识（MCC、MNC）+ 路由指示（Routing Indicator，帮助找到正确的 AUSF / UDM）+ 保护方案标识 + 归属网络公钥标识 + 加密后的输出。MCC、MNC 和路由指示必须明文，否则拜访网络不知道该把鉴权请求送到哪里。",
          "**5G-GUTI 的组成**：GUAMI = MCC + MNC + AMF Region ID + AMF Set ID + AMF Pointer，再加 32 位的 5G-TMSI。5G-S-TMSI 去掉了 MCC、MNC 和 AMF Region ID，只保留 AMF Set ID + AMF Pointer + 5G-TMSI，更短，适合在空口频繁使用。",
          "**终端带哪种身份**：有有效的 5G-GUTI 就优先带 5G-GUTI；没有（如新卡第一次开机）才带 SUCI；从 4G 移动过来时，可以带由 4G GUTI 映射而成的 5G-GUTI，新 AMF 据此找到 MME 取上下文。"
        ]
      },
      {
        h: "初始注册流程",
        flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant AUSF
    participant UDM
    participant PCF
    UE->>gNB: RRC 建立，RRCSetupComplete 携带 Registration Request
    gNB->>AMF: NGAP Initial UE Message（基站选择 AMF）
    AMF->>AUSF: Nausf_UEAuthentication（SUCI）
    AUSF->>UDM: Nudm_UEAuthentication_Get（解密 SUCI，生成鉴权向量）
    AMF->>UE: Authentication Request / Response
    AMF->>UE: NAS Security Mode Command / Complete
    AMF->>UDM: Nudm_UECM_Registration（登记服务 AMF）
    AMF->>UDM: Nudm_SDM_Get / Subscribe（获取签约）
    AMF->>PCF: 建立接入和移动性策略
    AMF->>gNB: Initial Context Setup（含 Registration Accept 与接入层密钥）
    gNB->>UE: 接入层安全模式、RRC 重配置
    UE->>AMF: Registration Complete`
      },
      {
        h: "流程中的关键点",
        list: [
          "**Registration Request** 携带：注册类型、身份（SUCI 或 5G-GUTI）、请求的切片（Requested NSSAI）、终端核心网能力、是否有待发数据等。",
          "如果终端带的是旧 AMF 分配的 5G-GUTI，新 AMF 会先向旧 AMF 取上下文（Namf_Communication_UEContextTransfer），取不到再发 Identity Request 要 SUCI。",
          "**鉴权与安全**：先鉴权确认身份，再用 NAS 安全模式命令激活 NAS 加密和完整性保护，之后的 NAS 消息都受保护（详见 4.6）。",
          "**Registration Accept** 下发：新的 5G-GUTI、**TAI 列表**（在这些跟踪区内移动不用更新）、允许的切片（Allowed NSSAI）、周期注册定时器、网络能力（如是否支持 IMS 语音）。",
          "**注册与会话是分开的**：注册完成只代表“入网”，还没有 IP 地址。上网要再建立 PDU 会话（见 4.3）。"
        ]
      },
      {
        h: "注册被拒：常见原因值",
        table: {
          head: ["5GMM 原因值", "含义", "常见场景"],
          rows: [
            ["#3", "非法终端", "鉴权失败、卡被列入黑名单"],
            ["#7", "不允许使用 5GS 业务", "未开通 5G 签约"],
            ["#11", "不允许接入该 PLMN", "漫游限制"],
            ["#12", "不允许接入该跟踪区", "区域限制"],
            ["#15", "该跟踪区内没有合适的小区", "终端应尝试其他跟踪区"],
            ["#27", "不允许 N1 模式", "终端应回到 4G"],
            ["#62", "没有可用的网络切片", "请求的切片都不被允许"]
          ]
        },
        tip: "终端开机显示 5G 却上不了网，先看注册是否成功、拒绝原因值是什么，再看 PDU 会话是否建立成功——这是定界的第一步。"
      },
      {
        h: "AMF 选择与 UE 上下文",
        p: [
          "基站收到 RRCSetupComplete 后，要决定把 NAS 消息交给哪个 AMF。如果终端在 RRC 中带了 5G-S-TMSI 或 GUAMI，基站据此找回原来的 AMF（同一 AMF Set 内的实例都能接管）；否则按终端请求的切片和本地配置选一个 AMF。AMF 收到后若发现自己不支持终端需要的切片，可以借助 NSSF 找到合适的 AMF，再做 **AMF 重定向**。",
          "注册成功后，AMF 为终端维护一份 **UE 上下文**：SUPI、5G-GUTI、安全上下文（KAMF、NAS 计数、选定算法）、TAI 列表、允许 NSSAI、签约摘要、接入和移动性策略、已建立的 PDU 会话及对应的 SMF 等。寻呼、服务请求、切换、会话建立都以它为基础。"
        ],
        table: {
          head: ["状态维度", "取值", "含义"],
          rows: [
            ["注册管理 RM", "RM-DEREGISTERED / RM-REGISTERED", "网络是否认为终端已入网"],
            ["连接管理 CM", "CM-IDLE / CM-CONNECTED", "终端与 AMF 之间是否有 N1 信令连接"],
            ["RRC 状态", "RRC_IDLE / RRC_INACTIVE / RRC_CONNECTED", "空口连接状态；RRC_INACTIVE 时 CM 仍是 CONNECTED"]
          ]
        },
        after: ["对比 4G：EPS 用 EMM-DEREGISTERED / REGISTERED 和 ECM-IDLE / CONNECTED 两组状态，含义基本对应（见 LTE 路线 4.2、4.4）。5G 新增的 RRC_INACTIVE 让终端在省电的同时保留核心网连接，恢复数据传输更快。"]
      },
      {
        h: "注册更新与排障清单",
        list: [
          "**移动性注册更新**：终端移出 TAI 列表时发起，携带 5G-GUTI。如果新跟踪区由另一个 AMF 服务，新 AMF 要先从旧 AMF 取上下文，取到后可以不重新鉴权（是否重新鉴权由运营商策略决定），并通知相关 SMF 更新会话的用户面路径。",
          "**周期性注册更新**：只是告诉网络“我还在”，流程最短，一般不重新鉴权，也不重新取签约。",
          "**与 4G 的差异**：5G 把附着和 TAU 统一成“注册”一个过程，用注册类型区分；4G 是 Attach 和 TAU 两套消息（见 LTE 路线 4.2、4.4）。另外，4G 附着时会顺带建立默认承载，5G 注册时不建会话。",
          "**TAI 列表规划**：列表太小，终端一移动就要做注册更新，信令负荷高；列表太大，寻呼要在更多小区下发，寻呼负荷高。这是现网参数优化的经典权衡。",
          "**排障顺序**：RRC 建立是否成功 → Initial UE Message 是否送到 AMF → 鉴权是否通过（失败时区分 MAC 失败还是同步失败）→ NAS 安全模式是否完成 → 收到 Registration Accept 还是 Reject 及原因值 → Registration Complete 是否回来。"
        ],
        tip: "现网关注的注册类指标通常有：初始注册成功率、移动性注册更新成功率、鉴权成功率，以及按拒绝原因值的分布。某个原因值突然增多，往往指向签约批量配置错误或某个网元故障。"
      }
    ]
  },

  // ───────────── 4.3 PDU 会话建立 ─────────────
  "s4-pdu": {
    sections: [
      {
        h: "PDU 会话是什么",
        p: [
          "**PDU 会话**是终端与某个数据网络之间的一条逻辑连接，由 DNN（数据网络名）和 S-NSSAI（切片）确定。每个会话有自己的 IP 地址、锚点 UPF 和 QoS 配置。一个终端可以同时有多个会话（会话 ID 1–15），例如一个上网、一个 IMS。",
          "和 4G 对比：4G 附着时就会建立一条 PDN 连接和默认承载，实现“永远在线”；5G 的注册和会话是分开的，终端按需建立 PDU 会话。另外 5G 新增了以太网类型的会话，方便工业以太网等二层业务直接承载（4G 的 PDN 连接见 LTE 路线 4.2）。"
        ],
        table: {
          head: ["属性", "取值"],
          rows: [
            ["会话类型", "IPv4、IPv6、IPv4v6、以太网、非结构化"],
            ["DNN", "如互联网、ims、企业专网名称（相当于 4G 的 APN）"],
            ["S-NSSAI", "会话所属的切片"],
            ["SSC 模式", "1 / 2 / 3，决定移动时锚点是否保持"]
          ]
        }
      },
      {
        h: "建立流程逐步解读",
        steps: [
          "**终端发起**：NAS 消息 PDU Session Establishment Request（会话 ID、类型、DNN、S-NSSAI）。",
          "**AMF 选择 SMF**：按 DNN 和切片通过 NRF 发现合适的 SMF，调用 Nsmf_PDUSession_CreateSMContext。",
          "**SMF 获取签约**：从 UDM 取会话管理签约数据（允许的 DNN、默认 5QI、会话 AMBR 等）。",
          "**SMF 获取策略**：从 PCF 获取会话策略（Npcf_SMPolicyControl_Create）。",
          "**SMF 选择 UPF 并下发规则**：N4 会话建立，下发 PDR / FAR / QER / URR；UPF 分配上行隧道标识。",
          "**SMF 回应**：通过 AMF 的 N1N2MessageTransfer 同时下发两部分——给终端的 NAS 消息（会话建立接受：IP 地址、QoS 规则、会话 AMBR）和给基站的 N2 信息（QoS 配置、UPF 上行隧道地址）。",
          "**基站建立空口资源**：收到 PDU Session Resource Setup Request 后，用 RRC 重配置建立 DRB，并把 NAS 消息转给终端。",
          "**基站回应**：PDU Session Resource Setup Response，带上基站侧的下行隧道标识。",
          "**打通下行**：SMF 通过 N4 会话修改把下行隧道地址告诉 UPF。至此上下行用户面都打通了。"
        ]
      },
      {
        h: "PFCP 规则：SMF 如何指挥 UPF",
        table: {
          head: ["规则", "全称", "作用"],
          rows: [
            ["PDR", "包检测规则", "匹配报文：按隧道 TEID、终端 IP、业务数据流过滤器等识别属于哪条流"],
            ["FAR", "转发动作规则", "转发、丢弃、缓存；转发时加什么隧道头"],
            ["QER", "QoS 执行规则", "限速（MBR、GBR）、门控、标记 QFI"],
            ["URR", "用量上报规则", "统计流量和时长，用于计费和配额"],
            ["BAR", "缓存动作规则", "终端空闲时下行数据如何缓存"]
          ]
        },
        after: ["一个报文进入 UPF 后，先用 PDR 匹配，再按 PDR 关联的 FAR、QER、URR 处理。理解了这套规则，就理解了 UPF 的全部工作方式。"]
      },
      {
        h: "N3 上的用户面封装",
        p: [
          "N3 上传输的报文结构：外层 IP / UDP（端口 2152）/ GTP-U 头（含 **TEID**，标识隧道）/ PDU 会话容器扩展头（含 **QFI**）/ 终端的原始 IP 包。",
          "每个 PDU 会话在 N3 上有一对隧道：上行用 UPF 分配的 TEID，下行用基站分配的 TEID。"
        ]
      },
      {
        h: "SSC 模式与 UPF 部署",
        table: {
          head: ["SSC 模式", "移动时的行为", "适合"],
          rows: [
            ["1", "锚点 UPF 始终不变，IP 不变", "普通上网、语音，现网默认"],
            ["2", "先断后连：释放旧会话再建新会话，IP 变化", "对中断不敏感的业务"],
            ["3", "先连后断：先建新会话再释放旧的", "边缘计算，希望就近换锚点又不中断"]
          ]
        },
        after: ["UPF 可以级联：靠近基站的**中间 UPF（I-UPF）**通过 N9 连到会话锚点 UPF（PSA）。**上行分类器（UL CL）**能把特定目的地址的流量就近分流到本地 UPF，这就是边缘计算“本地分流”的实现方式。"],
        tip: "PDU 会话建立失败时，看 5GSM 原因值：如 #27 缺少或未知 DNN、#29 用户鉴权失败、#26 资源不足等，它会告诉你问题出在签约、策略还是资源。"
      },
      {
        h: "会话类型与地址分配",
        table: {
          head: ["会话类型", "地址怎么来", "说明"],
          rows: [
            ["IPv4", "SMF 从本地地址池分配（也可经 DHCP 或外部 AAA），在会话建立接受中下发", "最常见"],
            ["IPv6", "SMF 分配一个 /64 前缀，终端从路由器通告中拿到前缀后自己生成接口标识", "完整地址由终端自己组成"],
            ["IPv4v6", "同时分配 IPv4 地址和 IPv6 前缀", "双栈，现网常用"],
            ["以太网", "不分配 IP，UPF 按 MAC 地址转发", "工业以太网、5G LAN 类业务"],
            ["非结构化", "不分配地址，按点对点隧道透传", "物联网私有协议等"]
          ]
        },
        after: ["终端请求的类型与签约不完全匹配时，SMF 可以降级处理：例如终端请求 IPv4v6，而签约只允许 IPv4，会话就以 IPv4 建立，并在接受消息中带原因值告诉终端只允许 IPv4。终端看到“只有 v4 地址”时，先别急着怀疑网络故障，先查签约。"]
      },
      {
        h: "会话的修改、释放与空闲态",
        list: [
          "**修改**：可由终端发起（如申请特定 QoS），也可由网络发起（PCF 下发新的策略、UPF 侧发生变化），走 PDU Session Modification 流程，最常见的用途是增加或删除 QoS 流，例如 VoNR 通话时加一条 5QI 1 的流（见 4.4）。",
          "**释放**：终端主动释放、签约变更、DNN 被禁用或网络侧故障时，走 PDU Session Release 流程，SMF 删除 N4 会话，基站释放对应的空口资源。",
          "**空闲态时的会话**：终端进入空闲态后，用户面连接（N3 隧道和 DRB）被释放，但 PDU 会话本身和 IP 地址保留。下行数据到来时由 UPF（或 SMF）缓存并通知 SMF，SMF 请 AMF 寻呼终端，终端用 Service Request 恢复用户面。",
          "**4G 与 5G 之间移动**：在融合组网下，4G 的 PDN 连接可以映射成 5G 的 PDU 会话，反之亦然，前提是 SMF 与 PGW-C 合一，这样 IP 地址可以保持不变。"
        ]
      },
      {
        h: "建立失败怎么定界",
        table: {
          head: ["失败位置", "现象", "常见原因"],
          rows: [
            ["AMF 选择 SMF", "AMF 直接回拒或流程无下文", "请求的 DNN / S-NSSAI 不在允许范围；NRF 找不到支持该组合的 SMF"],
            ["SMF 取签约", "5GSM 拒绝，如原因值 #27", "UDM 中没有签约该 DNN，或 DNN 拼写不一致"],
            ["SMF 取策略", "建立失败或时延明显增大", "PCF 不可达或策略缺失；能否用本地策略兜底因厂家而异"],
            ["N4 会话建立", "SMF 回拒，原因多为资源不足", "UPF 不可达、地址池耗尽、UPF 选择配置错误"],
            ["基站资源建立", "PDU Session Resource Setup Response 带失败列表", "无线资源不足、不支持该切片或该 5QI"],
            ["终端侧", "收到接受却打不开网页", "终端 DNN 配置不对、IPv6 前缀未生效、DNS 不通"]
          ]
        },
        tip: "抓包时抓住两个锚点：N1 上的 PDU Session Establishment Request / Accept（或 Reject），以及 N4 上的 PFCP Session Establishment Request / Response。前者告诉你终端看到的结果，后者告诉你用户面到底建没建起来。"
      }
    ]
  },

  // ───────────── 4.4 QoS 模型 ─────────────
  "s4-qos": {
    sections: [
      {
        h: "QoS 流：5G QoS 的最小单位",
        p: [
          "一个 PDU 会话里可以有多条 **QoS 流**，每条用 **QFI** 标识。同一条 QoS 流内的所有数据享受相同的转发待遇。会话建立时总会有一条**默认 QoS 流**，之后可以按需增加。",
          "QoS 在三个地方执行："
        ],
        table: {
          head: ["位置", "依据", "作用"],
          rows: [
            ["终端", "QoS 规则（来自 SMF 的 NAS 消息）", "上行报文分类，打上 QFI"],
            ["UPF", "PDR / QER（来自 SMF 的 N4 规则）", "下行报文分类、打 QFI、限速"],
            ["基站", "QoS 配置（来自 SMF 经 AMF 的 N2 信息）", "把 QoS 流映射到 DRB，按 5QI 调度"]
          ]
        }
      },
      {
        h: "QoS 参数",
        list: [
          "**5QI**：标准化的 QoS 等级编号，对应一组特性（资源类型、优先级、时延预算、误包率）。",
          "**ARP**：分配与保留优先级。优先级 1–15（数值越小越优先），加上能否抢占别人、能否被别人抢占两个标志。资源紧张时决定谁能接入。",
          "**GFBR / MFBR**：GBR 流的保证速率和最大速率。",
          "**会话 AMBR / 终端 AMBR**：一个会话 / 一个终端所有 Non-GBR 流的总速率上限，常用于套餐限速。",
          "**通知控制**：GBR 流可以要求基站在保证速率无法满足时通知 SMF，再由 SMF 告知 PCF，上层业务（如语音）可据此调整编码速率等。",
          "**最大丢包率**：可为语音类 GBR 流分别指示上下行允许的最大丢包率，供基站决定调度和重传策略。"
        ]
      },
      {
        h: "常用标准 5QI",
        table: {
          head: ["5QI", "资源类型", "优先级", "时延预算", "误包率", "典型业务"],
          rows: [
            ["1", "GBR", "20", "100 ms", "10⁻²", "语音通话"],
            ["2", "GBR", "40", "150 ms", "10⁻³", "视频通话"],
            ["5", "Non-GBR", "10", "100 ms", "10⁻⁶", "IMS 信令"],
            ["6", "Non-GBR", "60", "300 ms", "10⁻⁶", "缓冲视频、TCP 业务"],
            ["7", "Non-GBR", "70", "100 ms", "10⁻³", "直播、互动游戏"],
            ["8 / 9", "Non-GBR", "80 / 90", "300 ms", "10⁻⁶", "普通上网（9 最常用作默认）"],
            ["82", "时延敏感 GBR", "19", "10 ms", "10⁻⁴", "离散自动化（工业控制）"]
          ]
        },
        after: ["1–9 的定义与 4G 的 QCI 一致，便于 4G/5G 互操作。时延敏感 GBR 是 5G 新增的资源类型，面向 URLLC，还额外规定了最大数据突发量。完整表格见 TS 23.501 表 5.7.4-1。"]
      },
      {
        h: "QoS 流是怎么建立的",
        list: [
          "**默认 QoS 流**：PDU 会话建立时根据签约的默认 5QI 和 ARP 建立，通常 5QI 9。",
          "**按策略建立**：PCF 根据业务（例如收到 IMS 发起的通话请求）向 SMF 下发 PCC 规则，SMF 发起 PDU 会话修改，增加一条 5QI 1 的 QoS 流，基站为它建立专门的 DRB。",
          "**反射式 QoS**：UPF 在下行包中标记“反射”指示，终端据此自动生成对应的上行规则，不需要额外信令，适合大量动态业务流。"
        ]
      },
      {
        h: "和 4G 的区别",
        table: {
          head: ["", "4G EPS 承载", "5G QoS 流"],
          rows: [
            ["粒度", "承载，端到端一一对应", "QoS 流，核心网与空口解耦"],
            ["空口映射", "一个 EPS 承载 = 一个无线承载", "多个 QoS 流可映射到一个 DRB，由基站决定"],
            ["新增业务", "要建新承载，信令多", "可用反射式 QoS，无需信令"]
          ]
        },
        tip: "现网绝大部分流量都在默认的 5QI 9 上；VoNR 用 5QI 1（语音）和 5QI 5（IMS 信令）；行业专网和差异化套餐通过不同的 5QI、ARP 和 AMBR 实现差异化保障。"
      },
      {
        h: "从 QoS 流到 DRB：SDAP 映射",
        p: [
          "基站侧的映射由 5G 新增的 **SDAP 层**完成：SDAP 位于 PDCP 之上，每个 PDU 会话对应一个 SDAP 实体，负责把 QoS 流映射到 DRB，并可在空口报文头中携带 QFI。哪些 QoS 流放进同一个 DRB 由基站决定，常见做法是特性相近的 Non-GBR 流合用一个 DRB，语音等 GBR 流单独占用一个 DRB。",
          "上行方向，终端先按 QoS 规则把报文分到 QoS 流，再按基站配置的映射关系放进 DRB。基站也可以用**反射式映射**：在下行 SDAP 头里置位，终端看到某个 QFI 出现在某个 DRB 上，就把同一 QFI 的上行包也放到这个 DRB，省去 RRC 配置信令。"
        ],
        table: {
          head: ["映射层次", "依据", "谁决定"],
          rows: [
            ["业务流 → QoS 流（上行）", "QoS 规则中的包过滤器", "SMF 通过 NAS 下发给终端"],
            ["业务流 → QoS 流（下行）", "PDR 中的包过滤器", "SMF 通过 N4 下发给 UPF"],
            ["QoS 流 → DRB", "SDAP 映射配置", "基站自行决定"],
            ["DRB → 逻辑信道", "RLC / MAC 配置", "基站"]
          ]
        }
      },
      {
        h: "反射式 QoS 详解",
        list: [
          "**两层“反射”不要混淆**：核心网的反射式 QoS（RQoS）作用在“业务流 → QoS 流”这一层，UPF 在 N3 的 GTP-U 扩展头中置 **RQI**，基站再通过下行 SDAP 头中的 RQI 位转告终端；基站自己的反射式映射作用在“QoS 流 → DRB”这一层，用 SDAP 头中的 RDI 位指示。",
          "**终端怎么做**：收到带 RQI 的下行包后，终端把源 / 目的地址和端口对调，派生一条上行 QoS 规则，映射到同一个 QFI，并启动定时器；定时器到期前没有再收到带 RQI 的同类包，就删除这条派生规则。",
          "**前提条件**：终端在会话建立时声明支持反射式 QoS，SMF 也要为相应的 QoS 流开启。它适合流量多变、上行没有严格保障要求的 Non-GBR 业务；GBR 业务一般仍用显式信令下发规则。"
        ]
      },
      {
        h: "现网怎么看与常见坑",
        list: [
          "**限速投诉**：速率被稳定地限在某个整数值，先查签约和 PCF 下发的会话 AMBR / 终端 AMBR，再查空口。会话 AMBR 由 UPF（下行）和终端（上行）执行，终端 AMBR 由基站执行（4G 对应 APN-AMBR / UE-AMBR，见 LTE 路线 4.3）。",
          "**VoNR 语音差**：先确认 5QI 1 的 QoS 流是否真的建立（看 PDU 会话修改流程是否成功），再看包过滤器是否与 SDP 协商的地址和端口一致；过滤器错了，语音包会落进默认 QoS 流，表现为通话卡顿或单通。",
          "**ARP 抢占**：资源紧张时，高优先级 ARP 的业务可能抢占低优先级业务的资源，表现为某些 GBR 流被释放，看基站的准入和抢占统计。",
          "**5QI 与 DSCP**：传输网靠 DSCP 区分优先级，5QI 到 DSCP 的映射由运营商规划，常见做法是语音映射为 EF；各段映射不一致，传输拥塞时语音会先丢包。",
          "**运营商自定义 5QI**：标准表以外，运营商可以使用自定义的 5QI 值做差异化套餐或专网保障，跨网互通、漫游时需要事先对齐其含义。"
        ],
        tip: "看信令时，QoS 规则和 QoS 流描述在 NAS 的 PDU Session Establishment Accept / Modification Command 里，基站侧的 QoS 配置在 NGAP 的 PDU Session Resource Setup / Modify Request 里，UPF 侧在 PFCP 的 QER 里。三处对照着看，才能确认端到端一致。"
      }
    ]
  },

  // ───────────── 4.5 网络切片 ─────────────
  "s4-slicing": {
    sections: [
      {
        h: "切片的标识",
        p: [
          "一个网络切片用 **S-NSSAI** 标识，由两部分组成：**SST**（切片 / 业务类型，8 位）和可选的 **SD**（切片区分符，24 位，用来区分同类型的多个切片，例如两家企业各一个 eMBB 切片）。",
          "SST 的标准化取值在全球通用，便于漫游互通；128–255 留给运营商自定义。SD 没有规定格式，由运营商自行规划，常见做法是用 SD 区分不同行业客户。一个 S-NSSAI 示例：SST 为 1、SD 为 000001（示例），表示某个客户专用的 eMBB 切片。"
        ],
        table: {
          head: ["SST", "类型"],
          rows: [
            ["1", "eMBB 增强移动宽带"],
            ["2", "URLLC 超可靠低时延"],
            ["3", "MIoT 大规模物联网"],
            ["4", "V2X 车联网"],
            ["5 及以后", "后续版本陆续增加的类型（如高性能机器通信）"]
          ]
        }
      },
      {
        h: "几种 NSSAI",
        table: {
          head: ["名称", "含义", "来源"],
          rows: [
            ["签约 NSSAI", "用户签约允许使用的切片", "UDM"],
            ["配置 NSSAI", "网络配置给终端、在某 PLMN 可用的切片", "AMF 下发，终端保存"],
            ["请求 NSSAI", "终端注册时希望使用的切片", "终端"],
            ["允许 NSSAI", "本次注册网络允许使用的切片（最多 8 个）", "AMF / NSSF"],
            ["拒绝 NSSAI", "本次被拒绝的切片及原因", "AMF"]
          ]
        },
        after: [
          "签约 NSSAI 中可以把一个或几个切片标记为**默认 S-NSSAI**：终端注册时没带请求 NSSAI，或带的切片都不可用，网络就按默认切片接入，所以不支持切片的普通手机也能正常上网。",
          "漫游时，终端请求的是拜访网络的 S-NSSAI，同时要给出它与归属网络 S-NSSAI 的映射。R16 起还有**待定 NSSAI（Pending NSSAI）**，用于需要额外做切片级鉴权与授权（NSSAA）的切片，鉴权通过后才进入允许 NSSAI。"
        ]
      },
      {
        h: "切片是怎么被选中的",
        steps: [
          "终端在 Registration Request 中带上请求 NSSAI；基站也可以据此选择支持这些切片的 AMF。",
          "AMF 对照签约和本区域支持的切片，必要时向 NSSF 查询（Nnssf_NSSelection），得到允许 NSSAI；如果当前 AMF 不支持，还会重定向到合适的 AMF。",
          "终端建立 PDU 会话时指定 S-NSSAI，AMF 按切片选择 SMF，SMF 按切片选择 UPF。",
          "基站从 NGAP 消息中得知每个 PDU 会话属于哪个切片，在调度时区别对待。",
          "终端上的 **URSP**（终端路由选择策略，由 PCF 下发）决定哪个应用走哪个切片 / DNN，这是面向个人用户的切片能落地的关键。"
        ]
      },
      {
        h: "端到端切片：三个域都要配合",
        table: {
          head: ["域", "隔离和保障手段"],
          rows: [
            ["无线", "切片感知的调度优先级；按切片预留或限制 PRB 比例（R16 起网管模型中的 RRM 策略：最小、最大、专用比例）；专用载波或专用基站"],
            ["传输", "软隔离：VPN、SR 路径、QoS 队列；硬隔离：FlexE 切片，带宽物理独占"],
            ["核心网", "共享 AMF 等控制面网元，专用 SMF / UPF；最高等级可整套专用并下沉到园区"]
          ]
        },
        after: ["隔离程度越高，保障越好，成本越高。实际方案要在 SLA（时延、带宽、可靠性、安全隔离）与成本之间权衡。"]
      },
      {
        h: "切片的管理与国内应用",
        p: [
          "切片的生命周期（设计、实例化、监控、调整、终止）由网管系统完成，相关规范在 TS 28.530 / 28.531 系列；GSMA 定义了通用切片模板（GST），用统一的属性描述客户需求。",
          "国内典型应用：电网差动保护（低时延、高可靠的硬切片）、电力配网采集、港口远程操控、矿山井下视频与控制、大型活动直播保障、医疗应急等。"
        ],
        tip: "评估切片方案时，问三个问题：无线侧怎么保障？传输侧怎么隔离？核心网哪些网元专用、部署在哪里？只回答了核心网的方案不完整。"
      },
      {
        h: "NSSF 做什么",
        p: [
          "NSSF 是切片选择的“大脑”：它掌握各跟踪区支持哪些切片、哪些 AMF 集合服务哪些切片。AMF 主要在两种场景调用它：注册时确定允许 NSSAI 和合适的 AMF 集合；PDU 会话建立时（尤其是漫游场景）获取切片对应的 NRF 等选择信息。"
        ],
        table: {
          head: ["输入", "NSSF 的输出"],
          rows: [
            ["请求 NSSAI、签约 NSSAI、终端所在 TAI", "允许 NSSAI，被拒绝的 S-NSSAI 及原因"],
            ["当前 AMF 能否服务这些切片", "目标 AMF 集合或候选 AMF 列表（用于 AMF 重定向）"],
            ["漫游时拜访网络与归属网络的切片", "映射后的 S-NSSAI 及可用的 NRF"]
          ]
        },
        after: ["规模较小的网络里，AMF 也可以凭本地配置自行判断，不一定每次都去查 NSSF，这取决于部署方式和厂家实现。"]
      },
      {
        h: "切片、DNN 与 QoS 的关系",
        p: [
          "初学者容易把切片、DNN 和 5QI 混在一起。可以这样区分：**切片**决定“用哪一套网络资源”（哪组 AMF / SMF / UPF、哪部分无线资源）；**DNN** 决定“连到哪个数据网络”；**5QI** 决定“在一条会话里，这类报文得到什么待遇”。一个 PDU 会话同时属于一个切片和一个 DNN，会话内部再用 QoS 流区分业务。"
        ],
        table: {
          head: ["维度", "作用粒度", "解决的问题"],
          rows: [
            ["S-NSSAI", "注册和 PDU 会话", "资源隔离、专用网元、SLA 保障"],
            ["DNN", "PDU 会话", "接入哪个外部网络、用哪个地址池"],
            ["5QI / QoS 流", "会话内的业务流", "时延、丢包、优先级等转发待遇"]
          ]
        },
        after: ["对比 4G：4G 没有标准化的切片，行业专网多用“专用 APN + 专用网关 + QCI 差异化”实现，隔离和保障靠工程手段拼凑（APN 与 QCI 见 LTE 路线 4.2、4.3）。5G 把切片纳入了注册、会话建立、无线调度的全流程。"]
      },
      {
        h: "常见坑与排查",
        list: [
          "**终端不带请求 NSSAI**：很多手机只用默认切片，没有下发 URSP 时，应用不会自动走专用切片。先确认终端是否支持切片和 URSP。",
          "**注册被拒 #62 或允许 NSSAI 里缺目标切片**：查签约 NSSAI、当前跟踪区是否部署了该切片、NSSF 与 AMF 的配置是否一致。",
          "**会话建立失败**：找不到支持该 S-NSSAI 与 DNN 组合的 SMF，常见原因是 SMF 注册到 NRF 时 NFProfile 里没配这个切片。",
          "**SLA 不达标**：核心网一切正常，但时延或速率不达标，多半是无线侧没有开启切片感知调度、预留比例不够，或传输侧没有做隔离。",
          "**跨区移动**：终端移到不支持该切片的跟踪区，该切片会从允许 NSSAI 中移除，对应会话可能被释放。规划时要让切片覆盖范围与业务范围一致。"
        ]
      }
    ]
  },

  // ───────────── 4.6 5G 安全 ─────────────
  "s4-security": {
    sections: [
      {
        h: "安全架构中的角色",
        table: {
          head: ["功能", "所在网元", "作用"],
          rows: [
            ["ARPF", "UDM", "保存用户长期密钥 K，生成鉴权向量"],
            ["SIDF", "UDM", "用归属网络私钥解密 SUCI，得到 SUPI"],
            ["AUSF", "AUSF", "在归属网络执行鉴权并确认结果"],
            ["SEAF", "AMF", "在服务网络中锚定鉴权结果，派生后续密钥"],
            ["SEPP", "网络边界", "运营商之间（漫游）信令的安全网关"]
          ]
        }
      },
      {
        h: "SUCI：保护永久身份",
        p: [
          "4G 中，网络在某些情况下会要求终端明文发送 IMSI，可能被伪基站捕获，用于跟踪用户。5G 中终端用 USIM 中保存的**归属网络公钥**，以 ECIES 算法（Profile A 基于 Curve25519，Profile B 基于 secp256r1）加密 SUPI 中的用户部分，得到 **SUCI**。只有归属网络 UDM 中的 SIDF 能解密。",
          "SUCI 每次生成都不同，窃听者无法关联。也有不加密的“空方案”，用于测试或未配置公钥的卡。",
          "SUCI 中的归属网络标识（MCC、MNC）和路由指示保持明文，拜访网络据此把鉴权请求送到正确的归属网络 AUSF；被加密的只是 SUPI 的用户部分（对 IMSI 来说就是 MSIN）。加密运算可以在 USIM 内完成，也可以由终端完成，取决于卡的配置。"
        ]
      },
      {
        h: "5G-AKA 鉴权流程",
        flow: `sequenceDiagram
    participant UE
    participant AMF as AMF（SEAF）
    participant AUSF
    participant UDM as UDM（ARPF / SIDF）
    AMF->>AUSF: 鉴权请求（SUCI、服务网络名）
    AUSF->>UDM: 获取鉴权向量
    Note over UDM: 解密 SUCI，生成 RAND、AUTN、XRES*、KAUSF
    UDM-->>AUSF: 归属网络鉴权向量
    Note over AUSF: 计算 HXRES*，派生 KSEAF
    AUSF-->>AMF: RAND、AUTN、HXRES*
    AMF->>UE: Authentication Request（RAND、AUTN）
    Note over UE: 校验 AUTN（验证网络），计算 RES*
    UE->>AMF: Authentication Response（RES*）
    Note over AMF: 比较 HRES* 与 HXRES*
    AMF->>AUSF: 提交 RES*
    Note over AUSF: 比较 RES* 与 XRES*（归属网络确认）
    AUSF-->>AMF: 鉴权成功、KSEAF、SUPI`,
        after: ["关键改进是**归属网络确认**：最终由归属网络的 AUSF 判定鉴权是否成功，拜访网络无法伪造鉴权结果，防止漫游计费欺诈。另一种方式 EAP-AKA' 基于 EAP 框架，同样适用于非 3GPP 接入。"]
      },
      {
        h: "密钥层次",
        table: {
          head: ["密钥", "持有者", "用途"],
          rows: [
            ["K", "USIM、ARPF", "长期根密钥，永不传输"],
            ["CK / IK", "USIM、ARPF", "鉴权过程产生"],
            ["KAUSF", "终端、AUSF", "归属网络锚点密钥"],
            ["KSEAF", "终端、SEAF", "服务网络锚点密钥"],
            ["KAMF", "终端、AMF", "派生 NAS 密钥和接入层密钥"],
            ["KNASint / KNASenc", "终端、AMF", "NAS 完整性 / 加密"],
            ["KgNB", "终端、gNB", "派生接入层密钥"],
            ["KRRCint / KRRCenc", "终端、gNB", "RRC 信令完整性 / 加密"],
            ["KUPint / KUPenc", "终端、gNB", "用户面完整性 / 加密"]
          ]
        },
        after: ["切换时 KgNB 会重新派生（利用下一跳参数 NH），使目标基站拿不到源基站的密钥，实现前向安全。"]
      },
      {
        h: "安全算法与安全激活",
        list: [
          "加密算法 NEA0–NEA3、完整性算法 NIA0–NIA3，分别基于空算法、SNOW 3G、AES、**祖冲之（ZUC）**。ZUC 是我国自主设计的算法。",
          "NAS 层：鉴权成功后，AMF 发 **NAS Security Mode Command** 选定算法，激活 NAS 安全。",
          "接入层：基站发 **RRC SecurityModeCommand**，激活 RRC 信令和用户面的安全。",
          "**用户面完整性保护**是 5G 新增能力，由 SMF 按策略决定是否对某个会话启用。"
        ]
      },
      {
        h: "5G 相比 4G 的安全增强",
        list: [
          "SUCI 加密永久身份，抵御 IMSI 捕获。",
          "归属网络确认鉴权结果。",
          "支持用户面完整性保护。",
          "统一鉴权框架，3GPP 与非 3GPP 接入使用同一套机制。",
          "服务化接口使用 TLS 和 OAuth2，运营商之间通过 SEPP 保护漫游信令。"
        ],
        tip: "看注册抓包时，Authentication Request 中能看到 RAND 和 AUTN，Security Mode Command 中能看到选定的加密和完整性算法；安全激活之后的 NAS 消息就是密文了。"
      },
      {
        h: "5G-AKA 与 EAP-AKA' 对比",
        table: {
          head: ["对比项", "5G-AKA", "EAP-AKA'"],
          rows: [
            ["框架", "3GPP 自定义的 AKA 流程", "基于 IETF 的 EAP 框架"],
            ["鉴权判定", "SEAF 先比较 HRES* 与 HXRES*，AUSF 再比较 RES* 与 XRES*", "AUSF 作为 EAP 服务器完成判定，AMF（SEAF）只透传 EAP 消息"],
            ["归属网络确认", "有", "有（结果由 AUSF 掌握）"],
            ["KAUSF 怎么来", "由 CK、IK 和服务网络名派生", "取自由 CK'、IK' 派生出的 EMSK"],
            ["典型场景", "3GPP 接入的常用方式", "非 3GPP 接入、对接 EAP 体系的专网；也可用于 3GPP 接入"],
            ["由谁选择", "UDM 根据签约和本地策略选定", "同左"]
          ]
        },
        after: ["两种方式都把**服务网络名**（由“5G”前缀和服务网络的 PLMN 标识组成）带进密钥派生，使密钥与所在服务网络绑定：拜访网络 A 拿到的密钥在拜访网络 B 用不了。对比 4G 的 EPS-AKA：KASME 同样绑定服务网络，但鉴权结果由 MME 自行判定，归属网络无法确认（详见 LTE 路线 4.5）。"]
      },
      {
        h: "密钥派生的完整链路",
        steps: [
          "USIM 与 ARPF 共享长期密钥 K，双方运行 AKA 算法，得到 CK、IK。",
          "5G-AKA 用 CK、IK 和服务网络名派生 **KAUSF**；EAP-AKA' 则从 EMSK 中取得 KAUSF。",
          "AUSF 由 KAUSF 和服务网络名派生 **KSEAF**，在鉴权确认成功后交给拜访网络的 SEAF（AMF）。",
          "AMF 由 KSEAF、SUPI 和 ABBA 参数派生 **KAMF**。AMF 变更时，新 AMF 可以从旧 KAMF 派生新的 KAMF，无需重新鉴权（也可按策略重新鉴权）。",
          "AMF 由 KAMF 派生 NAS 层的 KNASint / KNASenc，以及交给基站的 **KgNB**（派生时用到上行 NAS 计数）；非 3GPP 接入则派生给 N3IWF 用的密钥。",
          "基站由 KgNB 派生 RRC 和用户面的四个密钥；切换时用 NH 或当前 KgNB 派生出目标基站使用的新 KgNB。"
        ],
        after: ["这种层层派生的好处是：每一层只拿到自己需要的密钥，下层泄露不会反推出上层，某个基站被攻破也不影响 NAS 层和其他基站。"]
      },
      {
        h: "现网怎么看：鉴权与安全排障",
        list: [
          "**MAC 失败**：终端校验 AUTN 中的 MAC 不通过，回 Authentication Failure（原因为 MAC failure）。常见原因是卡与 UDM 中的 K / OPc 不一致，或者遇到伪基站。",
          "**同步失败**：AUTN 中的序列号 SQN 超出终端可接受范围，终端回 Authentication Failure（原因为 synch failure）并带上 AUTS，UDM 据此重新同步 SQN 后再发起鉴权。偶发属正常，频繁出现要查 UDM 的 SQN 管理。",
          "**SUCI 解不开**：卡里写入的归属网络公钥及其标识与 UDM 中的私钥不匹配，鉴权请求会直接失败。新批次的卡上线前要重点核对。",
          "**安全模式失败**：终端不支持网络选定的算法，或者双方的安全上下文不一致，看 Security Mode Reject 及原因值。",
          "**用户面完整性保护**：会明显增加基站和终端的处理开销，R15 对终端支持的完整性保护速率要求很低，现网普遍只对少量敏感会话启用，具体策略因运营商而异。"
        ],
        tip: "排查鉴权问题时，先区分是“归属网络没给出鉴权向量”（SBI 层面失败，如 AUSF 或 UDM 返回错误）还是“终端不认网络”（终端回 Authentication Failure）。前者查核心网 SBI，后者查卡和空口。"
      }
    ]
  }
});
