// 5G 场景题 · 阶段 1 5G 全局视图（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 1.1 三大场景与关键指标 ─────────
  { id: "s1-scenarios-s1", m: "s1-scenarios", t: "single", q: "【场景】某客户用 5G 手机 ping 位于约 1500 km 外数据中心的服务器，测得平均往返时延 38 ms（示例数据），投诉“5G 宣传 1 ms 时延，网络不达标”。现场空口信号良好、无重传异常。下列解释最合理的是？", o: ["基站未开启 URLLC 功能，开启后 ping 时延即可降到 1 ms 左右", "IMT-2020 的 20 ms 指标是往返时延，38 ms 已超标，应立即排查空口", "eMBB 用户面时延要求为 1 ms，说明该小区调度存在故障", "1 ms 是 URLLC 场景的空口单向用户面时延，ping 还包含回传、核心网、互联网和服务器，单光纤往返就约 15 ms"], a: 3, e: "IMT-2020 的用户面时延指空口单向时延，URLLC 为 1 ms、eMBB 为 4 ms；ping 是端到端往返，1500 km 光纤按约 5 µs/km 计，往返就约 15 ms，再加核心网、互联网路由和服务器处理，38 ms 属正常范围，D 正确。20 ms 是控制面时延，不是 ping 时延，B 错；eMBB 不是 1 ms，C 错；只开空口功能无法消除远端路程时延，A 错。" },

  // ───────── 1.2 3GPP 标准演进 ─────────
  { id: "s1-releases-s1", m: "s1-releases", t: "multi", q: "【场景】网络侧准备开通条件切换（CHO）。抓取信令（示例数据）：A 型号终端的 RRCReconfiguration 中出现 conditionalReconfiguration-r16 字段，切换正常；B 型号终端标称“支持 R16”，却从未收到该字段。下列判断哪些成立？", o: ["CHO 是 R17 才引入的特性，B 型号终端版本不够", "字段名带 -r16 后缀，说明该字段是 R16 引入的", "应先查 B 型号的 UE Capability 是否上报支持 CHO，再查网络是否为其下发配置", "终端标称支持 R16，就一定支持 CHO，问题必然在网络侧", "可查阅 R16 的 Release 描述报告 TR 21.916 确认 CHO 属于哪个版本"], a: [1, 2, 4], e: "ASN.1 字段的版本后缀标明引入版本，-r16 即 R16，B 成立；CHO 与两步随机接入、DAPS 同属 R16，可在 TR 21.916 中核对，E 成立，A 错。标准中大量特性是可选的，终端“支持 R16”不等于支持每一项 R16 功能，D 错；应按“终端能力上报 → 网络下发配置 → 信令执行”三步排查，C 成立。" },

  // ───────── 1.3 NSA 与 SA ─────────
  { id: "s1-deploy-s1", m: "s1-deploy", t: "single", q: "【场景】某 NSA（Option 3x）区域，手机显示 5G 图标但网速同 4G。终端日志（示例数据）：驻留 LTE 锚点，SIB2 含 upperLayerIndication；连接态 measConfig 只有 LTE 测量对象，全程无 B1 报告，也无 SgNB 添加。最可能的原因是？", o: ["gNB 与 5GC 之间的 N2 链路故障，导致 SCG 无法建立", "锚点小区未配置 NR 测量对象 / B1 事件，终端无法触发 SgNB 添加", "SCG 已建立，但 gNB 调度资源不足，速率被限制在 4G 水平", "终端不支持 SA 组网，所以无法使用 5G"], a: 1, e: "Option 3x 中终端要先按锚点下发的 NR 测量配置上报 B1，eNB 才发起 SgNB 添加。measConfig 里只有 LTE 测量对象、没有 B1 报告，说明锚点漏配 NR 邻区或 B1 测量。图标只来自 SIB2 的 upperLayerIndication，不代表 SCG 已建立，C 错；NSA 核心网是 EPC，与 N2 无关，A 错；NSA 不需要终端支持 SA，D 错。" },
];
