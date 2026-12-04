module.exports = [
  // ───────── 4.1 VoLTE 主被叫流程 ─────────
  { id: "ims-call-1", m: "ims-call", t: "single", q: "VoLTE 呼叫中，被叫用来携带 SDP answer、并要求主叫用 PRACK 确认的响应通常是？", o: ["100 Trying", "180 Ringing", "183 Session Progress", "200 OK"], a: 2, e: "被叫用 183 Session Progress 作为可靠临时响应（Require 100rel、RSeq）带回 SDP answer，主叫必须回 PRACK。100 Trying 是逐跳的非可靠响应；180 在资源前提满足后才发；200 OK 表示被叫摘机。" },
  { id: "ims-call-2", m: "ims-call", t: "single", q: "在被叫归属网中，I-CSCF 通过什么方式找到被叫当前注册的 S-CSCF？", o: ["经 Cx 接口向 HSS 发 LIR，从 LIA 得到 S-CSCF", "查询 ENUM 得到 S-CSCF 地址", "读取 INVITE 中的 Service-Route 头", "由 P-CSCF-B 在 INVITE 中告知"], a: 0, e: "I-CSCF 经 Cx 发 Location-Info-Request 查询 HSS。ENUM 是主叫 S-CSCF 把 Tel URI 转成 SIP URI 用的；Service-Route 是主叫侧注册时得到的路由；P-CSCF-B 在 S-CSCF 之后才出现。" },
  { id: "ims-call-3", m: "ims-call", t: "multi", q: "关于带 precondition 的 VoLTE 呼叫，下列说法正确的有？", o: ["主叫本端 QCI 1 建好后用 UPDATE 报告资源就绪", "被叫在双方资源前提满足后才振铃并发 180", "主被叫两侧的 QCI 1 专用承载是并行建立的", "被叫必须等主叫收到 180 后才开始建立自己的承载"], a: [0, 1, 2], e: "两侧 P-CSCF 在拿到 SDP answer 时各自经 Rx 触发承载，互不等待；主叫用 UPDATE 报告本端就绪，被叫在前提满足后才发 180。被叫的承载早在 183 阶段就开始建立，不会等 180。" },
  { id: "ims-call-4", m: "ims-call", t: "judge", q: "统计 VoLTE 网络接通率时，主叫在振铃中挂机导致的 487 Request Terminated 通常应作为用户行为剔除。", a: true, e: "主叫 CANCEL 后被叫对 INVITE 回 487 是正常结果，属于用户行为；同样 486（被叫忙）、603（拒接）一般也不计入网络失败。" },

  // ───────── 4.2 资源预留与专用承载 ─────────
  { id: "ims-bearer-1", m: "ims-bearer", t: "single", q: "P-CSCF 把 SDP 中的媒体信息报告给 PCRF 使用的接口和消息是？", o: ["Gx CCR", "Cx MAR", "Sh UDR", "Rx AAR"], a: 3, e: "P-CSCF 作为 AF 经 Rx 接口发 AAR（携带 Media-Component-Description）。Gx 是 PCRF 与 PGW 之间的接口；Cx 是 CSCF 与 HSS；Sh 是 AS 与 HSS。" },
  { id: "ims-bearer-2", m: "ims-bearer", t: "single", q: "在 SDP 资源预留中，主叫 offer 里的 a=curr:qos local none 表示？", o: ["主叫本端资源已经就绪", "主叫本端资源当前尚未预留", "对端资源不需要预留", "主叫要求对端在资源就绪时通知它"], a: 1, e: "curr 表示当前状态，local none 即写这条 SDP 的一方本端资源尚未预留。要求对端通知的是 conf 行；“不需要”应体现在 des 的强度上。" },
  { id: "ims-bearer-3", m: "ims-bearer", t: "multi", q: "下列关于 4G QCI 与 5G 5QI 标准化特性的说法正确的有？", o: ["5QI 1 的默认优先级数值比 5QI 5 小，因此更优先", "语音用 QCI 1 / 5QI 1，属于 GBR", "IMS 信令用 QCI 5 / 5QI 5，丢包率要求 10⁻⁶", "视频通话用 QCI 2 / 5QI 2，包时延预算 150 ms"], a: [1, 2, 3], e: "5QI 5 优先级数值为 10，5QI 1 为 20，数值越小越优先，所以信令比语音更优先；4G 中同样是 QCI 5（1）优先于 QCI 1（2）。其余三项正确。" },
  { id: "ims-bearer-4", m: "ims-bearer", t: "judge", q: "核心网侧为 VoLTE 语音配置的 GBR 通常与编码速率基本相等，例如 AMR-WB 12.65 kbps 对应约 12.65 kbps 的 GBR。", a: false, e: "GBR 按 IP 包计算，RTP + UDP + IP 头（IPv6 时 60 字节）比语音负载还大，以 20 ms 一帧计 AMR-WB 12.65 的 IP 层速率约 37 kbps，远高于编码速率。空口靠 ROHC 压缩头开销。" },

  // ───────── 4.3 编解码与 RTP / RTCP ─────────
  { id: "ims-codec-1", m: "ims-codec", t: "single", q: "AMR-WB 的采样率和大致音频带宽是？", o: ["8 kHz，约 300–3400 Hz", "16 kHz，约 50–7000 Hz", "32 kHz，约 50–14000 Hz", "48 kHz，约 20–20000 Hz"], a: 1, e: "AMR-WB 采样 16 kHz，带宽约 50–7000 Hz，即“高清语音”。8 kHz / 300–3400 Hz 是 AMR-NB；更高带宽属于 EVS 的超宽带 / 全带。" },
  { id: "ims-codec-2", m: "ims-codec", t: "single", q: "以 16 kHz RTP 时钟、20 ms 一帧发送语音时，相邻两个连续 RTP 包的时间戳增量是？", o: ["160", "20", "16000", "320"], a: 3, e: "16000 × 0.02 = 320。160 是 8 kHz 时钟（如 AMR-NB）下的增量；时间戳以采样数计，不是毫秒数。" },
  { id: "ims-codec-3", m: "ims-codec", t: "multi", q: "关于 EVS，下列说法正确的有？", o: ["SDP 中 EVS 的 RTP 时钟固定写为 16000", "只能工作在 13.2 kbps 单一速率", "支持 NB / WB / SWB / FB 多种音频带宽", "包含与 AMR-WB 互通的 AMR-WB IO 模式"], a: [0, 2, 3], e: "EVS 速率从 5.9 kbps（可变速率）到 128 kbps 有多档，13.2 kbps 常用于信道感知模式，但不是唯一速率。其余三项正确。" },
  { id: "ims-codec-4", m: "ims-codec", t: "judge", q: "RTCP 接收端报告（RR）可以提供丢包比例和到达间隔抖动，结合发送端报告还能估算往返时延。", a: true, e: "RR 包含丢包比例、累计丢包、最高序号、抖动以及 LSR / DLSR，配合 SR 的时间戳即可计算 RTT。" },

  // ───────── 4.4 MMTel 补充业务 ─────────
  { id: "ims-mmtel-1", m: "ims-mmtel", t: "single", q: "IMS 中补充业务（如呼叫前转）的业务逻辑通常由哪个网元执行？", o: ["P-CSCF", "TAS（MMTel AS）", "I-CSCF", "PCRF"], a: 1, e: "TAS 由 S-CSCF 按 iFC 触发，执行 MMTel 补充业务。P-CSCF 是接入代理，I-CSCF 是入口查询点，PCRF 负责策略和 QoS。" },
  { id: "ims-mmtel-2", m: "ims-mmtel", t: "single", q: "VoLTE 呼叫保持时，保持方在 SDP 中通常把媒体方向属性改为？", o: ["a=sendonly", "a=recvonly", "a=sendrecv", "删除 m= 行"], a: 0, e: "保持方发 a=sendonly（或 inactive），对端回 a=recvonly；恢复时改回 sendrecv。删除 m= 行不是保持的做法。" },
  { id: "ims-mmtel-3", m: "ims-mmtel", t: "multi", q: "关于 IMS 补充业务的实现，下列说法正确的有？", o: ["呼叫前转时 TAS 修改 Request-URI 并加入 History-Info", "会议可通过向会议工厂 URI 发 INVITE 再用 REFER 邀请成员实现", "终端通过 Ut 接口以 XCAP 读写业务配置", "号码隐藏意味着网络在任何位置都删除 P-Asserted-Identity"], a: [0, 1, 2], e: "号码隐藏是带 Privacy: id，信任域内仍保留 P-Asserted-Identity 用于计费和紧急呼叫等，只在向不可信方或按签约不呈现时去掉。其余三项正确。" },
  { id: "ims-mmtel-4", m: "ims-mmtel", t: "judge", q: "同一通 VoLTE 呼叫中，主叫用户的 TAS 和被叫用户的 TAS 可能分别被触发。", a: true, e: "主叫会话按主叫用户的 iFC 触发主叫侧业务（如 OIR、呼出限制），被叫会话按被叫的 iFC 触发被叫侧业务（如前转、等待），因此可能经过两个 TAS。" },

  // ───────── 4.5 短信 ─────────
  { id: "ims-sms-1", m: "ims-sms", t: "single", q: "SMS over IP 中，承载短信的 SIP 方法和 Content-Type 是？", o: ["INFO，text/plain", "NOTIFY，application/sms", "MESSAGE，application/vnd.3gpp.sms", "INVITE，application/sdp"], a: 2, e: "IMS 短信用 SIP MESSAGE，消息体为 application/vnd.3gpp.sms，内含 RP 层消息（RP-DATA 等）。" },
  { id: "ims-sms-2", m: "ims-sms", t: "single", q: "终端在 IMS 注册时用哪个特性标签声明自己支持 IMS 短信？", o: ["+g.3gpp.smsip", "+g.3gpp.icsi-ref", "+g.3gpp.srvcc-alerting", "+sip.instance"], a: 0, e: "+g.3gpp.smsip 表示支持 SMS over IP。icsi-ref 用于声明 IMS 通信业务（如 MMTel）；srvcc-alerting 与振铃态 SRVCC 有关；sip.instance 是终端实例标识。" },
  { id: "ims-sms-3", m: "ims-sms", t: "multi", q: "关于 IP-SM-GW，下列说法正确的有？", o: ["对短信中心而言它扮演类似 MSC 的角色", "被 S-CSCF 按 iFC 触发", "它直接与 eNB 交互传递短信", "被叫短信 IMS 投递失败时可回退到电路域等其他路径"], a: [0, 1, 3], e: "IP-SM-GW 位于 IMS 应用层，经 S-CSCF 收发 SIP MESSAGE，不直接与 eNB 交互。其余三项正确。" },
  { id: "ims-sms-4", m: "ims-sms", t: "judge", q: "IMS 主叫短信收到 SIP 202 Accepted，就说明短信已成功提交到短信中心。", a: false, e: "202 只表示 IP-SM-GW 收到了 MESSAGE。提交结果由随后网络发来的 MESSAGE 中的 RP-ACK 或 RP-ERROR 表示。" },

  // ───────── 4.6 紧急呼叫 ─────────
  { id: "ims-emergency-1", m: "ims-emergency", t: "single", q: "IMS 紧急呼叫的 INVITE 中，Request-URI 通常使用？", o: ["被叫 PSAP 的 SIP URI", "tel:110", "urn:service:sos 或其子类型", "终端的 IMPU"], a: 2, e: "紧急会话使用 RFC 5031 定义的紧急业务 URN，如 urn:service:sos 或 urn:service:sos.police；用户拨的号码可在 To 等头中体现，PSAP 由 E-CSCF 按位置选择。" },
  { id: "ims-emergency-2", m: "ims-emergency", t: "single", q: "IMS 紧急会话中，负责根据位置确定目标 PSAP 的网元组合是？", o: ["S-CSCF 与 HSS", "E-CSCF 与 LRF", "I-CSCF 与 SLF", "TAS 与 MRF"], a: 1, e: "P-CSCF 把紧急会话交给服务网 E-CSCF，E-CSCF 借助 LRF（位置检索功能）确定 PSAP。紧急呼叫不走归属网 S-CSCF。" },
  { id: "ims-emergency-3", m: "ims-emergency", t: "multi", q: "终端识别紧急号码的来源包括？", o: ["终端或 SIM 卡内置的紧急号码", "MME 在 Attach / TAU Accept 中下发的 Emergency Number List", "PSAP 在呼叫建立后告知终端", "终端未识别时网络回 380 Alternative Service 指示"], a: [0, 1, 3], e: "PSAP 是呼叫的终点，不负责告知终端哪些号码是紧急号码。网络兜底可回 380 让终端按紧急流程重发。" },
  { id: "ims-emergency-4", m: "ims-emergency", t: "judge", q: "已正常附着的终端发起紧急 PDN 连接时，请求类型为 emergency，且需要在请求中携带运营商规定的紧急 APN 名称。", a: false, e: "紧急 PDN 连接请求不带 APN，由服务网 MME 使用本地配置的紧急 APN 和 PGW。" }
];
