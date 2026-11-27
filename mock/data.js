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

  /* ---------- CLI 版本 ---------- */
  const CUSTOMER = {
    key: 'customer', name: 'risk-cli', title: '对客 CLI', audience: '客户开发者',
    desc: '面向客户开发者的风控命令行工具，封装交易核验、名单查询、策略与情报分析能力。',
    current: 'v1.4.0',
    items: [
      { ver: 'v1.5.0', status: '草稿', note: '新增「策略运营专家」SKILL，补充策略命中趋势输出', skills: ['analysis', 'strategy', 'query', 'intel'], created: '2026-11-24 10:12', calls: 0, fails: 0, avg: 0, published: '—' },
      { ver: 'v1.4.0', status: '已发布', note: '新增批量核验参数，单次最多 200 笔；优化名单缓存', skills: ['analysis', 'query', 'intel'], created: '2026-10-28 15:20', calls: 74680, fails: 815, avg: 398, published: '2026-10-29 11:00' },
      { ver: 'v1.3.2', status: '已发布', note: '修复 Windows 终端中文乱码；调整默认超时 5s → 3s', skills: ['analysis', 'query'], created: '2026-10-12 09:40', calls: 22140, fails: 332, avg: 420, published: '2026-10-13 14:30' },
      { ver: 'v1.3.0', status: '已下架', note: '名单查询支持多名单类型批量传入', skills: ['analysis', 'query'], created: '2026-09-18 17:05', calls: 8360, fails: 167, avg: 438, published: '2026-09-19 10:00' },
      { ver: 'v1.2.1', status: '已下架', note: '修复鉴权失败时的错误提示', skills: ['analysis'], created: '2026-08-22 11:30', calls: 2410, fails: 58, avg: 452, published: '2026-08-22 16:00' },
      { ver: 'v1.2.0', status: '已归档', note: '首个对客稳定版本，提供交易核验与名单查询', skills: ['analysis'], created: '2026-07-08 14:10', calls: 690, fails: 15, avg: 460, published: '2026-07-09 09:30' },
      { ver: 'v1.1.0', status: '已归档', note: '内测版本，能力合并入 v1.2.0', skills: ['analysis'], created: '2026-05-20 16:45', calls: 180, fails: 6, avg: 480, published: '2026-05-21 10:00' }
    ]
  };
  const INTERNAL = {
    key: 'internal', name: 'risk-cli-int', title: '对内 CLI', audience: '内部运营与风控团队',
    desc: '面向内部团队的风控命令行工具，覆盖策略中心、工单联查与完整五项专家能力。',
    current: 'v2.0.1',
    items: [
      { ver: 'v2.1.0', status: '草稿', note: '增加策略试跑结果回显，优化大文件分析并发', skills: ['analysis', 'strategy', 'reverse', 'query', 'intel'], created: '2026-11-25 18:36', calls: 0, fails: 0, avg: 0, published: '—' },
      { ver: 'v2.0.1', status: '已发布', note: '接入「逆向分析专家」，支持深度分析模式', skills: ['analysis', 'strategy', 'reverse', 'query', 'intel'], created: '2026-10-30 10:05', calls: 18240, fails: 365, avg: 356, published: '2026-10-31 09:40' },
      { ver: 'v2.0.0', status: '已下架', note: '对齐五项专家 SKILL 能力，新增策略中心查询', skills: ['analysis', 'strategy', 'query', 'intel'], created: '2026-09-26 15:40', calls: 1430, fails: 30, avg: 368, published: '2026-09-27 11:20' },
      { ver: 'v1.9.2', status: '已归档', note: '工单联查与数据导出稳定性修复', skills: ['analysis', 'query', 'intel'], created: '2026-08-11 09:15', calls: 300, fails: 10, avg: 380, published: '2026-08-11 15:00' }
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

  /* ---------- 调用日志 ---------- */
  const LOGS = [
    { id: 'call_9f21a3c7', time: '2026-11-26 11:42:08', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', fail: false, cost: 412, reason: '', trace: true, who: 'openclaw · 生产', input: '{"dataset":"trade_20261126","metrics":["amount","risk_score"],"dimension":"channel"}', output: '{"rows":1204,"conclusion":"渠道 A 异常率 1.8%"}' },
    { id: 'call_9f21a3d2', time: '2026-11-26 11:41:52', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', fail: true, cost: 3000, reason: '超时', trace: true, who: 'openclaw · 生产', input: '{"productCode":"P1001","limit":5000}', output: '{"code":"TIMEOUT","message":"查询执行超过 3000ms"}' },
    { id: 'call_7c04b118', time: '2026-11-26 11:40:31', plat: 'Codex', cli: 'risk-cli', ver: 'v1.3.2', cmd: 'risk analysis', fail: true, cost: 2100, reason: '参数错误', trace: false, who: 'Codex · 本地调试', input: '{"dataset":"clearing_1126"}', output: '{"code":"INVALID_PARAM","message":"metrics 不能为空"}' },
    { id: 'call_31ba02e5', time: '2026-11-26 11:39:47', plat: '易盾官网', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk intel', fail: false, cost: 186, trace: true, who: '易盾官网 · 生产', input: '{"indicator":"dev_88213","type":"device"}', output: '{"hit":false,"related":0}' },
    { id: 'call_9f21a3aa', time: '2026-11-26 11:38:12', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', fail: true, cost: 980, reason: '上游报错', trace: true, who: 'openclaw · 生产', input: '{"dataset":"trade_20261126"}', output: '{"code":"UPSTREAM_ERROR"}' },
    { id: 'call_a1023f88', time: '2026-11-26 11:36:44', plat: 'openclaw', cli: 'risk-cli-int', ver: 'v2.0.1', cmd: 'risk strategy', fail: false, cost: 288, trace: true, who: 'openclaw · 生产', input: '{"policyId":"PL2026110","window":"7d"}', output: '{"hitRate":"3.2%","trend":"down"}' },
    { id: 'call_5d00c711', time: '2026-11-26 11:35:19', plat: '其他', cli: 'risk-cli', ver: 'v1.2.1', cmd: 'risk analysis', fail: true, cost: 52, reason: '鉴权失败', trace: false, who: '—', input: '—', output: '{"code":"UNAUTHORIZED"}' },
    { id: 'call_7c04b0fe', time: '2026-11-26 11:34:02', plat: 'Codex', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', fail: false, cost: 230, trace: true, who: 'Codex · 本地调试', input: '{"productCode":"P1002","limit":200}', output: '{"rows":200}' },
    { id: 'call_31ba02c9', time: '2026-11-26 11:32:10', plat: '易盾官网', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', fail: true, cost: 1500, reason: '超时', trace: true, who: '易盾官网 · 生产', input: '{"dataset":"aml_1126"}', output: '{"code":"TIMEOUT"}' },
    { id: 'call_a1023f70', time: '2026-11-26 11:30:33', plat: 'openclaw', cli: 'risk-cli-int', ver: 'v2.0.1', cmd: 'risk reverse', fail: false, cost: 2640, trace: true, who: 'openclaw · 生产', input: '{"file":"sample_8821.apk","depth":"standard"}', output: '{"riskScore":72,"permissions":18}' },
    { id: 'call_9f21a390', time: '2026-11-26 11:29:48', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk intel', fail: false, cost: 398, trace: true, who: 'openclaw · 生产', input: '{"indicator":"acct_10293","type":"account"}', output: '{"hit":true,"tag":"赌博团伙"}' },
    { id: 'call_7c04b0e1', time: '2026-11-26 11:28:19', plat: 'Codex', cli: 'risk-cli', ver: 'v1.3.2', cmd: 'risk analysis', fail: false, cost: 212, trace: true, who: 'Codex · 本地调试', input: '{"dataset":"clearing_1125"}', output: '{"rows":860}' },
    { id: 'call_31ba02b1', time: '2026-11-26 11:26:55', plat: '易盾官网', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk analysis', fail: false, cost: 174, trace: true, who: '易盾官网 · 生产', input: '{"dataset":"aml_1126","dimension":"branch"}', output: '{"rows":430}' },
    { id: 'call_9f21a37c', time: '2026-11-26 11:25:40', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', fail: true, cost: 1200, reason: '上游报错', trace: true, who: 'openclaw · 生产', input: '{"productCode":"P1001","limit":1000}', output: '{"code":"UPSTREAM_ERROR"}' },
    { id: 'call_a1023f5c', time: '2026-11-26 11:23:12', plat: 'openclaw', cli: 'risk-cli-int', ver: 'v2.0.1', cmd: 'risk query', fail: false, cost: 320, trace: true, who: 'openclaw · 生产', input: '{"productCode":"P1003","limit":5000}', output: '{"rows":5000}' },
    { id: 'call_9f21a355', time: '2026-11-26 11:21:03', plat: 'openclaw', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk strategy', fail: false, cost: 356, trace: true, who: 'openclaw · 生产', input: '{"policyId":"PL2026109","window":"30d"}', output: '{"hitRate":"4.1%","trend":"flat"}' }
  ];

  /* ---------- 调用链路（CLI 进程 → 内部执行步骤） ---------- */
  /* ---------- CLI 运行过程：进程信息 + CLI 结构化进度日志 + Agent 平台事件 ----------
     进程级信息（argv / cwd / 退出码 / 耗时）与平台工具调用事件可由 Agent 平台采集；
     进度明细需 CLI 以结构化日志（stderr NDJSON）主动上报，未上报则不可见。 */
  const PROC_STEPS = {
    'risk analysis': [
      ['参数解析', '校验 --dataset / --metrics / --dimension，加载风控上下文'],
      ['数据拉取', '从数据集服务拉取 {ds}，共 {rows} 行'],
      ['指标计算', '按 amount / risk_score 聚合口径计算'],
      ['结果输出', '格式化输出 JSON 结果']
    ],
    'risk query': [
      ['参数解析', '校验 --product / --where / --limit，解析查询上下文'],
      ['条件编译', '将业务条件翻译为查询语句'],
      ['数据扫描', '扫描 risk_detail 近 7 天分区'],
      ['结果输出', '分页返回查询结果']
    ],
    'risk intel': [
      ['参数解析', '校验 --indicator / --type'],
      ['情报检索', '检索账号 / 设备 / IP 情报库'],
      ['关联分析', '计算关联实体与团伙标签'],
      ['结果输出', '输出命中结果']
    ],
    'risk strategy': [
      ['参数解析', '校验 --policy / --window'],
      ['策略查询', '读取策略配置与命中数据'],
      ['效果计算', '计算命中率 / 误伤率与趋势'],
      ['结果输出', '输出策略效果指标']
    ],
    'risk reverse': [
      ['参数解析', '校验 --file / --depth'],
      ['样本解包', '解包 APK 并提取 manifest'],
      ['静态分析', '扫描权限、组件与敏感 API'],
      ['风险评分', '计算风险分并输出报告']
    ]
  };
  const argvOf = l => {
    let a = '';
    try { a = Object.entries(JSON.parse(l.input)).map(([k, v]) => `--${k} ${Array.isArray(v) ? v.join(',') : v}`).join(' '); } catch (e) { a = ''; }
    return l.cmd + (a ? ' ' + a : '');
  };
  LOGS.forEach(l => {
    l.argv = argvOf(l);
    const key = l.cmd;
    if (!l.trace) { l.proc = null; l.agent = l.plat === '其他' ? null : { platform: l.plat, session: '—', tool: 'Bash', model: '—', events: null }; return; }
    const tpl = PROC_STEPS[key] || [];
    const n = tpl.length;
    const steps = tpl.map((st, i) => {
      const p = i === 0 ? 0 : i === 1 ? 0.12 : i === n - 1 ? 0.9 : 0.12 + (0.78 * (i - 1) / Math.max(1, n - 2));
      let ds = '—';
      try { ds = JSON.parse(l.input).dataset || JSON.parse(l.input).productCode || JSON.parse(l.input).indicator || JSON.parse(l.input).file || JSON.parse(l.input).policyId || '—'; } catch (e) { ds = '—'; }
      return { t: Math.round(l.cost * p), level: 'info', msg: st[1].replace('{ds}', ds).replace('{rows}', ds === '—' ? '—' : '1,204') };
    });
    if (l.fail) steps.pop();
    if (l.fail) steps.push({ t: l.cost, level: 'error', msg: l.reason === '超时' ? '进程超时，触发 3000ms 阈值，CLI 被终止（exit code 124）' : `执行失败：${l.reason}（exit code 1）` });
    l.proc = {
      argv: l.argv, cwd: '/workspace/openclaw', pid: 48213, start: l.time, end: l.time,
      exitCode: l.fail ? (l.reason === '超时' ? 124 : 1) : 0, steps,
      stdout: l.fail ? '' : l.output, stderr: l.fail ? JSON.stringify({ level: 'error', code: l.reason, msg: l.output }) : ''
    };
    l.agent = l.plat === '其他' ? null : {
      platform: l.plat, session: 'sess_' + l.id.slice(-6), tool: 'Bash', model: l.plat === 'Codex' ? 'gpt-5-codex' : '—',
      events: [
        { t: '11:' + l.time.slice(14, 16) + ':00', type: 'tool_call.start', tool: 'Bash', summary: 'Agent 发起 CLI 调用' },
        { t: '11:' + l.time.slice(14, 16) + ':00', type: 'tool_call.exec', tool: 'Bash', summary: '子进程启动 ' + l.cli },
        { t: '11:' + l.time.slice(14, 16) + ':01', type: 'tool_call.end', tool: 'Bash', summary: '子进程退出，exit code ' + (l.fail ? (l.reason === '超时' ? 124 : 1) : 0) }
      ]
    };
  });


  const TRACE = {
    root: 'call_9f21a3d2', cli: 'risk-cli', ver: 'v1.4.0', cmd: 'risk query', cost: 3000, fail: true, reason: '超时',
    input: '{"productCode":"P1001","limit":5000}',
    output: '{"code":"TIMEOUT","message":"查询执行超过 3000ms"}',
    children: [
      { id: 'step_01', tool: 'CLI 进程启动', detail: 'Agent 发起子进程：risk query --productCode P1001 --limit 5000', cost: 24, fail: false, reason: '', req: '{"productCode":"P1001","limit":5000}', resp: '{"ctx":"ok"}', children: [] },
      { id: 'step_02', tool: '数据查询', detail: '解析查询条件，生成数据查询计划', cost: 2960, fail: true, reason: '超时', req: '{"dataset":"risk_detail","limit":5000}', resp: '{"code":"TIMEOUT","message":"查询执行超过 3000ms"}', children: [
        { id: 'step_02_1', tool: '条件编译', detail: '将业务条件翻译为查询语句', cost: 38, fail: false, reason: '', req: '{"filters":["productCode=P1001"]}', resp: '{"plan":"ok"}', children: [] },
        { id: 'step_02_2', tool: '数据扫描', detail: '扫描 risk_detail 近 7 天分区', cost: 2890, fail: true, reason: '超时', req: '{"partitions":7}', resp: '{"code":"TIMEOUT"}', children: [] }
      ] },
      { id: 'step_03', tool: '结果输出', detail: '等待数据扫描结果（未执行）', cost: 16, fail: false, reason: '', req: '—', resp: '—', children: [] }
    ]
  };

  const VERSION_TOTAL = {};
  Object.values(CUSTOMER.items).concat(Object.values(INTERNAL.items)).forEach(v => {
    const k = v.ver;
    VERSION_TOTAL[k] = (VERSION_TOTAL[k] || 0) + v.calls;
  });

  window.MOCK = {
    user: { name: '林一舟', role: '服务端工具开发者', org: '易盾 · 风控工程', email: 'linyizhou@example.com' },
    product: { name: '风控 CLI 管理平台', short: 'RISK CLI', env: '生产环境' },
    notifications: [
      { title: 'risk-cli v1.5.0 草稿已创建', desc: '新增「策略运营专家」SKILL，可直接发布', time: '2 小时前', unread: true, type: 'success' },
      { title: '调用日志导出完成', desc: 'call_logs_20261126.csv 已生成', time: '4 小时前', unread: true, type: 'info' },
      { title: 'risk-cli v1.4.0 调用量环比 +12.4%', desc: '近 30 天调用 74,680 次，成功率 98.9%', time: '昨天 18:20', unread: false, type: 'info' },
      { title: 'risk-cli-int v2.1.0 草稿待发布', desc: '增加策略试跑结果回显', time: '11-25 18:36', unread: false, type: 'warning' }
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
        { name: 'risk-cli v1.2.1', value: 452, unit: 'ms' },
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
    trace: TRACE,
    versionTotal: v => VERSION_TOTAL[v] || 0
  };
})();
