// IMS 场景题 · 阶段 4 呼叫与业务（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 4.1 VoLTE 主被叫流程 ─────────
  { id: "ims-call-s1", m: "ims-call", t: "single", q: "【场景】被叫接续慢（示例数据）：P-CSCF-B 在 t=0.3 s 转发 INVITE，UE-B 到 t=2.8 s 才回 100 Trying 和 183；PRACK、UPDATE 交互在 t=3.4 s 完成，t=3.6 s 收到 180。呼叫前 UE-B 处于 RRC 空闲态。时延主要耗在哪段，应先查什么？", o: ["主叫侧 QCI 1 专用承载建立慢，应查主叫 PCRF / PGW", "被叫寻呼环节，应查下行数据通知、寻呼重发及寻呼策略区分配置", "precondition 的 UPDATE 交互慢，应查主叫终端实现", "主叫 S-CSCF 的 ENUM 查询慢，应查 ENUM 服务器"], a: 1, e: "INVITE 已到 P-CSCF-B，UE-B 却过了 2.5 s 才回应，且 UE-B 原为空闲态，说明时间耗在 INVITE 触发下行数据通知、MME 寻呼到 UE-B 接入这一段。PRACK / UPDATE 到 180 合计只有约 0.8 s，主叫承载和 precondition 都不慢；ENUM 查询发生在 INVITE 到达被叫网之前，不计入这段时间。" },

  // ───────── 4.2 资源预留与专用承载 ─────────
  { id: "ims-bearer-s1", m: "ims-bearer", t: "multi", q: "【场景】网管巡检（示例数据）：某 PGW 上 QCI 1 专用承载在线数长期约 1200 个，而 IMS 侧同时段在线通话仅约 300 路。抽样信令显示 BYE / 200 OK 正常完成，但 P-CSCF 之后没有向 PCRF 发 Rx STR。下列判断哪些成立？", o: ["存在“残留承载”：SIP 会话已结束，但没有触发 Rx 会话终止，专用承载未被删除", "残留的 QCI 1 占用 GBR 资源，可能影响新呼叫的承载准入", "应核对 Rx 会话与 Gx 会话的对应关系，清理已无 SIP 会话对应的专用承载", "根因是终端没有回 BYE 的 200 OK，导致 P-CSCF 认为通话仍在进行", "删除残留 QCI 1 时会连同 QCI 5 默认承载一起删除，终端需重新注册"], a: [0, 1, 2], e: "正常挂机后 P-CSCF 应发 Rx STR，PCRF 经 Gx 删规则，PGW 删 QCI 1 专载；缺 STR 就会留下占 GBR 的残留承载，需按 Rx / Gx 会话核对清理（TS 29.214）。题干写明 BYE / 200 OK 正常，排除终端问题；释放语音专载不影响 QCI 5 默认承载，IMS 信令和注册保持。" },

  // ───────── 4.3 编解码与 RTP / RTCP ─────────
  { id: "ims-codec-s1", m: "ims-codec", t: "single", q: "【场景】高清语音投诉“声音发闷”（示例数据）：RTCP 统计丢包 0.3%、抖动约 8 ms，但估算 MOS 只有约 3.2。解析 RTP 负载，整通电话都工作在 AMR-WB 6.60 kbps，对端 SDP answer 中为 mode-set=0，通话中未见其他速率的 CMR。最可能的原因是？", o: ["抖动缓冲设置过深，时延过大拉低 MOS", "空口丢包严重，终端靠丢包隐藏勉强维持", "SDP 协商把 mode-set 限定在最低速率档，应核查对端或中间网元的 SDP 配置", "RTP 时间戳增量设置错误，导致播放速度异常"], a: 2, e: "AMR-WB 的 mode 0 就是 6.60 kbps，mode-set=0 把整通电话锁在最低速率，丢包、抖动都不高而 MOS 偏低正符合这一特征（RFC 4867）。抖动只有 8 ms，不需要深缓冲；丢包 0.3% 不算严重；时间戳错误会表现为变调或断续，而不是整体音质发闷。" },

  // ───────── 4.4 MMTel 补充业务 ─────────
  { id: "ims-mmtel-s1", m: "ims-mmtel", t: "single", q: "【场景】（示例数据）用户 B 设置了“不可达时转语音信箱”。B 在隧道内弱覆盖，未注销注册。被叫 TAS 向 B 转发 INVITE 后收不到任何响应，约 20 s 后才改写 Request-URI 指向语音信箱并加 History-Info，同时向主叫回 181。主叫投诉“等很久才转到信箱”。最合理的解释和优化是？", o: ["弱覆盖终端既不应答也未注销，TAS 只能靠无响应定时器判断不可达；可结合寻呼时长评估后适当缩短该定时器", "TAS 把这次呼叫误判为无应答前转（CFNR），应修改用户的前转类型", "主叫 TAS 执行号码隐藏（OIR）耗时过长，应优化主叫侧业务触发", "History-Info 头过长导致语音信箱处理慢，应删除 History-Info"], a: 0, e: "B 始终没有任何响应（连 180 都没有），TAS 无法立即得知不可达，只能等定时器超时再执行 CFNRc，这是 VoLTE 不可达前转偏慢的典型原因。CFNR 以振铃后无人接为前提，本例没有振铃；OIR 在主叫侧且很快完成；语音信箱最终正常接听，说明 History-Info 没有造成问题，而且它承载前转原因，不应删除。" },

  // ───────── 4.5 短信 ─────────
  { id: "ims-sms-s1", m: "ims-sms", t: "multi", q: "【场景】用户投诉收短信偶尔重复（示例数据）。信令：IP-SM-GW → UE MESSAGE（RP-DATA）；UE → 200 OK；此后 30 s 内 IP-SM-GW 一直没有收到 UE 发来的携带 RP-ACK 的 MESSAGE，随后同一条短信又经 SGs 下发到终端。下列判断哪些成立？", o: ["终端回 200 OK 只说明 SIP MESSAGE 已送达，投递是否成功要看随后的 RP-ACK", "投递报告未在定时器内到达，IP-SM-GW 按策略回退到其他域重发，造成重复", "应在 Gm 与 ISC 两侧抓包，确认 UE 的 RP-ACK MESSAGE 停在了哪一跳", "应检查 IP-SM-GW 的被叫域选择与重试定时器配置", "根因是 UE 注册时没有带 +g.3gpp.smsip，所以 IMS 投递必然失败"], a: [0, 1, 2, 3], e: "被叫短信有 SIP 与 RP 两层确认：200 OK 后终端还要发带 RP-ACK 的 MESSAGE，IP-SM-GW 收不到就可能回退电路域或 SGs 重投，用户便收到两次（TS 24.341）。所以要沿 Gm、ISC 查 RP-ACK 丢在哪，并核对重试与域选择策略。IP-SM-GW 已经走 IMS 投递且终端回了 200 OK，说明终端带了 smsip 能力，最后一项不成立。" },

  // ───────── 4.6 紧急呼叫 ─────────
  { id: "ims-emergency-s1", m: "ims-emergency", t: "single", q: "【场景】在获准的测试环境中验证紧急呼叫（示例数据）：该区域普通 VoLTE 呼叫正常，终端已正常附着；但拨打紧急号码时终端发起的是 CSFB 紧急呼叫。核查 TAU Accept：IMS VoPS=支持，紧急承载业务支持（EMC BS）=不支持。最可能的原因是？", o: ["eNB 未在 SIB1 广播 ims-EmergencySupport", "LRF 中小区与 PSAP 的映射数据错误", "网络未下发紧急号码列表，终端没有识别出紧急号码", "MME 未置位 EMC BS 指示，终端据此改走电路域发起紧急呼叫"], a: 3, e: "EMC BS 为不支持时，终端不会在该网络上走 IMS 紧急流程，而按域选择改用电路域，与 TAU Accept 中的证据吻合（TS 24.301 网络特性指示）。SIB1 的 ims-EmergencySupport 针对受限状态终端，本例终端已正常附着；LRF 映射错误会把呼叫送到错误的 PSAP，不会导致 CSFB；终端已发起紧急类 CSFB，说明它识别出了紧急号码。" }
];
