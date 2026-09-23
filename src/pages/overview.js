/* ============ 页面：工具概览（OVW-001~007）============ */
APP.register("overview", {
  parentMenu: "overview",
  crumbs: [{ label: "工具概览" }],
  render(root) {
    let period = "30d";
    root.innerHTML = `
      <div class="page-title-row">
        <div class="page-title">工具概览
          <div class="desc">集中掌握工具规模、活跃度、调用量与失败情况；点击失败原因可下钻到调用日志</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <span class="demo-flag">演示数据</span>
          <div class="seg" id="periodSeg">
            <button data-p="7d">近 7 天</button>
            <button data-p="30d" class="active">近 30 天</button>
            <button data-p="custom">自定义</button>
          </div>
        </div>
      </div>
      <div class="metric-grid" id="metricGrid"></div>

      <div class="chart-grid-2-3" style="margin-top:14px;">
        <div class="card">
          <div class="card-head"><h3>调用趋势 <span class="sub" id="trendPeriod">近 30 天 · 按天</span></h3></div>
          <div class="card-pad"><div id="trendChart" class="chart-box"></div></div>
        </div>
        <div class="card">
          <div class="card-head"><h3>调用量来源平台 <span class="sub">占比</span></h3></div>
          <div class="card-pad"><div id="pieChart"></div></div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <div class="card-head"><h3>失败原因次数 Top10 <span class="sub" id="barPeriod">近 30 天</span></h3></div>
        <div class="card-pad"><div id="barChart"></div></div>
      </div>
    `;

    function renderMetrics() {
      const o = MOCK.overview[period === "custom" ? "30d" : period];
      const periodLabel = period === "7d" ? "近 7 天" : (period === "custom" && customRange ? "自定义" : "近 30 天");
      document.getElementById("metricGrid").innerHTML = `
        <div class="metric-card">
          <div class="m-label">工具数量</div>
          <div class="m-value">${o.tools}</div>
          <div class="m-foot">Skill + CLI 总数</div>
        </div>
        <div class="metric-card">
          <div class="m-label">活跃工具数量</div>
          <div class="m-value">${o.activeTools}</div>
          <div class="m-foot">近 7 天有调用记录的工具</div>
        </div>
        <div class="metric-card">
          <div class="m-label">${periodLabel}调用次数</div>
          <div class="m-value">${o.calls.toLocaleString()}</div>
          <div class="m-foot"><span class="up">▲ 6.2%</span> 环比上一周期</div>
        </div>
        <div class="metric-card">
          <div class="m-label">${periodLabel}调用失败次数</div>
          <div class="m-value err">${o.fails}</div>
          <div class="fail-top3" id="failTop3">
            ${o.failTop3.map(f => `<div class="ft-row" data-code="${f.code}" data-name="${f.name}">
              <span class="ft-name">${f.name}</span><span class="ft-cnt">${f.cnt}</span></div>`).join("")}
          </div>
        </div>`;
      // 失败原因 Top3 下钻到调用日志
      document.querySelectorAll("#failTop3 .ft-row").forEach(el =>
        el.addEventListener("click", () => {
          APP.toast("已按失败原因「" + el.dataset.name + "」预置调用日志筛选", "info");
          APP.go("logs?result=failed&reason=" + encodeURIComponent(el.dataset.name));
        }));
    }

    function renderCharts() {
      const trend = period === "7d" ? MOCK.trend7 : MOCK.trend30;
      CHART.line(document.getElementById("trendChart"), trend, { showFail: true });
      CHART.pie(document.getElementById("pieChart"), MOCK.platforms);
      CHART.bar(document.getElementById("barChart"), MOCK.failTop10);
      let lbl, barLbl;
      if (period === "7d") { lbl = "近 7 天 · 按天"; barLbl = "近 7 天"; }
      else if (period === "custom" && customRange) { lbl = customRange.s + " 至 " + customRange.e + " · 按天"; barLbl = customRange.s + " 至 " + customRange.e; }
      else { lbl = "近 30 天 · 按天"; barLbl = "近 30 天"; }
      document.getElementById("trendPeriod").textContent = lbl;
      document.getElementById("barPeriod").textContent = barLbl;
    }

    let customRange = null;
    document.querySelectorAll("#periodSeg button").forEach(b =>
      b.addEventListener("click", () => {
        if (b.dataset.p === "custom") { openCustomRange(b); return; }
        document.querySelectorAll("#periodSeg button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        period = b.dataset.p;
        // 重置自定义按钮文案
        const cb = document.querySelector('#periodSeg button[data-p="custom"]');
        if (cb) cb.textContent = "自定义";
        customRange = null;
        renderMetrics(); renderCharts();
      }));

    // 自定义日期范围：贴近按钮的浮窗（Popover），选定后日期回显到按钮
    function openCustomRange(anchorBtn) {
      const today = "2026-09-23";
      const sv = customRange ? customRange.s : "2026-08-24";
      const ev = customRange ? customRange.e : today;
      const body = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="filter-item"><label class="req">开始日期</label><input class="input" type="date" id="cr-start" value="${sv}" max="${today}"></div>
          <div class="filter-item"><label class="req">结束日期</label><input class="input" type="date" id="cr-end" value="${ev}" max="${today}"></div>
        </div>`;
      UI.popover({
        anchor: anchorBtn, width: 260, bodyHtml: body,
        onConfirm: (close) => {
          const s = document.getElementById("cr-start").value;
          const e = document.getElementById("cr-end").value;
          if (!s || !e) { APP.toast("请选择完整的开始与结束日期", "error"); return; }
          if (s > e) { APP.toast("开始日期不能晚于结束日期", "error"); return; }
          customRange = { s, e };
          period = "custom";
          document.querySelectorAll("#periodSeg button").forEach(x => x.classList.remove("active"));
          // 日期回显到按钮
          anchorBtn.classList.add("active");
          anchorBtn.textContent = s.slice(5) + " 至 " + e.slice(5);
          close();
          renderMetrics(); renderCharts();
        }
      });
    }

    renderMetrics();
    renderCharts();
  }
});
