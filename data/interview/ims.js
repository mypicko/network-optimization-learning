// VoLTE / IMS 面试题（原创整理，不是任何企业的真题）：字段说明见 data/interview/5g.js
window.INTERVIEW = window.INTERVIEW || {};

window.INTERVIEW["ims"] = {
  id: "ims", name: "VoLTE / IMS", title: "VoLTE / IMS 面试题",
  desc: "覆盖 SIP、IMS 网元、注册、呼叫流程、语音连续性和问题定界",
  groups: [
    { h: "架构与标识", items: [
      { id: "volte-csfb", l: 1, m: "ims/ims-history", q: "VoLTE 是什么？和 CSFB 比有什么优势？",
        a: ["VoLTE 是在 4G 上通过 **IMS** 承载的 IP 语音，通话不离开 4G。和 CSFB 相比：**接通更快**（不用回落）、**音质更好**（AMR-WB 或 EVS 高清编码）、**通话时数据仍在 4G**，还能做视频通话。", "代价是要建设 IMS 网络，并且要有连续的 4G 覆盖，覆盖不好的地方需要 SRVCC 兜底。"] },
      { id: "cscf", l: 1, m: "ims/ims-cscf", q: "P-CSCF、I-CSCF、S-CSCF 各做什么？",
        a: ["**P-CSCF** 是终端接触 IMS 的第一个点：转发 SIP、和终端建 IPsec、向 PCRF / PCF 申请媒体承载。**I-CSCF** 是归属网络的入口：查询 HSS，为用户选择或找到 S-CSCF。**S-CSCF** 是核心：注册鉴权、保存用户注册状态、按 iFC 触发应用服务器、决定呼叫路由。"],
        f: ["I-CSCF 在呼叫中一直存在吗？", "不需要。它主要在注册和被叫寻址时起作用，通常不插入 Record-Route，对话建立后的后续消息就不再经过它。"] },
      { id: "impi-impu", l: 1, m: "ims/ims-ids", q: "IMPI 和 IMPU 有什么区别？",
        a: ["**IMPI** 是私有标识，用于鉴权，相当于 IMSI，不对外公开，格式像 user@realm。**IMPU** 是公有标识，用于呼叫寻址，相当于电话号码，可以是 SIP URI 或 Tel URI。", "一个 IMPI 可以对应多个 IMPU。一次注册某个 IMPU 时，同一**隐式注册集**里的其他 IMPU 会一起注册上，所以终端注册一次，SIP URI 和电话号码都能用。"] },
      { id: "ifc", l: 2, m: "ims/ims-as", q: "iFC 是什么？怎么触发业务？",
        a: ["**初始过滤准则**，是用户签约数据的一部分，存在 HSS，注册时下载到 S-CSCF。每条 iFC 包含优先级、触发条件（如方法是 INVITE、主叫还是被叫侧）和目标应用服务器地址。", "S-CSCF 收到初始请求后，按优先级逐条匹配，命中就把请求转给对应 AS，AS 处理后送回，再继续匹配下一条。所以补充业务、彩铃、SRVCC 锚定这些功能，都是靠 iFC 串起来的。"] },
      { id: "tas-scc", l: 2, m: "ims/ims-as", q: "MMTel AS 和 SCC AS 分别负责什么？",
        a: ["**MMTel AS**（也叫 TAS）提供电话的补充业务：呼叫转移、呼叫等待、呼叫保持、多方通话、号码显示限制等。**SCC AS** 负责业务集中和连续性：把呼叫锚定下来，执行 SRVCC 时的会话转移，并做被叫的域选择（T-ADS）。", "现网里两者常常合设在同一台设备上，但逻辑功能不同，分析信令时要分清是哪一个在起作用。"] },
      { id: "mgcf", l: 2, m: "ims/ims-mgw", q: "VoLTE 用户呼叫固话或 2G 用户，经过哪些互通网元？",
        a: ["S-CSCF 查不到被叫的 IMS 域地址，把呼叫交给 **BGCF**，由它选择从哪里出局；**MGCF** 负责信令转换（SIP 和 ISUP / BICC）；**IM-MGW** 负责媒体转换（RTP 和 TDM，以及编解码转换）。", "记法：BGCF 选出口，MGCF 转信令，IM-MGW 转语音。"] }
    ] },
    { h: "SIP 与 SDP", items: [
      { id: "sip-headers", l: 2, m: "ims/ims-dialog", q: "Via、Route、Record-Route、Contact 有什么区别？",
        a: ["**Via** 记录请求经过的路径，响应按它原路返回。**Record-Route** 由想留在后续路径上的代理加入；对话建立后，终端把它变成后续请求的 **Route**，决定请求要经过哪些代理。**Contact** 是对端的直接地址，用作后续请求的目标（请求行的 URI）。", "一句话：响应看 Via，后续请求看 Route，最终到达 Contact。"] },
      { id: "dialog", l: 2, m: "ims/ims-dialog", q: "怎么判断两条 SIP 消息属于同一个呼叫？",
        a: ["看**对话标识**：Call-ID、From 标签、To 标签三者相同，就属于同一个对话。事务则看 Via 里的 branch 和 CSeq。", "实际分析时要注意：经过应用服务器（B2BUA）后，前后两段的 **Call-ID 会变**，要靠 P-Charging-Vector 里的 ICID、主被叫号码和时间来关联。"] },
      { id: "offer-answer", l: 2, m: "ims/ims-sdp", q: "VoLTE 呼叫里，SDP 的 Offer / Answer 一般在哪些消息里？",
        a: ["典型的是两轮：第一轮 **INVITE** 带 Offer，**183** 带 Answer，协商出编解码；第二轮在 **PRACK 或 UPDATE** 里带 Offer，对应的 **200 OK** 带 Answer，用来确认编解码、更新资源预留状态。", "如果开始的 INVITE 没有带 SDP，Offer 就会出现在后面对端的可靠响应里。分析单通和编码不一致的问题时，要找最后一次有效的 Offer / Answer。"] },
      { id: "prack", l: 2, m: "ims/ims-sip-ext", q: "PRACK 是做什么的？",
        a: ["SIP 里只有最终响应有 ACK 确认，1xx 临时响应默认是不可靠的。VoLTE 的 183 带有 SDP，必须送到，所以用 **100rel** 扩展：响应里带 Require: 100rel 和 RSeq，对方用 **PRACK** 确认，再回 200 OK。没收到 PRACK 时，183 会重发。"],
        f: ["180 振铃也要 PRACK 吗？", "看它是否要求可靠传送。180 如果带了 Require: 100rel，就要回 PRACK；不带就不用。"] },
      { id: "precondition", l: 3, m: "ims/ims-sip-ext", q: "precondition（资源预留前置条件）解决什么问题？",
        a: ["避免**幽灵振铃**：如果被叫先振铃、再建立语音专用承载，一旦承载建立失败，用户接起来就没有声音。precondition 让双方在 SDP 里通报资源预留状态（本端、远端是否已经预留好），**两边的专用承载都建好后，被叫才振铃**。", "典型顺序是：183 协商编码，双方各自建 QCI 1 专用承载，主叫用 UPDATE 告诉对方已就绪，被叫再发 180。"] },
      { id: "cancel-bye", l: 1, m: "ims/ims-sip", q: "CANCEL 和 BYE 有什么区别？",
        a: ["**CANCEL** 用于取消还没有收到最终响应的 INVITE，比如振铃时主叫挂机：先收到对 CANCEL 的 200 OK，INVITE 再以 **487 Request Terminated** 结束。**BYE** 用于结束已经建立的通话，双方都可以发起。"] },
      { id: "sip-codes", l: 2, m: "ims/ims-setup-opt", q: "常见的 SIP 失败响应码代表什么？",
        a: ["**403** 被拒绝，常见于签约或鉴权问题；**404** 用户不存在；**408** 请求超时，多见于对端无响应；**480** 暂时不可用，如被叫没注册或寻呼无响应；**486** 被叫忙；**487** 呼叫被取消；**488** 媒体协商不支持；**500 / 503** 服务器内部错误或不可用；**504** 网关超时；**580** 资源预留失败；**603** 被叫拒绝。", "其中 486、487、603 多半是用户行为，统计接通率时要先剔除，再去查网络问题。"] }
    ] },
    { h: "注册与呼叫流程", items: [
      { id: "pcscf-discovery", l: 2, m: "ims/ims-pdn", q: "终端怎么知道 P-CSCF 的地址？",
        a: ["最常用的是在建立 **IMS APN** 的 PDN 连接（5G 是 IMS DNN 的 PDU 会话）时，终端在 PCO 里请求 P-CSCF 地址，网络随会话接受消息一起返回。也可以通过 DHCP 加 DNS，或使用卡里预置的地址。", "如果终端没有发起 IMS 注册，应先检查 IMS APN 的默认承载（QCI 5）是否建立，以及有没有拿到 P-CSCF 地址。"] },
      { id: "register", l: 2, m: "ims/ims-register", q: "IMS 注册为什么要发两次 REGISTER？",
        a: ["因为要做**挑战和应答式鉴权**。第一次 REGISTER 不带鉴权结果，S-CSCF 从 HSS 取鉴权向量，用 **401** 把 RAND、AUTN 发给终端；终端验证网络、算出 RES 和密钥，和 P-CSCF 建立 **IPsec** 后，在安全通道上发第二次 REGISTER，网络核对通过后回 **200 OK**。", "之后终端还会用 SUBSCRIBE 订阅自己的注册状态，这样网络侧注销时终端能及时知道。"],
        f: ["收到 401 就说明注册失败了吗？", "不是。第一次的 401 是正常的挑战。真正的问题是反复收到 401、收到 403，或者第二次 REGISTER 没有回应。"] },
      { id: "ims-aka", l: 2, m: "ims/ims-aka", q: "终端在 4G 已经鉴权过了，为什么 IMS 还要再鉴权一次？",
        a: ["两者保护的对象不同：EPS-AKA 保护**接入 4G 网络**，IMS-AKA 保护**使用 IMS 业务**。IMS 和接入网络无关，也可能从 Wi-Fi 接入，不能依赖接入侧的鉴权结果。", "IMS-AKA 产生的 CK、IK 用来建立终端和 P-CSCF 之间的 IPsec，保护 SIP 信令。"] },
      { id: "volte-call", l: 2, m: "ims/ims-call", q: "简述一次 VoLTE 呼叫 VoLTE 的流程。",
        a: ["1）主叫发 **INVITE**，经主叫侧 P-CSCF、S-CSCF 和应用服务器；2）经 I-CSCF 查 HSS 找到被叫 S-CSCF，触发被叫侧应用服务器，送到被叫；被叫处于空闲态时要先寻呼；3）被叫回 **183**，带 SDP 应答，主叫回 PRACK；4）双方网络各自建立 **QCI 1 专用承载**；5）主叫发 UPDATE 通知资源就绪；6）被叫振铃，回 **180**；7）被叫摘机，回 **200 OK**，主叫回 ACK，开始通话；8）挂机发 **BYE**，释放专用承载。", "面试时边讲边点出哪一步由哪个网元完成，再说明专用承载在什么时候建立，就能体现理解深度。"] },
      { id: "qci5-qci1", l: 1, m: "ims/ims-bearer", q: "VoLTE 通话用到哪些承载？专用承载由谁触发？",
        a: ["IMS APN 的默认承载 **QCI 5** 走 SIP 信令，**QCI 1** 专用承载走语音，视频通话还要 **QCI 2**；同时上网的数据走另一个 APN 的默认承载（如 QCI 9 或 8、6）。", "专用承载由**网络侧触发**：P-CSCF 从 SDP 里取出媒体信息，通过 Rx 接口告诉 PCRF，PCRF 通过 Gx 下发规则给 PGW，PGW 发起专用承载建立。"] },
      { id: "codec", l: 2, m: "ims/ims-codec", q: "AMR-NB、AMR-WB、EVS 有什么区别？",
        a: ["主要看音频带宽：**AMR-NB** 约 300～3400 Hz，最高 12.2 kbps，是传统电话的音质；**AMR-WB** 约 50～7000 Hz，常用 12.65 或 23.85 kbps，即常说的高清语音；**EVS** 支持到超宽带甚至全频带，相近码率下音质更好，抗丢包能力也更强。", "最终用哪种由双方能力和网络协商决定，一端不支持就会降级。互通到 2G 或固话时，还可能要做转码，音质随之下降。"] },
      { id: "rohc", l: 2, m: "ims/ims-codec", q: "VoLTE 为什么要用 ROHC 头压缩？",
        a: ["语音帧每 20 ms 一个，AMR-WB 12.65 kbps 的净荷只有约 32 字节，而 IPv6 / UDP / RTP 头就有 **60 字节**，头比内容还大。ROHC 利用这些字段变化有规律的特点，把头压缩到几个字节，节省空口资源，也改善小区边缘的上行覆盖。", "它在 PDCP 层完成，只作用在空口这一段。"] },
      { id: "emergency", l: 3, m: "ims/ims-emergency", q: "VoLTE 紧急呼叫和普通呼叫有什么不同？",
        a: ["接入时 RRC 建立原因是 emergency，优先调度；终端使用**专门的紧急 PDN 连接**，需要时做紧急注册；呼叫由 P-CSCF 识别后交给 **E-CSCF**，再由 LRF 提供位置和路由信息，送到当地的应急中心。", "网络允许时，没有签约或鉴权失败的终端也可以拨打。如果当前网络不支持 IMS 紧急呼叫，终端会选择电路域。"] }
    ] },
    { h: "连续性、互通与演进", items: [
      { id: "srvcc", l: 2, m: "ims/ims-srvcc", q: "SRVCC 是什么？eSRVCC 改进了什么？",
        a: ["**SRVCC** 是 VoLTE 通话中移动到没有 4G 覆盖的地方时，把语音切到 2G / 3G 电路域，保持通话不断。它包含两件事：无线侧的切换，以及 IMS 侧的会话转移。", "普通 SRVCC 的媒体要一直更新到对端，路径长、中断可能超过 300 ms。**eSRVCC** 在拜访地增加 **ATCF / ATGW**，把信令和媒体锚定在本地，切换时只更新本地这一段，中断时间可以控制在 300 ms 以内。"],
        f: ["振铃时也能做 SRVCC 吗？", "要看支持哪种增强：通话中是基本的 SRVCC；振铃阶段是 aSRVCC；振铃之前是 bSRVCC。不支持时，在这些阶段切走就会导致未接通。"] },
      { id: "t-ads", l: 3, m: "ims/ims-srvcc", q: "VoLTE 用户做被叫，网络怎么知道该往 4G 还是 2G 送？",
        a: ["靠 **T-ADS（终结接入域选择）**：被叫侧的 SCC AS 通过 HSS 查询用户当前所在网络是否支持 IMS 语音，支持就从 IMS 域下发 INVITE，不支持就通过 CSRN 路由到电路域。", "如果用户状态更新不及时，网络就会选错域，出现被叫无法接通或接续很慢，这是被叫问题定位的常见方向。"] },
      { id: "sms", l: 2, m: "ims/ims-sms", q: "4G 用户收发短信有哪几种方式？",
        a: ["**SMS over IMS**：短信封装在 SIP MESSAGE 里，经 IP-SM-GW 与短信中心互通，要求终端已经注册 IMS。**SMS over SGs**：短信通过 NAS 信令经 MME 和 MSC 传送，不用回落到 2G，是没有 IMS 时的常用方式。", "5G 还增加了 SMS over NAS，由 AMF 和 SMSF 处理。"] },
      { id: "s8hr-lbo", l: 3, m: "ims/ims-roaming", q: "VoLTE 国际漫游的 S8HR 和 LBO 有什么区别？",
        a: ["**S8HR**：IMS APN 的流量通过 S8 接口全部回到归属地，P-CSCF 和 PGW 都在归属网络，拜访地只要提供 4G 接入和 QoS，部署简单，是目前的主流方案；缺点是语音绕回归属地，时延较大，拜访地的监管和紧急呼叫要另外处理。", "**LBO**：在拜访地使用本地 PGW 和 P-CSCF，路径短，但两网的 IMS 要互通，对接复杂。"] },
      { id: "vonr-ims", l: 2, m: "ims/ims-vonr", q: "VoNR 和 VoLTE 在 IMS 侧有什么不同？",
        a: ["IMS 的核心流程**基本一样**：同样的 SIP 注册、SDP 协商和应用服务器。区别在接入侧：承载从 QCI 变成 5QI 1 的 QoS Flow，策略接口从 PCRF 变成 PCF（P-CSCF 用 Rx 或 N5 对接），会话从 PDN 连接变成 PDU 会话。", "此外 5G 覆盖变差时，VoNR 可以切换到 4G 继续用 VoLTE；从 5G 直接切换到 2G 语音不是常规方案，所以 4G 的连续覆盖仍然重要。"] },
      { id: "vowifi", l: 2, m: "ims/ims-vowifi", q: "VoWiFi 怎么接入运营商的网络？",
        a: ["家里或公共的 Wi-Fi 属于**不可信接入**，终端先和运营商的 **ePDG** 建立 IPsec 隧道并完成鉴权，再通过 ePDG 接到 PGW，之后的 IMS 注册和呼叫与 VoLTE 相同。", "由于共用 PGW 锚点和 IMS，在 Wi-Fi 和 4G 之间移动时可以保持 IP 不变，通话不中断。VoWiFi 适合解决室内弱覆盖，但 Wi-Fi 本身没有 QoS 保证，质量取决于 Wi-Fi 和宽带状况。"] }
    ] },
    { h: "质量与定界", items: [
      { id: "mos", l: 2, m: "ims/ims-quality", q: "MOS 低一般怎么分析？",
        a: ["先看编码：是不是协商成了窄带，或中途发生了转码。再看三个传输指标：**丢包、抖动、时延**。然后分段定位：比较空口和各接口的 RTP 统计，看丢包从哪一段开始。", "空口上最常见的是上行弱覆盖、干扰、频繁切换；看 BLER、PHR、RLC 丢包就能判断。空口正常时再查传输和媒体网元。注意只有一个方向差，还是两个方向都差，这能很快缩小范围。"] },
      { id: "call-fail", l: 3, m: "ims/ims-setup-opt", q: "给你一个 VoLTE 未接通的案例，怎么定界？",
        a: ["按呼叫流程找**信令停在哪一步**：1）INVITE 有没有发出去，没有就查终端、IMS 注册和主叫空口；2）INVITE 有没有到被叫，没到就查被叫注册、域选择和寻呼；3）有没有 183 和 QCI 1 承载，承载建立失败就查 Rx / Gx 和无线资源，常见 580；4）有振铃却没有 200 OK，多半是用户没接；5）看**最先发出错误响应的网元**和原因字段，后面的多是转发。", "最后区分是单个用户、单个小区还是整网的问题，决定找谁处理。先定界、再定位，是面试官最想听到的思路。"] },
      { id: "one-way", l: 2, m: "ims/ims-trace", q: "通话单通（只有一方听得到），从哪里查？",
        a: ["信令已经成功，问题在**媒体面**，所以看 RTP。先确认哪个方向没有声音，再沿路径逐段看有没有包：发送端终端、空口、SGW / PGW、SBC 或媒体网关、对端。", "常见原因：SDP 里的地址或端口被错误改写；方向属性是 sendonly 或 inactive（如呼叫保持后没有恢复）；专用承载的 TFT 没匹配上；媒体网元转发异常；某一侧空口上行很差。"] }
    ] }
  ]
};
