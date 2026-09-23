/* ============ 页面：调用日志（LOGQ-001~006）============ */
APP.register("logs", {
  parentMenu: "logs",
  crumbs: [{ label: "调用日志" }],
  render(root, args, params) {
    let queried = false;
    // 支持从概览失败原因 Top3 下钻预置筛选
    const presetResult = params.result || "";
    const presetReason = params.reason || "";

    root.innerHTML = `
      <div class="page-title-row">
        <div class="page-title">调用日志
          <div class="desc">默认不预加载全量日志；设置筛选条件后查询，可下钻到调用链路详情</div>
        </div>
        <span class="demo-flag">演示数据</span>
      </div>

      <div class="filter-bar">
        <div class="filter-grid">
          <div class="filter-item"><label>时间范围</label>
            <select class="select" id="l-time"><option value="">请选择</option><option>今日</option><option selected>近 3 天</option><option>近 7 天</option><option>自定义</option></select></div>
          <div class="filter-item"><label>工具（名称 + ID）</label>
            <select class="select" id="l-tool"><option value="">全部</option>${MOCK.tools.map(t => `<option value="${t.id}">${t.name}（${t.id}）</option>`).join("")}</select></div>
          <div class="filter-item"><label>来源平台</label>
            <select class="select" id="l-plat"><option value="">全部</option>${MOCK.platNames.map(p => `<option>${p}</option>`).join("")}</select></div>
          <div class="filter-item"><label>调用人</label><input class="input" id="l-caller" placeholder="账号 / 租户"></div>
          <div class="filter-item"><label>调用结果</label>
            <select class="select" id="l-result"><option value="">全部</option>${MOCK.results.map(r => `<option value="${r.key}" ${r.key === presetResult ? "selected" : ""}>${r.label}</option>`).join("")}</select></div>
          <div class="filter-item"><label>工具类型</label>
            <select class="select" id="l-type"><option value="">全部</option><option>CLI</option><option>SKILL</option></select></div>
          <div class="filter-item" style="grid-column:span 2;"><label>调用链路 ID</label><input class="input" id="l-trace" placeholder="按 trace_id 精确定位"></div>
        </div>
        <div class="filter-actions">
          ${presetReason ? `<span style="margin-right:auto;color:var(--color-warning);font-size:12px;align-self:center;">已按失败原因预置：${presetReason}</span>` : ""}
          <button class="btn" id="l-reset">重置</button>
          <button class="btn primary" id="l-query">查询</button>
        </div>
      </div>

      <div id="logResult">
        <div class="table-wrap"><div class="empty-state">
          <div class="ico">📜</div>
          <div class="title">请设置筛选条件后查询</div>
          <div class="hint">页面默认不加载全量日志；至少选择一个时间范围或筛选项</div>
        </div></div>
      </div>
    `;

    function doQuery() {
      const fTool = document.getElementById("l-tool").value;
      const fPlat = document.getElementById("l-plat").value;
      const fCaller = document.getElementById("l-caller").value.trim();
      const fResult = document.getElementById("l-result").value;
      const fType = document.getElementById("l-type").value;
      const fTrace = document.getElementById("l-trace").value.trim();

      let list = MOCK.logs.filter(l =>
        (!fTool || l.toolId === fTool) &&
        (!fPlat || l.platform === fPlat) &&
        (!fCaller || l.caller.includes(fCaller)) &&
        (!fResult || l.result.key === fResult) &&
        (!fType || l.type === fType) &&
        (!fTrace || l.trace.includes(fTrace)));

      const box = document.getElementById("logResult");
      if (!list.length) {
        box.innerHTML = `<div class="table-wrap"><div class="empty-state"><div class="ico">🔍</div><div class="title">无匹配日志</div><div class="hint">请调整筛选条件</div></div></div>`;
        return;
      }
      box.innerHTML = `
        <div class="table-toolbar"><div class="count">查询到 <b>${list.length}</b> 条调用日志</div></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>调用时间</th><th>工具名称 / ID</th><th>类型</th><th>来源平台</th><th>调用人</th><th>调用结果</th><th>耗时</th><th>调用链路 ID</th></tr></thead>
          <tbody>${list.map(l => `<tr>
            <td>${l.time}</td>
            <td>${l.tool}<div class="mono">${l.toolId}</div></td>
            <td><span class="badge-type ${l.type.toLowerCase()}">${l.type}</span></td>
            <td>${l.platform}</td><td>${l.caller}</td>
            <td><span class="tag ${l.result.cls}">${l.result.label}</span></td>
            <td>${l.cost}</td>
            <td><span class="link mono" data-trace="${l.trace}">${l.trace}</span></td>
          </tr>`).join("")}</tbody>
        </table></div>`;
      box.querySelectorAll("[data-trace]").forEach(el =>
        el.addEventListener("click", () => APP.go("trace/" + el.dataset.trace)));
    }

    document.getElementById("l-query").addEventListener("click", doQuery);
    document.getElementById("l-reset").addEventListener("click", () => {
      ["l-tool", "l-plat", "l-caller", "l-result", "l-type", "l-trace"].forEach(id => document.getElementById(id).value = "");
      document.getElementById("l-time").value = "近 3 天";
      document.getElementById("logResult").innerHTML = `<div class="table-wrap"><div class="empty-state"><div class="ico">📜</div><div class="title">请设置筛选条件后查询</div><div class="hint">页面默认不加载全量日志；至少选择一个时间范围或筛选项</div></div></div>`;
    });

    // 若由概览下钻带入预置条件，自动执行一次查询
    if (presetResult) doQuery();
  }
});
