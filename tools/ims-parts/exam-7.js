module.exports = [
  // ───────── 7.1 VoWiFi ─────────
  { id: "ims-vowifi-1", m: "ims-vowifi", t: "single", q: "现网主流 VoWiFi 经由不可信非 3GPP 接入时，终结终端 IPsec 隧道并经 S2b 连接 PGW 的网元是？", o: ["TWAG", "P-CSCF", "ePDG", "MME"], a: 2, e: "不可信接入经 ePDG，接口为 SWu（UE—ePDG）和 S2b（ePDG—PGW）；TWAG 用于可信 WLAN 接入（S2a），P-CSCF 是 IMS 网元，MME 不参与 WiFi 接入。" },
  { id: "ims-vowifi-2", m: "ims-vowifi", t: "single", q: "VoWiFi 建立 SWu 隧道时，ePDG 对用户进行鉴权使用的方法是？", o: ["EAP-AKA（经 3GPP AAA 与 HSS）", "IMS-AKA", "HTTP Digest 明文口令", "WiFi 的 WPA2 预共享密钥"], a: 0, e: "ePDG 在 IKEv2 的 IKE_AUTH 中用 EAP-AKA 鉴权，经 SWm 到 3GPP AAA、SWx 到 HSS 取向量；IMS-AKA 是随后 IMS 注册时的鉴权，WiFi 本身的 WPA2 与运营商鉴权无关。" },
  { id: "ims-vowifi-3", m: "ims-vowifi", t: "multi", q: "关于 VoWiFi，下列说法正确的有？", o: ["SIP 信令同时受 SWu IPsec 和 IMS-AKA IPsec 两层保护", "存在 NAT 时 IKEv2 常用 UDP 4500 封装 ESP", "VoWiFi 与 VoLTE 切换不断话依赖 IMS APN 锚点 PGW 保持 IP 地址", "WiFi 空口有与 QCI 1 等效的端到端 QoS 保障"], a: [0, 1, 2], e: "SIP 有两层 IPsec；NAT-T 用 UDP 4500；切换依赖同一 PGW 保持 IP。WiFi 没有 QCI 机制，只能借助 WMM / DSCP 尽力优先，无法端到端保证。" },
  { id: "ims-vowifi-4", m: "ims-vowifi", t: "judge", q: "在 5G 系统中，不可信 WiFi 接入 5GC 使用的网元是 N3IWF，其作用与 EPC 中的 ePDG 类似。", a: true, e: "N3IWF 终结 UE 的 NWu 隧道，并经 N2 / N3 接到 AMF 和 UPF，原理与 ePDG 一致。" },

  // ───────── 7.2 RCS 与 5G 消息 ─────────
  { id: "ims-rcs-1", m: "ims-rcs", t: "single", q: "RCS 会话模式下，聊天消息内容在会话建立后通过哪个协议传输？", o: ["SIP MESSAGE", "MSRP", "SMPP", "RTP"], a: 1, e: "会话模式先用 INVITE 建立会话，再用 MSRP（RFC 4975）在媒体通道里传多条消息；SIP MESSAGE 用于寻呼模式，SMPP 是短信网关协议，RTP 用于语音视频。" },
  { id: "ims-rcs-2", m: "ims-rcs", t: "single", q: "RCS 终端在发消息前确认对方是否支持 RCS，常用的点对点能力发现方式是？", o: ["发送 REGISTER", "发送 BYE", "查询 DNS", "发送 SIP OPTIONS，查看对方声明的功能标签"], a: 3, e: "SIP OPTIONS 能力交换中，对方在 Contact 中用功能标签声明支持的业务；另一种方式是基于 Presence 的订阅。REGISTER、BYE、DNS 都不用于联系人能力发现。" },
  { id: "ims-rcs-3", m: "ims-rcs", t: "multi", q: "下列关于 RCS / 5G 消息的说法，正确的有？", o: ["文件传输常通过 HTTP 上传到内容服务器，消息中只带链接与元数据", "已读、送达状态报告使用 IMDN", "终端 IMS 注册失败不影响 RCS 业务", "对方不支持时可回落为短信"], a: [0, 1, 3], e: "RCS 依赖 IMS 注册，注册失败时 RCS 不可用；其余三项都是 RCS 的基本机制。" },
  { id: "ims-rcs-4", m: "ims-rcs", t: "judge", q: "5G 消息的 Chatbot 业务完全绕开 IMS，由企业直接把消息推送到用户终端。", a: false, e: "企业通过 MaaP / Chatbot 平台提交消息，平台转换为 RCS 消息后经 IMS 和消息应用服务器下发到终端原生短信应用，并不绕开 IMS。" },

  // ───────── 7.3 云化 IMS 与 IMS 数据通道 ─────────
  { id: "ims-cloud-1", m: "ims-cloud", t: "single", q: "ETSI NFV MANO 框架中，负责 VNF 实例化、扩缩容等生命周期管理的组件是？", o: ["VIM", "NFVI", "NFVO", "VNFM"], a: 3, e: "VNFM 管理 VNF 生命周期；VIM 管理虚拟化基础设施，NFVI 是基础设施本身，NFVO 负责网络服务编排和跨 VNF 资源。" },
  { id: "ims-cloud-2", m: "ims-cloud", t: "single", q: "5GC 中，P-CSCF 作为 AF 与 PCF 交互以建立语音 QoS Flow 所用的接口是？", o: ["N5", "Rx", "Gx", "N26"], a: 0, e: "5GC 中 P-CSCF 经服务化的 N5 接口与 PCF 交互；Rx 是 EPC 中 P-CSCF 与 PCRF 的接口，Gx 是 PCRF 与 PGW 之间，N26 是 AMF 与 MME 之间。" },
  { id: "ims-cloud-3", m: "ims-cloud", t: "multi", q: "关于 IMS 数据通道，下列说法正确的有？", o: ["基于 SCTP over DTLS over UDP", "在 SDP 中协商，随通话建立", "Bootstrap 数据通道用于从网络侧获取数据通道应用", "只能在通话结束后使用"], a: [0, 1, 2], e: "数据通道借鉴 WebRTC 数据通道技术，在 SDP 中以 m=application 协商，随通话建立；Bootstrap 通道用于获取应用。它恰恰是在通话中使用的。" },
  { id: "ims-cloud-4", m: "ims-cloud", t: "judge", q: "云原生 IMS 中，SBC 媒体面等处理持续 RTP 流的网元可以完全按信令网元的方式弹性伸缩，不需要特别关注转发性能。", a: false, e: "媒体面对时延、抖动和包转发性能敏感，常需数据面加速或专用资源，且常与信令面分离、就近部署，不能简单套用信令面的伸缩方式。" }
];
