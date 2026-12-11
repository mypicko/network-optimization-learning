// 社区精选资源 · IMS 与语音（B 站，浏览器模式挖掘 + 字幕审核后精选，格式同 data/resources/5g-community.js）
// 生成时间：2026-12-05，2026-12-06、2026-12-08、2026-12-09、2026-12-12 各补充一轮（按标题、简介和分集目录选入，推荐理由注明未逐句核对）。系列课按分集链接（?p=N）放进对应模块；无字幕的视频在推荐理由中注明未逐句核对
window.RESOURCES_COMMUNITY = window.RESOURCES_COMMUNITY || {};
window.RESOURCES_COMMUNITY["ims"] = {
  "ims-history": [
    {
      "type": "video",
      "title": "第一部分：LTE语音解决方案_01",
      "url": "https://www.bilibili.com/video/BV1mkJDzsE8M",
      "meta": "B 站 · 18分钟",
      "note": "华为培训中心课：对比 CSFB、SVLTE 双待、OTT 与 VoLTE+SRVCC 四种 LTE 语音方案的原理和优缺点，适合理清语音演进脉络。"
    },
    {
      "type": "video",
      "title": "第一部分：IMS基本概念和网络结构_03",
      "url": "https://www.bilibili.com/video/BV1zjnezwErz",
      "meta": "B 站 · 14分钟",
      "note": "讲 IMS 三大特征及从 R5 引入 IMS 到 R8–R11 VoLTE、eSRVCC 的版本演进，适合建立历史坐标。"
    }
  ],
  "ims-overview": [
    {
      "type": "video",
      "title": "01-I会话控制与IMS基本概念",
      "url": "https://www.bilibili.com/video/BV1AQ4y1h76K",
      "meta": "B 站 · 11分钟",
      "note": "从电信网与因特网的控制差异、ISUP 呼叫控制讲到业务/控制/承载三层分离，再引出 IMS 分层与 P/I/S-CSCF，讲透设计思想。"
    },
    {
      "type": "video",
      "title": "1.1 NGN及IMS网络体系介绍",
      "url": "https://www.bilibili.com/video/BV1mm4y1Q7nc",
      "meta": "B 站 · 16分钟",
      "note": "华为认证系列第一课，从 NGN 软交换讲到 IMS 网络体系，评论称讲得清楚，适合先建立整体架构印象；无字幕，未逐句核对。"
    },
    {
      "type": "video",
      "title": "中级通信工程师综合能力精讲——IMS功能实体",
      "url": "https://www.bilibili.com/video/BV11L411W777",
      "meta": "B 站 · 20分钟",
      "note": "中级通信工程师考试精讲，逐个过一遍 IMS 功能实体的职责，适合备考或速查网元；有评论嫌照稿念，无字幕，未逐句核对。"
    }
  ],
  "ims-ids": [
    {
      "type": "video",
      "title": "第一部分：IMS网络的相关标识_05",
      "url": "https://www.bilibili.com/video/BV1KXHczpETo",
      "meta": "B 站 · 12分钟",
      "note": "系统梳理 IMPI 与 IMPU 的用途、由 IMSI 推导的格式、SIP URI 与 Tel URI 及 PSI，正对本模块核心。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 126 集 IMS网络中的相关标识",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=126",
      "meta": "B 站 · 12分钟 · 第 126 集",
      "note": "12 分钟专讲 IMS 网络中的标识（私有标识、公有标识等），与本模块内容直接对应；未逐句核对"
    }
  ],
  "ims-sip": [
    {
      "type": "video",
      "title": "了解SIP协议，连接你的通话的隐形协议",
      "url": "https://www.bilibili.com/video/BV1TSyoBHExL",
      "meta": "B 站 · 6分钟",
      "note": "用“私人助理”比喻介绍 SIP 的用户代理、代理与注册服务器，再走一遍 Alice 呼叫 Bob 的 INVITE/200/ACK/BYE，零基础友好。"
    },
    {
      "type": "video",
      "title": "1.2.1 SIP协议概述",
      "url": "https://www.bilibili.com/video/BV1Yi4y1X7Wc",
      "meta": "B 站 · 16分钟",
      "note": "华为培训讲师讲 SIP 概述：协议分层与 5060 端口、信令与媒体分离、UA 与各类服务器、SIP URI 与 user=phone，2 万播放。"
    },
    {
      "type": "video",
      "title": "1.2.2 SIP协议协议消息",
      "url": "https://www.bilibili.com/video/BV1nP4y1n767",
      "meta": "B 站 · 11分钟",
      "note": "华为讲师讲 SIP 消息格式：六种请求方法、Via/Contact 等头域，以及 1xx–6xx 响应码与 401/407 区别。"
    },
    {
      "type": "video",
      "title": "1.2.3 SIP协议呼叫流程",
      "url": "https://www.bilibili.com/video/BV1gm4y1X78Z",
      "meta": "B 站 · 8分钟",
      "note": "以软交换为例走一遍 401 挑战注册和含 407 鉴权的 INVITE 呼叫，讲清 100/180/200 与 ACK 配对，适合把消息串成流程。"
    },
    {
      "type": "video",
      "title": "【SIP协议详解】- 3.11 100 Trying And Reliable Delivery",
      "url": "https://www.bilibili.com/video/BV1WY411H7Qy",
      "meta": "B 站 · 6分钟",
      "note": "SIP 协议详解系列一集，专讲 100 Trying 与 UDP 下的可靠传输和重传，对应事务与定时器机制，播放少但选题精准；无字幕，未逐句核对。"
    }
  ],
  "ims-dialog": [
    {
      "type": "video",
      "title": "EP02 SIP工作原理 一通网络电话是怎么打通的",
      "url": "https://www.bilibili.com/video/BV1XrR3BxEcz",
      "meta": "B 站 · 9分钟",
      "note": "RFC 3261 解析系列：讲梯形模型、AOR 与 Contact，点明 ACK/BYE 依 Contact 端到端发送，可作对话路由铺垫。"
    },
    {
      "type": "video",
      "title": "Sip协议的工作原理",
      "url": "https://www.bilibili.com/video/BV1Eh411b7Af",
      "meta": "B 站 · 13分钟",
      "note": "13 分钟讲 SIP 的工作原理，包括代理、注册服务器和请求的转发路径，可作为理解对话与路由前的铺垫；未逐句核对"
    }
  ],
  "ims-sdp": [
    {
      "type": "video",
      "title": "2.2.4 SDP协商",
      "url": "https://www.bilibili.com/video/BV1eN4y1u7xG",
      "meta": "B 站 · 2分钟",
      "note": "两分钟讲 SDP 媒体协商：INVITE 带能力、183 回应答、再经 PRACK/200 确认 AMR-WB，篇幅短，适合先建立直观印象。"
    },
    {
      "type": "video",
      "title": "一 WebRTC SDP协议",
      "url": "https://www.bilibili.com/video/BV1BM411V7vR",
      "meta": "B 站 · 14分钟",
      "note": "以 WebRTC 为例逐行解读 SDP：会话级与媒体级、m 行、rtpmap/fmtp 参数和负载类型，行结构解读对 VoLTE SDP 同样通用。"
    }
  ],
  "ims-sip-ext": [
    {
      "type": "video",
      "title": "【通话专题】IMS 与 SIP：一通电话的信令全过程",
      "url": "https://www.bilibili.com/video/BV1hHbn6SEeK",
      "meta": "B 站 · 2分钟",
      "note": "两分钟串讲 VoLTE 的 precondition：183 可靠临时响应配 PRACK，UPDATE 确认资源后才振铃，点出接通慢的卡点。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 140 集 呼叫流程介绍-Precondition",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=140",
      "meta": "B 站 · 8分钟 · 第 140 集",
      "note": "华为网规网优课第 140 集：呼叫流程中的 precondition，8 分钟讲资源预留与 SDP 中 QoS 状态的配合"
    }
  ],
  "ims-cscf": [
    {
      "type": "video",
      "title": "第一部分：IMS各网元的功能_04",
      "url": "https://www.bilibili.com/video/BV1L5nDzBEEg",
      "meta": "B 站 · 27分钟",
      "note": "梳理 IMS 核心网各网元，重点讲 P/I/S-CSCF 在注册和呼叫中的分工、注册后 P 与 S 互相记录，以及 ENUM/DNS 寻址。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 130 集 VoLTE网络架构及网元功能",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=130",
      "meta": "B 站 · 20分钟 · 第 130 集",
      "note": "华为网规网优课第 130 集：VoLTE 网络架构及网元功能，P / I / S-CSCF、HSS、TAS 各自的职责一次讲清"
    }
  ],
  "ims-hss": [
    {
      "type": "video",
      "title": "用Lab模拟IMS注册故障3：HSS进程down回480",
      "url": "https://www.bilibili.com/video/BV1xW411s72q",
      "meta": "B 站 · 15分钟",
      "note": "在 OpenIMSCore 实验台停掉 HSS 复现注册回 480 并抓包验证，体会 HSS 在注册中的作用；无字幕，未逐句核对。"
    },
    {
      "type": "video",
      "title": "IMSlab 模拟注册故障第 5 集：HSS 设置 Barring，S-CSCF 回 403",
      "url": "https://www.bilibili.com/video/BV1Pp411o78r",
      "meta": "B 站 · 14分钟",
      "note": "在 OpenIMSCore 实验台修改 HSS 签约数据，把 IMPU 设为 barring（类似欠费停机），复现注册被拒并抓包，直观看到签约数据如何影响注册；与上一个视频同一系列。按简介选入，未逐句核对。"
    }
  ],
  "ims-as": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 137 集 VoLTE呼叫流程-锚定",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=137",
      "meta": "B 站 · 18分钟 · 第 137 集",
      "note": "华为网规网优课第 137 集：VoLTE 呼叫锚定，讲呼叫怎样被触发到 SCC AS 等应用服务器，第 138 集讲被叫侧"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 138 集 VoLTE呼叫流程-被叫锚定",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=138",
      "meta": "B 站 · 20分钟 · 第 138 集",
      "note": "接第 137 集：被叫侧的锚定，即被叫 S-CSCF 按 iFC 把来话触发到应用服务器；按分集标题选入，未逐句核对"
    }
  ],
  "ims-mgw": [
    {
      "type": "video",
      "title": "VoLTE呼叫流程（VoLTE打PSTN）第1部分",
      "url": "https://www.bilibili.com/video/BV1p64y1E7Pq",
      "meta": "B 站 · 45分钟",
      "note": "直播分享 VoLTE 打 PSTN：经 BGCF 选 MGCF、SIP/H.248/ISUP 互通及媒体走 SBC 与 IM-MGW，口语化但扎实。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 125 集 IMS各网元的功能",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=125",
      "meta": "B 站 · 28分钟 · 第 125 集",
      "note": "逐个介绍 IMS 网元的功能，其中包括 BGCF、MGCF、IM-MGW、MRF 这些互通和媒体网元，适合先建立整体印象再看本模块的接口细节；按分集标题选入，未逐句核对各网元讲解的深度。"
    }
  ],
  "ims-sbc": [
    {
      "type": "video",
      "title": "运营商IMS语音专线的组网是什么样的？和互联网专线组网很像",
      "url": "https://www.bilibili.com/video/BV1794y1174p",
      "meta": "B 站 · 6分钟",
      "note": "讲运营商 IMS 语音专线的组网结构，并类比互联网专线，可帮助理解 SBC 在接入边界的位置；无字幕，未逐句核对。"
    },
    {
      "type": "video",
      "title": "为什么需要 SBC？-浅聊 Yeastar SBC",
      "url": "https://www.bilibili.com/video/BV1qHvUe1EGJ",
      "meta": "B 站 · 2分钟",
      "note": "以企业 VoIP 为例聊为什么要部署 SBC：IMS 线路接入时做 NAT 与内外网隔离、防扫描，内容浅但概念通用，可作入门。"
    }
  ],
  "ims-pdn": [
    {
      "type": "video",
      "title": "VoLTE终端与IMS架构基础",
      "url": "https://www.bilibili.com/video/BV1Z9R2BPEB3",
      "meta": "B 站 · 22分钟",
      "note": "讲 VoLTE 终端话音模式选择、VoPS 指示、IMS PDN 建立与 PCO 获取 P-CSCF 地址及 QCI 承载，配测验题。"
    },
    {
      "type": "video",
      "title": "APN是什么，在5G的终端接入互联网的过程中起什么作用，为什么Wifi不需要配置APN？",
      "url": "https://www.bilibili.com/video/BV15a411Y72V",
      "meta": "B 站 · 19分钟",
      "note": "从移动网与 WiFi 的区别讲 APN 的作用和网关如何按 APN 引导业务，末尾提到 IMS APN，适合作为 IMS APN 的概念铺垫。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 134 集 EPC注册-注销流程",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=134",
      "meta": "B 站 · 17分钟 · 第 134 集",
      "note": "华为网规网优课第 134 集：EPC 侧的注册与注销流程，VoLTE 终端怎样建立 IMS 承载再去 IMS 注册"
    }
  ],
  "ims-register": [
    {
      "type": "video",
      "title": "第一部分：IMS注册流程_06",
      "url": "https://www.bilibili.com/video/BV1ZT4czDEZs",
      "meta": "B 站 · 19分钟",
      "note": "华为课完整讲 VoLTE 注册：附着后建 IMS APN、REGISTER 经 P/I/S-CSCF、HSS 鉴权五元组、401 挑战和第三方注册。"
    },
    {
      "type": "video",
      "title": "02-IMS注册概念和消息的路由",
      "url": "https://www.bilibili.com/video/BV1GS4y1R764",
      "meta": "B 站 · 12分钟",
      "note": "IMS 课程第二讲，讲注册概念和注册消息在各 CSCF 间如何路由，评论称有点东西，可接在架构课之后看；无字幕，未逐句核对。"
    },
    {
      "type": "video",
      "title": "3. IMS 、VoLTE 、SIP Registration call flow   #IMS 、VoLTE 、SIP 注册呼叫流程",
      "url": "https://www.bilibili.com/video/BV1vP411M779",
      "meta": "B 站 · 23分钟",
      "note": "搬运自海外 TelecomTutorial，英文讲 IMS/VoLTE 的 SIP 注册信令流程，适合能听英文、想对照标准流程的学习者；无字幕，未逐句核对。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 135 集 IMS注册-注销流程",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=135",
      "meta": "B 站 · 23分钟 · 第 135 集",
      "note": "华为网规网优课第 135 集：IMS 注册与注销流程，23 分钟逐条讲 REGISTER 信令"
    }
  ],
  "ims-aka": [
    {
      "type": "video",
      "title": "自己实现sip客户端：sip-register-加密逻辑",
      "url": "https://www.bilibili.com/video/BV1D5411i79K",
      "meta": "B 站 · 5分钟",
      "note": "以 VoIP 客户端为例抓包演示 SIP Digest 注册：401 下发 nonce、MD5 算 response，可对照理解 AKA 外的鉴权。"
    },
    {
      "type": "video",
      "title": "第一部分：IMS注册流程_06",
      "url": "https://www.bilibili.com/video/BV1ZT4czDEZs",
      "meta": "B 站 · 19分钟",
      "note": "讲 401 下发 RAND/AUTN、UE 回 RES、S-CSCF 比对 XRES 及 IK/CK 建安全通道，适合入门。"
    }
  ],
  "ims-call": [
    {
      "type": "video",
      "title": "第一部分：VOLTE呼叫流程_07",
      "url": "https://www.bilibili.com/video/BV1wW4izoEqA",
      "meta": "B 站 · 15分钟",
      "note": "先分连接态/空闲态四种主被叫场景，再讲 P、S、I-CSCF 与 ENUM/DNS 的路由过程，附归属地判断例题，适合打基础。"
    },
    {
      "type": "video",
      "title": "4. Volte、SIP 、IMS Call Procedure    # Volte、SIP、IMS呼叫程序",
      "url": "https://www.bilibili.com/video/BV1sG411u7YL",
      "meta": "B 站 · 22分钟",
      "note": "图解 VoLTE 对打的 MO/MT 全流程，细讲 183、PRACK、UPDATE 与 precondition，英文原片配中文字幕，适合进阶。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 139 集 呼叫流程介绍",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=139",
      "meta": "B 站 · 23分钟 · 第 139 集",
      "note": "华为网规网优高级课第 139 集，系统串讲 VoLTE 呼叫信令流程，可与前后集的域选、锚定、precondition 连起来学。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "VoLTE微信令：VoLTE打VoLTE，被叫拒接信令流程，SIP代码603",
      "url": "https://www.bilibili.com/video/BV1Dx411G7bR",
      "meta": "B 站 · 8分钟",
      "note": "用真实信令走一遍 VoLTE 对打中被叫拒接的流程，看 603 响应如何回传，帮助把失败响应码和时间轴对上。无字幕，未逐句核对"
    }
  ],
  "ims-bearer": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 141 集 呼叫流程介绍-专用承载建立流程",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=141",
      "meta": "B 站 · 19分钟 · 第 141 集",
      "note": "华为网规网优高级课第 141 集，专讲 VoLTE 呼叫中 QCI1 专用承载的建立流程，PCC 下发到 E-RAB 建立一条线讲清。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "第三章VoLTE基本原理_06",
      "url": "https://www.bilibili.com/video/BV1QpGgzhEix",
      "meta": "B 站 · 54分钟",
      "note": "培训课从 VoIP 讲到 VoLTE 协议栈，重点解释 QCI 分类、GBR 与非 GBR、语音走 UM 模式的原因，适合补承载基础。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 133 集 LTE承载及QoS",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=133",
      "meta": "B 站 · 22分钟 · 第 133 集",
      "note": "华为网规网优课第 133 集：LTE 承载及 QoS，VoLTE 用到的 QCI 5 信令承载与 QCI 1 语音承载"
    }
  ],
  "ims-codec": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 144 集 VoLTE语音编码和业务模型",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=144",
      "meta": "B 站 · 12分钟 · 第 144 集",
      "note": "华为网规网优高级课第 144 集，讲 VoLTE 语音编码与业务模型，涉及 AMR 速率、包大小与静默期，适合理解语音包特征。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "40. 计算机网络第8章 P2 RTP RTCP H.323 SIP IntServ RSVP DiffServ",
      "url": "https://www.bilibili.com/video/BV1A24y117Ww",
      "meta": "B 站 · 2小时16分钟",
      "note": "计算机网络课多媒体章节，讲 RTP/RTCP 报头字段与控制报文，可补通用基础，含 RSVP 等无关段落。无字幕，未逐句核对"
    }
  ],
  "ims-mmtel": [
    {
      "type": "video",
      "title": "【补充业务专题】呼叫转移 CF：四种前转与它的触发条件",
      "url": "https://www.bilibili.com/video/BV129Y56MEZJ",
      "meta": "B 站 · 2分钟",
      "note": "一分钟讲清无条件、遇忙、无应答、不可及四种呼叫前转，强调判定在网络侧、IMS 下由 TAS 执行，适合快速建立概念。"
    },
    {
      "type": "video",
      "title": "【补充业务专题】补充业务全景：转移、限制、等待、来显与多方通话",
      "url": "https://www.bilibili.com/video/BV12RY56qEEv",
      "meta": "B 站 · 2分钟",
      "note": "同一作者的补充业务专题总览，两分钟过一遍呼叫转移、呼叫限制、呼叫等待、来电显示和多方通话，适合学 MMTel 细节前先建立全景。按标题选入，未逐句核对"
    }
  ],
  "ims-sms": [
    {
      "type": "video",
      "title": "联通关闭SMS Over SGs后，不支持IMS的设备的4G信号全部变为空心信号",
      "url": "https://www.bilibili.com/video/BV1T8YSzQENB",
      "meta": "B 站 · 1分钟",
      "note": "实测联通关闭 SMS over SGs 后非 IMS 终端信号变空心，直观体现短信转向 IMS 的影响，原因为推测。"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 52 集 短信业务（一）",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=52",
      "meta": "B 站 · 12分钟 · 第 52 集",
      "note": "华为网规网优课「短信业务」第一讲，讲 LTE 下短信的实现方式，可对照本模块 SGs 短信部分；未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 53 集 短信业务（二）",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=53",
      "meta": "B 站 · 17分钟 · 第 53 集",
      "note": "「短信业务」第二讲（17 分钟），继续讲短信流程，与上一集连着看；未逐句核对"
    }
  ],
  "ims-srvcc": [
    {
      "type": "video",
      "title": "第一部分：VOLTE SRVCC切换流程_08",
      "url": "https://www.bilibili.com/video/BV1BKW2zMEBS",
      "meta": "B 站 · 10分钟",
      "note": "讲 SRVCC 原理与 eSRVCC 增强，解释 ATCF/ATGW 锚定把路径拆成接入腿和远端腿、切换只改本端，概念清楚。"
    },
    {
      "type": "video",
      "title": "5. SRVCC (Single Radio Voice Call Continuity) in VoLTE & Comparison with CSFB",
      "url": "https://www.bilibili.com/video/BV1724y1k73g",
      "meta": "B 站 · 28分钟",
      "note": "按 TS 23.216 图解 SRVCC 全流程，含 Sv 通知 MSC、以 STN-SR 发起会话转移，英文原片配中文字幕。"
    },
    {
      "type": "video",
      "title": "VoLTE注册流程（支持eSRVCC）2017新版",
      "url": "https://www.bilibili.com/video/BV1Qx411u7mc",
      "meta": "B 站 · 33分钟",
      "note": "讲支持 eSRVCC 时的 VoLTE 注册流程，看 ATCF 如何在注册阶段插入路径，适合把注册和切换准备联系起来。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 154 集 VoLTE 增强特性介绍-SRVCC特性介绍",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=154",
      "meta": "B 站 · 10分钟 · 第 154 集",
      "note": "华为网规网优高级课第 154 集，从无线侧讲 SRVCC 特性的测量、门限与执行配置，适合网优人员对照参数学习。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 136 集 VoLTE呼叫流程-域选",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=136",
      "meta": "B 站 · 20分钟 · 第 136 集",
      "note": "华为网规网优课第 136 集：VoLTE 呼叫域选择，被叫走 IMS 还是 CS 的判断过程（T-ADS 相关）"
    }
  ],
  "ims-interwork": [
    {
      "type": "video",
      "title": "VoLTE呼叫流程（VoLTE打PSTN）第1部分",
      "url": "https://www.bilibili.com/video/BV1p64y1E7Pq",
      "meta": "B 站 · 45分钟",
      "note": "直播课逐步拆解 VoLTE 打 PSTN：号码规整、BGCF 选路、MGCF 经 H.248 控制媒体网关并转 ISUP，媒体面路径也讲到。"
    },
    {
      "type": "video",
      "title": "VoLTE呼叫流程（VoLTE打PSTN）第2部分",
      "url": "https://www.bilibili.com/video/BV1Wg4y1r7Xk",
      "meta": "B 站 · 22分钟",
      "note": "接第 1 部分，继续讲 VoLTE 打 PSTN 的后续流程，建议先看第 1 部分。按标题选入，未逐句核对"
    }
  ],
  "ims-vonr": [
    {
      "type": "video",
      "title": "VoNR和VoLTE相比，信令流程和参数有哪些变化？",
      "url": "https://www.bilibili.com/video/BV1Uc411b77U",
      "meta": "B 站 · 14分钟",
      "note": "对比 VoNR 与 VoLTE 在信令和参数上的异同：IMS 层基本不变，5QI、SSC mode 1、BSF 与 N5/Rx 等差异逐条讲。"
    },
    {
      "type": "video",
      "title": "第6课-5G_VONR",
      "url": "https://www.bilibili.com/video/BV1FZ421Y75D",
      "meta": "B 站 · 2小时13分钟",
      "note": "两小时网优直播课，覆盖 5G 语音方案、VoNR 呼叫流程和 EPS Fallback 重定向与切换的取舍，夹带现网答疑。"
    },
    {
      "type": "video",
      "title": "通过信令学通信之 VoNR流程",
      "url": "https://www.bilibili.com/video/BV1sS4y177Fv",
      "meta": "B 站 · 8分钟",
      "note": "通过空口和 SIP 信令走读 VoNR 主被叫流程，适合已懂 VoLTE、想对照看 5G 下信令变化的学习者。无字幕，未逐句核对"
    }
  ],
  "ims-kpi": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 158 集 VoLTE性能评估",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=158",
      "meta": "B 站 · 8分钟 · 第 158 集",
      "note": "华为网规网优高级课第 158 集，讲 VoLTE 性能评估的指标体系与评估方法，适合入门 VoLTE 网优的工程师。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 159 集 VoLTE优化全景",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=159",
      "meta": "B 站 · 12分钟 · 第 159 集",
      "note": "接第 158 集，从性能评估转到优化，梳理 VoLTE 网优的整体思路和常见问题方向。无字幕，按分集标题选入，未逐句核对"
    },
    {
      "type": "video",
      "title": "VoLTE IMS KPI 与性能（VoLTE 网络质量）",
      "url": "https://www.bilibili.com/video/BV13v4y1o7MM",
      "meta": "B 站 · 20分钟",
      "note": "沃想 IMS 系列第 7 集（转载自 TelecomTutorial），讲 VoLTE / IMS 的 KPI 与网络质量指标。标题为英文，可能是英文讲解；按标题选入，未逐句核对"
    }
  ],
  "ims-trace": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 132 集 VoLTE涉及的SIP消息分析",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=132",
      "meta": "B 站 · 16分钟 · 第 132 集",
      "note": "华为网规网优高级课第 132 集，结合实际信令分析 VoLTE 涉及的 SIP 消息与关键头域，适合学看信令的入门实操。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "通过信令学通信之 VoNR概述",
      "url": "https://www.bilibili.com/video/BV1QB4y1W79h",
      "meta": "B 站 · 9分钟",
      "note": "在信令工具里逐条解读 VoNR 主叫 INVITE、183、PRACK、UPDATE，并讲如何分辨主被叫、查 RFC，适合练读信令。"
    }
  ],
  "ims-setup-opt": [
    {
      "type": "video",
      "title": "VoLTE微信令：V打V，被叫专载建立失败SBC回503",
      "url": "https://www.bilibili.com/video/BV1rx411V7f7",
      "meta": "B 站 · 13分钟",
      "note": "真实案例：VoLTE 对打中被叫专用承载建立失败，SBC 回 503 导致未接通，演示从信令定位到失败段的思路。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 159 集 VoLTE优化全景",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=159",
      "meta": "B 站 · 12分钟 · 第 159 集",
      "note": "华为网规网优高级课第 159 集，梳理 VoLTE 优化全景，把接通、掉话、质量等问题的分析路径串起来。无字幕，未逐句核对"
    }
  ],
  "ims-quality": [
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 160 集 VoLTE MOS分析-",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=160",
      "meta": "B 站 · 12分钟 · 第 160 集",
      "note": "华为网规网优高级课第 160 集，讲 VoLTE MOS 分析方法与影响因素，适合入门语音质量评估的网优人员。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "5G VONR MOS语音感知优化",
      "url": "https://www.bilibili.com/video/BV1Fhjo6TEhz",
      "meta": "B 站 · 22分钟",
      "note": "梳理 VoNR 语音感知全链路，从 MOS 评测标准、端到端排查难点到弱场专项优化，适合网优新人。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为 LTE 网规网优课 · 第 162 集 常见丢包分析",
      "url": "https://www.bilibili.com/video/BV1AC4y1D71a?p=162",
      "meta": "B 站 · 8分钟 · 第 162 集",
      "note": "华为网规网优课第 162 集：VoLTE 常见丢包分析，按空口、传输等环节排查丢包原因"
    }
  ],
  "ims-drop-opt": [
    {
      "type": "video",
      "title": "第三章中国电信VoLTE优化思路及案例分析_10",
      "url": "https://www.bilibili.com/video/BV1tTu1zmE3p",
      "meta": "B 站 · 1小时12分钟",
      "note": "一小时培训课讲中国电信 VoLTE 优化思路并配案例分析，适合想看现网掉话与接通问题处理方法的人。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "【5G终端通话优化】③ 别等掉话才切——语音质差预判切换",
      "url": "https://www.bilibili.com/video/BV1EqyizfEV9",
      "meta": "B 站 · 2分钟",
      "note": "一分多钟讲 VoNR 语音质差预判切换：结合上下行质量与门限提前切到 VoLTE 以降低掉话，提到具体参数。"
    }
  ],
  "ims-vowifi": [
    {
      "type": "video",
      "title": "【通话专题】VoWiFi：Wi-Fi 怎么打出运营商电话",
      "url": "https://www.bilibili.com/video/BV19xbL6rEfx",
      "meta": "B 站 · 2分钟",
      "note": "一分钟讲清 VoWiFi 关键点：经 ePDG 建 IKEv2/IPsec 隧道、EAP-AKA 认证、锚点仍在 IMS、与蜂窝无缝切换。"
    },
    {
      "type": "video",
      "title": "告别信号死角：VoWiFi究竟有多强大？",
      "url": "https://www.bilibili.com/video/BV1XE421w7kp",
      "meta": "B 站 · 4分钟",
      "note": "科普 VoWiFi 是什么、与网络电话的区别，并点到可信、非可信与直连 IMS 三种组网方式，适合零基础了解。"
    }
  ],
  "ims-rcs": [
    {
      "type": "video",
      "title": "全网首个5G消息介绍完整版视频",
      "url": "https://www.bilibili.com/video/BV1FZ4y1p7xV",
      "meta": "B 站 · 3分钟",
      "note": "三分钟介绍 5G 消息是什么、能做什么，以短信入口加 Chatbot 交互为主线，适合零基础先建立印象，偏推广口吻。无字幕，未逐句核对"
    },
    {
      "type": "video",
      "title": "中国电信的5G消息原来长这样？",
      "url": "https://www.bilibili.com/video/BV1AB4y1m7qM",
      "meta": "B 站 · 6分钟",
      "note": "6 分钟的终端实机演示，直观看到 5G 消息的界面和卡片式交互，适合先有感性认识再看原理；未逐句核对"
    }
  ],
  "ims-cloud": [
    {
      "type": "video",
      "title": "5G新通话原理第3集：IMS数据通道与Qos流的关系",
      "url": "https://www.bilibili.com/video/BV1wG411z7qQ",
      "meta": "B 站 · 20分钟",
      "note": "5G 新通话第 3 集，讲 IMS 数据通道的定义、建立步骤以及与 5QI/QoS 流的关系，适合了解新通话架构。"
    },
    {
      "type": "video",
      "title": "5G-NR 网优原理培训 · 第 57 集 5G组网架构及云化演进-01",
      "url": "https://www.bilibili.com/video/BV16T41197u6?p=57",
      "meta": "B 站 · 31分钟 · 第 57 集",
      "note": "网优培训课的「5G 组网架构及云化演进」一集（31 分钟），讲核心网从专用硬件到云化的演进路线，适合配合本模块前半部分；按分集目录选入，未逐句核对"
    },
    {
      "type": "video",
      "title": "华为云计算——SDN和NFV技术详解",
      "url": "https://www.bilibili.com/video/BV1D4411J7QE",
      "meta": "B 站 · 1小时13分钟",
      "note": "72 分钟讲 SDN 与 NFV 的原理和关系，收藏 1600+，是理解 IMS 虚拟化底座的通用背景课；无字幕，未逐句核对"
    }
  ],
  "ims-emergency": [
    {
      "type": "video",
      "title": "手机没信号，紧急电话为什么可能打通？",
      "url": "https://www.bilibili.com/video/BV1fFWJ67E4N",
      "meta": "B 站 · 2分钟",
      "note": "科普短片，讲没有本网信号时紧急呼叫为什么仍可能接通，只适合建立直观印象，不涉及紧急 PDN、紧急注册（sos）和 E-CSCF 等本模块重点。按标题选入，未逐句核对"
    }
  ],
  "ims-roaming": [
    {
      "type": "video",
      "title": "5G国际漫游技术深度解析 第1集：5G漫游概述与架构",
      "url": "https://www.bilibili.com/video/BV16i5j6XEoG",
      "meta": "B 站 · 16分钟",
      "note": "讲 GSMA NG.113 的漫游场景矩阵，对比本地出口（LBO）和归属地路由（HR）两种架构下拜访网、归属网的网元分布，并梳理 SEPP 和各跨网接口。讲的是 5GS 漫游，VoLTE 的 S8HR 语音漫游没有专门展开，适合作为理解 LBO / HR 的背景。按简介选入，未逐句核对"
    }
  ]
};
