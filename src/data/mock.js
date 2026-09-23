/* ============ 模拟数据（演示数据，非真实业务数据）============
   数据口径与字段严格对齐 PRD V1.3；不臆造 PRD 未定义的指标/标签/等级。 */
window.MOCK = (function () {
  // —— 概览指标（按统计时长切换）——
  const overview = {
    "7d": {
      tools: 42, activeTools: 27, calls: 5820, fails: 143,
      failTop3: [
        { code: "AUTH_SCOPE_DENIED", name: "授权范围不足", cnt: 51 },
        { code: "UPSTREAM_TIMEOUT", name: "底层服务超时", cnt: 44 },
        { code: "PARAM_INVALID", name: "参数校验失败", cnt: 28 }
      ]
    },
    "30d": {
      tools: 42, activeTools: 31, calls: 24680, fails: 612,
      failTop3: [
        { code: "AUTH_SCOPE_DENIED", name: "授权范围不足", cnt: 208 },
        { code: "UPSTREAM_TIMEOUT", name: "底层服务超时", cnt: 176 },
        { code: "PARAM_INVALID", name: "参数校验失败", cnt: 119 }
      ]
    }
  };

  // —— 调用趋势（近 30 天按天）——
  function genTrend(days) {
    const arr = [];
    const base = 780;
    for (let i = 0; i < days; i++) {
      const total = Math.round(base + Math.sin(i / 3) * 180 + (Math.random() * 120 - 60) + i * 4);
      const fail = Math.round(total * (0.018 + Math.random() * 0.02));
      arr.push({ day: i + 1, total, fail });
    }
    return arr;
  }
  const trend30 = genTrend(30);
  const trend7 = trend30.slice(-7).map((d, i) => ({ ...d, day: i + 1 }));

  // —— 来源平台占比 ——
  const platforms = [
    { name: "官网 Agent", value: 9860, color: "#1668dc" },
    { name: "OpenClaw", value: 6420, color: "#3c89e8" },
    { name: "帝王蟹", value: 4130, color: "#00b42a" },
    { name: "Codex", value: 2870, color: "#ff7d00" },
    { name: "客户自有 Agent", value: 1400, color: "#722ed1" }
  ];

  // —— 失败原因 Top10 ——
  const failTop10 = [
    { name: "授权范围不足", cnt: 208 },
    { name: "底层服务超时", cnt: 176 },
    { name: "参数校验失败", cnt: 119 },
    { name: "AppKey 已过期", cnt: 88 },
    { name: "调用额度超限", cnt: 63 },
    { name: "未登录/凭证缺失", cnt: 47 },
    { name: "数仓任务失败", cnt: 39 },
    { name: "限流拒绝", cnt: 31 },
    { name: "工具版本不存在", cnt: 22 },
    { name: "结果序列化异常", cnt: 15 }
  ];

  // —— 工具目录 ——
  const SCENES = ["智能问数", "逆向分析", "策略分析", "数据分析", "报告生成", "综合工具", "情报获取", "情报摘要", "情报分析"];
  const owners = ["李工", "王敏", "张衡", "陈然", "赵磊", "周航"];
  const toolNames = [
    ["ip-risk-profile", "IP 风险画像查询"], ["device-fingerprint", "设备指纹解析"],
    ["metric-query-cli", "智能问数查询 CLI"], ["strategy-hit-analyze", "策略命中分析"],
    ["blackprod-intel", "黑灰产情报获取"], ["intel-summary", "情报摘要生成"],
    ["reverse-apk", "APK 逆向分析"], ["report-weekly", "风控周报生成"],
    ["fraud-cluster", "欺诈团伙聚类"], ["appkey-audit", "AppKey 调用审计"],
    ["data-download", "风控数据下载"], ["intel-analyze", "情报关联分析"]
  ];
  const statuses = [
    { key: "published", label: "已发布", cls: "success" },
    { key: "disabled", label: "已停用", cls: "warning" },
    { key: "offline", label: "已下线", cls: "info" }
  ];
  const audiences = ["对客", "对内"];
  const tools = toolNames.map((t, i) => {
    const type = i % 3 === 2 ? "CLI" : (i % 2 === 0 ? "SKILL" : "CLI");
    const st = statuses[i % 7 === 6 ? 2 : (i % 5 === 4 ? 1 : 0)];
    const calls = Math.round(300 + Math.random() * 4200);
    const succ = (95 + Math.random() * 4.5);
    return {
      id: "TL-" + String(2001 + i),
      key: t[0],
      name: t[1],
      type,
      scene: SCENES[i % SCENES.length],
      version: "v1." + (i % 4) + "." + (i % 3),
      status: st,
      audience: audiences[i % audiences.length],
      calls30: calls,
      success: succ.toFixed(1),
      updated: "2026-09-" + String(10 + (i % 12)).padStart(2, "0") + " 1" + (i % 6) + ":2" + (i % 6),
      created: "2026-08-" + String(1 + (i % 20)).padStart(2, "0") + " 09:30",
      creator: owners[i % owners.length],
      modifier: owners[(i + 2) % owners.length],
      desc: "用于" + t[1] + "的" + (type === "CLI" ? "组合命令行工具，可编排多个 Skill" : "单一专业能力单元") + "，返回结构化风险信息，区分事实、分析与建议。"
    };
  });

  // —— 工具详情：版本记录 ——
  const versions = [
    { ver: "v1.3.0", time: "2026-09-18 15:20", creator: "李工", status: "已发布", onShelf: true, note: "新增授权范围校验，补充错误码 AUTH_SCOPE_DENIED", skills: "auth-check, ip-query" },
    { ver: "v1.2.1", time: "2026-08-30 10:05", creator: "李工", status: "已停用", onShelf: false, note: "修复超时重试幂等问题", skills: "ip-query" },
    { ver: "v1.1.0", time: "2026-08-12 14:40", creator: "王敏", status: "已下线", onShelf: false, note: "初版发布，支持同步查询", skills: "ip-query" }
  ];

  // —— 输入 / 输出 ——
  const ioParams = [
    { name: "ip", type: "string", required: true, sens: "普通", example: "203.0.113.5", note: "待查询 IP 地址" },
    { name: "time_range", type: "string", required: false, sens: "普通", example: "近7天", note: "查询时间范围" },
    { name: "product", type: "string", required: true, sens: "受限", example: "risk-core", note: "受授权产品范围约束" }
  ];
  const errorCodes = [
    { code: "AUTH_SCOPE_DENIED", msg: "授权范围不足", retry: false },
    { code: "UPSTREAM_TIMEOUT", msg: "底层服务超时", retry: true },
    { code: "PARAM_INVALID", msg: "参数校验失败", retry: false }
  ];

  // —— 平台适配 ——
  const adapters = [
    { platform: "官网 Agent", form: "CLI", ver: "v1.3.0", toClient: true, toInternal: true, extraAuth: false, verified: "2026-09-19", result: "通过", limit: "无" },
    { platform: "OpenClaw", form: "Skill", ver: "v1.3.0", toClient: false, toInternal: true, extraAuth: false, verified: "2026-09-17", result: "通过", limit: "异步任务进度需轮询" },
    { platform: "帝王蟹", form: "MCP", ver: "v1.2.1", toClient: true, toInternal: true, extraAuth: true, verified: "2026-09-10", result: "通过", limit: "需平台额外授权" },
    { platform: "Codex", form: "插件", ver: "v1.2.1", toClient: false, toInternal: true, extraAuth: true, verified: "2026-09-05", result: "待验证", limit: "适配联调中" }
  ];

  // —— 调用日志 ——
  const platNames = ["官网 Agent", "OpenClaw", "帝王蟹", "Codex", "客户自有 Agent"];
  const results = [
    { key: "success", label: "成功", cls: "success" },
    { key: "partial", label: "部分成功", cls: "warning" },
    { key: "failed", label: "失败", cls: "error" },
    { key: "running", label: "运行中", cls: "primary" },
    { key: "cancel", label: "取消", cls: "info" }
  ];
  function genLogs(n) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const t = tools[i % tools.length];
      const r = results[i % 9 === 8 ? 2 : (i % 7 === 6 ? 1 : (i % 11 === 10 ? 3 : 0))];
      arr.push({
        time: "2026-09-" + String(20 + (i % 3)).padStart(2, "0") + " 1" + (i % 9) + ":" + String(10 + (i % 49)).padStart(2, "0") + ":" + String(i % 60).padStart(2, "0"),
        tool: t.name, toolId: t.id, type: t.type,
        platform: platNames[i % platNames.length],
        caller: i % 2 === 0 ? ("租户 T-" + (1000 + i % 30)) : ("运营 " + owners[i % owners.length]),
        result: r,
        cost: (80 + Math.round(Math.random() * 3200)) + "ms",
        trace: "trace-" + (2026092000000 + i * 137)
      });
    }
    return arr;
  }
  const logs = genLogs(46);

  // —— 单条链路详情（trace 下钻）——
  const traceDetail = {
    trace: "trace-2026092000137",
    platform: "OpenClaw", tenant: "租户 T-1001", ip: "10.20.31.7",
    tool: "智能问数查询 CLI", toolId: "TL-2003", version: "v1.3.0", requestId: "req-88f21a",
    authResult: "通过", finalResult: "success", totalCost: "2140ms",
    nodes: [
      { name: "调用接入层：平台/身份识别", type: "接入", start: "13:20:01.020", cost: "12ms", status: "ok" },
      { name: "授权访问控制：AppKey/范围校验", type: "授权", start: "13:20:01.032", cost: "38ms", status: "ok" },
      { name: "CLI 编排：metric-query-cli", type: "CLI", start: "13:20:01.070", cost: "45ms", status: "ok" },
      { name: "Skill：指标口径匹配", type: "Skill", start: "13:20:01.115", cost: "120ms", status: "ok" },
      { name: "数仓副本：异步查询任务", type: "数仓", start: "13:20:01.235", cost: "1820ms", status: "ok" },
      { name: "结果标准化与返回", type: "运行", start: "13:20:03.055", cost: "105ms", status: "ok" }
    ]
  };

  // —— SKILL.md 示例内容（只读展示，占位模板，运行时按工具替换）——
  const skillMd = `---
name: "{{key}}"
description: "{{name}}：面向{{scene}}场景的可复用 Skill；输入结构化参数，返回带证据的风险结果。"
version: "{{ver}}"
---

# {{name}}

## 能力说明

围绕「{{scene}}」的单一专业动作设计，可被 Agent 或 CLI 调用；
返回结构遵循统一返回结构，区分事实、分析、推测与建议。

## 输入

- ip（string，必填）：待查询 IP 地址
- time_range（string，可选）：查询时间范围
- product（string，必填）：受授权产品范围约束

## 输出

统一返回结构（request_id / trace_id / status / data / evidence / warnings / error / task）。
事实、分析、推测与建议分层，保留数据口径与证据引用。

## 使用步骤

1. 接入调用层完成平台识别与身份识别；
2. 授权访问控制校验产品、策略、数据与 Skill 使用范围；
3. 执行查询并采集耗时、结果与失败原因；
4. 返回结构化结果，异步任务返回 task_id 与进度。

## 错误码

- AUTH_SCOPE_DENIED：授权范围不足（不可重试）
- UPSTREAM_TIMEOUT：底层服务超时（可重试）
- PARAM_INVALID：参数校验失败（不可重试）

## 已知限制

- 不直接访问生产库执行任意 SQL；
- 大批量数据经数仓副本异步处理，不进入模型上下文。
`;

  return {
    overview, trend30, trend7, platforms, failTop10, skillMd,
    tools, SCENES, statuses, owners, results, platNames,
    versions, ioParams, errorCodes, adapters, logs, traceDetail
  };
})();
