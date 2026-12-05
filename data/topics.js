// 主题目录：status = "live" 表示已上线，"planned" 表示规划中；quick 为快速入门地址（可选）
// mark：主题图标上的短字（2–4 个字符）  color：主题色（图标、路线页头部、首页卡片顶边）
window.TOPICS = [
  { id: "5g", mark: "5G", color: "#1f6feb", title: "5G 移动通信", desc: "NR 空口、5GC、端到端信令、网优与演进", status: "live", quick: "quickstart.html?t=5g" },
  { id: "lte", mark: "4G", color: "#0f8b8d", title: "4G LTE", desc: "E-UTRAN、EPC、VoLTE 与 LTE 网优", status: "live", quick: "quickstart.html?t=lte" },
  { id: "ims", mark: "IMS", color: "#7c4dcc", title: "IMS 与语音", desc: "SIP、IMS 核心网、VoLTE / VoNR 与语音优化", status: "live", quick: "quickstart.html?t=ims" },
  { id: "rf", title: "射频与天线", desc: "链路预算、天线原理、射频指标与测试", status: "planned" },
  { id: "transport", title: "承载与传输网", desc: "IPRAN、SPN、OTN、时钟同步", status: "planned" },
  { id: "optimization", title: "无线网络优化", desc: "路测、KPI 体系、参数优化与案例", status: "planned" },
  { id: "oran", title: "O-RAN 与云化", desc: "开放前传、RIC、虚拟化与云原生", status: "planned" },
  { id: "iot", title: "蜂窝物联网", desc: "NB-IoT、LTE-M、RedCap", status: "planned" },
  { id: "ntn", title: "卫星通信与 NTN", desc: "非地面网络、手机直连卫星", status: "planned" }
];
