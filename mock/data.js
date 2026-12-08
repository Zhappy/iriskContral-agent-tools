/* 风控 CLI 管理平台 · 演示数据
   口径：所有调用均为 CLI 调用（CLI → SKILL → 内部执行步骤）。 */
(function () {
  const END = new Date(2026, 10, 26); // 数据截止 2026-11-26
  function labels(n) {
    const arr = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(END); d.setDate(d.getDate() - i);
      arr.push((d.getMonth() + 1) + '-' + String(d.getDate()).padStart(2, '0'));
    }
    return arr;
  }
  function series(n, base, amp, seed) {
    const out = [];
    for (let i = 0; i < n; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      out.push(+(base + amp * (seed / 233280) + (i / n) * amp * 0.9).toFixed(2));
    }
    return out;
  }
  const trend7 = [15.2, 16.8, 15.9, 17.4, 18.6, 19.1, 18.3];
  const fail7 = [0.36, 0.42, 0.31, 0.38, 0.35, 0.41, 0.33];

  /* ---------- SKILL 库：SKILL 是 CLI 版本的组成部分，不单独管理 ---------- */
  const SKILLS = {
    analysis: {
      name: '数据分析专家', scene: '结构化数据描述、趋势与异常分析',
      desc: '对结构化数据完成描述、分布、趋势、对比、相关性与异常分析，输出包含分析口径与结论。',
      md: '# 数据分析专家\n\n## 适用场景\n对订单、交易、名单等结构化数据做描述统计、趋势、对比与异常识别。\n\n## 输入\n- dataset：数据集标识\n- metrics：指标列表\n- dimension：分析维度\n\n## 输出\n分析口径、统计结果、结论与建议。\n\n## 约束\n单次分析不超过 10 万行；仅使用平台内已授权数据集。'
    },
    strategy: {
      name: '策略运营专家', scene: '线上策略效果查询与分析',
      desc: '查询策略命中、误伤与效果趋势，对客仅覆盖自定义规则，对内覆盖自定义规则与策略中心。',
      md: '# 策略运营专家\n\n## 适用场景\n分析线上策略的命中率、拦截量与误伤情况。\n\n## 输入\n- policyId：策略标识\n- window：统计窗口（默认 7 天）\n\n## 输出\n命中趋势、误伤样本与优化建议。\n\n## 约束\n对客版本仅可查询自定义规则；不提供策略修改能力。'
    },
    reverse: {
      name: '逆向分析专家', scene: 'APK 静态分析与风险报告',
      desc: '接收 APK 文件并产出分析报告，识别敏感权限、动态加载与可疑行为。',
      md: '# 逆向分析专家\n\n## 适用场景\n对可疑 APK 做静态分析并输出风险报告。\n\n## 输入\n- file：APK 文件\n- depth：分析深度（quick / standard / deep）\n\n## 输出\n风险评分、权限清单、可疑行为与处置建议。\n\n## 约束\n单文件不超过 200MB；并发数按 CLI 版本说明执行。'
    },
    query: {
      name: '数据查询助手', scene: '带条件的明细查询与导出',
      desc: '按条件查询风控明细并导出，单次最多 5 万行，不提供全量导出。',
      md: '# 数据查询助手\n\n## 适用场景\n按时间、名单、风险标签等条件查询明细。\n\n## 输入\n- productCode：产品\n- filters：查询条件\n- limit：返回行数（默认 1000，上限 50000）\n\n## 输出\n明细记录与字段说明，可导出 CSV。\n\n## 约束\n必须带条件；不允许全量导出；导出任务异步执行。'
    },
    intel: {
      name: '黑产情报分析', scene: '站内黑产情报检索与关联',
      desc: '检索系统内已有情报并做关联分析，不引入外部情报源。',
      md: '# 黑产情报分析\n\n## 适用场景\n按账号、设备、IP 关联站内黑产情报。\n\n## 输入\n- indicator：账号 / 设备 / IP\n- type：情报类型\n\n## 输出\n关联情报、团伙标签与风险结论。\n\n## 约束\n仅查询系统内已有情报，不调用外部数据源。'
    }
  };
  const skillName = id => SKILLS[id].name;

  /* ---------- CLI 版本：由技术侧后台上传发布，平台仅展示；多个版本同时在线 ---------- */
  const CUSTOMER = {
    key: 'customer', name: 'risk-cli', title: '对客 CLI', audience: '客户开发者',
    desc: '面向客户开发者的风控命令行工具，封装交易核验、名单查询、策略与情报分析能力。',
    items: [
      { ver: 'v1.5.0', status: '在线', note: '新增「策略运营专家」SKILL，补充策略命中趋势输出', skills: ['analysis', 'strategy', 'query', 'intel'], online: '2026-11-24 18:00', calls: 12480, fails: 142, avg: 386 },
      { ver: 'v1.4.0', status: '在线', note: '新增批量核验参数，单次最多 200 笔；优化名单缓存', skills: ['analysis', 'query', 'intel'], online: '2026-10-29 11:00', calls: 74680, fails: 815, avg: 398 },
      { ver: 'v1.3.2', status: '在线', note: '修复 Windows 终端中文乱码；调整默认超时 5s → 3s', skills: ['analysis', 'query'], online: '2026-10-13 14:30', calls: 22140, fails: 332, avg: 420 },
      { ver: 'v1.3.0', status: '在线', note: '名单查询支持多名单类型批量传入', skills: ['analysis', 'query'], online: '2026-09-19 10:00', calls: 8360, fails: 167, avg: 438 }
    ]
  };
  const INTERNAL = {
    key: 'internal', name: 'risk-cli-int', title: '对内 CLI', audience: '内部运营与风控团队',
    desc: '面向内部团队的风控命令行工具，覆盖策略中心、工单联查与完整五项专家能力。',
    items: [
      { ver: 'v2.1.0', status: '在线', note: '增加策略试跑结果回显，优化大文件分析并发', skills: ['analysis', 'strategy', 'reverse', 'query', 'intel'], online: '2026-11-25 20:10', calls: 6320, fails: 96, avg: 348 },
      { ver: 'v2.0.1', status: '在线', note: '接入「逆向分析专家」，支持深度分析模式', skills: ['analysis', 'strategy', 'reverse', 'query', 'intel'], online: '2026-10-31 09:40', calls: 18240, fails: 365, avg: 356 },
      { ver: 'v2.0.0', status: '在线', note: '对齐五项专家 SKILL 能力，新增策略中心查询', skills: ['analysis', 'strategy', 'query', 'intel'], online: '2026-09-27 11:20', calls: 1430, fails: 30, avg: 368 }
    ]
  };


  /* ---------- CLI 命令：由版本包体解析得到，随版本走，不单独维护 ---------- */
  const CMD_LIB = {
    analysis: { cmd: 'risk analysis', args: '--dataset <id> --metrics <a,b> [--dimension <d>]', desc: '结构化数据分析，输出统计口径与结论' },
    strategy: { cmd: 'risk strategy', args: '--policy <id> [--window 7d|30d]', desc: '查询策略命中、误伤与效果趋势' },
    reverse: { cmd: 'risk reverse', args: '--file <apk> [--depth quick|standard|deep]', desc: 'APK 静态分析与风险评分' },
    query: { cmd: 'risk query', args: '--product <code> --where <cond> [--limit 1000]', desc: '按条件查询风控明细，可导出 CSV' },
    intel: { cmd: 'risk intel', args: '--indicator <acct|dev|ip> [--type account]', desc: '黑产情报检索与关联分析' },
    version: { cmd: 'risk version', args: '', desc: '输出版本号、构建时间与包体校验信息' },
    doctor: { cmd: 'risk doctor', args: '[--json]', desc: '环境自检，输出依赖与连通性检查结果' }
  };
  const commandsFor = skills => ['version', 'doctor'].concat(skills).map(k => Object.assign({ key: k }, CMD_LIB[k]));
  const PKG_PREFIX = { customer: 'risk-cli', internal: 'risk-cli-int' };
  const shaOf = str => 'sha256:' + [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 4294967291, 7).toString(16).padStart(8, '0') + '…';
  [CUSTOMER, INTERNAL].forEach(v => v.items.forEach(i => {
    i.commands = commandsFor(i.skills);
    i.pkg = {
      file: `${PKG_PREFIX[v.key]}-${i.ver}.tgz`,
      size: (3.2 + i.commands.length * 0.42).toFixed(1) + ' MB',
      sha: shaOf(v.key + i.ver),
      built: i.created.slice(0, 10) + ' 09:40'
    };
  }));

  /* ---------- 调用日志：由服务端统一过滤器（AccessLogFilter）采集 ----------
     结果 / 失败原因 / 耗时由服务端判定；CLI 身份（平台 / 会话 / 轮次）由 CLI 读取宿主环境变量后随请求头上报。
     会话 ID 可得率不足一半，为空属常态，显示「未识别」；轮次 ID 尽力而为；进程信息（argv / PID / 退出码）不采集。 */
  const FAIL_REASON = {
    auth_failed: '鉴权失败', invalid_param: '参数错误', not_found: '资源不存在', conflict: '资源冲突',
    rate_limited: '触发限流', timeout: '超时', upstream_error: '上游报错', server_error: '服务异常', unknown: '未知'
  };
  const LOGS = [
    { id: 'call_9f21a3c7', time: '2026-11-26 11:42:08', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', plat: 'openclaw', raw: 'openclaw', session: 'sess_7f3a91c2', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 412, op: 'op_5b1e02', customer: 'cust_10023', input: '{"dataset":"trade_20261126","metrics":["amount","risk_score"]}', inState: 'ok', inBytes: 2184, output: '{"rows":1204,"p99":812}', outState: 'ok', outBytes: 9620, redacted: [] },
    { id: 'call_9f21a3d2', time: '2026-11-26 11:41:52', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', plat: 'openclaw', raw: 'openclaw', session: 'sess_7f3a91c2', turn: '', caller: 'openclaw · 生产', http: 504, code: 50401, fail: true, reason: 'timeout', cost: 3000, op: 'op_5b1e03', customer: 'cust_10023', input: '{"productCode":"P1001","limit":5000}', inState: 'ok', inBytes: 46, output: '{"code":"TIMEOUT","message":"查询执行超过 3000ms"}', outState: 'ok', outBytes: 52, redacted: [] },
    { id: 'call_7c04b118', time: '2026-11-26 11:40:31', cli: 'risk-cli', ver: 'v1.3.2', cmd: 'risk analysis', plat: 'Codex', raw: 'codex', session: 'thrd_01a9f3', turn: 'turn_02', caller: 'Codex · 本地调试', http: 400, code: 40002, fail: true, reason: 'invalid_param', cost: 2100, op: 'op_5b1e04', customer: 'cust_10088', input: '{"dataset":"clearing_1126"}', inState: 'ok', inBytes: 31, output: '{"code":"INVALID_PARAM","message":"metrics 不能为空"}', outState: 'ok', outBytes: 54, redacted: [] },
    { id: 'call_31ba02e5', time: '2026-11-26 11:39:47', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk intel', plat: '易盾官网', raw: '', session: '', turn: '', caller: '易盾官网 · 生产', http: 200, code: 0, fail: false, reason: '', cost: 186, op: 'op_5b1e05', customer: 'cust_10031', input: '{"indicator":"dev_88213","type":"device"}', inState: 'ok', inBytes: 40, output: '{"hit":false,"related":0}', outState: 'ok', outBytes: 25, redacted: ['indicator'] },
    { id: 'call_9f21a3aa', time: '2026-11-26 11:38:12', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', plat: 'openclaw', raw: 'openclaw', session: 'sess_2c88d1', turn: '', caller: 'openclaw · 生产', http: 502, code: 50201, fail: true, reason: 'upstream_error', cost: 980, op: 'op_5b1e06', customer: 'cust_10023', input: '{"dataset":"trade_20261126"}', inState: 'ok', inBytes: 33, output: '{"code":"UPSTREAM_ERROR"}', outState: 'ok', outBytes: 26, redacted: [] },
    { id: 'call_a1023f88', time: '2026-11-26 11:36:44', cli: 'risk-cli-int', ver: 'v2.1.0', cmd: 'risk strategy', plat: 'openclaw', raw: 'openclaw', session: '', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 288, op: 'op_5b1e07', customer: 'internal', input: '{"policyId":"PL2026110","window":"7d"}', inState: 'ok', inBytes: 38, output: '{"hitRate":"3.2%","trend":"down"}', outState: 'ok', outBytes: 34, redacted: [] },
    { id: 'call_5d00c711', time: '2026-11-26 11:35:19', cli: 'risk-cli', ver: 'v1.3.0', cmd: 'risk analysis', plat: '其他', raw: 'unknown-agent', session: '', turn: '', caller: '—', http: 401, code: 40101, fail: true, reason: 'auth_failed', cost: 52, op: 'op_5b1e08', customer: '', input: '', inState: 'missing', inBytes: 0, output: '{"code":"UNAUTHORIZED"}', outState: 'ok', outBytes: 20, redacted: ['credential'] },
    { id: 'call_7c04b0fe', time: '2026-11-26 11:34:02', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', plat: 'Codex', raw: 'codex', session: 'thrd_01a9f3', turn: 'turn_03', caller: 'Codex · 本地调试', http: 200, code: 0, fail: false, reason: '', cost: 230, op: 'op_5b1e09', customer: 'cust_10088', input: '{"productCode":"P1002","limit":200}', inState: 'ok', inBytes: 38, output: '{"rows":200}', outState: 'ok', outBytes: 13, redacted: [] },
    { id: 'call_31ba02c9', time: '2026-11-26 11:32:10', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', plat: '易盾官网', raw: '', session: '', turn: '', caller: '易盾官网 · 生产', http: 504, code: 50401, fail: true, reason: 'timeout', cost: 1500, op: 'op_5b1e10', customer: 'cust_10031', input: '{"dataset":"aml_1126"}', inState: 'ok', inBytes: 24, output: '{"code":"TIMEOUT"}', outState: 'ok', outBytes: 17, redacted: [] },
    { id: 'call_a1023f70', time: '2026-11-26 11:30:33', cli: 'risk-cli-int', ver: 'v2.1.0', cmd: 'risk reverse', plat: 'openclaw', raw: 'openclaw', session: 'sess_9d10aa', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 2640, op: 'op_5b1e11', customer: 'internal', input: '{"file":"sample_8821.apk","depth":"standard"}', inState: 'too_large', inBytes: 73412, output: '{"riskScore":72,"permissions":18}', outState: 'ok', outBytes: 38, redacted: [] },
    { id: 'call_9f21a390', time: '2026-11-26 11:29:48', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk intel', plat: 'openclaw', raw: 'openclaw', session: '', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 398, op: 'op_5b1e12', customer: 'cust_10023', input: '{"indicator":"acct_10293","type":"account"}', inState: 'ok', inBytes: 44, output: '{"hit":true,"tag":"赌博团伙"}', outState: 'ok', outBytes: 30, redacted: ['indicator'] },
    { id: 'call_7c04b0e1', time: '2026-11-26 11:28:19', cli: 'risk-cli', ver: 'v1.3.2', cmd: 'risk analysis', plat: 'Codex', raw: 'codex', session: 'thrd_01a9f3', turn: 'turn_01', caller: 'Codex · 本地调试', http: 200, code: 0, fail: false, reason: '', cost: 212, op: 'op_5b1e13', customer: 'cust_10088', input: '{"dataset":"clearing_1125"}', inState: 'ok', inBytes: 30, output: '{"rows":860}', outState: 'ok', outBytes: 13, redacted: [] },
    { id: 'call_31ba02b1', time: '2026-11-26 11:26:55', cli: 'risk-cli', ver: 'v1.5.0', cmd: 'risk analysis', plat: '易盾官网', raw: '', session: '', turn: '', caller: '易盾官网 · 生产', http: 200, code: 0, fail: false, reason: '', cost: 174, op: 'op_5b1e14', customer: 'cust_10031', input: '{"dataset":"aml_1126","dimension":"branch"}', inState: 'ok', inBytes: 46, output: '{"rows":430}', outState: 'too_large', outBytes: 65536, redacted: [] },
    { id: 'call_9f21a37c', time: '2026-11-26 11:25:40', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', plat: 'openclaw', raw: 'openclaw', session: 'sess_2c88d1', turn: '', caller: 'openclaw · 生产', http: 502, code: 50201, fail: true, reason: 'upstream_error', cost: 1200, op: 'op_5b1e15', customer: 'cust_10023', input: '{"productCode":"P1001","limit":1000}', inState: 'ok', inBytes: 38, output: '{"code":"UPSTREAM_ERROR"}', outState: 'ok', outBytes: 26, redacted: [] },
    { id: 'call_a1023f5c', time: '2026-11-26 11:23:12', cli: 'risk-cli-int', ver: 'v2.0.1', cmd: 'risk query', plat: 'openclaw', raw: 'openclaw', session: '', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 320, op: 'op_5b1e16', customer: 'internal', input: '{"productCode":"P1003","limit":5000}', inState: 'ok', inBytes: 38, output: '{"rows":5000}', outState: 'ok', outBytes: 14, redacted: [] },
    { id: 'call_9f21a355', time: '2026-11-26 11:21:03', cli: 'risk-cli', ver: 'v1.5.0', cmd: 'risk strategy', plat: 'openclaw', raw: 'openclaw', session: 'sess_7f3a91c2', turn: '', caller: 'openclaw · 生产', http: 200, code: 0, fail: false, reason: '', cost: 356, op: 'op_5b1e17', customer: 'cust_10023', input: '{"policyId":"PL2026109","window":"30d"}', inState: 'ok', inBytes: 40, output: '{"hitRate":"4.1%","trend":"flat"}', outState: 'ok', outBytes: 34, redacted: [] }
  ];
  LOGS.forEach(l => { l.reasonText = l.reason ? FAIL_REASON[l.reason] : ''; });

  const VERSION_TOTAL = {};
  Object.values(CUSTOMER.items).concat(Object.values(INTERNAL.items)).forEach(v => {
    const k = v.ver;
    VERSION_TOTAL[k] = (VERSION_TOTAL[k] || 0) + v.calls;
  });

  window.MOCK = {
    user: { name: '林一舟', role: '服务端工具开发者', org: '易盾 · 风控工程', email: 'linyizhou@example.com' },
    product: { name: '风控 CLI 管理平台', short: 'RISK CLI', env: '生产环境' },
    notifications: [
      { title: 'risk-cli v1.5.0 已上线', desc: '技术侧后台上传发布，新增「策略运营专家」SKILL', time: '2 小时前', unread: true, type: 'success' },
      { title: '调用日志导出完成', desc: 'call_logs_20261126.csv 已生成', time: '4 小时前', unread: true, type: 'info' },
      { title: 'risk-cli v1.4.0 调用量环比 +12.4%', desc: '近 30 天调用 74,680 次，成功率 98.9%', time: '昨天 18:20', unread: false, type: 'info' },
      { title: 'risk-cli-int v2.1.0 已上线', desc: '增加策略试跑结果回显，多版本并行在线', time: '11-25 20:10', unread: false, type: 'info' }
    ],
    skills: SKILLS,
    skillName: skillName,
    commandsFor: commandsFor,
    pkgSha: shaOf,
    versions: { customer: CUSTOMER, internal: INTERNAL },
    overview: {
      kpis: [
        { label: 'CLI 调用总次数', value: '128,430', unit: '次', delta: '12.4%', dir: 'up', good: true, spark: [18, 22, 20, 26, 30, 28, 34, 38, 36, 44, 48, 52] },
        { label: '调用成功率', value: '98.6%', unit: '', delta: '0.3%', dir: 'down', good: false, spark: [99.2, 99.1, 99.0, 98.9, 99.0, 98.8, 98.7, 98.8, 98.6, 98.5, 98.7, 98.6] },
        { label: '失败调用', value: '1,798', unit: '次', delta: '8.1%', dir: 'up', good: false, spark: [120, 132, 118, 140, 152, 148, 160, 172, 168, 180, 176, 186] },
        { label: '平均耗时', value: '412', unit: 'ms', delta: '23ms', dir: 'up', good: false, spark: [388, 396, 402, 390, 410, 418, 406, 414, 420, 408, 416, 412] }
      ],
      trend: {
        labels: labels(7),
        series: [
          { name: 'CLI 调用次数', unit: '万', color: 'primary', data: trend7 },
          { name: '失败调用', unit: '千', color: 'danger', data: fail7 }
        ]
      },
      ranges: {
        '7': { labels: labels(7), values: trend7, fails: fail7 },
        '30': { labels: labels(30), values: series(30, 3.4, 1.9, 7), fails: series(30, 0.40, 0.20, 11) },
        '90': { labels: labels(90), values: series(90, 2.9, 2.6, 23), fails: series(90, 0.38, 0.26, 31) }
      },
      platforms: [
        { name: 'openclaw', value: 38.6, color: 'primary' },
        { name: 'Codex', value: 27.4, color: 'info' },
        { name: '易盾官网', value: 19.8, color: 'violet' },
        { name: '其他', value: 14.2, color: 'muted' }
      ],
      failures: [
        { name: '超时', value: 880, color: 'danger' },
        { name: '鉴权失败', value: 600, color: 'warning' },
        { name: '参数错误', value: 180, color: 'violet' },
        { name: '上游报错', value: 120, color: 'info' },
        { name: '未知', value: 18, color: 'muted' }
      ],
      slow: [
        { name: 'risk-cli v1.3.0', value: 438, unit: 'ms' },
        { name: 'risk-cli v1.3.2', value: 420, unit: 'ms' },
        { name: 'risk-cli v1.4.0', value: 398, unit: 'ms' },
        { name: 'risk-cli-int v2.0.1', value: 356, unit: 'ms' }
      ],
      versionShare: [
        { name: 'risk-cli v1.4.0', value: 74680, color: 'primary' },
        { name: 'risk-cli v1.3.2', value: 22140, color: 'info' },
        { name: 'risk-cli-int v2.0.1', value: 18240, color: 'violet' },
        { name: 'risk-cli v1.3.0', value: 8360, color: 'warning' },
        { name: '其他版本', value: 5010, color: 'muted' }
      ]
    },
    logs: LOGS,
    failReason: FAIL_REASON,
    versionTotal: v => VERSION_TOTAL[v] || 0
  };
})();
