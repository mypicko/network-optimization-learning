// LTE 场景题 · 阶段 4 EPC 核心网（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 4.1 EPC 网元与接口详解 ─────────
  { id: "lte-epc-s1", m: "lte-epc", t: "single", q: "【场景】某 SGW 板卡异常重启后（示例数据），一批已在线用户手机仍显示 4G、S1-MME 信令正常，但无法上网。eNB 侧抓包：eNB 向 SGW 发出上行 G-PDU 后，收到 SGW 回送的 GTP-U Error Indication。最合理的判断是？", o: ["eNB 与 MME 之间的 SCTP 链路中断，S1AP 无法传递", "SGW 中已不存在与该上行 TEID 对应的承载上下文，收到的 G-PDU 无法匹配", "PGW 地址池耗尽，无法为终端分配 IP 地址", "MME 下发的 KeNB 有误，导致 S1-U 上的数据解密失败"], a: 1, e: "Error Indication 是 GTP-U 节点收到无对应上下文的 TEID 数据时的回应（TS 29.281），结合 SGW 刚重启，说明承载上下文已丢失，需释放后重建。S1-MME 信令正常，排除 SCTP 断链；地址池耗尽只影响新建 PDN 连接，已在线用户已有 IP；KeNB 用于空口 PDCP 安全，S1-U 上不做该解密。" },

  // ───────── 4.2 附着与默认承载建立 ─────────
  { id: "lte-attach-s1", m: "lte-attach", t: "multi", q: "【场景】物联网卡附着失败（示例数据）：Attach Request（捎带 PDN 连接请求，APN 为终端预置）→ 鉴权、NAS 安全模式成功 → S6a ULA 成功 → MME 未发 Create Session Request 即回 Attach Reject（EMM #19，ESM #27）。哪些判断成立？", o: ["鉴权和 NAS 安全模式已通过，可以排除卡内 K / OPc 与 HSS 不一致", "失败发生在默认承载（PDN 连接）建立阶段，应核对终端预置 APN、HSS 签约 APN 以及 MME 为该 APN 选择 PGW 的 DNS 配置", "根因是 SGW 拒绝了 Create Session Request", "原因值表示 MME 拥塞，终端应启动 T3346 回退"], a: [0, 1], e: "鉴权、安全模式、ULA 都成功，说明卡数据和签约获取正常；#19 加 ESM #27 指向 APN 缺失或未知，问题在 PDN 连接阶段，需查 APN 与 PGW 选择。MME 根本没发 Create Session Request，谈不上 SGW 拒绝；拥塞是 EMM #22 并带 T3346，与本例不符（TS 24.301）。" },

  // ───────── 4.3 EPS 承载与 QoS ─────────
  { id: "lte-bearer-s1", m: "lte-bearer", t: "single", q: "【场景】某行业用户签约了游戏加速：PCRF 按服务器 IP 与 UDP 端口 3000–3100 下发 QCI 3 专用承载（示例数据）。游戏服务器升级后改用端口 4000，用户反映高峰期明显卡顿；核心网查询显示该专用承载仍然存在。最可能的原因是？", o: ["专用承载已被 eNB 释放，业务失去 GBR 保障", "QCI 3 是 Non-GBR 承载，本身就不提供速率保障", "UE-AMBR 被其他业务占满，游戏流量被限速", "新端口的报文不再匹配专用承载 TFT 中的包过滤器，被映射到默认承载传输"], a: 3, e: "业务流靠 TFT 包过滤器映射到承载：下行由 PGW、上行由 UE 匹配，不匹配任何专用承载过滤器的流量走默认承载（如 QCI 9），高峰期自然没有保障。题干说专用承载仍存在，排除被释放；QCI 3 属于 GBR（TS 23.203）；UE-AMBR 只约束 Non-GBR 承载总和，且无证据显示被占满。" },

  // ───────── 4.4 TAU、寻呼与服务请求 ─────────
  { id: "lte-tau-s1", m: "lte-tau", t: "single", q: "【场景】用户在地下车库停留约 2 小时（示例数据，T3412 为 54 分钟），回到地面首次上网很慢。信令显示：UE 发 Service Request，MME 回 Service Reject（EMM #10 Implicitly detached），随后 UE 重新发起 Attach。最可能的原因是？", o: ["车库内无覆盖，周期 TAU 发不出去，MME 的移动可达定时器和隐式分离定时器先后超时，删除了 UE 上下文", "MME 拥塞，拒绝了服务请求", "鉴权时 RES 与 XRES 不一致，USIM 被判为无效", "UE 在 TAI 列表内移动时没有发起 TAU，属于终端缺陷"], a: 0, e: "#10 表示网络已隐式分离终端：长时间无覆盖导致周期 TAU 缺失，移动可达定时器（默认比 T3412 长 4 分钟）超时后再经隐式分离定时器超时，MME 删除上下文，UE 只能重新附着。拥塞应为 #22；RES 不符会收到 Authentication Reject 且需关机或换卡；TAI 列表内移动本就不需要 TAU。" },

  // ───────── 4.5 鉴权与安全（EPS-AKA）─────────
  { id: "lte-security-s1", m: "lte-security", t: "single", q: "【场景】一批新卡在多个区域首次开机均附着失败（示例数据）。UE 对 Authentication Request 回 Authentication Failure（#20 MAC failure）；MME 用 Identity Request 取得 IMSI 后重新鉴权，仍回 #20。同区老用户正常。下一步应先查什么？", o: ["请 HSS 用 AUTS 重同步 SQN", "检查 eNB 上 AS 加密与完整性算法的优先级配置", "核对 HSS 中为这批卡录入的 K / OPc 与制卡数据是否一致", "查询 EIR，确认这批终端 IMEI 是否在黑名单中"], a: 2, e: "#20 表示终端算出的 MAC 与 AUTN 不符；问题只出在同一批新卡、跨多个区域，且老用户正常，最常见的是 HSS 录入的 K / OPc 与卡内不一致，基本排除伪基站。SQN 重同步对应 #21；AS 算法在后续的 AS 安全模式才用到；IMEI 黑名单表现为 #6 Illegal ME，且发生在鉴权之后。" },

  // ───────── 4.6 PCC 策略控制与计费 ─────────
  { id: "lte-pcc-s1", m: "lte-pcc", t: "multi", q: "【场景】某用户套餐为 20 GB 后降速（示例数据），投诉本月 App 仅显示用了 15 GB 却已被限速到 1 Mbps。测速显示该用户在任何小区、任何时段速率都稳定在 1 Mbps 左右，同小区其他用户正常。下列排查方向哪些合理？", o: ["核对 PCRF 中该用户监控键的累计用量与 PGW 上报的用量", "查看 PGW 上该用户当前生效的 PCC 规则及 APN-AMBR 是否已被下调", "核对计费口径，例如定向免流、热点共享等流量是否被计入", "先排查所在小区 PRB 利用率是否过高"], a: [0, 1, 2], e: "速率在所有小区、所有时段都恰好稳定在 1 Mbps，且同小区他人正常，说明是策略限速而非无线拥塞，因此排除 PRB 利用率方向。到量降速依赖 PCRF 用量监控和 PGW 执行的规则，需核对两侧计数、实际生效的 APN-AMBR，以及 App 与网络计费口径是否一致，三方不一致是常见根因。" }
];
