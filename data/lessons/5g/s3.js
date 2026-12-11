// 5G 路径 · 阶段 3 NR 高层协议与接入网架构：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["5g"] = window.LESSONS["5g"] || {};

Object.assign(window.LESSONS["5g"], {
  // ───────────── 3.1 NR 协议栈 ─────────────
  "s3-stack": {
    sections: [
      {
        h: "协议栈全景",
        p: [
          "**NR 协议栈**分为用户面和控制面：用户面自下而上为 PHY、MAC、RLC、PDCP、SDAP，控制面在 PDCP 之上是 RRC 和 NAS；CU 与 DU 的分界在 PDCP 和 RLC 之间。"
        ],
        table: {
          head: ["层", "用户面", "控制面", "终结点"],
          rows: [
            ["NAS", "—", "注册、鉴权、会话管理", "UE ↔ AMF（基站透传）"],
            ["RRC", "—", "连接管理、配置、测量、移动性", "UE ↔ gNB（CU）"],
            ["SDAP", "QoS 流 → DRB 映射", "—", "UE ↔ gNB（CU）"],
            ["PDCP", "加密、完整性、头压缩、重排序", "加密、完整性", "UE ↔ gNB（CU）"],
            ["RLC", "分段、ARQ", "分段、ARQ", "UE ↔ gNB（DU）"],
            ["MAC", "调度、复用、HARQ", "同左", "UE ↔ gNB（DU）"],
            ["PHY", "编码、调制、MIMO", "同左", "UE ↔ gNB（DU / AAU）"]
          ]
        },
        after: ["和 LTE 相比，用户面多了 **SDAP** 一层；控制面结构基本相同。CU 和 DU 的分界正好在 PDCP 和 RLC 之间（见 3.5）。"]
      },
      {
        h: "SDAP：5G 新增的一层",
        p: [
          "**SDAP** 是 5G 用户面新增的一层，负责把核心网的 QoS 流（以 QFI 标识）映射到空口 DRB，只在接入 5GC 时存在。"
        ],
        list: [
          "把核心网下来的 **QoS 流**（以 QFI 标识）映射到空口的 **DRB**，映射关系由基站决定，可以多个 QoS 流共用一个 DRB。",
          "在空口数据包头中标记 QFI，支持**反射式 QoS**：终端根据下行包的 QFI 自动推导上行该怎么映射，减少信令。",
          "只在接入 5GC 时存在。NSA（EN-DC 接 EPC）的承载仍是 LTE 式的一一对应，没有 SDAP。"
        ]
      },
      {
        h: "PDCP：安全和可靠性",
        p: [
          "**PDCP** 负责空口的安全和可靠性：加密与完整性保护、ROHC 头压缩、重排序与去重、包复制，以及双连接时的分离承载路由。"
        ],
        list: [
          "**加密与完整性保护**：信令（SRB）必须做完整性保护；用户面（DRB）的完整性保护是 5G 新增的可选能力，防止数据被篡改。",
          "**头压缩（ROHC）**：VoNR 这类小包业务中，IP/UDP/RTP 头比语音负载还大，压缩后大幅节省空口资源。",
          "**重排序与去重**：下层乱序到达的包在这里按序号排好再交上层。NR 把重排序从 RLC 挪到了 PDCP。",
          "**复制（PDCP Duplication）**：同一个包通过两条路径（载波聚合的两个载波或双连接的两个基站）同时发送，用于 URLLC 提高可靠性。",
          "**分离承载路由**：双连接时决定数据走主节点还是辅节点。"
        ]
      },
      {
        h: "RLC：三种模式",
        p: [
          "**RLC** 有三种模式：透明模式（TM）和非确认模式（UM）不重传，确认模式（AM）通过 ARQ 重传，分别用于广播寻呼等、时延敏感业务，以及信令和大多数数据业务。"
        ],
        table: {
          head: ["模式", "是否重传", "用于"],
          rows: [
            ["TM 透明模式", "否，不加头", "广播（BCCH）、寻呼（PCCH）、SRB0（CCCH）"],
            ["UM 非确认模式", "否", "对时延敏感、能容忍少量丢包的业务，如 VoNR 语音"],
            ["AM 确认模式", "是（ARQ）", "信令 SRB1/2/3、大多数数据业务"]
          ]
        },
        after: ["NR 的 RLC 取消了串接（把多个小包拼成一个），让 RLC 头可以在拿到调度授权前就预先生成，配合 MAC 的复用降低处理时延——这是 NR 层二为低时延做的关键设计。"]
      },
      {
        h: "MAC：调度和复用",
        p: [
          "**MAC** 层负责把多个逻辑信道的数据复用到传输块、做调度和 HARQ 重传，承载 BSR、PHR 等 MAC CE，并完成调度请求、随机接入和 DRX 等过程。"
        ],
        list: [
          "把多个逻辑信道的数据**复用**到一个传输块，按逻辑信道优先级（LCP）分配资源。",
          "**HARQ** 重传（见 2.4）。",
          "**MAC CE**（MAC 控制单元）：缓冲区状态报告（BSR，告诉基站还有多少数据要发）、功率余量报告（PHR）、时间提前命令、DRX 命令、TCI 激活等。",
          "**调度请求（SR）**、**随机接入**、**DRX** 等过程都在 MAC 层完成。"
        ]
      },
      {
        h: "三类信道与无线承载",
        p: [
          "NR 的数据从**逻辑信道**映射到**传输信道**，再映射到**物理信道**发出；信令走信令无线承载 SRB0–SRB3，用户数据走 DRB。"
        ],
        table: {
          head: ["逻辑信道", "传输信道", "物理信道", "内容"],
          rows: [
            ["BCCH", "BCH / DL-SCH", "PBCH / PDSCH", "MIB / 其他系统消息"],
            ["PCCH", "PCH", "PDSCH", "寻呼"],
            ["CCCH", "DL-SCH / UL-SCH", "PDSCH / PUSCH", "连接建立前的 RRC 消息"],
            ["DCCH", "DL-SCH / UL-SCH", "PDSCH / PUSCH", "专用信令（RRC、NAS）"],
            ["DTCH", "DL-SCH / UL-SCH", "PDSCH / PUSCH", "用户数据"]
          ]
        },
        after: ["信令无线承载 **SRB0** 走 CCCH（RRCSetupRequest 等）；**SRB1** 承载 RRC 消息和早期的 NAS 消息；**SRB2** 承载 NAS 消息，优先级低于 SRB1；**SRB3** 用于双连接时辅节点直接和终端交互。用户数据走 **DRB**。"]
      },
      {
        h: "一个下行 IP 包在基站内的旅程",
        p: [
          "下行 IP 包在基站内依次经过 SDAP、PDCP、RLC、MAC 和物理层处理，最终在 PDSCH 上发给终端，终端侧按逆序处理。"
        ],
        steps: [
          "UPF 经 N3 隧道送来带 QFI 标记的 IP 包。",
          "SDAP 根据 QFI 选择 DRB，加 SDAP 头。",
          "PDCP 加序号、头压缩、加密，必要时复制。",
          "RLC（AM）加头、按调度大小分段，保存副本以备重传。",
          "MAC 把多个逻辑信道的数据和 MAC CE 复用成传输块，交给物理层。",
          "物理层编码调制后在 PDSCH 上发出；终端侧逆序处理。"
        ]
      },
      {
        h: "NR 层二和 LTE 有什么区别？",
        p: [
          "NR 层二相比 LTE 的主要变化是：新增 SDAP、重排序从 RLC 移到 PDCP、取消 RLC 串接、MAC 子头与数据交织，后几项共同构成 NR 层二低时延的基础。"
        ],
        table: {
          head: ["对比项", "LTE", "NR"],
          rows: [
            ["QoS 映射层", "无，EPS 承载与 DRB 一一对应", "SDAP：多个 QoS 流可映射到一个 DRB"],
            ["重排序在哪一层", "RLC（UM / AM）", "PDCP，RLC 只负责把分段重组"],
            ["RLC 串接", "有，多个小包可拼成一个 RLC PDU", "取消，RLC 头可提前生成"],
            ["用户面完整性保护", "不支持", "可选支持"],
            ["MAC 头结构", "所有子头集中在 PDU 开头", "每个子头紧挨着自己的 SDU，便于边收边处理"],
            ["PDCP 序号长度", "多种长度（如 7、12、15、18 比特）", "12 或 18 比特"],
            ["下行 HARQ 进程数", "FDD 8 个", "最多 16 个"]
          ]
        },
        after: [
          "MAC 子头“交织”在数据之间，意味着发送端可以每生成一个 MAC SDU 就立即编码，接收端也可以收到一段解一段，不必等整个传输块的头部全部确定，这与取消 RLC 串接一起，构成 NR 层二低时延的基础。",
          "重排序从 RLC 挪到 PDCP，是因为双连接和 PDCP 复制场景下，同一个承载的数据可能经过两条 RLC 路径，只有在 PDCP 才能统一排序（LTE 协议栈见 LTE 路线 1.2）。"
        ]
      },
      {
        h: "现网怎么在 RRCReconfiguration 中查看层二参数？",
        p: [
          "SDAP 映射、PDCP 序号长度与 t-Reordering、RLC AM 重传参数、MAC 逻辑信道优先级等层二参数，都可以在 RRCReconfiguration 的对应字段中查到。"
        ],
        table: {
          head: ["参数（示例字段）", "所在层", "含义与调整影响"],
          rows: [
            ["sdap-Config：mappedQoS-FlowsToAdd、defaultDRB", "SDAP", "哪些 QFI 映射到本 DRB，是否为默认 DRB"],
            ["pdcp-SN-SizeDL / pdcp-SN-SizeUL", "PDCP", "序号长度，高速率业务需要 18 比特，避免序号回绕"],
            ["t-Reordering", "PDCP", "等待乱序包的时长：过长时延抖动大，过短会把迟到的包当丢失"],
            ["discardTimer、headerCompression", "PDCP", "包在发送缓存中最长存放时间；是否启用 ROHC"],
            ["sn-FieldLength、t-PollRetransmit、maxRetxThreshold", "RLC AM", "序号长度、轮询重传等待时间、最大重传次数"],
            ["priority、prioritisedBitRate、bucketSizeDuration", "MAC 逻辑信道", "逻辑信道优先级和保证速率，决定 LCP 时谁先拿资源"],
            ["drx-Config、bsr-Config、phr-Config", "MAC 小区组", "连接态 DRX、BSR 和 PHR 的触发与周期"]
          ]
        }
      },
      {
        h: "层二常见坑与排查思路",
        p: [
          "层二问题常出在 RLC 最大重传、t-Reordering 设置、上行调度和 VoNR 承载配置几处，排查时应先对照 RRCReconfiguration 确认每个承载的模式和参数。"
        ],
        list: [
          "**RLC 达到最大重传次数**：会触发无线链路失败，终端随后发起 RRC 重建。若重建原因集中为此类，说明上行或下行覆盖存在长时间的“半通不通”，应从覆盖和干扰入手，而不只是调大 maxRetxThreshold。",
          "**t-Reordering 设置不当**：设置过短时，迟到的包被当作丢失，TCP 会误判拥塞而降速，表现为空口很好但下载速率上不去。",
          "**上行速率低但无线条件好**：检查 BSR 上报是否及时、逻辑信道优先级和 prioritisedBitRate 是否合理，以及 SR 周期是否过长导致终端迟迟拿不到授权。",
          "**VoNR 语音质量问题**：确认语音承载使用 RLC UM 并启用 ROHC，再看 PDCP 丢弃定时器是否与语音时延要求匹配；ROHC 能力需要终端支持，兼容问题因终端而异。"
        ],
        tip: "分析层二问题时，先对照 RRCReconfiguration 确认每个承载用了什么模式和参数，再去看 PDCP / RLC 的统计，能少走很多弯路。"
      }
    ]
  },

  // ───────────── 3.2 RRC 状态与系统消息 ─────────────
  "s3-rrc": {
    sections: [
      {
        h: "三种 RRC 状态",
        p: [
          "NR 定义了三种 RRC 状态：**RRC_IDLE**、**RRC_INACTIVE** 和 **RRC_CONNECTED**，区别在于基站是否保留终端上下文、位置管理粒度、移动方式和功耗。"
        ],
        flow: `stateDiagram-v2
    IDLE: RRC_IDLE 空闲态
    CONN: RRC_CONNECTED 连接态
    INACT: RRC_INACTIVE 非激活态
    IDLE --> CONN: RRCSetup 建立
    CONN --> IDLE: RRCRelease 释放
    CONN --> INACT: RRCRelease 携带挂起配置
    INACT --> CONN: RRCResume 恢复
    INACT --> IDLE: 释放或恢复失败`,
        table: {
          head: ["", "RRC_IDLE", "RRC_INACTIVE", "RRC_CONNECTED"],
          rows: [
            ["终端上下文", "基站无", "基站（锚点）和终端都保留", "基站有"],
            ["与核心网的连接", "无（CM-IDLE）", "保持（CM-CONNECTED）", "保持（CM-CONNECTED）"],
            ["位置粒度", "跟踪区列表（核心网管理）", "RAN 通知区（基站管理）", "小区"],
            ["移动方式", "小区重选", "小区重选", "网络控制的切换"],
            ["寻呼发起方", "核心网（AMF）", "基站（RAN 寻呼）", "不需要寻呼"],
            ["功耗", "最低", "接近空闲态", "最高"]
          ]
        }
      },
      {
        h: "为什么要有 INACTIVE 态？",
        p: [
          "**RRC_INACTIVE** 态是为智能手机“一阵一阵”的小包业务设计的，用来同时避免每次从 IDLE 重新建立连接的信令开销和时延，以及一直保持连接态的耗电。",
          "智能手机的数据往往是“一阵一阵”的：微信消息、心跳包。如果每次都从 IDLE 重新走 RRC 建立 + 核心网服务请求，信令开销和时延都很大；一直保持 CONNECTED 又太耗电。",
          "INACTIVE 是折中：基站释放空口资源，让终端像空闲态一样省电，但保留终端上下文和 N2 连接。有数据时用 **RRCResume** 三条消息即可恢复，不需要和核心网交互。",
          "终端在 INACTIVE 态下移动，只要不离开 **RAN 通知区（RNA）** 就不用通知网络；离开 RNA 或周期定时器到期时做一次 RNA 更新。R17 还引入了**小数据传输（SDT）**：少量数据在 INACTIVE 态直接发，连恢复都省了。"
        ],
        tip: "现网是否启用 INACTIVE、定时器怎么设，各运营商和厂家策略不同，也受终端兼容性影响。分析日志时先确认终端是被释放到 IDLE 还是 INACTIVE。"
      },
      {
        h: "RRC 状态与核心网状态的对应",
        p: [
          "RRC_IDLE 对应核心网的 CM-IDLE，RRC_INACTIVE 和 RRC_CONNECTED 都对应 CM-CONNECTED，因此 INACTIVE 态的终端在核心网看来仍是连接的。",
          "核心网有两套状态：**RM（注册管理）** 状态表示终端是否已注册（RM-REGISTERED / RM-DEREGISTERED）；**CM（连接管理）** 状态表示终端与 AMF 之间是否有 NAS 信令连接（CM-IDLE / CM-CONNECTED）。",
          "对应关系：RRC_IDLE ↔ CM-IDLE；RRC_INACTIVE 和 RRC_CONNECTED ↔ CM-CONNECTED。所以 INACTIVE 态的终端，在核心网看来仍是“连接”的，来了下行数据核心网直接发给基站，由基站负责在 RNA 内寻呼。"
        ]
      },
      {
        h: "主要 RRC 过程",
        p: [
          "NR 的主要 RRC 过程包括连接建立、连接恢复、重配置、连接释放、连接重建、安全激活和能力查询，分别对应不同的消息组合。"
        ],
        table: {
          head: ["过程", "消息", "用途"],
          rows: [
            ["连接建立", "RRCSetupRequest → RRCSetup → RRCSetupComplete", "从 IDLE 进入 CONNECTED，Complete 中携带第一条 NAS 消息"],
            ["连接恢复", "RRCResumeRequest → RRCResume → RRCResumeComplete", "从 INACTIVE 恢复"],
            ["重配置", "RRCReconfiguration → RRCReconfigurationComplete", "建立 / 修改承载、测量配置、切换（带 reconfigurationWithSync）、添加辅小区"],
            ["连接释放", "RRCRelease", "释放到 IDLE；携带 suspendConfig 时进入 INACTIVE"],
            ["连接重建", "RRCReestablishmentRequest → RRCReestablishment → Complete", "无线链路失败或切换失败后恢复连接"],
            ["安全激活", "SecurityModeCommand → SecurityModeComplete", "激活接入层加密和完整性保护"],
            ["能力查询", "UECapabilityEnquiry → UECapabilityInformation", "获取终端支持的频段、MIMO 等能力"]
          ]
        }
      },
      {
        h: "系统消息",
        p: [
          "NR **系统消息**由 MIB 和 SIB1–SIB9 等组成：MIB 和 SIB1 提供接入小区所需的基本参数，SIB2–SIB5 承载重选参数，SIB1 以外的系统消息可以按需提供。"
        ],
        table: {
          head: ["消息", "内容"],
          rows: [
            ["MIB", "系统帧号、公共子载波间隔、CORESET 0 配置、是否禁止接入"],
            ["SIB1", "PLMN、小区接入与选择参数、初始 BWP、随机接入配置、TDD 配置、其他 SIB 的调度"],
            ["SIB2", "小区重选的公共参数"],
            ["SIB3", "同频邻区重选参数"],
            ["SIB4", "异频重选参数"],
            ["SIB5", "到 LTE 的重选参数"],
            ["SIB6–SIB8", "地震海啸预警、公共预警消息"],
            ["SIB9", "时间信息"]
          ]
        },
        after: ["SIB1 以外的系统消息可以设置为**按需提供**：空闲态终端通过随机接入请求，基站才广播，节省小区开销。"]
      },
      {
        h: "与 LTE 的对比",
        p: [
          "NR RRC 与 LTE 的最大区别是增加了 **RRC_INACTIVE** 态及配套的 RAN 寻呼，必需的系统消息精简为 MIB 和 SIB1，其他系统消息可按需请求。"
        ],
        table: {
          head: ["对比项", "LTE", "NR"],
          rows: [
            ["RRC 状态", "IDLE、CONNECTED 两态", "IDLE、INACTIVE、CONNECTED 三态"],
            ["寻呼", "只有 MME 发起的核心网寻呼", "核心网寻呼 + INACTIVE 态的 RAN 寻呼"],
            ["空闲时网络掌握的位置", "TA 列表", "IDLE 为 TA 列表；INACTIVE 为 RAN 通知区"],
            ["必需的系统消息", "MIB、SIB1、SIB2", "MIB、SIB1（最小系统消息）"],
            ["其他系统消息", "周期广播", "可周期广播，也可按需请求"],
            ["信令承载", "SRB0–SRB2", "SRB0–SRB3（SRB3 用于双连接辅节点）"]
          ]
        },
        after: ["LTE 的空闲态终端每次有数据都要重新走 RRC 建立、安全激活和 S1 上下文建立；NR 的 INACTIVE 态把这部分“重建成本”省掉，是针对智能手机小包业务的专门优化（LTE RRC 状态见 LTE 路线 3.1）。"]
      },
      {
        h: "INACTIVE 态的关键参数与恢复流程",
        p: [
          "基站用带 **suspendConfig** 的 RRCRelease 把终端送入 INACTIVE 态；终端恢复时在新小区发送 RRCResumeRequest，新小区不在锚点基站时经 Xn 取回终端上下文。",
          "suspendConfig 中的关键字段如下："
        ],
        list: [
          "**fullI-RNTI / shortI-RNTI**：终端在 INACTIVE 态下的标识，内含锚点基站的信息，新基站据此找到保存上下文的基站。",
          "**ran-PagingCycle**：RAN 寻呼周期。",
          "**ran-NotificationAreaInfo**：RAN 通知区，可用小区列表或 RAN 区域码列表表示。",
          "**t380**：周期性 RNA 更新定时器，到期后终端即使没移动也要发起一次恢复（原因为 rna-Update）。",
          "**nextHopChainingCount**：恢复时推导新接入层密钥所需的参数，保证恢复后的安全性。"
        ],
        steps: [
          "终端有上行数据、被 RAN 寻呼或需要做 RNA 更新时，在新小区发起随机接入，发送 **RRCResumeRequest**（携带 I-RNTI、恢复原因和 resumeMAC-I）。",
          "如果新小区不在锚点基站，新基站通过 Xn 向锚点基站取回终端上下文（Retrieve UE Context）。",
          "新基站下发 **RRCResume**，终端恢复承载和安全配置，回复 RRCResumeComplete。",
          "若上下文换了基站，新基站再向 AMF 发起路径切换，把 N2、N3 连接迁到自己这里。"
        ],
        after: ["网络也可以不恢复连接，而是直接回复 RRCRelease（例如只是周期性 RNA 更新），或回复 RRCSetup 让终端退回完整建立（例如上下文已找不到）。INACTIVE 态的终端如果收到核心网寻呼，说明网络侧状态已不一致，终端会转入 IDLE 并按 NAS 流程响应。"]
      },
      {
        h: "现网常见问题与按需系统消息",
        p: [
          "INACTIVE 态在现网的常见问题是恢复变成建立（上下文获取失败）和 RAN 寻呼不到，常看 RRC 恢复成功率、RAN 寻呼成功率等指标。"
        ],
        list: [
          "**恢复变成建立**：大量 RRCResumeRequest 收到的却是 RRCSetup，通常意味着上下文获取失败，例如锚点基站之间没有 Xn、上下文保存时间过短或已被释放。",
          "**寻呼不到**：RAN 通知区配得过大，RAN 寻呼开销大；配得过小，RNA 更新频繁。还要确认 RAN 寻呼失败后是否有回退到核心网寻呼的机制，做法因厂家而异。",
          "**常看的指标**：RRC 恢复成功率、INACTIVE 态用户数、RAN 寻呼成功率，以及恢复与建立次数之比。",
          "**按需系统消息怎么请求**：SIB1 的 schedulingInfo 中用 si-BroadcastStatus 标明某个系统消息是否正在广播；未广播时，终端可以用专用前导请求（基于 Msg1，配置在 si-RequestConfig 中），或在 Msg3 中发送 RRCSystemInfoRequest 请求。"
        ]
      }
    ]
  },

  // ───────────── 3.3 随机接入 ─────────────
  "s3-access": {
    sections: [
      {
        h: "什么时候需要随机接入？",
        p: [
          "**随机接入**用于终端取得上行同步并获得身份与上行资源，在初始接入、INACTIVE 恢复、RRC 重建、切换、失步、波束失败恢复等场景都会触发。"
        ],
        list: [
          "从 RRC_IDLE 初始接入，或从 RRC_INACTIVE 恢复。",
          "RRC 连接重建。",
          "切换时接入目标小区。",
          "连接态下有上行数据但已失去上行同步，或没有可用的调度请求资源。",
          "波束失败恢复、请求按需系统消息等。"
        ],
        after: ["本质上，随机接入解决两件事：**上行同步**（基站算出时间提前量 TA，让各终端的上行信号同时到达）和**获得一个身份与上行资源**。"]
      },
      {
        h: "竞争随机接入：四步",
        p: [
          "**竞争随机接入**分四步：Msg1 发送前导、Msg2 随机接入响应、Msg3 发送 RRCSetupRequest、Msg4 竞争解决，多个终端选中同一前导时以 Msg4 回显内容判定谁成功。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant gNB
    UE->>gNB: Msg1 随机接入前导（PRACH）
    Note right of gNB: 检测前导，估计时间提前量
    gNB->>UE: Msg2 随机接入响应（RA-RNTI 调度）
    UE->>gNB: Msg3 RRCSetupRequest（携带终端标识）
    gNB->>UE: Msg4 竞争解决 + RRCSetup
    UE->>gNB: RRCSetupComplete（携带 NAS 注册请求）`,
        table: {
          head: ["步骤", "内容", "关键点"],
          rows: [
            ["Msg1", "从小区的 64 个前导中随机选一个，在 PRACH 时机发送", "PRACH 时机与 SSB 波束绑定，选哪个时机就隐式告诉基站最佳波束"],
            ["Msg2", "随机接入响应：前导标识、时间提前量、Msg3 上行授权、临时 C-RNTI", "终端在响应窗内用 RA-RNTI 盲检 PDCCH；收不到就加大功率重发 Msg1"],
            ["Msg3", "在 PUSCH 上发送 RRCSetupRequest，携带 5G-S-TMSI 的一部分或随机数，以及建立原因", "多个终端可能选了同一个前导，此时它们的 Msg3 会冲突"],
            ["Msg4", "竞争解决 MAC CE（回显 Msg3 的内容）+ RRCSetup", "回显内容与自己发的一致，才算竞争成功，临时 C-RNTI 转为正式 C-RNTI"]
          ]
        }
      },
      {
        h: "前导与 PRACH 配置",
        p: [
          "NR **随机接入前导**基于 Zadoff-Chu 序列，PRACH 配置主要涉及 prach-ConfigurationIndex、零相关区配置（Ncs）、根序列规划和功率攀升参数。"
        ],
        list: [
          "前导基于 Zadoff-Chu 序列，分长序列（839，适合大覆盖）和短序列（139，适合高频段和小覆盖）两类，以及多种格式。",
          "**prach-ConfigurationIndex** 决定 PRACH 在哪些帧、时隙、符号上出现；**零相关区配置（Ncs）** 与小区半径相关，半径越大需要的 Ncs 越大，能生成的前导越少，需要更多根序列。",
          "**根序列规划**：相邻小区使用不同的根序列，避免误检对方的前导。",
          "**功率攀升**：首次以目标接收功率发送，收不到响应就按步长（powerRampingStep）增加功率重发，直到最大次数（preambleTransMax）。"
        ]
      },
      {
        h: "非竞争随机接入与两步随机接入",
        p: [
          "**非竞争随机接入**使用基站预先分配的专用前导，只需 Msg1 和 Msg2；**两步随机接入**（R16）把四步合并为 MsgA 和 MsgB，时延减半。"
        ],
        list: [
          "**非竞争**：基站预先给终端分配专用前导（如切换命令中、波束失败恢复中），不会冲突，只需 Msg1 和 Msg2，速度快、成功率高。",
          "**两步随机接入（R16）**：MsgA = 前导 + PUSCH 负载（相当于把 Msg1 和 Msg3 合并），MsgB = 响应 + 竞争解决（相当于合并 Msg2 和 Msg4）。时延减半，适合小覆盖、低负载场景；失败时可回退到四步。"
        ]
      },
      {
        h: "随机接入失败怎么分段排查？",
        p: [
          "随机接入失败要按 Msg1、Msg2、Msg3、Msg4 直到注册逐段定位，卡在哪一步，原因就集中在对应的覆盖、干扰、前导冲突、拥塞或核心网环节。"
        ],
        table: {
          head: ["现象", "可能原因", "先查什么"],
          rows: [
            ["反复发 Msg1，收不到 Msg2", "上行覆盖不足、前导功率不够、PRACH 配置或根序列冲突、上行干扰", "终端发射功率是否已到上限；小区上行底噪；PRACH 参数"],
            ["收到 Msg2，Msg3 失败", "Msg3 上行功率不足、上行干扰、TA 不准", "Msg3 的 HARQ 重传次数；上行 SINR"],
            ["Msg4 竞争失败", "前导冲突，高话务时多见", "前导数量和分组配置；接入负荷"],
            ["收到 RRCReject", "基站拥塞或接入控制", "小区负荷、准入参数"],
            ["RRC 建立成功但注册失败", "核心网侧原因", "NAS 拒绝原因值（见 4.2）"]
          ]
        },
        tip: "看接入问题时，先在日志里把 Msg1 到 RRCSetupComplete 的每一步时间戳标出来，问题卡在哪一步就一目了然。"
      },
      {
        h: "与 LTE 随机接入的差异",
        p: [
          "NR 随机接入与 LTE 的主要差异是 PRACH 时机与 SSB 波束关联、增加短序列 139、Msg3 只携带 5G-S-TMSI 的一部分，以及 R16 引入两步随机接入。"
        ],
        table: {
          head: ["对比项", "LTE", "NR"],
          rows: [
            ["前导与波束", "无波束概念", "PRACH 时机与 SSB 关联，终端按选中的 SSB 选择时机和前导"],
            ["前导序列", "长序列 839 为主（另有 TDD 专用短格式）", "长序列 839 和短序列 139 两大类，多种格式"],
            ["Msg3 中的终端标识", "S-TMSI（40 比特）或随机数", "5G-S-TMSI 的右侧 39 比特（ng-5G-S-TMSI-Part1）或随机数"],
            ["两步随机接入", "无", "R16 引入 MsgA / MsgB"],
            ["其他触发场景", "初始接入、重建、切换、失步等", "另有波束失败恢复、按需系统消息请求、INACTIVE 恢复"]
          ]
        },
        after: ["5G-S-TMSI 共 48 比特，Msg3 放不下，所以 Msg3 只带一部分，剩余部分在 RRCSetupComplete 中补齐（LTE 随机接入见 LTE 路线 3.2）。"]
      },
      {
        h: "关键参数：前导、SSB 与时机",
        p: [
          "NR 随机接入的关键参数决定 SSB 与 PRACH 时机及前导的对应关系、前导首发功率，以及等待 Msg2 和 Msg4 的时间窗。"
        ],
        table: {
          head: ["参数（示例字段）", "作用"],
          rows: [
            ["ssb-perRACH-OccasionAndCB-PreamblesPerSSB", "每个 PRACH 时机对应几个 SSB，以及每个 SSB 分到多少个竞争前导"],
            ["rsrp-ThresholdSSB", "终端只能选 SS-RSRP 高于该门限的 SSB 发起接入"],
            ["msg1-FDM", "同一时刻在频域并列几个 PRACH 时机"],
            ["preambleReceivedTargetPower", "基站期望收到的前导功率，决定首发功率"],
            ["ra-ResponseWindow", "等待 Msg2 的时间窗"],
            ["ra-ContentionResolutionTimer", "等待 Msg4 竞争解决的定时器"]
          ]
        },
        after: [
          "接入时延估算（示例）：Msg1 发出后约 2 ms 收到 Msg2，再过约 3 ms 发出 Msg3，约 5 ms 后收到 Msg4（RRCSetup），终端处理后发送 RRCSetupComplete，整个空口过程约十几毫秒。实际数值取决于 TDD 图样中上行时隙出现的时机和基站处理时间。",
          "RRC 建立成功率通常按建立原因分开统计，如 mo-Signalling、mo-Data、mt-Access、mo-VoiceCall、emergency 等。被叫（mt-Access）成功率低时还要联系寻呼一起看。"
        ]
      },
      {
        h: "PRACH 规划的常见坑",
        p: [
          "PRACH 规划的常见问题集中在 PRACH 时机与 TDD 上行不匹配、Ncs 与覆盖半径不匹配、上下行不平衡、前导虚警和高速场景频偏几类。"
        ],
        list: [
          "**PRACH 时机必须落在上行**：TDD 小区中，prach-ConfigurationIndex 选择的时隙和符号要与 TDD 图样中的上行资源对得上，否则有效的 PRACH 时机会很少甚至没有，导致接入慢或失败。",
          "**Ncs 与覆盖半径不匹配**：Ncs 偏小，远端终端的前导时延超出零相关区，会被误检为别的前导或检测不到；Ncs 偏大则每个根序列能生成的前导少，相邻小区更容易复用到相同根序列。",
          "**上下行不平衡**：终端按下行最强 SSB 选择 PRACH 时机，但上行覆盖往往弱于下行，下行能占上、上行打不通，表现为前导功率攀升到上限仍无 Msg2。",
          "**前导虚警**：大气波导等远端干扰会让基站在没有终端的情况下“检测”到前导，产生大量无后续的 Msg2，虚警高时要结合上行干扰一起排查。",
          "**高速场景**：多普勒频偏会让前导检测出现模糊，长序列可启用限制集（restricted set）来应对，代价是可用前导数减少。"
        ]
      }
    ]
  },

  // ───────────── 3.4 测量与切换 ─────────────
  "s3-mobility": {
    sections: [
      {
        h: "空闲态与连接态的移动性",
        p: [
          "NR 空闲态 / 非激活态的移动性由终端按网络广播的规则自主做小区重选，连接态则由网络根据终端的测量上报决定切换。"
        ],
        table: {
          head: ["", "空闲态 / 非激活态", "连接态"],
          rows: [
            ["谁决定", "终端自主（按网络广播的规则）", "网络决定"],
            ["机制", "小区选择与重选", "测量上报 + 切换"],
            ["参数来源", "SIB2–SIB5", "RRC 重配置中的测量配置"],
            ["对用户的影响", "影响能否及时驻留好小区、能否被寻呼到", "影响掉线、切换中断和速率"]
          ]
        }
      },
      {
        h: "小区选择与重选",
        p: [
          "终端驻留小区须满足 **S 准则**（Srxlev > 0 且 Squal > 0）；异频 / 异系统重选按频点优先级进行，同频及同优先级重选按 **R 准则**排序进行。"
        ],
        list: [
          "**小区选择（S 准则）**：小区的接收电平和质量要高于最低门限（Srxlev > 0 且 Squal > 0），才能驻留。",
          "**异频 / 异系统重选按优先级**：高优先级频点信号高于门限（threshX-High）就重选过去；服务小区低于门限（threshServingLow）且低优先级频点高于门限（threshX-Low）时，才重选到低优先级。",
          "**同频（及同优先级）重选按排序（R 准则）**：服务小区加迟滞（Qhyst）、邻区减偏置（Qoffset）后排序，邻区持续排名第一达到 Treselection 时间才重选。",
          "国内现网通常把 5G 频点设为高优先级，让终端优先驻留 5G。"
        ]
      },
      {
        h: "连接态测量配置",
        p: [
          "**连接态测量配置**由测量对象、报告配置和测量标识组成，并配合层 3 滤波和测量间隙，由基站通过 RRC 重配置下发。",
          "各部分含义如下："
        ],
        list: [
          "**测量对象（measObject）**：测哪个频点、基于 SSB 还是 CSI-RS、SMTC 时间窗、邻区列表和偏置。",
          "**报告配置（reportConfig）**：事件触发还是周期上报、哪个事件、门限、迟滞、触发时间（TTT）、上报 RSRP 还是 SINR。",
          "**测量标识（measId）**：把测量对象和报告配置绑定起来。",
          "**层 3 滤波**：对测量结果做平滑，滤波系数越大越平滑、反应越慢。",
          "**测量间隙（gap）**：终端只有一套射频时，测异频需要暂停收发，基站配置间隙。"
        ]
      },
      {
        h: "测量事件",
        p: [
          "NR 定义了 A1–A6 和 B1、B2 等测量事件，其中 **A3**（邻区比服务小区好一个偏置）最常用于同频切换，B1、B2 用于异系统。"
        ],
        table: {
          head: ["事件", "触发条件", "常见用途"],
          rows: [
            ["A1", "服务小区好于门限", "停止异频测量"],
            ["A2", "服务小区差于门限", "启动异频 / 异系统测量，或触发重定向"],
            ["A3", "邻区比服务小区好一个偏置", "同频切换，最常用"],
            ["A4", "邻区好于门限", "基于负载的切换"],
            ["A5", "服务小区差于门限 1 且邻区好于门限 2", "异频切换"],
            ["A6", "邻区比辅小区好一个偏置", "载波聚合中辅小区的更换"],
            ["B1", "异系统邻区好于门限", "NSA 中添加 5G 辅节点"],
            ["B2", "服务小区差于门限 1 且异系统邻区好于门限 2", "5G 到 4G 的切换"]
          ]
        },
        after: ["每个事件都带**迟滞**（Hysteresis，进入和离开条件之间留余量）和**触发时间**（TTT，条件持续满足多久才上报），用来避免信号波动导致频繁上报。"]
      },
      {
        h: "基于 Xn 的切换流程",
        p: [
          "**基于 Xn 的切换**由源 gNB 根据测量报告向目标 gNB 发起切换准备，终端随机接入目标小区后，目标 gNB 再向 AMF 发起路径切换，把下行路径切到自己。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant S as 源 gNB
    participant T as 目标 gNB
    participant AMF
    participant UPF
    UE->>S: MeasurementReport（如 A3 事件）
    S->>T: Xn Handover Request
    T->>S: Handover Request Acknowledge（含切换命令）
    S->>UE: RRCReconfiguration（reconfigurationWithSync）
    S->>T: SN 状态传递 + 数据前转
    UE->>T: 随机接入（通常为非竞争）
    UE->>T: RRCReconfigurationComplete
    T->>AMF: Path Switch Request
    AMF->>UPF: 经 SMF 把下行路径切到目标基站
    AMF->>T: Path Switch Request Acknowledge
    T->>S: UE Context Release`,
        after: [
          "两个基站之间没有 Xn 接口，或需要更换 AMF 时，走**基于 N2 的切换**，由核心网中转切换信令，时延更长。",
          "5G 到 4G 的切换需要 N26 接口传递上下文；没有 N26 时只能重定向，会有更长的中断。"
        ]
      },
      {
        h: "常见切换问题怎么优化？",
        p: [
          "常见切换问题有切换过晚、过早、切到错误小区、乒乓切换和漏配邻区五类，主要通过调整偏置、迟滞、TTT 和邻区关系来优化。"
        ],
        table: {
          head: ["问题", "表现", "调整方向"],
          rows: [
            ["切换过晚", "切换前服务小区已很差，切换失败或掉线", "减小 A3 偏置 / 迟滞 / TTT"],
            ["切换过早", "切到目标后很快失败或切回", "增大偏置 / 迟滞 / TTT"],
            ["切换到错误小区", "切过去后很快又切到第三个小区", "检查邻区关系和单个邻区偏置"],
            ["乒乓切换", "两个小区之间来回切换", "增大迟滞和 TTT，优化覆盖，形成主导小区"],
            ["漏配邻区", "有更好的小区却不切换", "补充邻区（可借助 ANR 自动邻区关系）"]
          ]
        },
        tip: "R16 的**条件切换（CHO）**让基站提前下发候选目标和触发条件，终端满足条件时自行执行，避免“测量报告还没送到、信号已经掉了”的问题，对高速移动场景尤其有效。"
      }
    ]
  },

  // ───────────── 3.5 CU/DU 与接口 ─────────────
  "s3-ran-arch": {
    sections: [
      {
        h: "NG-RAN 的组成和接口",
        p: ["NG-RAN 由 gNB（以及接入 5GC 的增强型 LTE 基站 ng-eNB）组成。gNB 可以进一步拆为一个 CU 和多个 DU，CU 还可拆为 CU-CP 和 CU-UP。"],
        table: {
          head: ["接口", "连接", "控制面协议", "用户面协议"],
          rows: [
            ["NG（N2 / N3）", "gNB ↔ 5GC", "NGAP over SCTP（连 AMF）", "GTP-U over UDP（连 UPF）"],
            ["Xn", "gNB ↔ gNB", "XnAP", "GTP-U（切换数据前转、双连接）"],
            ["F1", "CU ↔ DU", "F1AP", "GTP-U"],
            ["E1", "CU-CP ↔ CU-UP", "E1AP", "—"]
          ]
        }
      },
      {
        h: "为什么要拆分，在哪里拆？",
        p: [
          "3GPP 选在 PDCP 与 RLC 之间切分 CU 和 DU（Option 2，即 F1）：切分点越靠下协同越好、但对传输要求越苛刻，在这里切分只需与用户流量相当的带宽，毫秒级时延即可接受。",
          "3GPP 在研究阶段（TR 38.801）比较了 8 种切分点。切分点越靠下（越接近射频），集中处理的功能越多、协同越好，但对前传带宽和时延要求越苛刻。"
        ],
        table: {
          head: ["切分", "位置", "CU / 集中侧包含", "对传输的要求"],
          rows: [
            ["Option 2（3GPP F1）", "PDCP 与 RLC 之间", "RRC、SDAP、PDCP", "宽松：带宽与用户流量相当，时延毫秒级可接受"],
            ["Option 7-2x（O-RAN 前传）", "物理层内部", "高层物理层及以上", "严格：带宽大，时延百微秒级"],
            ["Option 8（传统 CPRI）", "射频与物理层之间", "全部基带", "最严格：传输时域采样，带宽巨大"]
          ]
        },
        after: ["**CU-CP / CU-UP 分离**的好处：用户面可以靠近用户或与 UPF 共址部署，控制面集中，两者独立扩容。"],
        tip: "为什么 3GPP 选在 PDCP 与 RLC 之间切分：PDCP 以上的功能（加密、头压缩、承载映射）对实时性要求不高，适合集中；RLC 以下与调度、HARQ 紧密耦合，需要和射频靠近。在这里切分，中传只需承载与用户流量相当的数据，对时延的容忍度也较高，普通的 IP 传输网就能满足。另一个好处是：终端在同一 CU 下的不同 DU 之间切换时，PDCP 实体和安全上下文仍在同一个 CU 内，可以不做跨基站的数据前转，是否更换密钥因厂家和配置而异。"
      },
      {
        h: "部署形态",
        p: [
          "5G 接入网有 D-RAN、C-RAN 和 CU 云化等部署形态，国内现网多数是 **AAU + BBU** 形态，CU 和 DU 功能集成在同一 BBU 中。"
        ],
        list: [
          "**D-RAN（分布式）**：BBU 放在每个站点机房，前传短，最常见。",
          "**C-RAN（集中式）**：多个站点的 BBU 集中到一个机房（BBU 池），便于协同和维护，需要大量前传光纤或波分设备。",
          "**CU 云化**：CU 用通用服务器和虚拟化实现，集中部署在边缘数据中心。",
          "国内现网多数是 **AAU + BBU** 形态，CU 和 DU 的功能集成在同一 BBU 中，F1 是设备内部接口。"
        ]
      },
      {
        h: "前传、中传、回传",
        p: [
          "**前传**连接 AAU / RRU 与 DU（BBU），**中传**连接 DU 与 CU，**回传**连接 CU（BBU）与核心网；CU / DU 合设时不存在中传。"
        ],
        table: {
          head: ["段落", "连接", "国内常见承载方式"],
          rows: [
            ["前传", "AAU / RRU ↔ DU（BBU）", "光纤直驱、无源 / 有源波分；协议 CPRI 或 eCPRI"],
            ["中传", "DU ↔ CU", "CU / DU 合设时不存在"],
            ["回传", "CU（BBU）↔ 核心网", "中国移动以 SPN 为主；中国电信、联通以 IPRAN / STN 为主"]
          ]
        },
        tip: "5G 前传带宽很大（64T64R、100 MHz 的 AAU 用 eCPRI 也需要 25G 级接口），光纤资源常常是建站的瓶颈，这也是波分前传方案兴起的原因。"
      },
      {
        h: "O-RAN 简述",
        p: ["O-RAN 联盟在 3GPP 架构基础上，进一步开放 DU 与射频单元之间的前传接口（7-2x），并引入 RAN 智能控制器（RIC），目标是让不同厂家的设备可以混合组网、引入第三方智能应用。O-RAN 是本站规划中的独立主题。"]
      },
      {
        h: "CU / DU 分离后，一次接入怎么走",
        p: [
          "RRC 终结在 CU，但只有 DU 掌握本小区的物理层和 MAC 资源，所以 RRC 消息要靠 F1AP 在两者之间“搬运”：上行由 DU 把 RRC 消息封装后交给 CU，下行由 CU 生成 RRC 消息交给 DU 发出。",
          "终端的低层配置（CellGroupConfig，含 RLC、MAC、物理层参数）由 DU 生成，经 F1 交给 CU，由 CU 把它装进 RRCSetup 或 RRCReconfiguration 下发。这就是为什么分析 CU / DU 分离设备的问题时，RRC 消息内容错了，原因可能在 DU。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant DU as gNB-DU
    participant CU as gNB-CU
    participant AMF
    UE->>DU: Msg3 RRCSetupRequest
    DU->>CU: F1AP Initial UL RRC Message Transfer（含 DU 生成的低层配置）
    CU->>DU: F1AP DL RRC Message Transfer（RRCSetup）
    DU->>UE: RRCSetup
    UE->>DU: RRCSetupComplete
    DU->>CU: F1AP UL RRC Message Transfer
    CU->>AMF: NGAP Initial UE Message
    AMF->>CU: NGAP Initial Context Setup Request
    CU->>DU: F1AP UE Context Setup Request`,
        table: {
          head: ["接口", "典型过程", "作用"],
          rows: [
            ["F1", "F1 Setup", "DU 上电后向 CU 注册，上报所服务的小区信息"],
            ["F1", "Initial UL / UL / DL RRC Message Transfer", "在 CU 与 DU 之间传递 RRC 消息"],
            ["F1", "UE Context Setup / Modification / Release", "在 DU 上建立、修改、释放终端上下文和承载"],
            ["E1", "E1 Setup", "CU-UP 与 CU-CP 之间建立关联"],
            ["E1", "Bearer Context Setup / Modification / Release", "CU-CP 指挥 CU-UP 建立、修改、释放用户面承载（SDAP、PDCP）"]
          ]
        }
      },
      {
        h: "与 LTE 架构的对比",
        p: [
          "NR 接入网与 LTE 的主要区别是 gNB 可拆为 CU 和 DU，F1、E1 成为 3GPP 标准接口，基站间和基站与核心网的接口也由 X2、S1 换成 Xn、NG。"
        ],
        table: {
          head: ["对比项", "LTE", "NR"],
          rows: [
            ["基站逻辑结构", "eNB 为一个整体，无标准化的内部切分", "gNB 可拆为 CU 和 DU，CU 可再拆为 CU-CP 和 CU-UP"],
            ["基站间接口", "X2", "Xn"],
            ["基站与核心网接口", "S1（S1-MME / S1-U）", "NG（N2 / N3）"],
            ["基站内部接口", "BBU 与 RRU 之间的 CPRI（设备内部，非 3GPP 接口）", "F1、E1 为 3GPP 标准接口"],
            ["NSA 组网", "—", "EN-DC 中的 en-gNB 经 X2 连 LTE 主站，用户面经 S1-U 连 EPC"]
          ]
        },
        after: ["NSA 阶段的 5G 基站并不使用 NG 和 Xn，而是借用 LTE 的 X2 和 S1-U，这是现网 NSA 与 SA 信令看起来差别很大的原因（LTE 网络架构见 LTE 路线 1.1）。"]
      },
      {
        h: "现网常见问题与排查思路",
        p: [
          "CU / DU 架构的现网问题多出在 F1 链路、CU-UP 容量、前传、时间同步和 NG / Xn 配置几处，排查时先判断故障点在 CU、DU 还是两者之间的接口。"
        ],
        list: [
          "**F1 链路中断**：CU 与 DU 分设时，F1 的 SCTP 偶联断开会导致该 DU 下所有小区不可用。告警中先看 SCTP 偶联状态和中传链路。",
          "**CU-UP 资源不足**：承载建立失败、E1 承载上下文建立失败增多，用户面容量需要扩容或负载分担。",
          "**前传问题**：光模块故障、光纤衰耗过大或前传时延超限，会导致射频单元掉线或小区退服；用波分前传时还要核对各波长的对应关系。",
          "**时间同步**：TDD 要求小区之间严格时间同步，协议对小区相位同步精度的要求是 3 微秒以内，常用卫星授时或 1588v2 地面授时。某站失步后，它的下行会落入邻站的上行时隙，表现为周边小区上行干扰突然抬升。",
          "**NG 与 Xn 配置**：Xn 未建立时切换只能走 N2，时延更长；NG 偶联异常会导致整站无法接入核心网，排查时先看 NG Setup 是否成功。"
        ],
        tip: "CU / DU 分离设备出问题时，先判断故障点在 CU、DU 还是两者之间的接口：只影响一个 DU 下的小区，多半在 DU 或 F1；影响一个 CU 下的所有小区，多半在 CU 或 NG。"
      }
    ]
  }
});
