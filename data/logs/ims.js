// IMS 与语音关键流程的示意信令日志：逐条消息 + 关键字段 + 解读 + 规范出处
// ⚠️ 示意日志：按 3GPP / IETF 规范的消息结构编写，用于教学；字段取值、号码、地址均为虚构示例，不是现网实测。
//    不同厂商的信令跟踪工具显示格式不同，头域和 AVP 名称以规范为准。
//    域名采用 3GPP 公开的 home network domain 格式（ims.mnc000.mcc460.3gppnetwork.org），号码为虚构。
// 结构：SIGLOGS[主题][模块 id] = { title, intro, steps: [{ dir, iface, msg, fields: [[字段, 说明]], explain, spec }] }
window.SIGLOGS = window.SIGLOGS || {};

window.SIGLOGS["ims"] = {
  // ───────────── 3.2 IMS 注册流程 ─────────────
  "ims-register": {
    title: "VoLTE 终端首次 IMS 注册（含 401 挑战与 IPsec 建立）",
    intro: "手机已在 LTE 上附着，并为 IMS APN 建立了 PDN 连接（信令走 QCI 5 默认承载）。下面从 P-CSCF 发现开始，到 200 OK 注册成功为止。示例用户：IMPI 460001234567890@ims.mnc000.mcc460.3gppnetwork.org，IMPU sip:+8613900000001@ims.mnc000.mcc460.3gppnetwork.org（均为虚构）。",
    steps: [
      {
        dir: "PGW → MME → UE", iface: "NAS（ESM）", msg: "Activate Default EPS Bearer Context Request（IMS APN）",
        fields: [
          ["Access Point Name: ims", "IMS 专用 APN，与上网 APN 分开，便于单独做 QoS 和策略"],
          ["EPS QoS: QCI 5", "IMS 信令默认承载使用 QCI 5（非 GBR、高优先级）"],
          ["PDN address: IPv6 前缀 2001:db8:a1::/64（示例）", "终端用于 IMS 的 IP 地址"],
          ["PCO: P-CSCF IPv6 Address = 2001:db8:100::10、2001:db8:100::11", "P-CSCF 发现的最常见方式：PGW 在协议配置选项里下发主备 P-CSCF 地址"]
        ],
        explain: "PCO 里没有 P-CSCF 地址时，终端无从发起注册（除非有其他发现方式）。这是“PDN 建立成功却没有 REGISTER”的头号原因。",
        spec: "TS 24.301；TS 24.008（PCO）；TS 24.229"
      },
      {
        dir: "UE → P-CSCF", iface: "SIP（未保护端口 5060）", msg: "REGISTER（第一次，未带鉴权结果）",
        fields: [
          ["Request-URI: sip:ims.mnc000.mcc460.3gppnetwork.org", "注册到归属网络域名"],
          ["From / To: sip:+8613900000001@ims.mnc000.mcc460.3gppnetwork.org", "要注册的公有身份 IMPU"],
          ["Authorization: Digest username=460001234567890@ims.mnc000.mcc460.3gppnetwork.org, nonce 和 response 为空", "携带私有身份 IMPI，供 HSS 查用户；此时还没有鉴权结果"],
          ["Contact: <sip:[2001:db8:a1::5]:5060>;+sip.instance=…;+g.3gpp.icsi-ref=urn%3Aurn-7%3A3gpp-service.ims.icsi.mmtel;expires=600000", "联系地址 + 终端实例标识 + MMTel 业务能力（ICSI）；expires 为终端请求值（示例），网络可以缩短"],
          ["Security-Client: ipsec-3gpp; alg=hmac-sha-1-96; spi-c=1111; spi-s=2222; port-c=5062; port-s=5064", "终端提出的 IPsec 安全协商参数（RFC 3329 sec-agree）"],
          ["Require / Proxy-Require: sec-agree；Supported: path, gruu", "要求做安全协商，声明支持 Path 和 GRUU"],
          ["P-Access-Network-Info: 3GPP-E-UTRAN-FDD; utran-cell-id-3gpp=46000…（示例）", "终端所在接入网和小区信息"]
        ],
        explain: "这一条以明文发送，因为 IPsec SA 还没有建立。注意 IMPI（用于鉴权）与 IMPU（用于通信）是两个不同的身份。",
        spec: "TS 24.229；TS 33.203；RFC 3261；RFC 3329"
      },
      {
        dir: "P-CSCF → I-CSCF", iface: "SIP（Mw）", msg: "REGISTER（转发）",
        fields: [
          ["Path: <sip:term@pcscf1.ims.mnc000.mcc460.3gppnetwork.org;lr>", "P-CSCF 把自己记入 Path，保证以后发给这个终端的请求都经过它"],
          ["P-Visited-Network-ID", "拜访网络标识，供归属网络判断漫游是否允许"],
          ["P-Charging-Vector: icid-value=…", "计费关联标识 ICID，贯穿整个注册事务"],
          ["Authorization: …integrity-protected=no", "P-CSCF 标注这条请求未受完整性保护"]
        ],
        explain: "P-CSCF 根据 Request-URI 中的归属域名，通过 DNS 找到归属网络的 I-CSCF。P-CSCF 在转发前会去掉 Security-Client 这类只与 UE–P-CSCF 有关的头域。",
        spec: "TS 24.229；RFC 3327（Path）"
      },
      {
        dir: "I-CSCF ↔ HSS", iface: "Diameter Cx", msg: "UAR / UAA（用户授权查询）",
        fields: [
          ["UAR: User-Name = IMPI；Public-Identity = IMPU；User-Authorization-Type = REGISTRATION", "问 HSS：这个用户能不能注册，该交给哪个 S-CSCF"],
          ["UAA: Experimental-Result-Code = DIAMETER_FIRST_REGISTRATION（2001）", "首次注册，还没有分配 S-CSCF"],
          ["UAA: Server-Capabilities（或 Server-Name）", "HSS 给出 S-CSCF 能力要求，I-CSCF 据此选择 S-CSCF；已分配过时直接返回 Server-Name"]
        ],
        explain: "若 HSS 认不出用户，会返回 DIAMETER_ERROR_USER_UNKNOWN 等错误，I-CSCF 直接向终端回 403，整个注册连 401 都不会出现。",
        spec: "TS 29.228；TS 29.229"
      },
      {
        dir: "S-CSCF ↔ HSS", iface: "Diameter Cx", msg: "MAR / MAA（取鉴权向量）",
        fields: [
          ["MAR: SIP-Auth-Data-Item { SIP-Authentication-Scheme = Digest-AKAv1-MD5 }", "S-CSCF 向 HSS 请求 IMS-AKA 鉴权向量"],
          ["MAA: SIP-Authenticate = RAND ‖ AUTN", "挑战数据，稍后放进 401 的 nonce 发给终端"],
          ["MAA: SIP-Authorization = XRES", "期望响应，S-CSCF 留着比对"],
          ["MAA: Confidentiality-Key = CK；Integrity-Key = IK", "加密密钥和完整性密钥，交给 P-CSCF 用于建立 IPsec"]
        ],
        explain: "S-CSCF 同时把自己的名字登记到 HSS（MAR 中携带 Server-Name），后续请求都会被路由到它。",
        spec: "TS 29.228；TS 29.229；TS 33.203"
      },
      {
        dir: "S-CSCF → I-CSCF → P-CSCF → UE", iface: "SIP", msg: "401 Unauthorized",
        fields: [
          ["WWW-Authenticate: Digest realm=ims.mnc000.mcc460.3gppnetwork.org, nonce=base64(RAND‖AUTN…), algorithm=AKAv1-MD5", "把 RAND 和 AUTN 编码在 nonce 中下发"],
          ["（S-CSCF → P-CSCF 段）ck=…, ik=…", "密钥只在网络内部传给 P-CSCF；P-CSCF 转发给终端前会删掉"],
          ["Security-Server: ipsec-3gpp; alg=hmac-sha-1-96; spi-c=3333; spi-s=4444; port-c=5066; port-s=5068", "P-CSCF 给出自己一侧的 IPsec 参数"]
        ],
        explain: "401 不是失败，而是 IMS-AKA 的正常挑战步骤。从这一刻起，UE 与 P-CSCF 双方都具备了建立 IPsec SA 所需的参数和密钥。",
        spec: "TS 24.229；TS 33.203；RFC 3310（Digest AKA）"
      },
      {
        dir: "UE（本地）", iface: "ISIM / USIM + IPsec", msg: "校验网络、计算 RES、建立 IPsec SA",
        fields: [
          ["校验 AUTN（含 MAC 与 SQN）", "确认挑战来自真实的归属网络，防止伪基站 / 伪网络"],
          ["算出 RES、CK、IK", "RES 作为摘要计算的密码；CK / IK 用于 IPsec"],
          ["建立 2 对 IPsec SA（ESP，transport 模式）", "终端的 port-c / port-s 与 P-CSCF 的 port-s / port-c 两两配对，共 4 个单向 SA"]
        ],
        explain: "如果 SQN 不同步，终端会回带 AUTS 的 REGISTER 进行重同步；如果 MAC 校验失败，说明网络不可信，终端不会继续。",
        spec: "TS 33.203；TS 33.102"
      },
      {
        dir: "UE → P-CSCF", iface: "SIP（IPsec 保护端口）", msg: "REGISTER（第二次，带鉴权结果）",
        fields: [
          ["Authorization: Digest username=IMPI, nonce=（同 401）, response=…（以 RES 为密码计算）, algorithm=AKAv1-MD5", "鉴权响应"],
          ["Security-Verify: （原样回显 Security-Server）", "防止中间人篡改安全协商参数（降级攻击）"],
          ["Security-Client: （与第一次相同）", "便于 P-CSCF 校验"]
        ],
        explain: "这一条已经走在 IPsec 保护的端口上。P-CSCF 转发时标注 integrity-protected=yes，并通过 I-CSCF（再次 UAR，返回已分配的 S-CSCF）送达 S-CSCF。",
        spec: "TS 24.229；TS 33.203"
      },
      {
        dir: "S-CSCF ↔ HSS", iface: "Diameter Cx", msg: "SAR / SAA（下载用户数据）",
        fields: [
          ["S-CSCF 比对：response 与基于 XRES 的期望值一致", "鉴权通过"],
          ["SAR: Server-Assignment-Type = REGISTRATION", "通知 HSS 注册成功"],
          ["SAA: User-Data（Service Profile：隐式注册集、iFC 等）", "S-CSCF 拿到用户签约，后续据此触发应用服务器"]
        ],
        explain: "iFC 存在 HSS 的用户签约里，通过这一步下载到 S-CSCF，由 S-CSCF 执行。",
        spec: "TS 29.228；TS 29.229"
      },
      {
        dir: "S-CSCF → I-CSCF → P-CSCF → UE", iface: "SIP", msg: "200 OK（注册成功）",
        fields: [
          ["Contact: …;expires=3600（示例）", "网络批准的注册时长，可能比终端请求的短；终端在到期前重注册"],
          ["P-Associated-URI: sip:+8613900000001@…, tel:+8613900000001", "隐式注册集：一次注册同时生效的多个 IMPU"],
          ["Service-Route: <sip:orig@scscf1.ims.mnc000.mcc460.3gppnetwork.org;lr>", "以后终端发起的请求经 P-CSCF 直接按此路由到 S-CSCF"],
          ["Contact 中的 pub-gruu / temp-gruu（终端声明支持 GRUU 时）", "全局可路由的终端实例标识"]
        ],
        explain: "注册成功后，S-CSCF 通常还会按 iFC 向 TAS 发送第三方注册；终端和 P-CSCF 会订阅 reg 事件包（见 3.4）。至此手机上出现 VoLTE 标识。",
        spec: "TS 24.229；RFC 3608（Service-Route）；RFC 5627（GRUU）"
      }
    ]
  },

  // ───────────── 4.1 VoLTE 主被叫流程 ─────────────
  "ims-call": {
    title: "VoLTE 主叫呼叫建立（含 precondition 资源预留与 QCI 1 专用承载）",
    intro: "主叫 UE-A（+8613900000001）与被叫 UE-B（+8613900000002）都已在 IMS 注册，均为 VoLTE 用户（号码虚构）。下面以主叫侧为主线，展示 INVITE 到 200 OK 的关键消息，以及中间穿插的 Rx / Gx / S1AP 专用承载建立。",
    steps: [
      {
        dir: "UE-A → P-CSCF", iface: "SIP（IPsec）", msg: "INVITE（携带 SDP Offer）",
        fields: [
          ["Request-URI: tel:+8613900000002", "被叫号码"],
          ["P-Preferred-Identity: <sip:+8613900000001@ims.mnc000.mcc460.3gppnetwork.org>", "主叫希望使用的身份；P-CSCF 校验后换成 P-Asserted-Identity"],
          ["Supported: 100rel, precondition, timer", "支持可靠临时响应和前提条件"],
          ["Accept-Contact: *;+g.3gpp.icsi-ref=urn%3Aurn-7%3A3gpp-service.ims.icsi.mmtel", "这是 MMTel 语音业务"],
          ["SDP: m=audio 49152 RTP/AVP 116 118 100；a=rtpmap:116 EVS/16000；a=rtpmap:118 AMR-WB/16000；a=rtpmap:100 telephone-event/16000", "主叫提供的编解码列表（按偏好排序）和 DTMF"],
          ["SDP: a=curr:qos local none；a=curr:qos remote none；a=des:qos mandatory local sendrecv；a=des:qos optional remote sendrecv", "precondition：本端资源尚未就绪，且本端资源是必需的（mandatory）"]
        ],
        explain: "主叫在发 INVITE 时还没有语音专用承载，precondition 让被叫在双方资源就绪之前不要振铃，避免“接起来却没声音”。",
        spec: "TS 24.229；RFC 3312 / RFC 4032；RFC 4566；RFC 3264"
      },
      {
        dir: "P-CSCF → S-CSCF → TAS → … → UE-B", iface: "SIP（Mw / ISC）", msg: "INVITE 路由到被叫",
        fields: [
          ["P-Asserted-Identity: sip:+8613900000001@…, tel:+8613900000001", "网络认证后的主叫身份"],
          ["Route: 按 Service-Route 送到主叫 S-CSCF", "主叫 S-CSCF 按 iFC 先触发主叫侧 TAS（补充业务）"],
          ["ENUM / 号码分析", "tel URI 转换为可路由的 SIP URI，找到被叫归属网络的 I-CSCF"],
          ["I-CSCF ↔ HSS: LIR / LIA", "查询被叫当前注册在哪个 S-CSCF"],
          ["被叫 S-CSCF → 被叫 TAS → 被叫 P-CSCF → UE-B", "被叫侧同样触发 TAS，再按 Path 经 P-CSCF 送达终端"]
        ],
        explain: "主叫向 P-CSCF 很快会收到 100 Trying（逐跳），表示请求已被接收，停止 UDP 重传。",
        spec: "TS 24.229；TS 23.228；TS 29.228（LIR）"
      },
      {
        dir: "UE-B → … → UE-A", iface: "SIP", msg: "183 Session Progress（携带 SDP Answer）",
        fields: [
          ["Require: 100rel；RSeq: 1", "要求主叫用 PRACK 确认这个临时响应"],
          ["SDP: m=audio 50010 RTP/AVP 116 100；a=rtpmap:116 EVS/16000", "被叫从 Offer 中选定 EVS"],
          ["SDP: a=curr:qos local none；a=curr:qos remote none；a=des:qos mandatory local sendrecv；a=des:qos mandatory remote sendrecv", "被叫的本端资源也没就绪，并要求双方资源都是必需的"],
          ["SDP: a=conf:qos remote sendrecv", "请求主叫在资源就绪后告知（用 UPDATE）"]
        ],
        explain: "编解码在这一步已确定。P-CSCF 看到 SDP Answer 后，就可以根据双方的媒体信息向 PCRF 申请资源了。",
        spec: "RFC 3262；RFC 3312；RFC 3264"
      },
      {
        dir: "P-CSCF(A) ↔ PCRF", iface: "Diameter Rx", msg: "AAR / AAA（申请语音媒体资源）",
        fields: [
          ["Framed-IPv6-Prefix: UE-A 的地址", "PCRF 据此找到对应的 Gx 会话"],
          ["Media-Component-Description { Media-Type = AUDIO; Max-Requested-Bandwidth-UL / DL; Flow-Description（双向 IP 五元组）; Codec-Data }", "把 SDP 里的媒体信息翻译成 QoS 申请"],
          ["Specific-Action: INDICATION_OF_LOSS_OF_BEARER 等", "订阅承载丢失等事件，便于通话中感知承载异常"],
          ["AAA: Result-Code = DIAMETER_SUCCESS（2001）", "PCRF 接受申请"]
        ],
        explain: "如果 PCRF 找不到这个 UE 的 Gx 会话（例如 DRA 绑定错误），会返回 IP-CAN_SESSION_NOT_AVAILABLE 等错误，呼叫通常随之失败。",
        spec: "TS 29.214；TS 23.203"
      },
      {
        dir: "PCRF → PGW → SGW → MME → eNB → UE-A", iface: "Gx / S5 / S11 / S1AP / RRC", msg: "建立 QCI 1 专用承载",
        fields: [
          ["Gx RAR: Charging-Rule-Install { QoS-Information: QCI 1, GBR UL/DL, ARP }", "PCRF 向 PGW 下发语音规则"],
          ["GTPv2 Create Bearer Request: EPS Bearer QoS QCI 1；Bearer TFT（语音 RTP / RTCP 的五元组）", "PGW 发起专用承载建立"],
          ["S1AP E-RAB Setup Request: E-RAB ID 6，QCI 1，GBR", "MME 要求基站建立无线承载"],
          ["RRCConnectionReconfiguration + NAS Activate Dedicated EPS Bearer Context Request（EPS bearer identity 6，linked EPS bearer identity 5）", "空口配置语音 DRB（常配 RLC UM、ROHC 等，因厂家而异）"],
          ["E-RAB Setup Response / Create Bearer Response: 成功", "承载建立完成"]
        ],
        explain: "基站接纳控制拒绝 GBR 承载时，E-RAB Setup Response 会给出失败原因，资源预留失败，可能以 580 Precondition Failure 结束呼叫。被叫侧同时在走同样的流程。",
        spec: "TS 29.212；TS 29.274；TS 36.413；TS 36.331；TS 24.301"
      },
      {
        dir: "UE-A → … → UE-B", iface: "SIP", msg: "PRACK → 200 OK (PRACK)",
        fields: [
          ["RAck: 1 1 INVITE", "确认 RSeq 为 1 的 183"],
          ["200 OK (PRACK)", "被叫确认收到 PRACK"]
        ],
        explain: "PRACK 是对 183 的可靠确认；如果 183 丢失，被叫会重传 183，直到收到 PRACK。",
        spec: "RFC 3262"
      },
      {
        dir: "UE-A → … → UE-B", iface: "SIP", msg: "UPDATE（主叫资源就绪）→ 200 OK (UPDATE)",
        fields: [
          ["UPDATE SDP: a=curr:qos local sendrecv；a=curr:qos remote none", "主叫告诉被叫：我这端的资源已经就绪"],
          ["200 OK (UPDATE) SDP: a=curr:qos local sendrecv；a=curr:qos remote sendrecv", "被叫回复：我这端也已就绪（站在被叫视角，local 为被叫）"]
        ],
        explain: "UPDATE 可以在对话确认之前修改会话参数。到这里双方的 mandatory 前提条件都满足了，被叫可以振铃。",
        spec: "RFC 3311；RFC 3312"
      },
      {
        dir: "UE-B → … → UE-A", iface: "SIP", msg: "180 Ringing",
        fields: [
          ["（可选）Require: 100rel；RSeq: 2", "若要求可靠传送，主叫还要再回 PRACK"],
          ["（可选）P-Early-Media", "如有彩铃等早期媒体，由网络或终端控制是否播放"]
        ],
        explain: "从拨号到收到 180 是常用的“接续时延”统计口径之一（具体口径因运营商而异）。",
        spec: "RFC 3261；TS 24.229；RFC 5009（P-Early-Media）"
      },
      {
        dir: "UE-B → … → UE-A，UE-A → … → UE-B", iface: "SIP + RTP", msg: "200 OK (INVITE) → ACK → 双向 RTP",
        fields: [
          ["200 OK (INVITE)", "被叫摘机，对话确认"],
          ["ACK", "主叫确认 200 OK，三次握手完成"],
          ["RTP（EVS，常见每 20 ms 一包）走 QCI 1 承载；RTCP 统计丢包和抖动", "语音媒体面，不再经过 CSCF"]
        ],
        explain: "通话中如需修改编解码或速率，可用 re-INVITE 或 UPDATE 重新协商。挂机时任一方发 BYE，P-CSCF 通过 Rx 通知 PCRF 释放 QCI 1 承载。",
        spec: "RFC 3261；RFC 3550；TS 26.114"
      }
    ]
  },

  // ───────────── 5.1 SRVCC / eSRVCC ─────────────
  "ims-srvcc": {
    title: "eSRVCC：VoLTE 通话中从 LTE 切换到 3G 电路域",
    intro: "UE 正在进行 VoLTE 通话（QCI 1 承载），驶出 LTE 覆盖边缘。网络部署了 ATCF / ATGW（eSRVCC），签约中有 STN-SR 和 C-MSISDN，MME 在附着时已向基站指示 SRVCC Operation Possible。目标为 UTRAN，只转移语音（PS 数据不随之切换）。",
    steps: [
      {
        dir: "UE → eNB", iface: "RRC", msg: "MeasurementReport（事件 B2）",
        fields: [
          ["measId → eventB2", "服务小区 RSRP 低于门限 1，同时 UTRAN 邻区高于门限 2（门限为配置值，因运营商而异）"],
          ["measResultNeighCells: UTRA FDD 邻区 PSC 和 CPICH RSCP", "候选目标小区"]
        ],
        explain: "基站只会为具备 SRVCC 条件且有 QCI 1 承载的用户配置 B2 测量。",
        spec: "TS 36.331"
      },
      {
        dir: "eNB → MME", iface: "S1AP", msg: "Handover Required",
        fields: [
          ["Handover Type: LTEtoUTRAN", "切换类型"],
          ["SRVCC HO Indication: CSonly", "仅语音转到 CS 域；PSandCS 表示 PS 数据也一起切（需目标支持 DTM / PS 切换）"],
          ["Target ID: 目标 RNC-ID + LAI", "MME 据此找到目标 MSC Server"],
          ["Source to Target Transparent Container", "给目标 RNC 的无线配置信息，MME 透传"]
        ],
        explain: "SRVCC HO Indication 是 SRVCC 与普通 PS 切换的区别所在。",
        spec: "TS 36.413；TS 23.216"
      },
      {
        dir: "MME → MSC Server", iface: "Sv（GTPv2-C）", msg: "SRVCC PS to CS Request",
        fields: [
          ["IMSI；C-MSISDN", "用户身份；C-MSISDN 用于关联 IMS 侧的会话"],
          ["STN-SR", "会话转移号码，MSC Server 用它把转移请求路由到 IMS（eSRVCC 中由 ATCF 处理）"],
          ["MM Context for CS to PS SRVCC：CS 安全密钥", "MME 从 EPS 密钥推导出 CS 域密钥，切换后可直接加密"],
          ["Source to Target Transparent Container", "继续透传给目标侧"]
        ],
        explain: "MME 先把语音承载（QCI 1）与其他承载分开处理。Sv 不通或签约缺失时，MME 会回 Handover Preparation Failure。",
        spec: "TS 29.280；TS 23.216"
      },
      {
        dir: "MSC Server ↔ 目标 MSC / RNC", iface: "MAP / RANAP", msg: "Prepare Handover / Relocation Request",
        fields: [
          ["Relocation Request → Relocation Request Acknowledge", "目标 RNC 预留电路域无线资源，生成切换命令内容"],
          ["Target to Source Transparent Container", "将来放进 Handover Command 带给 UE"]
        ],
        explain: "如果目标 MSC 不是增强的 MSC Server，则通过 MAP 做 MSC 间切换准备。",
        spec: "TS 25.413；TS 29.002；TS 23.216"
      },
      {
        dir: "MSC Server → ATCF（→ SCC AS）", iface: "SIP", msg: "INVITE（Request-URI = STN-SR）",
        fields: [
          ["Request-URI: tel:STN-SR（示例：+86139xxxxxxxx，虚构）", "ATCF 识别出这是一次接入转移"],
          ["SDP: CS-MGW 的媒体地址与编解码", "新的媒体落点"],
          ["ATCF → ATGW: 媒体路径从 UE 改到 CS-MGW", "远端看到的媒体地址（ATGW）不变，因此远端不必重新协商"],
          ["ATCF → SCC AS: 通知接入转移完成", "SCC AS 更新会话状态，必要时释放原 PS 侧会话腿"]
        ],
        explain: "这就是 eSRVCC 的关键：转移在拜访网络的 ATCF / ATGW 处完成，不必绕到归属网络 SCC AS 再改远端，语音中断时间更短。",
        spec: "TS 23.237；TS 24.237；TS 23.216"
      },
      {
        dir: "MSC Server → MME → eNB → UE", iface: "Sv / S1AP / RRC", msg: "SRVCC PS to CS Response → Handover Command → MobilityFromEUTRACommand",
        fields: [
          ["SRVCC PS to CS Response: Cause = Request accepted；Target to Source Transparent Container", "准备完成"],
          ["MobilityFromEUTRACommand: purpose = handover，targetRAT-Type = utra", "命令 UE 切到 3G"],
          ["targetRAT-MessageContainer: HANDOVER TO UTRAN COMMAND", "目标 RNC 生成的切换命令"]
        ],
        explain: "收到这条命令到在 3G 上发出切换完成，就是用户能感知到的语音中断时间。",
        spec: "TS 29.280；TS 36.413；TS 36.331"
      },
      {
        dir: "UE → RNC → MSC Server → MME", iface: "UTRAN RRC / RANAP / Sv", msg: "Handover to UTRAN Complete → Relocation Complete → SRVCC PS to CS Complete Notification",
        fields: [
          ["Handover to UTRAN Complete", "UE 已接入 3G，开始在电路域通话"],
          ["SRVCC PS to CS Complete Notification / Acknowledge", "MSC Server 告知 MME 切换完成"],
          ["MME 释放 / 去激活 QCI 1 承载", "原 LTE 侧语音承载释放；CSonly 时 PS 承载按情况挂起或保留"]
        ],
        explain: "通话结束后终端回到 LTE（重选或网络重定向）。若 MME 未收到完成通知，会按超时处理，可能出现资源残留。",
        spec: "TS 23.216；TS 29.280"
      }
    ]
  },

  // ───────────── 5.4 VoNR 与 EPS Fallback ─────────────
  "ims-vonr": {
    title: "EPS Fallback：5G SA 主叫语音回落到 LTE（重定向方式，有 N26）",
    intro: "UE 驻留 5G SA，IMS 已经在 5GS 上注册（IMS DNN，信令 QoS 流 5QI 5）。所在区域未开通 VoNR，gNB 配置为 EPS Fallback；AMF 与 MME 之间有 N26。下面展示主叫拨号后触发回落、在 LTE 上完成呼叫建立的主要步骤。",
    steps: [
      {
        dir: "UE → P-CSCF", iface: "SIP（5GS 上的 IMS PDU 会话）", msg: "INVITE（SDP Offer，含 precondition）",
        fields: [
          ["P-Access-Network-Info: 3GPP-NR-FDD; nrcgi=…（示例）", "终端当前在 NR 上发起呼叫"],
          ["SDP: EVS / AMR-WB；a=des:qos mandatory local sendrecv", "与 VoLTE 相同的 Offer，终端此时不知道后面会回落"]
        ],
        explain: "SIP 流程本身不感知 EPS Fallback，回落是由无线侧在建立语音 QoS 流时触发的。",
        spec: "TS 24.229；TS 23.502"
      },
      {
        dir: "P-CSCF → PCF → SMF → AMF → gNB", iface: "N5（或 Rx）/ N7 / N11 / N2", msg: "申请 5QI 1 QoS 流：PDU Session Resource Modify Request",
        fields: [
          ["Npcf_PolicyAuthorization_Create：媒体类型 AUDIO、带宽、流描述", "P-CSCF 把 SDP 信息交给 PCF"],
          ["SMF → AMF → gNB：QoS Flow to Add { 5QI 1, GBR }", "要求为语音建立 GBR QoS 流"]
        ],
        explain: "这一步与 VoNR 完全相同；区别在于 gNB 收到后的决定。",
        spec: "TS 23.502；TS 29.514；TS 38.413"
      },
      {
        dir: "gNB → AMF → SMF", iface: "N2", msg: "PDU Session Resource Modify Response（拒绝，指示 EPS Fallback）",
        fields: [
          ["QoS Flow Failed to Setup List: 5QI 1 的 QoS Flow", "不在 NR 上建立语音 QoS 流"],
          ["Cause: IMS voice EPS fallback or RAT fallback triggered", "告诉核心网正在进行语音回落，SMF 不要把这当作普通失败上报 PCF"]
        ],
        explain: "gNB 根据终端能力、N26 是否可用、本地配置和无线条件决定是否回落（具体策略因厂家而异）。",
        spec: "TS 23.502；TS 38.413"
      },
      {
        dir: "gNB → UE", iface: "NR RRC", msg: "RRCRelease（redirectedCarrierInfo: eutra）",
        fields: [
          ["redirectedCarrierInfo: eutra, carrierFreq = 1850（EARFCN，示例）", "指示终端到哪个 LTE 频点接入"],
          ["（另一种方式）N2 Handover Required → 经 N26 的 EPS 切换", "基于切换的回落时延通常更短，但需要 LTE 邻区测量与 N26 切换支持"]
        ],
        explain: "重定向可以带测量（先测 LTE 再重定向）或盲重定向；盲重定向更快，但目标频点选得不好时接入可能失败。",
        spec: "TS 38.331；TS 23.502"
      },
      {
        dir: "UE → eNB → MME ↔ AMF", iface: "LTE RRC / NAS / N26", msg: "RRC 连接建立 + Tracking Area Update Request",
        fields: [
          ["EPS mobile identity: 由 5G-GUTI 映射的 GUTI", "MME 据此找到原 AMF"],
          ["UE status / 指示从 5GS 移动而来", "MME 通过 N26 向 AMF 取终端上下文"],
          ["N26: Context Request / Response：含 PDU 会话到 PDN 连接的映射", "IMS PDU 会话直接映射为 IMS PDN 连接，IP 地址不变"],
          ["Tracking Area Update Accept", "终端在 EPS 中完成移动性更新"]
        ],
        explain: "没有 N26 时，终端需要在 EPS 重新附着并以切换方式转移 PDN 连接，时延明显更长。",
        spec: "TS 24.301；TS 23.502；TS 29.274"
      },
      {
        dir: "PCF/PCRF → PGW-C+SMF → MME → eNB → UE", iface: "N7 / S11 / S1AP / RRC", msg: "在 EPS 中建立 QCI 1 专用承载",
        fields: [
          ["Create Bearer Request: QCI 1，GBR，TFT", "语音专用承载在 LTE 上建立"],
          ["E-RAB Setup / Activate Dedicated EPS Bearer Context", "空口语音承载配置完成"]
        ],
        explain: "PGW-C+SMF 是 4G/5G 合设锚点，所以 IMS 会话在回落前后不中断，P-CSCF 也感知到承载已经可用。",
        spec: "TS 23.502；TS 29.274；TS 36.413"
      },
      {
        dir: "UE ↔ P-CSCF ↔ 对端", iface: "SIP（经 LTE）", msg: "183 → PRACK → UPDATE → 180 → 200 OK → ACK",
        fields: [
          ["P-Access-Network-Info: 3GPP-E-UTRAN-FDD; utran-cell-id-3gpp=…", "后续消息上报的接入网已变为 LTE"],
          ["precondition 在 LTE 上满足后被叫振铃", "后续与 VoLTE 主叫流程一致（见 4.1）"]
        ],
        explain: "EPS Fallback 的接续时延 = VoLTE 时延 + 回落过程（重定向 / 切换 + 接入 + TAU 或附着）。通话结束后终端如何尽快回到 5G（快速返回）因厂家和运营商配置而异。",
        spec: "TS 24.229；TS 23.502"
      }
    ]
  },

  // ───────────── 4.5 SMS over IMS ─────────────
  "ims-sms": {
    title: "SMS over IMS：主叫发短信与被叫收短信（经 IP-SM-GW）",
    intro: "UE-A（+8613900000001）已在 IMS 注册，并在注册时声明了 +g.3gpp.smsip 能力。短信以 3GPP 短信格式（RP / TP 层）封装在 SIP MESSAGE 中，由 IP-SM-GW 与短信中心（SMSC）交互。号码和短信中心地址均为虚构。",
    steps: [
      {
        dir: "UE-A → P-CSCF → S-CSCF", iface: "SIP", msg: "MESSAGE（主叫短信，RP-DATA）",
        fields: [
          ["Request-URI: tel:+8613800000099（短信中心地址，虚构）", "主叫短信的 Request-URI 是短信中心地址，不是被叫号码"],
          ["Content-Type: application/vnd.3gpp.sms", "消息体是 3GPP 二进制短信格式"],
          ["消息体: RP-DATA（RP-Message Reference = 0x21）{ TPDU: SMS-SUBMIT，TP-DA = 被叫号码，TP-UD = 短信内容 }", "被叫号码和短信内容都在 TPDU 里"],
          ["P-Asserted-Identity（P-CSCF 添加）", "主叫身份由网络断言"]
        ],
        explain: "S-CSCF 按 iFC（常见做法是匹配 Content-Type 为 application/vnd.3gpp.sms 的 MESSAGE）把请求转发给 IP-SM-GW。",
        spec: "TS 24.341；TS 23.204；TS 24.011（RP 层）；TS 23.040（TP 层）"
      },
      {
        dir: "IP-SM-GW → S-CSCF → P-CSCF → UE-A", iface: "SIP", msg: "202 Accepted",
        fields: [
          ["202 Accepted", "仅表示 IP-SM-GW 收下了这条 MESSAGE，不代表短信已送达短信中心"]
        ],
        explain: "SIP 层确认和短信层（RP 层）确认是两回事，后者稍后单独用一条 MESSAGE 返回。",
        spec: "TS 24.341"
      },
      {
        dir: "IP-SM-GW → SMSC", iface: "MAP（或 Diameter）", msg: "MO-ForwardSM（提交短信）",
        fields: [
          ["SM-RP-DA: 短信中心地址；SM-RP-OA: 主叫 MSISDN", "IP-SM-GW 对短信中心而言像一个 MSC"],
          ["SM-RP-UI: SMS-SUBMIT TPDU", "原样转交"],
          ["MO-ForwardSM 响应：成功", "短信中心已接收"]
        ],
        explain: "IP-SM-GW 起“协议转换”作用：一边是 SIP，一边是传统短信网络接口（具体接口因网络部署而异）。",
        spec: "TS 23.204；TS 29.002"
      },
      {
        dir: "IP-SM-GW → S-CSCF → P-CSCF → UE-A，UE-A → … → IP-SM-GW", iface: "SIP", msg: "MESSAGE（RP-ACK）→ 200 OK",
        fields: [
          ["Content-Type: application/vnd.3gpp.sms；消息体: RP-ACK（RP-Message Reference = 0x21）", "短信层确认，引用号与 RP-DATA 一致"],
          ["UE-A → 200 OK", "终端确认收到 RP-ACK"]
        ],
        explain: "失败时这里返回的是 RP-ERROR 并带 RP-Cause，终端据此提示发送失败或重试。",
        spec: "TS 24.341；TS 24.011"
      },
      {
        dir: "SMSC → HSS/HLR → IP-SM-GW", iface: "MAP（或 Diameter）", msg: "被叫短信：路由查询 SRI-SM → MT-ForwardSM",
        fields: [
          ["SRI-SM（Send Routing Info for SM）", "短信中心查询被叫当前该往哪里送"],
          ["响应中的地址：IP-SM-GW", "被叫签约了 SMS over IP 时，HSS/HLR 返回 IP-SM-GW 地址"],
          ["MT-ForwardSM: SMS-DELIVER TPDU", "短信中心把短信交给 IP-SM-GW"]
        ],
        explain: "IP-SM-GW 随后做域选择：终端是否在 IMS 注册并声明了 +g.3gpp.smsip？满足就走 IMS，否则转到 CS / SGs 域（或 5G NAS 短信）。",
        spec: "TS 23.204；TS 29.002"
      },
      {
        dir: "IP-SM-GW → S-CSCF → P-CSCF → UE-B，UE-B → … → IP-SM-GW", iface: "SIP", msg: "MESSAGE（RP-DATA，SMS-DELIVER）→ 200 OK → MESSAGE（RP-ACK）",
        fields: [
          ["Request-URI: 被叫 IMPU（如 tel:+8613900000002）", "下行 MESSAGE 发往被叫的公有身份"],
          ["消息体: RP-DATA { SMS-DELIVER，TP-OA = 主叫号码 }", "终端解出短信内容"],
          ["UE-B → 200 OK，随后 UE-B 发 MESSAGE 携带 RP-ACK（发往 IP-SM-GW）", "先 SIP 层确认，再单独发短信层投递报告"]
        ],
        explain: "IP-SM-GW 收到 RP-ACK 后才向短信中心报告投递成功。若终端回 SIP 错误或超时，IP-SM-GW 应按策略回退到其他域重发。",
        spec: "TS 24.341；TS 23.204；TS 24.011"
      }
    ]
  }
};
