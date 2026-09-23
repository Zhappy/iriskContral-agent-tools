/* ============ 子页面：工具详情（TOOL-004/008/009/010, ADAPT-001）============ */
APP.register("tool", {
  parentMenu: "catalog",
  crumbs: (args) => [
    { label: "工具目录", route: "catalog" },
    { label: "工具详情" }
  ],
  render(root, args) {
    const id = args[0];
    const t = MOCK.tools.find(x => x.id === id) || MOCK.tools[0];
    const isSkill = t.type === "SKILL";
    if (t.enabled === undefined) t.enabled = t.status.key !== "offline";

    root.innerHTML = `
      <div class="page-title-row">
        <div class="page-title">${t.name}
          <div class="desc">工具 ID ${t.id} · ${t.type} · ${t.scene}</div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <span id="enableTag"></span>
          <button class="btn" id="editToolBtn">编辑</button>
          <button class="btn" id="toggleEnableBtn"></button>
          <button class="btn" onclick="location.hash='#/catalog'">返回列表</button>
        </div>
      </div>

      <!-- 基础信息栏 -->
      <div class="card card-pad">
        <div class="desc-list">
          <div class="di"><span class="dt">工具名称</span><span class="dd">${t.name}</span></div>
          <div class="di"><span class="dt">当前版本</span><span class="dd mono">${t.version}</span></div>
          <div class="di"><span class="dt">适用对象</span><span class="dd"><span class="tag ${t.audience === "对客" ? "primary" : "plain"}">${t.audience || "—"}</span></span></div>
          <div class="di"><span class="dt">创建人</span><span class="dd">${t.creator}</span></div>
          <div class="di"><span class="dt">修改人</span><span class="dd">${t.modifier || "—"}</span></div>
          <div class="di"><span class="dt">创建时间</span><span class="dd">${t.created}</span></div>
          <div class="di"><span class="dt">状态</span><span class="dd"><span class="tag ${t.status.cls}">${t.status.label}</span></span></div>
          <div class="di" style="grid-column:1/-1;"><span class="dt">描述</span><span class="dd">${t.desc}</span></div>
        </div>
      </div>

      <!-- Tab 卡片 -->
      <div class="card" style="margin-top:14px;">
        <div class="tabs" id="detailTabs" style="padding:0 18px;">
          <div class="tab active" data-tab="version">版本记录</div>
          <div class="tab" data-tab="io">输入&输出</div>
          ${isSkill ? '<div class="tab" data-tab="skillmd">skill.md</div>' : ''}
          <div class="tab" data-tab="adapt">平台适配</div>
          <div class="tab" data-tab="calls">调用概览</div>
        </div>
        <div style="padding:0 18px 8px;">
          <div class="tab-panel" id="tab-version"></div>
          <div class="tab-panel" id="tab-io" hidden></div>
          ${isSkill ? '<div class="tab-panel" id="tab-skillmd" hidden></div>' : ''}
          <div class="tab-panel" id="tab-adapt" hidden></div>
          <div class="tab-panel" id="tab-calls" hidden></div>
        </div>
      </div>
    `;

    // ---- 启用/停用按钮 ----
    function renderEnableState() {
      const tag = document.getElementById("enableTag");
      const btn = document.getElementById("toggleEnableBtn");
      if (t.enabled) {
        tag.innerHTML = '<span class="tag success">已启用</span>';
        btn.textContent = "停用工具"; btn.className = "btn";
      } else {
        tag.innerHTML = '<span class="tag warning">已停用</span>';
        btn.textContent = "启用工具"; btn.className = "btn primary";
      }
    }
    renderEnableState();
    document.getElementById("toggleEnableBtn").addEventListener("click", () => {
      if (t.enabled) {
        UI.confirm({
          title: "停用工具",
          content: "停用后，该工具将不在官网对外呈现，且工具调用将直接返回失败。因停用导致的调用失败不计入失败原因统计。确认停用？",
          okText: "确认停用", danger: true,
          onOk: () => { t.enabled = false; renderEnableState(); APP.toast("工具已停用，已停止对外呈现与调用", "info"); }
        });
      } else {
        t.enabled = true; renderEnableState(); APP.toast("工具已启用，恢复对外呈现与调用", "info");
      }
    });

    // ---- 编辑基础信息 ----
    document.getElementById("editToolBtn").addEventListener("click", () => openToolForm({ mode: "edit", tool: t }));

    // ---- 版本记录 ----
    document.getElementById("tab-version").innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin:8px 0 12px;">
        <div style="font-size:12px;color:var(--color-text-tertiary);">同一时间只有一个已发布/上架版本；上架后其余版本自动下架，不影响工具运行。</div>
        <button class="btn primary sm" id="newVersionBtn">新增版本</button>
      </div>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>版本号</th><th>生效时间</th><th>创建人</th><th>运行状态</th><th>是否上架</th><th>关联 Skill</th><th>变更说明</th><th>操作</th></tr></thead>
        <tbody>${MOCK.versions.map((v, i) => `
          <tr>
            <td class="mono">${v.ver}</td><td>${v.time}</td><td>${v.creator}</td>
            <td><span class="tag ${v.status === "已发布" ? "success" : v.status === "已停用" ? "warning" : "info"}">${v.status}</span></td>
            <td>${v.onShelf ? '<span class="tag primary">已上架</span>' : '<span class="tag plain">未上架</span>'}</td>
            <td class="mono">${v.skills}</td><td>${v.note}</td>
            <td class="row-actions">
              ${v.onShelf ? '<span style="color:var(--color-text-disabled);font-size:13px;">当前上架</span>' : `<button class="btn text sm" data-shelf="${i}">上架</button>`}
              <button class="btn text sm" data-dl="${i}">下载</button>
            </td>
          </tr>`).join("")}
        </tbody>
      </table></div>`;
    document.getElementById("newVersionBtn").addEventListener("click", () => openToolForm({ mode: "newVersion", tool: t }));
    document.querySelectorAll("#tab-version [data-dl]").forEach(el =>
      el.addEventListener("click", () => {
        const v = MOCK.versions[+el.dataset.dl];
        const pkg = t.key + "-" + v.ver + "." + (t.type === "CLI" ? "tar.gz" : "zip");
        APP.toast("正在下载工具包：" + pkg, "info");
      }));
    document.querySelectorAll("#tab-version [data-shelf]").forEach(el =>
      el.addEventListener("click", () => {
        const v = MOCK.versions[+el.dataset.shelf];
        UI.confirm({
          title: "上架版本 " + v.ver,
          content: "上架后其余版本将自动下架，仅决定官网客户可下载的版本，不影响工具本身运行。确认上架？",
          okText: "确认上架",
          onOk: () => APP.toast("已上架 " + v.ver + "，其余版本自动下架", "info")
        });
      }));

    // ---- 输入&输出 ----
    document.getElementById("tab-io").innerHTML = `
      <h4 style="margin:14px 0 8px;font-size:14px;">输入参数</h4>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>参数</th><th>类型</th><th>必填</th><th>敏感级别</th><th>示例</th><th>说明</th></tr></thead>
        <tbody>${MOCK.ioParams.map(p => `<tr>
          <td class="mono">${p.name}</td><td>${p.type}</td>
          <td>${p.required ? '<span class="tag error plain" style="color:var(--color-error)">必填</span>' : '<span class="tag plain">可选</span>'}</td>
          <td>${p.sens === "受限" ? '<span class="tag warning">受限</span>' : '<span class="tag plain">普通</span>'}</td>
          <td class="mono">${p.example}</td><td>${p.note}</td></tr>`).join("")}</tbody>
      </table></div>
      <h4 style="margin:18px 0 8px;font-size:14px;">统一返回结构</h4>
      <pre style="background:#0c1a34;color:#c7d6f0;padding:14px 16px;border-radius:var(--radius);font-size:12px;overflow:auto;line-height:1.6;">{
  "request_id": "请求ID",
  "trace_id": "调用链路ID",
  "tool_id": "${t.id}",
  "tool_version": "${t.version}",
  "status": "success|partial|failed|running",
  "data": {}, "evidence": [], "warnings": [],
  "error": { "code": "错误码", "message": "错误说明", "retryable": false },
  "task": { "task_id": "异步任务ID", "progress": 0, "download_url": null }
}</pre>
      <h4 style="margin:18px 0 8px;font-size:14px;">错误码</h4>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>错误码</th><th>说明</th><th>是否可重试</th></tr></thead>
        <tbody>${MOCK.errorCodes.map(e => `<tr><td class="mono">${e.code}</td><td>${e.msg}</td>
          <td>${e.retry ? '<span class="tag success">可重试</span>' : '<span class="tag info">不可重试</span>'}</td></tr>`).join("")}</tbody>
      </table></div>`;

    // ---- 平台适配 ----
    document.getElementById("tab-adapt").innerHTML = `
      <div style="font-size:12px;color:var(--color-text-tertiary);margin:8px 0 12px;">记录工具已上架适配的三方 Agent 平台、适配形式、验证结果与已知限制。</div>
      <div class="table-wrap"><table class="tbl">
        <thead><tr><th>平台</th><th>适配形式</th><th>适配版本</th><th>对客</th><th>对内</th><th>额外授权</th><th>验证结果</th><th>最近验证</th><th>已知限制</th></tr></thead>
        <tbody>${MOCK.adapters.map(a => `<tr>
          <td>${a.platform}</td><td><span class="tag plain">${a.form}</span></td><td class="mono">${a.ver}</td>
          <td>${a.toClient ? "支持" : "—"}</td><td>${a.toInternal ? "支持" : "—"}</td><td>${a.extraAuth ? "需要" : "否"}</td>
          <td><span class="tag ${a.result === "通过" ? "success" : "warning"}">${a.result}</span></td>
          <td>${a.verified}</td><td>${a.limit}</td></tr>`).join("")}</tbody>
      </table></div>`;

    // ---- 调用概览 ----
    const p95 = (600 + Math.round(Math.random() * 1400)) + "ms";
    const fails = Math.round(t.calls30 * (1 - t.success / 100));
    document.getElementById("tab-calls").innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin:12px 0;">
        <div style="font-size:13px;color:var(--color-text-tertiary);">统计周期：近 30 天</div>
        <div class="seg" id="callViewSeg"><button data-v="list" class="active">日志列表</button><button data-v="chart">图表</button></div>
      </div>
      <div class="mini-metrics" style="margin-bottom:16px;">
        <div class="mini-metric"><div class="mm-label">调用次数</div><div class="mm-value">${t.calls30.toLocaleString()}</div></div>
        <div class="mini-metric"><div class="mm-label">失败次数</div><div class="mm-value err">${fails}</div></div>
        <div class="mini-metric"><div class="mm-label">成功率</div><div class="mm-value ok">${t.success}%</div></div>
        <div class="mini-metric"><div class="mm-label">P95 耗时</div><div class="mm-value">${p95}</div></div>
      </div>
      <div id="callView"></div>`;

    function renderCallView(v) {
      const box = document.getElementById("callView");
      if (v === "chart") {
        box.innerHTML = `<div class="chart-grid-2">
          <div class="card"><div class="card-head"><h3 style="font-size:14px;">调用失败原因 Top</h3></div><div class="card-pad"><div id="dFailBar"></div></div></div>
          <div class="card"><div class="card-head"><h3 style="font-size:14px;">调用失败来源平台</h3></div><div class="card-pad"><div id="dFailPie"></div></div></div>
        </div>`;
        CHART.bar(document.getElementById("dFailBar"), MOCK.failTop10.slice(0, 6));
        CHART.pie(document.getElementById("dFailPie"), MOCK.platforms.slice(0, 4));
      } else {
        const rows = MOCK.logs.filter(l => l.toolId === t.id).slice(0, 8);
        const use = rows.length ? rows : MOCK.logs.slice(0, 8);
        box.innerHTML = `<div class="table-wrap"><table class="tbl">
          <thead><tr><th>调用时间</th><th>来源平台</th><th>调用人</th><th>结果</th><th>耗时</th><th>调用链路 ID</th></tr></thead>
          <tbody>${use.map(l => `<tr>
            <td>${l.time}</td><td>${l.platform}</td><td>${l.caller}</td>
            <td><span class="tag ${l.result.cls}">${l.result.label}</span></td><td>${l.cost}</td>
            <td><span class="link mono" onclick="location.hash='#/trace/${l.trace}'">${l.trace}</span></td></tr>`).join("")}</tbody>
        </table></div>`;
      }
    }
    document.querySelectorAll("#callViewSeg button").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("#callViewSeg button").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); renderCallView(b.dataset.v);
    }));
    renderCallView("list");

    // ---- Tab 切换 ----
    document.querySelectorAll("#detailTabs .tab").forEach(tab => tab.addEventListener("click", () => {
      document.querySelectorAll("#detailTabs .tab").forEach(x => x.classList.remove("active"));
      tab.classList.add("active");
      ["version", "io", "skillmd", "adapt", "calls"].forEach(k => {
        const p = document.getElementById("tab-" + k);
        if (p) p.hidden = (k !== tab.dataset.tab);
      });
    }));
  }
});
