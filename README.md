# 方案 A · Linear —— 经典侧栏版「风控 CLI 管理平台」

双击 `index.html` 即可演示（纯 file://，无需服务、无外部依赖）。

## 菜单结构（仅 3 项）
| 菜单 | 页面 | 说明 |
|---|---|---|
| 概览 | `index.html` | CLI 调用总览与告警：4 个 KPI、趋势、来源平台（openclaw / Codex / 易盾官网 / 其他）、失败原因 TOP5、版本调用占比、最近调用 |
| CLI 工具 | `views/cli.html` | 对客 / 对内 CLI 的在线版本、版本调用分布、SKILL 清单与 CLI 命令清单；版本由技术侧后台上传发布，平台仅展示与观测，多个版本同时在线 |
| 调用日志 | `views/logs.html` | CLI 调用明细（服务端采集）：多条件筛选、结果统计、导出、单条调用详情（基本信息 / CLI 身份 / 输入输出 / 平台事件） |

## 文件结构
```
prototype-v2/
├── index.html                  概览页（入口）
├── views/
│   ├── cli.html                CLI 工具
│   └── logs.html               调用日志
├── assets/styles/
│   ├── tokens.css              设计令牌：颜色 / 字号 / 间距 / 圆角 / 阴影
│   ├── base.css                重置与排版
│   ├── layout.css              顶栏 56 + 左侧栏 240 + 内容区 + 面包屑
│   └── components.css          按钮、表格、卡片、弹窗、抽屉、Toast…
├── scripts/
│   ├── lib/charts.js           轻量 SVG 图表（折线 / 环形 / 条形，含 hover 提示）
│   ├── core/ui.js              Toast / Modal / Drawer / 确认框 / 骨架屏
│   ├── core/shell.js           壳层：顶栏、侧栏菜单、面包屑、搜索
│   └── content.js              3 个页面的业务内容与交互
└── mock/data.js                演示数据（版本、SKILL、调用日志、概览指标）
```

## 演示路径
1. 概览：看 CLI 调用 KPI →「版本调用占比」→ 点「失败原因」跳转到调用日志（已带筛选）。
2. CLI 工具：切换「对客 / 对内」页签 → 看多版本在线与版本调用分布 → 点版本行「详情」看只读抽屉（包体信息、CLI 命令、SKILL）。平台不提供新建版本、上传包体、发布、下架、归档入口。
3. 调用日志：按时间 / CLI / 版本 / 命令 / 平台 / 结果 / 失败原因筛选 → 点行看详情抽屉（服务端权威字段、CLI 身份头、输入 / 输出、平台事件）→ 导出 CSV。

## 关键约定
- **版本发布收敛至技术后台**：CLI 版本由技术同学在后台上传发布，平台仅展示在线版本与调用观测；多个版本同时在线，不存在草稿 / 下架 / 归档等界面状态流转。
- **SKILL 随版本**：每个 CLI 版本包含一组 SKILL，SKILL 不是独立菜单，也不单独管理。
- **包体解析**：版本号、SKILL 清单、CLI 命令清单均由技术后台上传包体时解析得到，平台只读展示。
- **日志服务端采集**：调用日志由服务端统一过滤器（AccessLogFilter）埋点，客户端 / CLI 不做埋点；`call_id / call_time / duration_ms / http_status / error_code / result / fail_reason / operation_id / input / output` 为服务端权威字段。
- **Agent 平台 / 会话 / 轮次口径**：CLI 读取宿主环境变量（Agent 平台、会话 ID、轮次 ID）后随请求头 `X-Yd-*` 上报，服务端折算来源平台；不通过 Prompt 引导。会话 ID 可得率不足一半，为空属常态，显示「未识别」；轮次 ID 多数场景为空。
- **采集边界**：耗时仅 `duration_ms`（服务端处理耗时）；进程信息（argv / cwd / PID / 退出码）与 CLI 内部进度明细本期不采集；平台事件（OTLP）本期未接入，显示「暂无平台事件」。
- **输入输出**：超过 64KB 截断（标记 too_large），未采集标记 missing，敏感字段脱敏后展示。
- **来源平台口径**：openclaw / Codex / 易盾官网 / 其他，概览与调用日志保持一致。
- **无 API 层**：不记录 API 依赖；命令不归属 SKILL，调用日志不展示 SKILL。
- **无凭证管理**：客户访问凭证在其他系统生成与管理，原型中不出现。

## 迭代时改哪里
| 需求 | 改动文件 |
|---|---|
| 品牌名、用户名、演示数据（版本 / SKILL / 日志 / 指标） | `mock/data.js` |
| 菜单、顶栏、面包屑、全局搜索 | `scripts/core/shell.js` |
| 某个页面的内容与交互 | `scripts/content.js` 中对应页面的函数 |
| 颜色、字号、间距、圆角 | `assets/styles/tokens.css` |
| 新增一种弹窗/按钮/标签样式 | `assets/styles/components.css` + `core/ui.js` |
| 新增页面 | 复制一个 `views/*.html`，在 shell.js 菜单中挂链接 |
