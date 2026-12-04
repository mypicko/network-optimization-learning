module.exports = [
  // ───────── 6.1 VoLTE / VoNR KPI 体系 ─────────
  { id: "ims-kpi-1", m: "ims-kpi", t: "single", q: "统计 IMS 初始注册成功率时，对 IMS-AKA 流程中第一个 REGISTER 收到的 401 Unauthorized，常见处理是？", o: ["计为注册失败", "视为正常质询，不计失败，第二个 REGISTER 也不重复计尝试", "计为终端问题", "计为 HSS 失败"], a: 1, e: "IMS-AKA 中第一个 REGISTER 收到携带 RAND / AUTN 的 401 是正常流程，常见口径不把它算失败，也不把随后的第二个 REGISTER 重复计入尝试次数。只有反复 401 循环才提示鉴权问题。" },
  { id: "ims-kpi-2", m: "ims-kpi", t: "single", q: "示例：主叫 INVITE 10000 次，180 / 200 共 9300 次，486 / 487 / 603 共 500 次，404 共 50 次，其余网络失败 150 次。按“用户行为计成功、404 从分子分母剔除”的口径，接通率约为？", o: ["93.0%", "95.5%", "97.0%", "98.5%"], a: 3, e: "(9300 + 500) ÷ (10000 − 50) ≈ 98.5%。93.0% 是只认 180 / 200 的口径。这说明比较报表前必须先对齐口径。" },
  { id: "ims-kpi-3", m: "ims-kpi", t: "multi", q: "下列哪些响应在网络侧接通率统计中常被视为“用户行为”而不计网络失败？", o: ["486 Busy Here", "487 Request Terminated", "503 Service Unavailable", "603 Decline"], a: [0, 1, 3], e: "486 被叫忙、487 主叫振铃前挂机导致 INVITE 被终止、603 被叫拒绝都是用户行为；503 是服务不可用，通常算网络失败。具体口径因运营商而异。" },
  { id: "ims-kpi-4", m: "ims-kpi", t: "judge", q: "无线侧 QCI1 E-RAB 掉线率与 IMS 侧掉话率统计依据相同，因此两者数值应当基本一致。", a: false, e: "无线侧只统计语音承载异常释放；IMS 侧还包括 RTP 超时、会话刷新失败、网元异常、对端网络等引起的异常释放，两者口径不同，数值不一致很常见。" },

  // ───────── 6.2 IMS 信令分析方法 ─────────
  { id: "ims-trace-1", m: "ims-trace", t: "single", q: "SIP 中用于标识一个事务、以 z9hG4bK 开头的是？", o: ["Call-ID", "Via 头的 branch 参数", "CSeq", "To tag"], a: 1, e: "Via 的 branch 参数标识事务，RFC 3261 规定以魔术串 z9hG4bK 开头；Call-ID 与 From / To tag 一起标识对话，CSeq 是对话内请求序号。" },
  { id: "ims-trace-2", m: "ims-trace", t: "single", q: "一次呼叫经过多个 B2BUA，Call-ID 在不同段发生变化，最常用来在 IMS 域内跨网元关联的标识是？", o: ["P-Charging-Vector 中的 icid-value", "User-Agent", "Max-Forwards", "Content-Length"], a: 0, e: "icid-value 是 IMS 计费关联标识，在 IMS 信任域内多数网元间保持不变，常用于跨网元关联；其余三个头与会话关联无关。" },
  { id: "ims-trace-3", m: "ims-trace", t: "multi", q: "关于 IMS 信令采集，下列说法正确的有？", o: ["终端芯片日志可以看到已解密的 SIP 明文", "Gm 接口上的 SIP 在 IPsec 启用加密时，需要密钥才能看到明文", "xDR 平台保留了每条消息的全部原始字段", "跨设备比较时间戳前应先对齐时钟偏差"], a: [0, 1, 3], e: "终端日志在终端内部采集，SIP 已是明文；Gm 侧加密时需密钥；xDR 是摘要化的话单记录，细节会丢失；多设备时钟不同步，比较前要对齐。" },
  { id: "ims-trace-4", m: "ims-trace", t: "judge", q: "P-Access-Network-Info 头可以携带接入类型和小区标识，常用于把 IMS 侧的失败落到具体小区。", a: true, e: "UE 在 P-Access-Network-Info 中填写接入类型（如 3GPP-E-UTRAN-FDD）和小区标识，是 IMS 信令关联无线位置的重要线索。" },

  // ───────── 6.3 接通率问题定界 ─────────
  { id: "ims-setup-opt-1", m: "ims-setup-opt", t: "single", q: "用户 IMS 注册收到 403 Forbidden，最优先排查的是？", o: ["无线覆盖", "PGW 负荷", "HSS 中的 IMS / VoLTE 签约数据", "RTP 端口配置"], a: 2, e: "403 表示禁止注册，常见于 HSS 未签约 IMS 业务、IMPU 与 IMPI 不匹配或漫游限制，应先查签约。无线和 PGW 问题通常表现为超时或无响应。" },
  { id: "ims-setup-opt-2", m: "ims-setup-opt", t: "single", q: "主叫收到 100 Trying 后长时间收不到 183，最终 408，被叫处于空闲态。最可能的问题段是？", o: ["被叫侧寻呼或被叫无线", "主叫侧 IPsec", "主叫编码配置", "主叫终端未带 Security-Client"], a: 0, e: "主叫已收到 100，说明主叫到 P-CSCF 正常；长期没有 183 且被叫空闲，优先怀疑被叫寻呼失败或被叫无线问题。Security-Client 属注册阶段，编码问题通常是 488。" },
  { id: "ims-setup-opt-3", m: "ims-setup-opt", t: "multi", q: "下列哪些情况可能导致 VoLTE 呼叫建立失败，且在 SIP 层表现为 580、503 或超时等泛化错误？", o: ["被叫 QCI1 专用承载建立失败", "precondition 资源迟迟未就绪", "被叫寻呼无响应", "被叫用户拒接"], a: [0, 1, 2], e: "专载失败、precondition 未满足、寻呼失败都是“非 SIP”环节失败，SIP 层只看到泛化错误或超时；被叫拒接是用户行为，表现为 603。" },
  { id: "ims-setup-opt-4", m: "ims-setup-opt", t: "judge", q: "IMS 侧统计到大量 408 超时，即可断定问题出在 IMS 核心网元。", a: false, e: "408 只说明某一跳没有在定时器内得到最终响应，根因常在下层，如被叫寻呼失败、无线差、TAC 配置错误，必须结合多接口信令定界。" },

  // ───────── 6.4 MOS、丢包、时延与抖动 ─────────
  { id: "ims-quality-1", m: "ims-quality", t: "single", q: "网管平台根据编码、丢包、时延等参数计算出的“估算 MOS”，通常基于哪类方法？", o: ["P.800 主观评测", "POLQA（P.863）", "E-model（G.107）等参数模型", "PESQ（P.862）"], a: 2, e: "网管、探针无法获得原始语音样本，只能用 E-model 等参数模型估算；POLQA、PESQ 是需要参考语音的客观有参考方法，P.800 是主观评测。" },
  { id: "ims-quality-2", m: "ims-quality", t: "single", q: "RTCP 示例：发送端收到 RR 的时刻 A 对应 10.250 s，LSR 对应 10.000 s，DLSR 为 0.130 s，RTT 约为？", o: ["0.380 s", "0.250 s", "0.130 s", "0.120 s"], a: 3, e: "RTT = A − LSR − DLSR = 10.250 − 10.000 − 0.130 = 0.120 s。" },
  { id: "ims-quality-3", m: "ims-quality", t: "multi", q: "关于丢包、抖动和时延的关系，下列说法正确的有？", o: ["增大抖动缓冲可减少晚到丢包，但会增加端到端时延", "空口重传降低丢包的同时可能增加抖动", "平均丢包率相同时，突发丢包与均匀丢包对 MOS 的影响相同", "降低编码速率可换取更强的抗误码能力"], a: [0, 1, 3], e: "抖动缓冲是时延与丢包的取舍；重传让包晚到，转化为抖动；突发丢包比均匀丢包伤害更大，PLC 难以掩盖；信道差时降速率可提升鲁棒性。" },
  { id: "ims-quality-4", m: "ims-quality", t: "judge", q: "QCI1 的包时延预算 100 ms 约束的是从说话人口到听话人耳的端到端时延。", a: false, e: "TS 23.203 中 QCI 的包时延预算针对 UE 到 PGW（PCEF）这一段，端到端时延还包括编码、对端核心网与空口、抖动缓冲、解码等环节。" },

  // ───────── 6.5 掉话与 SRVCC 优化 ─────────
  { id: "ims-drop-opt-1", m: "ims-drop-opt", t: "single", q: "大量 VoLTE 掉话集中发生在通话开始后相近的时长附近，最应优先检查？", o: ["会话定时器（Session-Expires）与各网元刷新配置", "PCI 规划", "编码速率", "IMS 注册周期"], a: 0, e: "固定时长附近集中掉话是会话刷新失败的典型特征，应检查 RFC 4028 会话定时器和中间网元的 re-INVITE / UPDATE 处理。" },
  { id: "ims-drop-opt-2", m: "ims-drop-opt", t: "single", q: "eSRVCC 中，MSC Server 为会话转移发起的 INVITE 所指向的 STN-SR 对应哪个网元？", o: ["S-CSCF", "ATCF", "HSS", "PCRF"], a: 1, e: "eSRVCC 在服务网络中部署 ATCF，STN-SR 指向 ATCF，由 ATCF 控制 ATGW 在本地完成媒体切换，缩短中断时间。" },
  { id: "ims-drop-opt-3", m: "ims-drop-opt", t: "multi", q: "下列哪些可能导致 SRVCC 准备阶段失败？", o: ["HSS 中缺少 STN-SR 签约", "2G / 3G 目标邻区漏配或无资源", "Sv 接口或 MSC Server 配置错误", "UE 接入目标小区时遇到强干扰"], a: [0, 1, 2], e: "签约缺失、目标资源不足、Sv 配置问题都发生在准备阶段；UE 接入目标小区失败属于执行阶段。" },
  { id: "ims-drop-opt-4", m: "ims-drop-opt", t: "judge", q: "开启 DTX 后，RTP 超时检测门限必须大于静音期 SID 帧的发送间隔，否则可能把正常静音误判为媒体超时。", a: true, e: "静音期只发低频 SID 帧，超时门限过短会误判。保持状态下的 sendonly / inactive 也需要检测逻辑识别。" }
];
