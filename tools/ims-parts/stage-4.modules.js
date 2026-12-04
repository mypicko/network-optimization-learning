// 阶段 4 呼叫与业务
module.exports = {
  id: "I4", title: "呼叫与业务",
  summary: "把一次 VoLTE 呼叫拆到每一跳：SIP 信令如何穿过主被叫两侧 IMS、PCC 如何为语音建立专用承载、编解码和 RTP 如何承载声音，再到补充业务、短信和紧急呼叫这些“电话该有的功能”在 IMS 中怎么实现。",
  modules: [
    {
      id: "ims-call",
      title: "VoLTE 主被叫流程",
      hours: 5,
      goals: [
        "能画出带 precondition 的 VoLTE 主被叫完整时序，说清每条消息的作用",
        "能说出主叫 INVITE 中关键头域（Route、P-Preferred-Identity、P-Access-Network-Info、Supported、Security-Verify 等）的用途",
        "理解主叫侧 Service-Route、被叫侧 HSS 查询与 Path 如何决定 SIP 路由",
        "能根据响应码和时间轴初步判断呼叫失败或接续慢发生在哪一段"
      ],
      concepts: ["主叫 / 被叫会话（originating / terminating）", "Service-Route 与 Path", "ENUM 与 LIR/LIA 查询", "183 Session Progress 与 100rel / PRACK", "precondition 与 UPDATE", "被叫寻呼与寻呼策略区分", "P-Early-Media 早期媒体", "BYE / CANCEL 与失败响应码"],
      specs: [
        { id: "TS 24.229", note: "IMS 中基于 SIP / SDP 的呼叫控制流程" },
        { id: "TS 23.228", note: "IMS 会话建立的总体流程" },
        { id: "RFC 3262 / RFC 3311 / RFC 3312", note: "可靠临时响应、UPDATE、资源预留前提" },
        { id: "GSMA IR.92", note: "VoLTE 终端与网络功能基线" }
      ],
      flow: `sequenceDiagram
    participant UEA as UE-A
    participant PA as P-CSCF-A
    participant PCC as PCRF / PGW-A
    participant CORE as S-CSCF / TAS / I-CSCF
    participant UEB as P-CSCF-B / UE-B
    UEA->>PA: INVITE（SDP offer，curr:qos none）
    PA-->>UEA: 100 Trying
    PA->>CORE: INVITE
    CORE->>UEB: INVITE（iFC、ENUM、HSS 查询后）
    UEB->>CORE: 183 Session Progress（SDP answer，100rel）
    Note over UEB: 被叫侧同样经 Rx / Gx 建立 QCI 1
    CORE->>PA: 183
    PA->>PCC: Rx AAR（媒体描述）
    PCC->>UEA: Gx RAR，Create Bearer，建立 QCI 1 专用承载
    PA->>UEA: 183（SDP answer）
    UEA->>UEB: PRACK
    UEB-->>UEA: 200 OK（PRACK）
    UEA->>UEB: UPDATE（本端资源就绪）
    UEB-->>UEA: 200 OK（UPDATE）
    UEB->>UEA: 180 Ringing
    UEB->>UEA: 200 OK（INVITE）
    UEA->>UEB: ACK`,
      quiz: [
        { q: "为什么 VoLTE 被叫要等 UPDATE 交互完成后才发 180 Ringing？", a: "因为使用了资源预留前提（precondition）。被叫在双方 QCI 1 专用承载都建好之前振铃，用户可能接起来却没有语音通道。主叫用 UPDATE 报告本端资源已就绪（curr:qos local sendrecv），被叫确认本端也就绪后，期望状态全部满足，才开始提示用户并发 180。" },
        { q: "主叫 S-CSCF 是怎么把 INVITE 送到被叫所在 S-CSCF 的？", a: "被叫若为 Tel URI，主叫 S-CSCF 先做 ENUM 查询转换成 SIP URI，再按域名找到被叫归属网 I-CSCF；I-CSCF 通过 Cx 接口 LIR/LIA 向 HSS 查询被叫当前注册的 S-CSCF 并转发。被叫 S-CSCF 触发被叫业务后，沿注册时记录的 Path 找到 P-CSCF-B 送达终端。ENUM 查不到时转 BGCF 出局。" },
        { q: "主叫早挂、被叫忙这类情况在信令上分别是什么样？统计接通率时如何处理？", a: "振铃中主叫放弃会发 CANCEL，被叫对 INVITE 回 487 Request Terminated；被叫忙回 486 Busy Here（可能触发遇忙前转）。它们属于用户行为，统计网络接通率时通常要剔除，否则会把用户原因算成网络失败。" }
      ],
      practice: "下载一份公开的 VoLTE 或 SIP 呼叫抓包样例（如 Wireshark 示例库中的 SIP 包），或用两台安装 Linphone 的设备在局域网互拨并抓包，用 Wireshark 的 VoIP Calls → Flow Sequence 画出时序，标出 183 / PRACK / UPDATE / 180 / 200，并解读 INVITE 中的 Supported、Require 和 SDP 中的 qos 行（若样例未使用 precondition，说明缺了哪些消息）。"
    },
    {
      id: "ims-bearer",
      title: "资源预留与专用承载（QCI 1 / 5QI 1）",
      hours: 4,
      goals: [
        "理解 P-CSCF 作为 AF 通过 Rx 驱动 PCRF、再经 Gx 让 PGW 建立专用承载的设计原因",
        "能说出 Rx AAR 中 Media-Component-Description 主要 AVP 与 SDP 的对应关系",
        "能读懂 SDP 中 curr / des / conf 的 qos 行，判断资源预留进行到哪一步",
        "会估算语音 GBR，并对照 4G QCI 与 5G 5QI 的标准化特性"
      ],
      concepts: ["PCC 架构：AF / PCRF / PCEF", "Rx AAR / AAA / RAR / STR", "Media-Component-Description 与 Flow-Description", "Gx Charging-Rule-Install", "Create Bearer / E-RAB Setup", "precondition 的 local / remote 段", "GBR 与头开销、ROHC", "QCI 1/2/5 与 5QI 1/2/5", "承载丢失通知与 P-CSCF 代发 BYE"],
      specs: [
        { id: "TS 29.214", note: "Rx 接口" },
        { id: "TS 29.213", note: "SDP 到 QoS 参数的映射与 PCC 信令流程" },
        { id: "TS 23.203", note: "PCC 架构与标准 QCI" },
        { id: "TS 23.501", note: "5G QoS 模型与标准 5QI" }
      ],
      quiz: [
        { q: "为什么 VoLTE 的语音专用承载由网络发起，而不让终端自己申请？", a: "只有 IMS 业务层知道真实的会话编码、带宽和媒体端口，由 P-CSCF 把这些信息经 Rx 交给 PCRF 生成策略，可以防止终端私自申请高优先级 GBR 资源，让 QoS 与计费和真实 SIP 会话绑定，并在会话结束（STR）时立即回收资源。" },
        { q: "SDP 中 a=curr:qos local none 和 a=des:qos mandatory local sendrecv 一起出现，说明什么？", a: "写这条 SDP 的一方本端资源当前还没有预留（curr 为 none），而它期望本端双向资源必须就绪（mandatory sendrecv）才能继续。在前提满足之前被叫不会振铃；本端承载建好后会用 UPDATE 把 curr 改为 sendrecv。" },
        { q: "核心网侧语音 GBR 为什么明显高于编码速率？空口为什么不需要那么多？", a: "每 20 ms 一个语音包，RTP + UDP + IPv6 头共 60 字节，比 30 多字节的语音负载还大，所以 IP 层速率约为编码速率的近 3 倍。空口上 ROHC 能把这些头压到几个字节，实际占用远小于核心网按未压缩包计算的 GBR。" }
      ],
      practice: "按 4.2 的方法自己计算 AMR-WB 23.85 kbps 和 EVS 24.4 kbps 在 IPv4 与 IPv6 下的 IP 层速率（示例计算，不计 RTCP），列成表格；再找一份公开的 Diameter Rx 抓包样例或规范 TS 29.213 中的示例，对照 SDP 写出每个 AVP 的来源。"
    },
    {
      id: "ims-codec",
      title: "AMR-WB / EVS 编解码与 RTP / RTCP",
      hours: 4,
      goals: [
        "能比较 AMR-NB、AMR-WB、EVS 的带宽、速率和主要特性",
        "能读懂 SDP 中的 rtpmap / fmtp 编码参数并判断协商结果",
        "掌握 RTP 头各字段与 RTCP 报告的含义，能据此分析丢包、抖动和时延",
        "了解 CMR、RTCP-APP、ANBR 等速率自适应手段"
      ],
      concepts: ["AMR-WB 九种模式", "EVS 带宽与速率、信道感知模式", "EVS AMR-WB IO", "带宽高效 / 八位组对齐负载格式", "动态负载类型与 rtpmap", "RTP 序号、时间戳、SSRC", "RTCP SR / RR 与 b=RS / b=RR", "DTX / SID 与抖动缓冲", "CMR 与 ANBR"],
      specs: [
        { id: "TS 26.114", note: "IMS 多媒体电话的媒体处理与交互" },
        { id: "RFC 3550", note: "RTP / RTCP" },
        { id: "RFC 4867", note: "AMR / AMR-WB 的 RTP 负载格式" },
        { id: "TS 26.445", note: "EVS 编码详细说明（含 RTP 负载格式附录）" }
      ],
      quiz: [
        { q: "SDP 中 EVS 的 rtpmap 写成 EVS/16000/1，是否意味着它只能工作在宽带？", a: "不是。EVS 的 RTP 时钟频率固定为 16000，与实际音频带宽无关；实际带宽由 fmtp 中的 bw 参数（如 nb-swb）和编码器决定，可以是窄带、宽带、超宽带或全带。" },
        { q: "RTP 序号连续但时间戳出现大的跳变，一定是丢包吗？", a: "不一定。语音启用 DTX 时，静音期只周期性发 SID 帧，序号仍连续，时间戳会按实际采样时刻跳变。判断丢包应看序号是否断档，并结合 RTCP RR 中的丢包统计。" }
      ],
      practice: "用 Wireshark 打开一份公开的 RTP 语音样例包（或 Linphone 通话抓包），在 Telephony → RTP → RTP Streams 中查看丢包、抖动和时间戳增量，确认 20 ms 一帧的时间戳步长；再在 SDP 中找出协商选中的编码和 fmtp 参数。"
    },
    {
      id: "ims-mmtel",
      title: "MMTel 补充业务",
      hours: 4,
      goals: [
        "说清 MMTel 补充业务由 TAS 经 iFC 触发实现的方式，以及主被叫两侧各触发什么业务",
        "能说明号码显示 / 限制、呼叫前转、保持、等待、会议在 SIP 层面的实现机制",
        "理解 Ut 接口（XCAP + GBA）在终端设置业务中的作用与常见问题"
      ],
      concepts: ["MMTel 与 ICSI", "TAS 与 iFC 触发", "P-Asserted-Identity 与 Privacy", "CDIV 与 History-Info", "HOLD：sendonly / recvonly", "CW 与 Alert-Info", "会议工厂 URI 与 REFER", "呼叫限制与 ACR", "Ut / XCAP / GBA"],
      specs: [
        { id: "TS 24.173", note: "IMS 多媒体电话业务与补充业务总体" },
        { id: "TS 24.604", note: "通信转移（CDIV）" },
        { id: "TS 24.623", note: "Ut 接口上的 XCAP 业务配置" },
        { id: "TS 24.610", note: "通信保持（HOLD）" }
      ],
      quiz: [
        { q: "用户开启了主叫号码隐藏，网络是否会把 P-Asserted-Identity 删除？", a: "在信任域内不会删除，P-Asserted-Identity 仍要用于计费、紧急呼叫等；请求带 Privacy: id，只有送往不可信的一方或按被叫 OIP 签约不应呈现时，才由网络去掉身份信息。From 头通常同时改为匿名格式。" },
        { q: "VoLTE 中呼叫保持是如何实现的？", a: "保持方发 re-INVITE 或 UPDATE，SDP 方向属性改为 sendonly（或 inactive），对端回 recvonly；恢复时改回 sendrecv。网络可由 MRF 放保持音，语音专用承载一般保留不释放。" },
        { q: "VoLTE 下“不可达前转”为什么常常比电路域接续更慢？", a: "终端在弱覆盖时可能既不响应 INVITE 也没有注销注册，TAS 无法立即知道用户不可达，只能等待定时器超时或错误响应（408 / 480 / 503 等）后才前转，所以等待时间较长。" }
      ],
      practice: "在一部 VoLTE 手机上进入呼叫转移设置页，观察设置是否成功（如有条件，用手机抓包工具或电脑共享网络抓包，看是否出现到 XCAP 服务器的 HTTP 请求）；阅读 TS 24.604 中 CDIV 的 History-Info 示例，自己画出一次遇忙前转的信令时序。"
    },
    {
      id: "ims-sms",
      title: "短信：SMS over IMS 与 SGs",
      hours: 3,
      goals: [
        "比较 SMS over SGs、SMS in MME、SMS over IP 和 5G SMS over NAS 的路径与适用场景",
        "能画出 IMS 主叫、被叫短信流程，区分 SIP 层确认与 RP 层确认",
        "理解 IP-SM-GW 的角色与被叫域选择，能定位“能打电话不能发短信”类问题"
      ],
      concepts: ["SIP MESSAGE 与 application/vnd.3gpp.sms", "RP-DATA / RP-ACK / RP-ERROR", "+g.3gpp.smsip 特性标签", "IP-SM-GW", "202 Accepted 与投递报告", "被叫域选择与回退", "传输层互通 / 业务层互通", "SMS over SGs 与 SGd"],
      specs: [
        { id: "TS 23.204", note: "IP 接入上的短信业务架构" },
        { id: "TS 24.341", note: "IMS 短信的终端与网络流程" },
        { id: "TS 23.272", note: "SMS over SGs（CSFB 规范中定义）" }
      ],
      quiz: [
        { q: "IMS 主叫短信收到 202 Accepted，是否说明短信已经提交到短信中心？", a: "不是。202 只说明 IP-SM-GW 收到了 SIP MESSAGE。短信是否提交成功要看随后 IP-SM-GW 发来的新 MESSAGE 里装的是 RP-ACK 还是 RP-ERROR。" },
        { q: "被叫短信时，短信中心怎么知道要把短信交给 IP-SM-GW？", a: "用户 IMS 注册后，IP-SM-GW 经第三方注册得知用户能力，并把自己的地址登记到 HSS / HLR。短信中心做路由查询时得到 IP-SM-GW 地址，把短信交给它，再由 IP-SM-GW 决定走 IMS 还是回退到电路域、SGs 或 MME。" }
      ],
      practice: "在公开的 SIP 抓包样例或规范 TS 24.341 的示例中找到一条 SIP MESSAGE，确认 Content-Type 和 Request-URI；用在线 PDU 解码工具解析一段自己编写的 SMS-SUBMIT TPDU（内容和号码均为示例），理解 RP 层与 TP 层的嵌套关系。"
    },
    {
      id: "ims-emergency",
      title: "紧急呼叫",
      hours: 3,
      goals: [
        "说清 IMS 紧急呼叫与普通呼叫在 PDN 连接、注册、路由和承载上的区别",
        "掌握终端识别紧急号码的几种来源和网络兜底（380 Alternative Service）",
        "理解 E-CSCF、LRF、PSAP 的分工，以及紧急 SRVCC、5G 紧急业务回落"
      ],
      concepts: ["紧急 PDN 连接与 EPS 紧急附着", "ims-EmergencySupport 与 EMC BS 指示", "Emergency Number List", "紧急注册（sos 参数）", "urn:service:sos", "E-CSCF 与 LRF", "PSAP", "EATF 与 E-STN-SR", "紧急业务回落"],
      specs: [
        { id: "TS 23.167", note: "IMS 紧急会话架构" },
        { id: "TS 24.229", note: "终端与 CSCF 的紧急呼叫流程" },
        { id: "TS 23.401", note: "EPS 紧急承载业务" },
        { id: "RFC 5031", note: "紧急业务 URN" }
      ],
      quiz: [
        { q: "为什么 IMS 紧急呼叫由服务网（拜访网）的 E-CSCF 处理，而不回归属网 S-CSCF？", a: "紧急呼叫要按用户当前位置路由到当地的 PSAP，而且要求快速、可靠，甚至在没有有效签约时也可能需要接通。服务网掌握位置信息和当地 PSAP 路由，由 P-CSCF 直接交给本网 E-CSCF，借助 LRF 确定 PSAP，避免绕回归属网。" },
        { q: "终端没识别出紧急号码、把它当普通呼叫发出，网络可以怎么处理？", a: "P-CSCF 检测到紧急号码后，可以回 380 Alternative Service（消息体指示为紧急），让终端重新按紧急流程（紧急 PDN、紧急注册）发起；也可以由网络直接把它作为紧急呼叫路由，取决于运营商策略。" }
      ],
      practice: "阅读 TS 23.167 的架构图，自己画出“受限状态终端发起 IMS 紧急呼叫”从紧急附着到 PSAP 应答的全过程；在手机工程模式或日志中（不要真正拨打紧急号码）查看 Attach / TAU Accept 中下发的 Emergency Number List 与 EMC BS 指示。"
    }
  ]
};
