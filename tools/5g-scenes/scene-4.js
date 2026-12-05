// 5G 场景题 · 阶段 4 5G 核心网（规范见 tools/exam-scenes/SPEC.md）
module.exports = [
  // ───────── 4.1 服务化架构 ─────────
  { id: "s4-sba-s1", m: "s4-sba", t: "single", q: "【场景】专网切片（示例数据：SST 1、SD 000002，DNN iot.example）上线后，该 DNN 的 PDU 会话全部失败，其他 DNN 正常。AMF 向 NRF 发现“支持该切片和 DNN 的 SMF”，NRF 返回成功但实例列表为空；两个 SMF 实例注册、心跳都正常。最可能的原因是？", o: ["SMF 实例过载，对 AMF 的创建请求返回 503", "SMF 注册时上报的 NFProfile 中没有配置该 S-NSSAI 或 DNN", "UDM 中这些用户没有签约 iot.example", "AMF 向 NRF 申请 OAuth2 访问令牌被拒绝"], a: 1, e: "发现请求成功但结果为空，而 SMF 在 NRF 上注册、心跳都正常，说明实例存在、只是 NFProfile 与查询条件对不上，应核对其中的切片和 DNN 列表。SMF 过载会先被发现、再在创建会话时返回错误；UDM 未签约要等选中 SMF、取签约时才暴露；令牌被拒会表现为 403，且会影响该 AMF 的所有 DNN，不会只影响一个。" },

  // ───────── 4.2 注册流程 ─────────
  { id: "s4-registration-s1", m: "s4-registration", t: "single", q: "【场景】一批新开户用户（示例数据）无法驻留 5G：UE 发 Registration Request（初始注册，带 SUCI），鉴权成功、Security Mode Complete 已回送，随后收到 Registration Reject，5GMM cause #7。这些用户回 4G 上网正常，老用户在同区域注册正常。最可能的原因是？", o: ["卡中归属网络公钥与 UDM 中的私钥不匹配，SUCI 解不开", "当前跟踪区对这批用户做了区域限制", "终端请求的网络切片全部不被允许", "UDM 中这批用户没有开通 5G 业务签约"], a: 3, e: "#7 表示不允许使用 5GS 业务，结合“新开户批量出现、回 4G 正常”，指向签约中缺少 5G 业务，属于批量开户配置问题。SUCI 解不开时 UDM 无法生成鉴权向量，流程走不到鉴权成功；区域限制对应 #12；请求的切片都不被允许对应 #62。原因值与证据都只和签约缺失吻合（TS 24.501）。" },

  // ───────── 4.3 PDU 会话建立 ─────────
  { id: "s4-pdu-s1", m: "s4-pdu", t: "single", q: "【场景】某企业 DNN 建会话批量失败（示例数据）：SMF 已取到签约和策略，但 N4 上 PFCP 会话建立未被 UPF 接受，随后 UE 收到 5GSM 拒绝，全程无 NGAP 资源建立请求。该 DNN 在 UPF 上的地址池使用率 100%，其他 DNN 正常。最可能的原因是？", o: ["UPF 上该 DNN 的地址池耗尽，N4 会话建不起来", "UDM 中没有签约该 DNN", "基站不支持该会话请求的 5QI", "AMF 找不到支持该 DNN 的 SMF"], a: 0, e: "失败点卡在 N4：PFCP 响应未被接受，同时该 DNN 地址池已满、其他 DNN 正常，指向地址资源耗尽。SMF 已取到签约，排除 UDM 未签约；SMF 已在处理会话，排除 AMF 选不到 SMF；N4 失败后 SMF 不会再请基站建资源，所以没有 NGAP 请求，也就谈不上基站不支持 5QI。抓 N1 与 N4 两个锚点即可完成定界。" },

  // ───────── 4.4 QoS 模型 ─────────
  { id: "s4-qos-s1", m: "s4-qos", t: "multi", q: "【场景】VoNR 通话卡顿（示例数据）：SDP 协商终端 RTP 端口 50010；随后 PDU Session Modification Command 新增 QFI 2（5QI 1），但 QoS 规则的包过滤器端口写成 50000。基站统计显示 QFI 2 对应的 DRB 几乎没有流量，覆盖良好。下列判断成立的有？", o: ["语音 RTP 包匹配不上过滤器，落进了该 IMS 会话的默认 QoS 流", "5QI 1 的流已建立成功，问题必然在空口，应先优化覆盖", "应核对 PCF 依据 SDP 生成的过滤器，与 NAS QoS 规则、UPF PDR 是否一致", "把语音改用 5QI 9 承载即可解决卡顿", "QFI 2 对应的 DRB 几乎无流量，与过滤器错误相互印证"], a: [0, 2, 4], e: "过滤器端口与 SDP 不符，语音包匹配不上 QFI 2，只能进入默认 QoS 流，得不到 GBR 保障，负荷高时卡顿；QFI 2 的 DRB 几乎没流量正好印证这一点。排查要把 PCF 策略、NAS QoS 规则、PFCP PDR 三处对照。流建立成功不等于流量走对了，覆盖良好也排除了空口；改用 5QI 9 是尽力而为，只会更差。" },

  // ───────── 4.5 网络切片 ─────────
  { id: "s4-slicing-s1", m: "s4-slicing", t: "multi", q: "【场景】工业终端签约并请求切片 {SST 1} 和 {SST 2、SD 00000A}（示例数据）。在 B 厂区允许 NSSAI 两者都有；到 A 厂区注册后，允许 NSSAI 只有 {SST 1}，另一个进了拒绝 NSSAI，原因为“当前注册区内不可用”。下列判断成立的有？", o: ["应先修改 UDM 签约，补上该 URLLC 切片", "应核对 A 厂区所在跟踪区是否部署了该切片：基站上报的支持切片、AMF 与 NSSF 配置", "注册没有被整体拒绝，终端仍可通过 {SST 1} 正常使用业务", "把 PDU 会话的 DNN 改成企业 DNN，就能让业务走上该切片", "在 A 厂区，终端为该切片发起的 PDU 会话无法被接受，需先让它进入允许 NSSAI"], a: [1, 2, 4], e: "B 厂区允许 NSSAI 包含该切片，说明签约没问题；拒绝原因是“当前注册区内不可用”，指向 A 厂区跟踪区未部署或未配置该切片，应查基站经 NG Setup 上报的支持切片及 AMF、NSSF 配置。注册本身被接受，{SST 1} 可用；会话只能在允许 NSSAI 内的切片上建立。DNN 决定连哪个数据网络，改 DNN 不会改变切片。" },

  // ───────── 4.6 5G 安全 ─────────
  { id: "s4-security-s1", m: "s4-security", t: "single", q: "【场景】一批新制 USIM 卡上线后（示例数据），持卡用户在各地注册都失败，老卡正常。信令跟踪：AMF 下发 Authentication Request（含 RAND、AUTN），终端每次都回 Authentication Failure，5GMM cause #20（MAC failure），未携带 AUTS。最可能的原因是？", o: ["UDM 中这批用户的 SQN 超出终端可接受范围", "卡中写入的归属网络公钥与 UDM 中的私钥不匹配", "卡中写入的 K / OPc 与 UDM 中的不一致", "终端不支持 AMF 选定的 NAS 加密算法"], a: 2, e: "MAC 校验不通过且同批卡各地都失败（排除伪基站），指向卡与 UDM 的 K / OPc 不一致。SQN 越界应回 synch failure（#21）并带 AUTS；公钥不匹配会让 SUCI 解不开，UDM 不会给出鉴权向量，终端根本收不到 Authentication Request；算法不支持表现为 Security Mode Reject，发生在鉴权之后（TS 33.501）。" },
];
