// 5G 路径 · 阶段 5 端到端业务与信令：模块知识讲解
window.LESSONS = window.LESSONS || {};
window.LESSONS["5g"] = window.LESSONS["5g"] || {};

Object.assign(window.LESSONS["5g"], {
  // ───────────── 5.1 开机到上网 ─────────────
  "s5-e2e": {
    sections: [
      {
        h: "全流程总览",
        p: [
          "5G SA 终端从开机到上网要经过小区搜索、系统消息、随机接入、RRC 建立、注册、接入层安全与能力、PDU 会话、上网八个阶段；其中注册只代表入网，PDU 会话建立后才有 IP 地址。"
        ],
        table: {
          head: ["阶段", "关键消息", "协议 / 接口", "涉及网元", "这一步拿到了什么"],
          rows: [
            ["① 小区搜索", "PSS、SSS、PBCH", "物理层", "UE、gNB", "同步、PCI、SSB 索引"],
            ["② 系统消息", "MIB、SIB1", "RRC（广播）", "UE、gNB", "接入参数、随机接入配置"],
            ["③ 随机接入", "Msg1–Msg4", "MAC / RRC", "UE、gNB", "上行同步、C-RNTI"],
            ["④ RRC 建立", "RRCSetup、RRCSetupComplete", "RRC", "UE、gNB", "SRB1，可以传 NAS"],
            ["⑤ 注册", "Registration Request … Complete", "NAS（N1）、NGAP（N2）、SBI", "UE、AMF、AUSF、UDM、PCF", "身份确认、安全、5G-GUTI、TAI 列表、允许的切片"],
            ["⑥ 接入层安全与能力", "SecurityModeCommand、UECapabilityEnquiry", "RRC", "UE、gNB", "空口加密、终端能力"],
            ["⑦ PDU 会话", "PDU Session Establishment … N4 修改", "NAS、NGAP、PFCP、SBI", "UE、gNB、AMF、SMF、UPF、PCF、UDM", "IP 地址、DRB、N3 隧道"],
            ["⑧ 上网", "DNS 查询、TCP / HTTP", "用户面", "UE、gNB、UPF、互联网", "业务数据"]
          ]
        },
        after: [
          "表中的顺序是逻辑顺序，实际信令会交织：第 ⑥ 步的接入层安全和能力查询发生在注册流程中间，由 AMF 下发的 Initial Context Setup 触发；终端能力如果 AMF 已经保存过，基站可以直接从 AMF 拿，不必再问终端。",
          "和 LTE 最大的不同是：注册成功只代表“入网”，还没有 IP 地址；终端要再发起 PDU 会话建立才能上网。手机通常在注册完成后立刻建立上网会话，开了 VoNR 的终端还会再建一个 IMS 会话，所以日志里常能看到连续两次 PDU 会话建立。"
        ]
      },
      {
        h: "完整信令时序",
        p: [
          "5G SA 开机信令分两段：随机接入和 RRC 建立后完成注册（含鉴权、NAS 与 RRC 安全模式、能力查询），随后发起 PDU 会话建立，SMF 完成 N4 会话建立和修改后用户面打通。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant SMF
    participant UPF
    Note over UE,gNB: 小区搜索，读 MIB / SIB1
    UE->>gNB: Msg1 前导
    gNB->>UE: Msg2 随机接入响应
    UE->>gNB: Msg3 RRCSetupRequest
    gNB->>UE: Msg4 RRCSetup
    UE->>gNB: RRCSetupComplete（Registration Request）
    gNB->>AMF: Initial UE Message
    AMF->>UE: 鉴权、NAS 安全模式
    AMF->>gNB: Initial Context Setup（Registration Accept）
    gNB->>UE: RRC 安全模式、能力查询、RRC 重配置
    UE->>AMF: Registration Complete
    UE->>AMF: PDU Session Establishment Request
    AMF->>SMF: 创建会话上下文
    SMF->>UPF: N4 会话建立
    SMF->>AMF: N1N2MessageTransfer
    AMF->>gNB: PDU Session Resource Setup Request
    gNB->>UE: RRC 重配置（建 DRB，带会话接受）
    gNB->>AMF: PDU Session Resource Setup Response
    AMF->>SMF: 更新会话（基站隧道地址）
    SMF->>UPF: N4 会话修改
    Note over UE,UPF: 用户面打通，开始上网`
      },
      {
        h: "在日志里怎么找到每一步？",
        p: [
          "开机流程的每一步可在终端侧日志、基站侧信令跟踪和核心网侧抓包中找到，建议以 RRCSetupRequest 为起点、第一个用户面数据包为终点记录时间戳，形成端到端时间线。"
        ],
        list: [
          "**终端侧日志**（路测或终端抓取工具）：能看到空口的 RRC 消息和解密后的 NAS 消息，以及物理层测量（RSRP、SINR）和调度信息。",
          "**基站侧信令跟踪**：能看到 RRC、NGAP、XnAP 消息，适合多用户问题。",
          "**核心网侧**：在 N2、N4、SBI 上抓包，能看到 NGAP、PFCP、HTTP/2 消息。",
          "建议做法：以 RRCSetupRequest 为起点、以第一个用户面数据包为终点，把每条关键消息的时间戳记下来，形成“端到端时间线”。"
        ],
        table: {
          head: ["时间（示例）", "消息", "这一段耗时主要取决于"],
          rows: [
            ["0 ms", "RRCSetupRequest", "起点（之前的随机接入另计）"],
            ["约 30 ms", "RRCSetupComplete（Registration Request）", "空口调度和 RRC 处理"],
            ["约 120 ms", "鉴权完成、NAS 安全模式完成", "AMF 与 AUSF、UDM 的交互"],
            ["约 200 ms", "Registration Accept / Complete", "签约获取、策略关联"],
            ["约 320 ms", "PDU 会话建立完成", "SMF 选择 UPF、N4 交互、DRB 建立"],
            ["约 350 ms", "第一个 DNS 请求", "终端应用行为"]
          ]
        },
        after: ["表中时间只是帮助建立量级感的示例，现网差异很大。时间线的价值在于横向比较：哪一段比平时明显变长，问题就在哪一段。"]
      },
      {
        h: "常见卡点与对应的排查方向",
        p: [
          "“上不了网”通常卡在五处：搜不到 5G 小区、随机接入失败、注册被拒、注册成功但没有 IP、有 IP 但打不开网页，定界时按从下往上、从近到远的顺序逐层确认。"
        ],
        table: {
          head: ["卡在哪一步", "常见原因", "排查方向"],
          rows: [
            ["搜不到 5G 小区", "终端不支持该频段、5G 开关关闭、无覆盖", "终端能力、频段、SSB 覆盖"],
            ["随机接入失败", "上行覆盖或干扰", "见 3.3 的分段排查表"],
            ["注册被拒", "签约、切片、区域限制", "5GMM 原因值（见 4.2）"],
            ["注册成功但没有 IP", "PDU 会话建立失败", "5GSM 原因值、DNN 和签约"],
            ["有 IP 但打不开网页", "DNS、用户面路由、UPF 或防火墙", "用户面抓包：DNS 是否有响应、TCP 是否建立"]
          ]
        },
        after: [
          "定界时按“从下往上、从近到远”的顺序：先确认空口能否稳定连接，再看 NAS 流程是否成功，最后看用户面是否通。每一层都有明确的成功标志：RRCSetupComplete 发出、Registration Accept 收到、PDU Session Establishment Accept 收到、DNS 有响应。",
          "批量问题先看统计指标找规律（集中在某个小区、某个 AMF、某类终端还是某个时间段），单用户问题再拿该用户的信令逐条分析。"
        ],
        tip: "端到端思维是区分初级和高级工程师的关键：遇到“上不了网”，先判断卡在哪个阶段，再去找对应专业的人，而不是一上来就调参数。"
      },
      {
        h: "标识接力：每一步换来了什么身份",
        p: ["全流程中终端和网络不断交换、分配各种标识，后一步往往要用前一步拿到的标识。看日志时把这些标识对上，就能把不同接口上的消息串成同一个用户的完整过程。"],
        table: {
          head: ["阶段", "标识", "作用"],
          rows: [
            ["小区搜索", "PCI、SSB 索引", "区分小区和波束"],
            ["随机接入", "RA-RNTI → TC-RNTI → C-RNTI", "空口上识别这个终端的调度"],
            ["N2 连接", "RAN UE NGAP ID、AMF UE NGAP ID", "基站和 AMF 之间识别同一个终端"],
            ["注册", "SUCI → SUPI；分配 5G-GUTI", "首次用加密的 SUCI 隐藏永久身份，之后用临时 GUTI"],
            ["PDU 会话", "PDU Session ID、QFI、DRB ID", "区分会话、QoS 流和无线承载"],
            ["用户面隧道", "N3 上下行 TEID", "UPF 和基站之间识别 GTP-U 隧道"],
            ["上网", "UE IP 地址", "互联网侧识别终端"]
          ]
        },
        tip: "跨接口关联最常用的“钥匙”：空口到 N2 用 RRC 与 NGAP 消息的时间和 RAN UE NGAP ID；N2 到 SBI 用 SUPI 或 GUTI；N2 到 N4 用 TEID 和 PDU Session ID。"
      },
      {
        h: "和 LTE 开机流程有什么差异？",
        p: [
          "5G SA 与 LTE 开机流程最大的区别是注册和 PDU 会话分离、需要两步才能上网，此外还有 SUCI 身份保护、归属网络参与鉴权、按需系统消息和 HTTP/2 服务化调用等差异。"
        ],
        table: {
          head: ["方面", "LTE（见 LTE 路线 4.2）", "5G SA"],
          rows: [
            ["入网与上网", "附着时同时建立默认承载，附着完成即有 IP", "注册和 PDU 会话分离，需两步"],
            ["身份保护", "首次附着可能明文发送 IMSI", "用 SUCI 加密发送 SUPI"],
            ["鉴权", "EPS-AKA，MME 完成认证", "5G-AKA 或 EAP-AKA'，归属网络参与确认"],
            ["系统消息", "SIB 周期广播", "SIB1 之外的系统消息可按需请求"],
            ["核心网交互", "MME、SGW、PGW 之间 GTPv2-C", "AMF、SMF、UDM 等之间 HTTP/2 服务化调用"],
            ["QoS", "默认承载 QCI 9", "QoS 流，默认 5QI 9 很常见，由签约和策略决定"]
          ]
        },
        after: ["把 LTE 附着流程和 5G 注册加 PDU 会话并排画出来对比，是检验自己是否真正理解两代网络差异的好方法。"]
      }
    ]
  },

  // ───────────── 5.2 服务请求与寻呼 ─────────────
  "s5-paging": {
    sections: [
      {
        h: "为什么需要寻呼？",
        p: [
          "**寻呼**是网络在 TAI 列表范围内通知空闲态终端有下行数据或来电的过程，终端听到后发起**服务请求**重新建立连接。",
          "终端进入空闲态（CM-IDLE）后，核心网只知道它在 **TAI 列表**中的某个跟踪区内，不知道具体在哪个小区。有下行数据或来电时，必须在整个 TAI 列表范围内“喊一声”。",
          "要分清两套状态：**CM 状态**（CM-IDLE / CM-CONNECTED）是终端与 AMF 之间的 NAS 信令连接状态，**RRC 状态**是空口状态。RRC_IDLE 对应 CM-IDLE，由核心网寻呼；RRC_INACTIVE 时终端在 AMF 看来仍是 CM-CONNECTED，由基站做 RAN 寻呼。",
          "核心网寻呼在空口上用 **5G-S-TMSI** 标识终端，不用永久身份 SUPI，避免在广播信道上暴露用户身份。这一点和 LTE 用 S-TMSI 寻呼是一样的，LTE 的 TAU、寻呼与服务请求详见 LTE 路线 4.4。"
        ]
      },
      {
        h: "网络发起的服务请求",
        p: [
          "**网络发起的服务请求**由下行数据触发：UPF 缓存数据并通知 SMF，AMF 在 TAI 列表内寻呼，终端响应后发 Service Request，网络恢复 DRB 和用户面隧道后转发缓存数据。"
        ],
        flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant SMF
    participant UPF
    Note over UPF: 下行数据到达，终端处于空闲态
    UPF->>SMF: 下行数据通知（数据先缓存）
    SMF->>AMF: N1N2MessageTransfer
    AMF->>gNB: NGAP Paging（发给 TAI 列表内的基站）
    gNB->>UE: 空口寻呼（P-RNTI 调度）
    UE->>gNB: 随机接入 + RRC 建立（Service Request）
    gNB->>AMF: Initial UE Message
    AMF->>gNB: Initial Context Setup（恢复 PDU 会话资源）
    gNB->>UE: RRC 重配置，恢复 DRB
    AMF->>SMF: 更新会话（基站隧道地址）
    SMF->>UPF: N4 会话修改
    UPF->>UE: 转发缓存的下行数据`,
        after: ["**终端发起的服务请求**更简单：终端有上行数据要发，直接随机接入、RRC 建立、发 Service Request，核心网恢复会话的用户面资源即可。"],
        tip: "Service Request 里的 **Service type** 字段说明了终端为什么发起：如 signalling（只有信令要发）、data（有上行数据）、mobile terminated services（响应寻呼）、emergency services（紧急业务）等。看日志时先看这个字段，就能分清是主叫触发还是被叫触发。另外 Service Request 里还会带 PDU 会话状态和需要激活用户面的会话列表，核心网据此只恢复需要的会话，而不是全部恢复。"
      },
      {
        h: "寻呼时机：终端什么时候醒来听",
        p: [
          "空闲态终端按 DRX 周期醒来，只在由 5G-S-TMSI、DRX 周期和小区配置算出的寻呼帧（PF）中的寻呼时机（PO）监听寻呼（TS 38.304）。"
        ],
        list: [
          "空闲态终端按 **DRX 周期**（如 32、64、128、256 个无线帧）周期性醒来，只在自己的**寻呼帧（PF）**中的**寻呼时机（PO）**监听 PDCCH。",
          "PF 和 PO 由终端标识（5G-S-TMSI 取模）、DRX 周期和小区配置算出，网络和终端算出来一致，所以网络知道什么时候发寻呼终端能听到。",
          "NR 的一个 PO 包含多个 PDCCH 监听时机，对应各个 SSB 波束——寻呼要在所有波束上各发一次，因为基站不知道空闲态终端在哪个波束下。",
          "DRX 周期越长越省电，但寻呼时延越大。"
        ],
        after: [
          "按 TS 38.304，寻呼帧满足 (SFN + PF_offset) mod T = (T div N) × (UE_ID mod N)，其中 UE_ID = 5G-S-TMSI mod 1024，T 是 DRX 周期，N 是一个周期内的寻呼帧个数；寻呼帧内第几个 PO 由 i_s = floor(UE_ID / N) mod Ns 决定。",
          "示例：某终端 5G-S-TMSI mod 1024 = 300，T = 128，N = 32，PF_offset = 0，Ns = 1。则 T div N = 4，UE_ID mod N = 12，寻呼帧就是 SFN mod 128 = 48 的那些帧，i_s = 0，即第一个 PO。",
          "终端可以在注册时向 AMF 申请自己的 DRX 周期（UE 特定 DRX），实际使用的 T 取它与小区广播默认值中较小的一个。T 和 N 越大，一个寻呼时机里挤的终端越少，但每个终端等待的时间越长。"
        ]
      },
      {
        h: "INACTIVE 态的 RAN 寻呼",
        p: [
          "**RAN 寻呼**是 INACTIVE 态终端的寻呼方式：由保存终端上下文的锚点基站在 RAN 通知区（RNA）内发起，用 I-RNTI 识别终端，全程不需要核心网参与。",
          "INACTIVE 态终端在核心网看来是“连接”的，下行数据直接送到保存其上下文的**锚点基站**。锚点基站经 Xn 通知 **RAN 通知区（RNA）**内其他基站一起寻呼，终端听到后发 RRCResumeRequest 恢复连接。",
          "INACTIVE 终端也要做位置更新：移出 RNA 时，或周期性 RNA 更新定时器（T380）到期时，发起 RNA 更新（RRCResumeRequest 中原因值为 rna-Update）。如果 RAN 寻呼一直没有响应，常见处理是锚点基站释放终端上下文并通知 AMF，终端转为 CM-IDLE，之后由核心网寻呼兜底。",
          "RAN 寻呼的好处是快且省核心网信令，代价是锚点基站要保存大量终端上下文，RNA 配得太大又会让 RAN 寻呼覆盖过多基站，所以 RNA 规划和跟踪区规划一样需要权衡。"
        ]
      },
      {
        h: "跟踪区规划的权衡",
        p: [
          "跟踪区（TAI 列表）规划是在注册更新信令、终端耗电和寻呼负荷之间权衡：范围大则更新少、耗电低但寻呼负荷高，范围小则相反。"
        ],
        table: {
          head: ["", "TAI 列表 / 跟踪区大", "TAI 列表 / 跟踪区小"],
          rows: [
            ["注册更新信令", "少", "多"],
            ["终端耗电", "低", "高"],
            ["寻呼负荷", "高（要在更多小区寻呼）", "低"],
            ["适合", "低话务、高移动区域", "高话务密集区域"]
          ]
        },
        after: ["核心网常用**分级寻呼**降低负荷：先在终端最后所在的小区或基站寻呼，没有响应再扩大到整个 TAI 列表。跟踪区边界应避开高铁、主干道等用户频繁穿越的地方，减少注册更新。"],
        tip: "寻呼成功率是核心网和无线共同关注的指标。寻呼失败常见原因：终端已离开覆盖区、TA 边界处注册更新未完成、寻呼信道拥塞、终端处于弱覆盖收不到寻呼。"
      },
      {
        h: "和 LTE 寻呼的差异",
        p: [
          "5G SA 寻呼与 LTE 的主要差异是：INACTIVE 态由锚点 gNB 做 RAN 寻呼、空口寻呼按 SSB 波束逐个发送，并新增了 MICO 模式等省电手段。"
        ],
        table: {
          head: ["方面", "LTE", "5G SA"],
          rows: [
            ["寻呼发起方", "MME", "AMF（空闲态）或锚点 gNB（INACTIVE 态）"],
            ["空口标识", "S-TMSI 或 IMSI", "5G-S-TMSI；RAN 寻呼用 I-RNTI"],
            ["空口发送", "全向小区内发一次", "按 SSB 波束逐个发送"],
            ["状态", "只有 IDLE 需要寻呼", "IDLE 用核心网寻呼，INACTIVE 用 RAN 寻呼"],
            ["省电相关", "空闲态 DRX、eDRX（物联网）", "空闲态 DRX，另有 MICO 模式、R17 寻呼提前指示等"]
          ]
        },
        after: ["**MICO 模式**（仅终端发起连接）是 5G 新增的省电手段：终端在注册时申请，网络同意后不再对它寻呼，终端只在自己有数据要发或周期注册时才连网，适合只上报不接收的物联网设备。排查“被叫找不到”时要确认终端是否处于 MICO 模式。"]
      },
      {
        h: "寻呼问题怎么排查？",
        p: [
          "寻呼问题按现象定界：整体成功率低多与 TAI 列表过大、寻呼拥塞和弱覆盖有关，跟踪区边界失败集中多因注册更新未完成，个别终端长期找不到要查 MICO 模式和注册状态。"
        ],
        table: {
          head: ["现象", "可能原因", "看什么"],
          rows: [
            ["寻呼成功率整体偏低", "TAI 列表过大、寻呼拥塞、弱覆盖区域多", "寻呼次数、PDCCH 寻呼资源占用、覆盖分布"],
            ["跟踪区边界附近寻呼失败集中", "终端刚移动到新 TA，注册更新还没完成", "边界两侧的注册更新次数和失败原因"],
            ["寻呼有响应但业务没建起来", "Service Request 被拒、用户面恢复失败", "5GMM 原因值、PDU 会话资源建立结果"],
            ["INACTIVE 终端被叫时延大", "RAN 寻呼失败后回退到核心网寻呼", "RAN 寻呼次数与回退比例、RNA 配置"],
            ["个别终端长期找不到", "终端处于 MICO 模式、关机或异常", "终端的注册状态和协商参数"]
          ]
        },
        after: ["寻呼成功率的口径要注意：核心网统计的是“发出寻呼后在定时器内收到响应”的比例，分级寻呼时首轮失败、扩大范围后成功的情况在不同统计口径中可能计法不同，比较不同网络的指标前先确认定义。"]
      }
    ]
  },

  // ───────────── 5.3 5G 语音 ─────────────
  "s5-voice": {
    sections: [
      {
        h: "5G 语音的几种方案",
        p: [
          "5G 语音有三种方案：NSA 下直接用 VoLTE，SA 下用 EPS Fallback 回落 4G 走 VoLTE，或用 VoNR 直接在 5G 上通话；三者的语音都由 IMS 处理。"
        ],
        table: {
          head: ["方案", "组网", "过程", "现状"],
          rows: [
            ["VoLTE", "NSA", "NSA 的控制面在 4G，语音直接用 VoLTE", "NSA 终端的标准做法"],
            ["EPS Fallback", "SA", "发起或接听电话时回落到 4G，用 VoLTE 通话", "SA 早期的主流方案"],
            ["VoNR", "SA", "直接在 5G 上通过 IMS 建立语音", "目标方案，国内正在推进"]
          ]
        },
        after: ["所有方案的语音都由 **IMS** 处理，区别只在于承载语音的无线网络是 4G 还是 5G。"],
        tip: "5G 没有电路域，也没有 LTE 时代的 CSFB（回落到 2G / 3G 电路域）。SA 终端打电话只有两条路：在 5G 上走 VoNR，或者回到 4G 走 VoLTE。网络通过注册接受消息中的 IMS 语音支持指示告诉终端当前能否在 5G 上做 IMS 语音，终端据此做域选择。"
      },
      {
        h: "IMS 架构",
        p: [
          "**IMS** 是处理 5G 语音的业务网络，主要网元有 P-CSCF、I-CSCF、S-CSCF、HSS / UDM、TAS 和 SBC，其中 S-CSCF 是注册和会话控制核心。"
        ],
        table: {
          head: ["网元", "作用"],
          rows: [
            ["P-CSCF", "终端接入 IMS 的第一跳，SIP 代理，与 PCF 交互申请语音 QoS"],
            ["I-CSCF", "查询用户归属的 S-CSCF"],
            ["S-CSCF", "注册和会话控制核心，触发业务"],
            ["HSS / UDM", "IMS 签约数据"],
            ["TAS（MMTel AS）", "语音业务逻辑：呼叫转移、等待等补充业务"],
            ["SBC", "边界控制，常与 P-CSCF 合设"]
          ]
        },
        after: ["终端开机注册 5G 后，会额外建立一个 DNN 为 ims 的 PDU 会话，其中有一条 5QI 5 的 QoS 流承载 SIP 信令，然后用 SIP REGISTER 向 IMS 注册。"]
      },
      {
        h: "VoNR 呼叫流程",
        p: [
          "**VoNR** 呼叫由 SIP INVITE 发起，IMS 经 PCF 触发建立 5QI 1 语音 QoS 流，主被叫资源都建好后被叫才振铃，接听后 RTP 语音在 5QI 1 上传输。"
        ],
        flow: `sequenceDiagram
    participant UE as 主叫终端
    participant NG as gNB / 5GC
    participant IMS as IMS（P-CSCF 等）
    UE->>IMS: SIP INVITE（经 5QI 5 信令流）
    IMS->>NG: 经 PCF 申请语音 QoS
    NG->>UE: PDU 会话修改，建立 5QI 1 语音 QoS 流和 DRB
    IMS-->>UE: 183 Session Progress / PRACK / UPDATE
    IMS-->>UE: 180 Ringing（被叫振铃）
    IMS-->>UE: 200 OK（被叫接听）
    UE->>IMS: ACK
    Note over UE,IMS: RTP 语音在 5QI 1 上传输`,
        after: ["空口上，语音 DRB 通常用 **RLC UM**（不重传，避免时延）和 **ROHC 头压缩**，并配合 DRX 省电。"],
        list: [
          "**先建资源、再振铃**：IMS 普遍使用资源预留前提条件（precondition），主被叫两侧的 5QI 1 语音 QoS 流都建好后才让被叫振铃，避免接起来却没声音。",
          "**INVITE 和 183 里带 SDP**：双方在 SDP 中协商编解码（AMR-WB、EVS 等）和 RTP 端口，P-CSCF 根据协商结果向 PCF 申请对应带宽。",
          "**被叫侧同样要走一遍**：被叫如果在空闲态，要先被寻呼、发 Service Request 恢复连接，再建立自己的 5QI 1 语音流，所以被叫状态对接续时延影响很大。",
          "完整的主被叫 SIP 流程见 IMS 路线 4.1，资源预留和专用承载见 IMS 路线 4.2，VoNR 与 EPS Fallback 的细节详见 IMS 路线 5.4。"
        ]
      },
      {
        h: "EPS Fallback 怎么回落？",
        p: [
          "**EPS Fallback** 是 SA 终端通话时，基站拒绝 5QI 1 语音 QoS 流并把终端切换或重定向到 LTE，在 4G 上建立 QCI 1 专用承载、用 VoLTE 完成呼叫的方案。"
        ],
        steps: [
          "呼叫建立时，IMS 触发网络为终端建立 5QI 1 的语音 QoS 流。",
          "基站收到这个请求后，如果配置为 EPS Fallback，就拒绝该 QoS 流（原因是“IMS 语音触发了 EPS 回落”），并发起到 LTE 的切换或重定向。",
          "终端到达 4G 后完成跟踪区更新，网络在 4G 上建立 QCI 1 专用承载，用 VoLTE 继续完成呼叫。",
          "通话结束后，终端再通过重选或切换回到 5G。"
        ],
        after: ["有 N26 接口时走切换，中断短；没有 N26 时走重定向，接续时延更长。"],
        tip: "EPS Fallback 的接续时延比 VoLTE 多出“5G 测量 4G + 跨系统切换或重定向 + 4G 跟踪区更新 + 建 QCI 1 承载”这几段。现网优化常从三处入手：基站提前配好 4G 测量或直接盲切到合适的 4G 频点；保证 N26 可用以走切换；确保回落目标 4G 小区 VoLTE 正常。回落失败或回落后掉话，往往是 4G 侧问题。"
      },
      {
        h: "EPS Fallback 和 VoNR 有什么区别？",
        p: [
          "与 EPS Fallback 相比，VoNR 接续时延更短、通话中数据业务保持在 5G，但要求 5G 连续覆盖、语音优化和终端支持 VoNR。"
        ],
        table: {
          head: ["", "EPS Fallback", "VoNR"],
          rows: [
            ["接续时延", "较长，多一次跨系统转换", "较短"],
            ["通话中的数据业务", "在 4G 上", "保持 5G"],
            ["对 5G 网络的要求", "低，依赖 4G VoLTE 网络", "高，需要 5G 连续覆盖和语音优化"],
            ["对终端的要求", "支持回落即可", "终端需支持 VoNR"]
          ]
        }
      },
      {
        h: "语音质量指标",
        p: [
          "衡量 5G 语音质量的常用指标是接通率、接续时延、掉话率和 MOS，另外要关注单通、吞字等现象。"
        ],
        list: [
          "**接通率**：呼叫成功建立的比例。",
          "**接续时延**：从拨号到听到回铃音的时间。",
          "**掉话率**：通话中异常中断的比例。",
          "**MOS**：语音质量评分（1–5 分）。编码方式影响很大：AMR-WB 高清语音、EVS 超高清语音质量更好、抗丢包能力更强。",
          "**单通、吞字**：常与上行覆盖、丢包、切换有关。"
        ],
        tip: "语音问题要同时看三层：无线（覆盖、切换、DRX）、核心网和 IMS（SIP 信令时序、QoS 流建立）、终端（是否支持 VoNR、开关状态）。"
      },
      {
        h: "VoNR 的网络侧关键配置",
        p: [
          "VoNR 网络侧的关键配置是：语音用 5QI 1 GBR 流、IMS 信令用 5QI 5 高优先级流，语音 DRB 采用 RLC UM 和 ROHC 头压缩，并做上行覆盖增强。"
        ],
        table: {
          head: ["配置项", "常见做法", "为什么"],
          rows: [
            ["语音 QoS 流", "5QI 1，GBR，带保证速率", "语音包对时延和抖动敏感，需要准入保障"],
            ["IMS 信令 QoS 流", "5QI 5，Non-GBR，高优先级", "SIP 信令丢失会直接导致呼叫失败"],
            ["RLC 模式", "语音 DRB 用 UM", "重传会增加时延，语音宁可丢包也不能迟到"],
            ["头压缩", "ROHC", "语音包小，IP / UDP / RTP 头占比高，压缩后可省大量资源"],
            ["上行覆盖增强", "PUSCH 重复传输等，因厂家而异", "语音常在边缘受限于上行"],
            ["离开 5G 覆盖", "5G 到 4G 切换，通话转为 VoLTE 继续", "保证通话连续性，见 LTE 路线 5.3"]
          ]
        },
        after: ["VoNR 对 5G 覆盖连续性要求高：如果 5G 覆盖有空洞，通话中频繁切到 4G 再回来，体验可能不如直接用 EPS Fallback。所以不少网络采用“覆盖好的区域开 VoNR、其他区域用 EPS Fallback”的混合策略。"]
      },
      {
        h: "语音问题排查思路",
        p: [
          "语音问题的定界思路是按现象把失败归到 IMS 注册、SIP 会话、5QI 1 建立、EPS Fallback、被叫寻呼或 RTP 传输中的某一段，再查对应信息。"
        ],
        table: {
          head: ["现象", "先定界到哪一段", "常看的信息"],
          rows: [
            ["主叫拨不出去", "终端未在 IMS 注册，或 IMS 会话未建立", "IMS PDU 会话、SIP REGISTER 结果"],
            ["INVITE 发出后失败", "IMS 或被叫侧", "SIP 错误响应码和发送方"],
            ["5QI 1 建立失败", "PCF、SMF 或基站准入", "PDU 会话修改结果、NGAP 失败原因"],
            ["EPS Fallback 后失败", "4G 侧接入或 VoLTE 承载", "回落方式、4G TAU、QCI 1 承载"],
            ["被叫接不到", "被叫寻呼或被叫侧资源", "寻呼响应、被叫 Service Request"],
            ["单通、断续", "某一方向 RTP 丢失", "双方 RTP 收发统计、上行覆盖、切换时刻"]
          ]
        },
        tip: "语音排查的第一步永远是拿到主被叫两端的信令，按时间线对齐 SIP 消息和无线侧消息。只看一端很容易误判，因为很多失败是对端或中间网元造成的。更系统的定界方法见 IMS 路线 6.3。"
      }
    ]
  }
});
