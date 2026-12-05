// LTE 场景题 · 阶段 1 网络架构与标识（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 1.1 E-UTRAN 与 EPC 架构、接口 ─────────
  { id: "lte-arch-s1", m: "lte-arch", t: "multi", q: "【场景】新开卡用户手机一直无 4G。信令跟踪（示例数据）：UE→MME Attach Request；MME→HSS Authentication Information Request，返回 Experimental-Result-Code 5001（DIAMETER_ERROR_USER_UNKNOWN）；MME→UE Attach Reject。下列判断哪些成立？", o: ["故障环节在 MME 与 HSS 之间的 S6a 接口（Diameter）", "eNB 与 MME 之间的 S1-MME 链路中断", "最可能是该用户 IMSI 尚未在 HSS 中开户或数据未同步", "流程尚未进行到 Create Session，S-GW / P-GW 与本次失败无关", "P-GW 的地址池耗尽，无法分配 IP"], a: [0, 2, 3], e: "依据 AIR 返回 5001（用户未知，TS 29.272）：MME 去 HSS 取鉴权向量时 HSS 找不到该用户，问题在 S6a 侧的签约数据，应核查开户与数据同步。此时还没有鉴权、更没有 Create Session，S-GW / P-GW 尚未参与，E 不成立。MME 能收到 Attach Request 并回复 Attach Reject，说明 S1-MME 正常，B 被排除。" },

  // ───────── 1.2 协议栈与无线承载 ─────────
  { id: "lte-stack-s1", m: "lte-stack", t: "single", q: "【场景】参数核查（示例数据）：某小区 QCI 1 语音承载的 DRB 被配置为 RLC AM，且 t-PollRetransmit 较长。VoLTE 用户反映弱覆盖下通话断续、时延明显，而同小区下载业务正常。下列调整中最合理的是？", o: ["将 QCI 1 承载的 RLC 模式改为 UM，并确认已开启 ROHC", "将语音 DRB 改为 RLC TM，彻底去掉 RLC 头开销", "把语音数据改到 SRB2 上发送，以获得更高优先级", "关闭该承载的 PDCP 加密，减少处理时延"], a: 0, e: "语音是实时业务，过时的包重传到达也无用，AM 的 ARQ 重传在弱覆盖下会叠加时延和抖动；依靠 MAC 层 HARQ 加 RLC UM 是语音承载的常规做法，再配合 PDCP 的 ROHC 压缩 IP/UDP/RTP 头。RLC TM 只用于 SRB0、BCCH、PCCH 等，不用于 DRB，B 不可行；SRB 只承载 RRC/NAS 信令，C 错误；关加密违反安全要求且不是时延根因，D 不合理。" },

  // ───────── 1.3 频段、EARFCN 与 FDD / TDD ─────────
  { id: "lte-bands-s1", m: "lte-bands", t: "multi", q: "【场景】某运营商在 Band 3 拥有下行 1850–1870 MHz、上行 1755–1775 MHz（示例数据），拟开 20 MHz 载波，规划初稿 dl-EARFCN = 1850。Band 3：F_DL_low = 1805 MHz、N_Offs-DL = 1200；F_UL_low = 1710 MHz、N_Offs-UL = 19200。下列判断哪些成立？", o: ["FDD 上下行应使用同一中心频率，ul-EARFCN 与 dl-EARFCN 取相同值即可", "初稿中心频率为 1870 MHz，载波会越出自有频段", "应改为 dl-EARFCN = 1750，中心频率 1860 MHz", "对应的 ul-EARFCN 应为 19750，上行中心频率 1765 MHz"], a: [1, 2, 3], e: "按 F = F_low + 0.1 ×（N − N_Offs）：初稿 1805 + 65 = 1870 MHz，载波占 1860–1880 MHz，越出自有块，B 成立；居中 1860 MHz 需 N = 1200 + 550 = 1750，C 成立；上行居中 1765 MHz 需 N = 19200 + 550 = 19750，D 成立，上下行相差 95 MHz 即 Band 3 双工间隔。FDD 上下行是成对的不同频段，A 错误。" },

  // ───────── 1.4 标识体系 ─────────
  { id: "lte-ids-s1", m: "lte-ids", t: "single", q: "【场景】路测（示例数据）：终端在小区 A 上报 A3，目标 PCI = 88，RSRP 很强；但切换命令指向的却是 8 km 外的小区 C，随后切换失败、重建回 A。核查邻区表发现：A 的邻区里有两个 PCI 都是 88 的小区 B（近处）和 C（远处），ECGI 不同。最合理的处理是？", o: ["调整 A 与 B 的 PCI 使两者模 3 不同，消除 CRS 干扰", "修改 B 或 C 之一的 PCI，消除 PCI 混淆，必要时借助 ANR / reportCGI 确认真实邻区", "核对 B、C 的 TAC 是否一致，TAC 不同会导致切换失败", "增大 A3 的 timeToTrigger，延后上报"], a: 1, e: "证据是同一服务小区下有两个同 PCI 的邻区（ECGI 不同）：终端只上报 PCI，基站无法区分，选错了远处的 C，这是 PCI 混淆。解决办法是重规划其中一个 PCI，并可让终端读 CGI 确认。模 3 问题影响的是 SINR，不会让基站选错目标，A 不对症；TAC 不同只影响切换后的 TAU，不会导致选错小区，C 被排除；延后上报无法解决身份歧义，D 无效。" },
];
