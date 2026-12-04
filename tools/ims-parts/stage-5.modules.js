// 阶段 5 语音连续性与互通
module.exports = {
  id: "I5", title: "语音连续性与互通",
  summary: "IMS 语音离不开与其他网络的衔接：通话中离开 LTE 时的 SRVCC / eSRVCC 与主被叫域选择，与电路域和 PSTN 的信令媒体互通，漫游时 IMS 放在哪一边，以及 5G SA 下 VoNR 与 EPS Fallback 的取舍。",
  modules: [
    {
      id: "ims-srvcc",
      title: "SRVCC / eSRVCC 与 T-ADS 域选择",
      hours: 4,
      goals: [
        "从 IMS 视角理解会话锚定：接入腿与远端腿、SCC AS 在 AS 链中的位置",
        "能说清 ATCF 在注册时如何进入路径、STN-SR 如何被更新，以及 eSRVCC 切换时 IMS 侧的动作",
        "了解 mid-call、aSRVCC 等增强与终端特性标签的关系",
        "掌握主叫域选择的终端参数和 T-ADS 被叫域选择的网络流程"
      ],
      concepts: ["接入腿 / 远端腿", "SCC AS 锚定", "STN-SR 与 C-MSISDN", "ATCF / ATGW 与 Path", "ATU-STI", "mid-call / aSRVCC 特性标签", "IMS VoPS 与语音域偏好", "T-ADS 与 S6a T-ADS 数据请求", "CSRN"],
      specs: [
        { id: "TS 23.237", note: "IMS 业务连续性（SCC AS、ATCF、T-ADS）" },
        { id: "TS 23.216", note: "SRVCC 的 EPC 与电路域部分" },
        { id: "TS 24.237", note: "IMS 业务连续性的终端与网络 SIP 流程" },
        { id: "TS 23.221", note: "终端域选择相关参数" }
      ],
      quiz: [
        { q: "为什么 SCC AS 在主叫会话中应是第一个被触发的 AS、在被叫会话中应是最后一个？", a: "这样 SCC AS 位于 AS 链中最靠近终端的位置，SRVCC 时只需替换它到终端之间的接入腿，其余 AS 和远端腿都不受影响；若其他 AS 位于它与终端之间，切换后这些 AS 的会话状态会与实际路径不一致。" },
        { q: "eSRVCC 中 HSS 里的 STN-SR 是怎么变成指向 ATCF 的？", a: "注册时 ATCF 进入 Path 并分配指向自己的 STN-SR；SCC AS 经第三方注册得到该信息后，通过 Sh 接口更新 HSS 中的 STN-SR，HSS 再把它推送给 MME。SRVCC 时 MSC Server 用这个 STN-SR 发起转移，INVITE 就到达 ATCF。" },
        { q: "T-ADS 如何知道被叫当前所在区域是否支持 IMS 语音？", a: "SCC AS 经 Sh 向 HSS 请求 T-ADS 信息，HSS 通过 S6a 的 IDR（带 T-ADS 数据请求）向 MME 查询，MME 返回 IMS VoPS 支持情况、RAT 类型和最近活动时间，SCC AS 据此决定送 IMS 还是电路域。" }
      ],
      practice: "画一张对比图：同一次 SRVCC 在“锚定在 SCC AS”和“锚定在 ATCF / ATGW”两种情况下，切换前后各段 SIP 对话和媒体路径的变化；再在手机设置或工程模式中查看语音域偏好、VoLTE 开关等参数，说明它们对主叫域选择的影响。"
    },
    {
      id: "ims-interwork",
      title: "与 CS / PSTN 互通",
      hours: 4,
      goals: [
        "能说明 ENUM 查询失败后 S-CSCF → BGCF → MGCF 的出局路由过程",
        "掌握 SIP 与 ISUP 主要消息和原因值的映射关系",
        "理解 IM-MGW 在转码、回铃音、DTMF 方面的作用，能定界互通问题"
      ],
      concepts: ["ENUM 与 NAPTR", "BGCF 出局选择", "MGCF 信令转换", "IM-MGW 与 H.248（Mn）", "INVITE↔IAM、180↔ACM、200↔ANM、BYE↔REL", "ISUP 原因值映射", "转码与 G.711", "早期媒体与带内回铃音", "号码规整与 phone-context"],
      specs: [
        { id: "TS 29.163", note: "IMS 与电路域网络的互通" },
        { id: "TS 29.332", note: "MGCF 与 IM-MGW 之间的 Mn 接口" },
        { id: "RFC 3398", note: "ISUP 与 SIP 的映射" },
        { id: "RFC 6116", note: "ENUM" }
      ],
      quiz: [
        { q: "S-CSCF 什么时候把呼叫交给 BGCF？", a: "当被叫 Tel URI 经 ENUM 查询得不到 SIP URI（号码不属于 IMS 用户）时，S-CSCF 认为被叫在电路域或 PSTN，就把请求交给 BGCF；BGCF 再选择本网 MGCF 出局，或交给另一网络的 BGCF。" },
        { q: "IMS 用户呼叫固话，振铃时听到的回铃音是从哪里来的？", a: "通常来自电路域侧：被叫交换机在带内送回铃音，IM-MGW 透传到 IMS 侧，MGCF 发 183 带 SDP（配合 P-Early-Media 等）让 IMS 终端播放早期媒体，而不是终端本地生成。" }
      ],
      practice: "按 RFC 6116 的规则，把示例号码 +8615500000003 转换成 ENUM 查询域名；再用 Wireshark 打开一份公开的 ISUP 或 SIP-I 样例抓包（如有），对照本模块表格写出每条 ISUP 消息对应的 SIP 消息。"
    },
    {
      id: "ims-roaming",
      title: "漫游：S8HR 与 LBO",
      hours: 3,
      goals: [
        "说清 VoLTE 漫游中 IMS APN 的 PGW、P-CSCF 和媒体放在哪一边会形成哪些架构",
        "比较 LBO 与 S8HR 的优缺点，理解 S8HR 成为主流的原因",
        "了解 S8HR 下紧急呼叫、合法监听、SRVCC、VoPS 指示等需要额外处理的问题"
      ],
      concepts: ["拜访网 VPLMN / 归属网 HPLMN", "LBO-HR / LBO-VR", "S8HR", "P-Visited-Network-ID", "IBCF 与 IPX", "漫游 VoPS 指示", "本地紧急呼叫", "5G 归属路由"],
      specs: [
        { id: "GSMA IR.65", note: "IMS 漫游与互通指南" },
        { id: "GSMA IR.88", note: "LTE 漫游指南" },
        { id: "TS 23.228", note: "IMS 架构中的漫游相关描述" }
      ],
      quiz: [
        { q: "S8HR 为什么比 LBO 更容易部署？", a: "S8HR 中 IMS APN 和普通数据一样经 S8 回到归属网 PGW，P-CSCF 也在归属网，拜访网 IMS 不参与普通呼叫，只需拜访网支持 QCI 1 / QCI 5 的漫游承载并正确设置 VoPS 指示；LBO 则要求双方部署 IMS 互联并对齐大量 SIP 细节，互通测试成本高。" },
        { q: "S8HR 方案下紧急呼叫怎么处理？", a: "紧急呼叫必须本地处理，不能回归属网。终端在拜访网建立本地紧急 PDN 连接并做本地 IMS 紧急注册，由拜访网 E-CSCF 路由到当地 PSAP；拜访网不支持 IMS 紧急时，终端走电路域。" }
      ],
      practice: "画两张图分别表示 LBO 与 S8HR 下一次漫游 VoLTE 呼叫的信令路径和媒体路径，标出每个网元所在的网络；对照 GSMA IR.65 的公开版本，列出 S8HR 需要拜访网配合的事项清单。"
    },
    {
      id: "ims-vonr",
      title: "VoNR 与 EPS Fallback",
      hours: 4,
      goals: [
        "能画出 VoNR 呼叫中 P-CSCF → PCF → SMF → AMF → gNB 的 5QI 1 QoS 流建立过程",
        "能说清 EPS Fallback 的触发点、有无 N26 两种回落路径和 IMS 会话如何延续",
        "比较 VoNR 与 EPS Fallback 在时延、网络要求和移动性上的差别",
        "掌握 SA 语音常见问题的定界思路"
      ],
      concepts: ["5GS 网络特性中的 IMS VoPS", "ims DNN 与 5QI 5", "N5 / Rx 与 N7", "PDU Session Resource Modify", "QFI 与 SDAP 映射", "EPS Fallback 拒绝原因", "N26 切换与重定向", "SMF+PGW-C 合设与 IP 保持", "VoNR 转 VoLTE 切换"],
      specs: [
        { id: "TS 23.502", note: "5GS 流程（含 EPS Fallback 与 PDU 会话修改）" },
        { id: "TS 23.501", note: "5GS 架构、QoS 模型与 IMS 语音支持" },
        { id: "TS 23.503", note: "5G 策略控制框架" },
        { id: "GSMA NG.114", note: "5G IMS 语音与视频业务配置" }
      ],
      flow: `sequenceDiagram
    participant UE
    participant gNB
    participant AMF
    participant SMF as SMF+PGW-C
    participant PCF
    participant P as P-CSCF
    UE->>P: INVITE（经 5QI 5 QoS 流）
    Note over P: 被叫侧返回 183（SDP answer）
    P->>PCF: N5 或 Rx：媒体描述
    PCF->>SMF: N7：新增 5QI 1 策略
    SMF->>AMF: N1N2 消息传递
    AMF->>gNB: PDU Session Resource Modify Request（5QI 1）
    gNB->>UE: RRCReconfiguration（语音 DRB）
    UE-->>gNB: RRCReconfigurationComplete
    gNB->>AMF: PDU Session Resource Modify Response
    Note over gNB: 若配置 EPS Fallback，则在此拒绝 5QI 1 并把 UE 送往 LTE
    P->>UE: 183 / 180 / 200 OK
    UE->>P: PRACK / UPDATE / ACK`,
      quiz: [
        { q: "采用 EPS Fallback 的 SA 网络，为什么在注册时仍把 IMS VoPS 指示为支持？", a: "因为在该网络中 IMS 语音确实可以完成，只是语音媒体在呼叫建立时被送到 LTE 承载。指示为支持，终端才会在 NR 上建立 IMS PDU 会话、完成 IMS 注册并在 NR 上发起或接收呼叫，由 gNB 在 5QI 1 建立时触发回落。" },
        { q: "EPS Fallback 有无 N26 有什么区别？", a: "有 N26 时，gNB 触发 5GS 到 EPS 的系统间切换，会话上下文经 N26 传递，中断短；无 N26 时，gNB 释放 RRC 并重定向到 LTE，终端在 EPS 做 TAU 或附着，借助 HSS+UDM 中保存的 SMF+PGW-C 信息恢复 IMS PDN（同一 IP），时延更长。" },
        { q: "VoNR 通话中用户走出 NR 覆盖，通话怎样保持？", a: "通常经 N26 做 NR 到 LTE 的系统间切换，5QI 1 QoS 流映射为 QCI 1 EPS 承载，IMS 会话不变，相当于 VoNR 转成 VoLTE；到 LTE 后再出覆盖，则由 LTE 侧 eSRVCC 等机制兜底。" }
      ],
      practice: "对照本模块的两张时序图，在 5G 手机工程模式或路测日志中（若有条件）找出一次 SA 下的呼叫，判断它是 VoNR 还是 EPS Fallback：看 PDU Session Resource Modify 是否建立 5QI 1、是否出现到 LTE 的切换或重定向；没有现网条件时，用规范 TS 23.502 的流程图完成同样的分段标注。"
    }
  ]
};
