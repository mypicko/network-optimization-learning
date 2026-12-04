// 阶段 6 语音质量与优化（网优方向）
module.exports = {
  id: "I6",
  title: "语音质量与优化",
  track: "网优方向",
  summary: "站在端到端的角度做 VoLTE / VoNR 优化：先建立跨无线、EPC / 5GC、IMS 的 KPI 体系，再掌握 SIP 信令关联分析方法，最后按“终端 / 无线 / 分组核心网 / IMS”分段定界接通、质量和掉话三类问题。",
  modules: [
    {
      id: "ims-kpi",
      title: "VoLTE / VoNR KPI 体系",
      hours: 4,
      goals: [
        "能按注册、接通、保持、质量、时延、连续性六类列出 VoLTE / VoNR 的核心 KPI",
        "会写出 IMS 注册成功率、呼叫接通率、掉话率、接通时延的常见统计口径，并说清分子分母里排除了什么",
        "理解同一项指标在无线侧、分组核心网侧、IMS 侧、路测侧口径不同的原因",
        "能用“全网 → 维度下钻 → 原因码”的方法从 KPI 波动找到问题方向"
      ],
      concepts: ["IMS 注册成功率", "VoLTE 呼叫接通率（网络侧 / 用户侧）", "用户行为类响应码剔除", "IMS 掉话率与 QCI1 E-RAB 掉线率", "接通时延（Post Dial Delay）", "EPS Fallback 成功率与时延", "eSRVCC 切换比例与成功率", "xDR 与 Call-ID / ICID 关联", "KPI 下钻维度"],
      specs: [
        { id: "TS 32.409", note: "IMS 性能测量项定义" },
        { id: "TS 32.425", note: "E-UTRAN 性能测量（QCI1 E-RAB 等计数器）" },
        { id: "TS 28.552", note: "5G 系统性能测量" },
        { id: "GSMA IR.92", note: "VoLTE 终端与网络能力要求" }
      ],
      quiz: [
        {
          q: "统计 VoLTE 网络侧呼叫接通率时，为什么要把 486 Busy Here、487 Request Terminated、603 Decline 等响应从“失败”中剔除？",
          a: "这些响应反映的是用户行为（被叫正忙、主叫在振铃前挂机、被叫拒接），网络本身工作正常。如果计为失败，接通率会随用户习惯波动，无法反映网络质量。常见做法是把这类响应计为“成功”或从分子分母同时剔除，具体口径因运营商而异。"
        },
        {
          q: "无线侧 QCI1 E-RAB 掉线率很低，但 IMS 侧统计的掉话率偏高，可能是什么原因？",
          a: "两者口径不同：无线侧只统计 QCI1 承载异常释放；IMS 侧还会统计 RTP 超时发出的 BYE、会话刷新失败、对端网络异常、mid-dialog 请求 408/481 等。若无线指标正常而 IMS 掉话高，应把问题方向转向分组核心网、IMS 网元、互通对端或终端，同时检查两个口径是否对齐。"
        },
        {
          q: "VoNR 网络里，为什么还要单独统计 EPS Fallback 成功率和 EPS Fallback 接通时延？",
          a: "未开通 VoNR 或策略要求回落的区域，语音要在呼叫建立过程中从 NR 切换或重定向到 LTE，再在 LTE 上建立 QCI1 承载。这一步多了一次跨系统移动，既可能失败也会显著拉长接通时延，是 5G 语音用户感知的关键环节，必须单独监控。"
        }
      ],
      practice: "用一组自拟的示例计数（如注册请求 100000 次、其中 401 质询 98000 次、最终 200 OK 99200 次；INVITE 50000 次、各类响应若干），按本模块给出的两种口径分别计算注册成功率和呼叫接通率，比较结果差异，并写下每种口径适合回答什么问题。"
    },
    {
      id: "ims-trace",
      title: "IMS 信令分析方法",
      hours: 4,
      goals: [
        "知道 IMS 信令可以从终端日志、路测软件、核心网接口抓包、xDR 平台等哪些地方获取，各有什么局限",
        "会用 Call-ID、From / To tag、CSeq、Via branch、ICID 把一次呼叫在多个接口的信令关联起来",
        "能用 Wireshark 的 SIP 过滤、VoIP Calls、Flow Sequence 和 RTP Stream Analysis 完成一次基本分析",
        "会从时间戳拆分接通时延、从 Reason 头和 P-Access-Network-Info 读出关键定界信息"
      ],
      concepts: ["Gm / Mw / ISC / Mg 接口抓包点", "IPsec 对 Gm 抓包的影响", "Call-ID 与对话标识", "Via branch 与事务", "P-Charging-Vector 中的 icid-value", "P-Access-Network-Info 小区信息", "Reason 头（SIP / Q.850 原因）", "Wireshark VoIP Calls 与 RTP 分析", "信令时间轴拆分"],
      specs: [
        { id: "RFC 3261", note: "SIP 事务、对话与头字段" },
        { id: "TS 24.229", note: "IMS SIP 及 P- 头字段用法" },
        { id: "RFC 3326", note: "Reason 头字段" },
        { id: "RFC 3550", note: "RTP / RTCP" }
      ],
      quiz: [
        {
          q: "在 P-CSCF 之前（Gm 接口）抓到的 SIP 包为什么有时看不到明文？如何解决？",
          a: "注册完成后 UE 与 P-CSCF 之间建立了 IPsec SA，SIP 走 ESP 保护。若只做完整性保护、加密算法为 null，Wireshark 配好参数可以看到明文；若启用了加密，则需要拿到密钥或改在 P-CSCF 解封装之后的 Mw 侧、终端日志侧看信令。"
        },
        {
          q: "一次呼叫经过 P-CSCF、S-CSCF、TAS 和对端网络，Call-ID 可能在 B2BUA 处改变，这时用什么关联各段信令？",
          a: "可用 P-Charging-Vector 中的 icid-value，它在 IMS 域内多数网元间保持不变，是计费和跨网元关联的常用键；再辅以主被叫号码、时间窗口、SDP 中的媒体地址端口。xDR 平台通常就是按这些字段做多接口拼接。"
        }
      ],
      practice: "用免费 SIP 软电话（如 Linphone）在本机或局域网内两个账号间打一通电话，用 Wireshark 抓包，依次完成：用 sip 过滤找出 INVITE 事务，用 VoIP Calls 画出流程图，计算 INVITE 到 180 的时延，再用 RTP Stream Analysis 看丢包和抖动。"
    },
    {
      id: "ims-setup-opt",
      title: "接通率问题定界",
      hours: 4,
      goals: [
        "能按“主叫 / 被叫 × 终端 / 无线 / 分组核心网 / IMS”的矩阵给一次未接通定界",
        "熟悉注册失败与呼叫失败中常见 SIP 响应码的含义和典型原因",
        "理解专用承载建立失败、寻呼失败、precondition 未满足如何体现在 SIP 信令上",
        "能给出接通时延长的分段排查方法"
      ],
      concepts: ["失败点定位（最后一条成功信令）", "403 / 404 / 408 / 480 / 488 / 500 / 503 / 504 / 580", "主叫侧与被叫侧拆分", "专用承载建立与 Rx / N5", "IMS 被叫寻呼", "precondition 与 UPDATE", "T-ADS 与 CS 域终结", "接通时延分段", "终端与网络能力不匹配"],
      specs: [
        { id: "RFC 3261", note: "SIP 响应码" },
        { id: "RFC 3312", note: "资源预留 precondition" },
        { id: "TS 24.229", note: "IMS 呼叫流程与 P-CSCF 行为" },
        { id: "TS 23.203", note: "PCC 与专用承载" }
      ],
      flow: `sequenceDiagram
    participant UEa as UE-A
    participant PC as P-CSCF
    participant SC as S-CSCF / TAS
    participant PCRF
    participant EPC as PGW / MME / eNB
    participant UEb as UE-B 侧
    UEa->>PC: INVITE (SDP offer)
    PC-->>UEa: 100 Trying
    PC->>SC: INVITE
    SC->>UEb: INVITE（经被叫侧 IMS，触发寻呼）
    UEb-->>SC: 183 Session Progress (SDP answer)
    SC-->>PC: 183
    PC->>PCRF: AAR（媒体信息）
    PCRF->>EPC: 下发 QCI1 规则
    EPC-->>UEa: 建立 QCI1 专用承载
    PC-->>UEa: 183
    UEa->>UEb: PRACK / UPDATE（本端资源就绪）
    UEb-->>UEa: 180 Ringing
    UEb-->>UEa: 200 OK (INVITE)
    UEa->>UEb: ACK`,
      quiz: [
        {
          q: "主叫用户投诉“拨号后很久才提示无法接通”，信令显示 INVITE 发出后约 30 多秒收到 408，应如何定界？",
          a: "408 表示请求超时，说明某一跳没有在定时器内收到最终响应。应先看主叫侧是否收到 100 Trying 和 183：没有 100 说明主叫到 P-CSCF 这段就有问题（无线、IPsec、P-CSCF）；有 183 但迟迟没有 180，问题多在被叫侧（寻呼失败、被叫无线差、被叫专载失败）。再结合被叫侧信令和 Reason 头确认具体网元。"
        },
        {
          q: "被叫回 488 Not Acceptable Here 通常意味着什么？",
          a: "488 表示被叫侧无法接受 SDP 中的会话描述，常见是编解码或其参数不匹配（如 Offer 只带对端不支持的编码、带宽或模式参数），也可能是视频、数据通道等媒体类型被策略拒绝。排查时对比 Offer 与被叫能力、中间网元（SBC、MGCF）的编码配置。"
        }
      ],
      practice: "画一张“主叫 / 被叫 × 终端、无线、分组核心网、IMS”的 2×4 定界矩阵，给每格写出 2 个能判断该段有问题的信令证据（例如“有 INVITE 无 100 Trying”），并用一个自拟的示例案例走一遍定界过程。"
    },
    {
      id: "ims-quality",
      title: "MOS、丢包、时延与抖动",
      hours: 4,
      goals: [
        "理解主观 MOS、POLQA 客观 MOS 和 E-model 估算 MOS 的区别与适用场景",
        "能说清丢包、抖动、端到端时延如何相互转化并共同影响 MOS",
        "会读 RTCP 报告中的丢包率、累计丢包和到达间隔抖动，并能计算 RTT",
        "能对单通、断续、回声、杂音等语音质量问题做分段定界"
      ],
      concepts: ["MOS 1–5 分", "POLQA（P.863）与 PESQ（P.862）", "E-model 与 R 值（G.107）", "丢包与 PLC", "抖动缓冲（JBM）", "口到耳时延（G.114）", "RTCP SR / RR 与 RTT 计算", "单通与 TFT / NAT / SDP 地址", "编码速率自适应（CMR / ANBR）"],
      specs: [
        { id: "ITU-T P.863", note: "POLQA 客观语音质量评估" },
        { id: "ITU-T G.107", note: "E-model 传输规划模型" },
        { id: "ITU-T G.114", note: "单向传输时延建议" },
        { id: "TS 26.114", note: "IMS 多媒体电话的媒体处理与抖动缓冲要求" }
      ],
      quiz: [
        {
          q: "为什么说“抖动最终会变成时延或丢包”？",
          a: "接收端用抖动缓冲把到达时间不均的包重新排齐后匀速播放。缓冲调大，晚到的包也能等到，但每个包都多等了一段时间，端到端时延增加；缓冲调小，时延小，但超过缓冲深度才到的包只能当作丢失。所以抖动对用户而言只会表现为时延增加或丢包增加。"
        },
        {
          q: "通话中一方能听到另一方、另一方听不到（单通），可以从哪几段排查？",
          a: "先确认是哪个方向的 RTP 中断：看发送端是否发包、接收端是否收包、中间 SBC / ATGW 是否转发。常见原因有：SDP 中 c= 地址或端口错误、NAT 或 SBC 媒体锚定异常、专用承载 TFT 与实际媒体端口不匹配导致包被丢、RoHC 上下文异常、上行覆盖受限等。"
        }
      ],
      practice: "用 Wireshark 打开公开的 RTP 示例抓包（或自己用软电话抓的包），找到一条 RTCP RR，手工计算 RTT（A − LSR − DLSR），再用 RTP Stream Analysis 对比丢包和抖动；最后用本模块的示例时延预算表，估算你的场景下的口到耳时延。"
    },
    {
      id: "ims-drop-opt",
      title: "掉话与 SRVCC 优化",
      hours: 4,
      goals: [
        "能区分无线侧 QCI1 掉线、IMS 侧异常释放和用户感知掉话三种口径",
        "掌握 RTP 超时、会话刷新失败、无线链路失败、切换失败等掉话根因的信令特征",
        "能按准备阶段与执行阶段定位 SRVCC / eSRVCC 失败，并知道 Sv 接口与 ATCF 在其中的作用",
        "能给出掉话与 SRVCC 优化的优先级和常用手段"
      ],
      concepts: ["异常 BYE 与 Reason 头", "RTP / RTCP 超时", "Session-Expires 会话刷新（RFC 4028）", "RLF 与重建", "SRVCC 准备失败 / 执行失败", "STN-SR、C-MSISDN 与 Sv 接口", "ATCF / ATGW 锚定（eSRVCC）", "aSRVCC / bSRVCC", "VoNR 掉话与 EPS Fallback"],
      specs: [
        { id: "TS 23.216", note: "SRVCC 架构与流程" },
        { id: "TS 23.237", note: "IMS 业务连续性（eSRVCC、ATCF）" },
        { id: "TS 29.280", note: "Sv 接口" },
        { id: "RFC 4028", note: "SIP 会话定时器" }
      ],
      quiz: [
        {
          q: "SRVCC 准备阶段失败和执行阶段失败分别是什么现象？优化方向有何不同？",
          a: "准备阶段失败：eNB 发出带 SRVCC 指示的切换请求后，MME 经 Sv 让 MSC 准备 CS 目标资源失败，eNB 收到准备失败，UE 留在 LTE，若覆盖继续变差可能掉话；方向是查 Sv、MSC、目标 2G / 3G 资源和邻区数据。执行阶段失败：UE 收到切换命令后接入 CS 目标失败，方向是查目标小区覆盖、干扰、频点和邻区参数。"
        },
        {
          q: "eSRVCC 引入 ATCF / ATGW 解决了什么问题？",
          a: "普通 SRVCC 由用户归属地的 SCC AS 完成远端会话更新，媒体路径重定向要经过归属网络，切换中断时间长（漫游时更明显）。eSRVCC 在服务网络中把信令锚定在 ATCF、媒体锚定在 ATGW，切换时只在本地把媒体从 PS 侧切到 CS 侧，远端无感知，从而缩短语音中断。"
        }
      ],
      practice: "以一次自拟的长呼测试日志（示例）为对象：标出掉话时刻前 10 秒的 RSRP / SINR、测量报告、切换或 SRVCC 事件和最后几条 SIP 信令，按本模块的根因表判断属于哪一类掉话，并给出两条优化建议。"
    }
  ]
};
