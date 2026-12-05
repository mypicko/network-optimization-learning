// IMS 场景题 · 阶段 1 SIP 与 SDP（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 1.1 SIP 消息、事务与响应码 ─────────
  { id: "ims-sip-s1", m: "ims-sip", t: "single", q: "【场景】（示例数据）A 呼叫 B：INVITE → 100 Trying，约 2 秒后 A 收到 480 Temporarily Unavailable，B 的手机没有振铃。跟踪显示被叫侧 I-CSCF 的 LIA 表明 B 处于未注册状态，B 没有签约未注册前转业务，请求从未到达任何 P-CSCF。最可能的原因是？", o: ["B 正在通话中，且没有开通呼叫等待", "主叫与被叫没有共同支持的语音编码", "主叫 A 的签约不允许发起该呼叫", "B 当前没有在 IMS 注册（如关机或注册已失效）"], a: 3, e: "480 表示被叫暂时不可达。题干中 LIA 显示 B 未注册、请求从未到达 B 的 P-CSCF，又没有未注册前转业务可以接管，所以由被叫侧返回 480。被叫忙通常回 486；编码无交集回 488，而且要请求到达被叫才谈得上协商；主叫签约限制一般在主叫侧以 403 拒绝，不会走到被叫侧查询 HSS。" },

  // ───────── 1.2 对话、路由与 Route / Record-Route ─────────
  { id: "ims-dialog-s1", m: "ims-dialog", t: "single", q: "【场景】（示例数据）某类通话总在约 30 分钟时被释放，建立时协商 Session-Expires: 1800;refresher=uac。通话第 15 分钟，UE-A 发出用于刷新的 UPDATE，经 P-CSCF、S-CSCF 到达以 B2BUA 方式工作的 TAS 后，收到 481 Call/Transaction Does Not Exist。最可能的原因是？", o: ["Session-Expires 低于网络要求的下限，会话定时器协商失败", "TAS 上该对话的状态已不存在（如被异常清除），刷新失败后会话到期被释放", "UPDATE 不是初始请求，S-CSCF 没有用 iFC 把它触发到 TAS", "空口掉话导致 UE-A 失去 IMS 注册"], a: 1, e: "481 表示接收方找不到请求对应的对话或事务。刷新被 TAS 以 481 拒绝，会话在 1800 秒到期时释放，与“固定约 30 分钟断开”吻合（RFC 4028）。下限不足应在建立时就回 422，而本次已协商成功；对话内请求本就沿 Record-Route 形成的路由集到达 TAS，不依赖 iFC；UPDATE 能送达并收到响应，说明注册和链路仍然正常。" },

  // ───────── 1.3 SDP 与 Offer/Answer ─────────
  { id: "ims-sdp-s1", m: "ims-sdp", t: "multi", q: "【场景】（示例数据）用户投诉通话不够高清。Offer：m=audio 49152 RTP/AVP 116 107；a=rtpmap:116 AMR-WB/16000/1；a=rtpmap:107 AMR/8000/1。Answer：m=audio 30000 RTP/AVP 107；a=rtpmap:107 AMR/8000/1；a=sendrecv。下列判断哪些成立？", o: ["本次协商结果是 AMR 窄带，用户感受与 SDP 一致", "Answer 只保留负载类型 107，符合 Offer/Answer 规则", "Answer 端口 30000 与 Offer 的 49152 不同，说明协商出错", "应查 Answer 由谁生成：被叫可能是不支持 AMR-WB 的终端，或经 MGCF 互通的 CS 用户", "Answer 没有列出 AMR-WB，网络应改回 488 Not Acceptable Here"], a: [0, 1, 3], e: "Answer 的 m= 行只含 107（AMR/8000），最终为窄带，与投诉吻合；从 Offer 列出的编码中挑选作答是合法的（RFC 3264）。m= 行端口是各自的接收端口，两端不同很正常。只有找不到任何可接受的编码时才回 488，这里已有共同编码。SDP 可能被互通网元改写，因此要分清 Answer 是被叫终端还是 MGCF 生成的。" },

  // ───────── 1.4 IMS 里的 SIP 扩展 ─────────
  { id: "ims-sip-ext-s1", m: "ims-sip-ext", t: "single", q: "【场景】（示例数据）主叫 INVITE 的 SDP 含 a=curr:qos local none、a=des:qos mandatory local sendrecv。183（Require: 100rel, precondition）→ PRACK → 200 OK 均正常，但主叫始终没发 UPDATE，被叫未振铃，10 秒后主叫发 CANCEL。最可能的原因是？", o: ["主叫侧 QCI 1 语音专用承载没有建立成功", "被叫终端不支持 100rel，183 没有被可靠传送", "主叫的 IMS 注册已失效，P-CSCF 没有接受该 INVITE", "被叫正忙，被叫侧网络没有下发 180"], a: 0, e: "UPDATE 由主叫在本端资源就绪后发出（a=curr:qos local sendrecv）；一直发不出，说明主叫侧 QCI 1 专用承载没建好，precondition 不满足，被叫不振铃。183 带 100rel 且 PRACK 得到 200 OK，排除可靠性问题；183 能返回，说明 INVITE 已被 P-CSCF 接受并送达被叫；被叫忙会回 486，不会停在 183。" }
];
