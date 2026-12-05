// LTE 场景题 · 阶段 3 RRC 与移动性（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 3.1 RRC 状态、空闲态与小区重选 ─────────
  { id: "lte-rrc-s1", m: "lte-rrc", t: "single", q: "【场景】同频小区 PCI 101 与 102 交界处（示例数据），空闲态终端约每 2–3 s 在两者间重选一次，用户反映耗电快、偶有来电未接通。两小区 RSRP 都在 −95 dBm 左右且交替领先 1–2 dB。参数：q-Hyst = 0 dB，t-ReselectionEUTRA = 0 s。最合理的调整是？", o: ["降低两小区的 q-RxLevMin，使 S 准则更容易满足", "提高 s-IntraSearchP，让终端更早启动同频测量", "适当增大 q-Hyst 并把 t-ReselectionEUTRA 设为 1–2 s", "把 PCI 101 所在小区的 cellReselectionPriority 调高"], a: 2, e: "两小区电平相近、交替领先 1–2 dB，而 q-Hyst 为 0、Treselection 为 0，R 准则排序稍有波动就触发重选，形成乒乓。增大 Qhyst 给服务小区加迟滞，加长 Treselection 要求持续占优，可抑制乒乓（TS 36.304）。两小区都满足 S 准则，A 无关；提高 s-IntraSearchP 只会让终端更频繁地评估重选，B 方向相反；重选优先级按频点配置，同频小区间不起作用，D 无效。" },

  // ───────── 3.2 随机接入与 RRC 连接建立 ─────────
  { id: "lte-access-s1", m: "lte-access", t: "single", q: "【场景】某小区 RRC 建立成功率下降（示例数据）。终端跟踪：Msg1 → 收到 RAR，前导标识与自己的一致 → 发送 Msg3（多次 HARQ 重传）→ mac-ContentionResolutionTimer 超时，未收到 Msg4，重新接入。该小区上行每 PRB 干扰电平约 −100 dBm（正常约 −118 dBm）。最可能的原因是？", o: ["上行干扰过高，基站无法解调 Msg3，应先排查上行干扰，并核对 Msg3 功率（deltaPreambleMsg3）", "PRACH 根序列与邻区冲突，前导被误检", "下行覆盖太弱，终端收不到随机接入响应", "MME 拒绝了该终端的接入请求"], a: 0, e: "RAR 已收到且前导标识匹配，说明前导检测和下行接收都正常；卡在 Msg3 多次重传后仍无 Msg4，结合上行干扰比正常高约 18 dB，是基站解不出 Msg3 的 PUSCH，应排查干扰源并核对 Msg3 功率配置。根序列冲突会表现为前导误检、虚警，而不是前导标识正确匹配，B 被排除；能收到 RAR 说明下行可用，C 被排除；Msg3/Msg4 阶段还没有 S1 信令，MME 未参与，D 不成立。" },

  // ───────── 3.3 测量配置与测量事件 ─────────
  { id: "lte-meas-s1", m: "lte-meas", t: "multi", q: "【场景】某小区新增异频 f2 邻区（示例数据），异频切换次数一直为 0。跟踪：RRCConnectionReconfiguration 含 f2 的 measObject、A4 的 reportConfig，已由 measId 关联；无 measGapConfig，未配 s-Measure。终端从不上报 f2，而同点扫频 f2 比服务小区高约 10 dB。下列判断哪些成立？", o: ["根因是 s-Measure 门限过高，服务小区太好时终端不测邻区", "未配置测量间隙，需要间隙的终端无法测量 f2，因此不会上报", "应降低 a4-Threshold，使 f2 更容易满足上报条件", "应核对终端能力中该频段组合的 interFreqNeedForGaps，确认它是否需要间隙"], a: [1, 3], e: "测量对象、上报配置和 measId 都齐备，唯独缺 measGapConfig：需要间隙的终端靠间隙才能调到 f2 测量，不配就测不到、也不会上报；终端能力中的 interFreqNeedForGaps 指明该频段组合是否需要间隙，应一并核对（TS 36.331）。题干已说明未配 s-Measure，A 不成立；f2 实测高出 10 dB，终端是根本没测，降低 a4-Threshold 不解决问题，C 不对症。" },

  // ───────── 3.4 切换：X2、S1 与异系统 ─────────
  { id: "lte-ho-s1", m: "lte-ho", t: "single", q: "【场景】体育场周边小区 A→B 切换成功率在活动期间跌至 60%（示例数据）。信令：终端正常上报 A3；A 向 B 发 X2AP Handover Request，B 回 Handover Preparation Failure，原因为目标小区无可用无线资源；终端未收到切换命令。同期 B 的 PRB 利用率约 95%，RRC 连接用户达到上限。下一步最应该做的是？", o: ["减小 A→B 的 a3-Offset，让切换更早触发", "处理 B 的容量拥塞（负载均衡、扩容或分流），并让 A 在准备失败时尝试次优邻区", "检查 T304 是否过短，导致终端在 B 接入超时", "检查 MME 的 Path Switch 流程，确认下行路径转换是否失败"], a: 1, e: "失败发生在切换准备阶段：B 因资源不足拒绝准入，叠加 PRB 利用率 95%、用户数到上限，根因是目标小区拥塞，应从容量和负载均衡入手，并允许源站改选次优目标。测量上报正常，调 a3-Offset 只会让请求更早被拒，A 无效；终端从未收到切换命令，T304 根本没启动，C 被排除；Path Switch 是切换完成后的步骤，此处流程尚未走到，D 不成立。" },

  // ───────── 3.5 无线链路失败与 RRC 重建 ─────────
  { id: "lte-rlf-s1", m: "lte-rlf", t: "single", q: "【场景】某区域在一次参数调整后掉线率明显上升（示例数据）。调整内容：rlf-TimersAndConstants 中 n310 从 10 改为 1，t310 从 1000 ms 改为 100 ms。统计显示新增掉线集中在地铁出入口、电梯等信号短时衰落处，原因多为 T310 超时，且与切换无关。最可能的原因是？", o: ["T311 太短，重建阶段来不及选到合适小区", "T304 太短，切换来不及完成", "preambleTransMax 过小，随机接入失败触发 RLF", "RLF 判定过于敏感，短时衰落一出现失步就很快触发 RLF，应恢复 n310 / t310 的原值或折中值"], a: 3, e: "调整后 N310 = 1、T310 = 100 ms：一次失步指示就启动 T310，100 ms 内不恢复同步即判 RLF。原本几百毫秒就能恢复的短时衰落现在被判成链路失败，掉线集中在衰落点且原因为 T310 超时，完全吻合。T311 是 RLF 之后的重建阶段定时器，参数并未改动，A 被排除；题干说明与切换无关，B 不成立；原因统计是 T310 超时而非随机接入问题，C 与证据不符。" },

  // ───────── 3.6 载波聚合与 LTE-A 关键技术 ─────────
  { id: "lte-ca-s1", m: "lte-ca", t: "multi", q: "【场景】某 CA 终端（能力含该频段组合）在双载波站点下载，速率与单载波相当（示例数据）。跟踪：RRCConnectionReconfiguration 的 sCellToAddModList 已加入 f2 上的 SCell，终端回复 Complete；此后 MAC 层从未出现 Activation/Deactivation MAC CE。下列判断哪些成立？", o: ["SCell 只配置未激活，基站不会在其上调度，所以速率没有提升", "终端不支持该频段组合，所以 SCell 无法使用", "终端必须先在 SCell 上读取 SIB1、SIB2，才能使用该载波", "激活后若 sCellDeactivationTimer 过短，数据稍有间断 SCell 就会被自动去激活，也需要核对", "必须重建 PDCP 实体，才能在两个载波之间分流数据"], a: [0, 3], e: "关键证据是 SCell 已经通过 RRC 加入，却从未收到激活 MAC CE：SCell 添加后默认处于去激活状态，不激活就不会在其上调度。激活后 sCellDeactivationTimer 过短也会让它频繁被去激活。SCell 的系统信息由 RRC 专用信令下发，终端不需要自行读取 SIB，C 错误；题干已说明终端能力包含该组合，B 被排除；CA 在 MAC 层聚合，PDCP 不感知载波数量，E 错误。" },
];
