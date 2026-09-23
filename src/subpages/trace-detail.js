/* ============ 子页面：调用链路详情（LOGQ-005, LOG-024）============ */
APP.register("trace", {
  parentMenu: "logs",
  crumbs: () => [{ label: "调用日志", route: "logs" }, { label: "调用链路详情" }],
  render(root, args) {
    const traceId = args[0] || MOCK.traceDetail.trace;
    const d = MOCK.traceDetail;
    root.innerHTML = `
      <div class="page-title-row">
        <div class="page-title">调用链路详情
          <div class="desc mono">${traceId}</div>
        </div>
        <button class="btn" onclick="location.hash='#/logs'">← 返回日志</button>
      </div>

      <div class="card card-pad">
        <div class="desc-list" style="grid-template-columns:repeat(4,1fr);">
          <div class="di"><span class="dt">调用方平台</span><span class="dd">${d.platform}</span></div>
          <div class="di"><span class="dt">账号 / 租户</span><span class="dd">${d.tenant}</span></div>
          <div class="di"><span class="dt">源 IP</span><span class="dd mono">${d.ip}</span></div>
          <div class="di"><span class="dt">请求 ID</span><span class="dd mono">${d.requestId}</span></div>
          <div class="di"><span class="dt">工具 / 版本</span><span class="dd">${d.tool} · ${d.version}</span></div>
          <div class="di"><span class="dt">授权校验结果</span><span class="dd"><span class="tag success">${d.authResult}</span></span></div>
          <div class="di"><span class="dt">最终结果</span><span class="dd"><span class="tag success">${d.finalResult}</span></span></div>
          <div class="di"><span class="dt">端到端耗时</span><span class="dd">${d.totalCost}</span></div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <div class="card-head"><h3>调用链路节点</h3><span class="sub">CLI → Skill → 底层服务 / 数仓任务，按顺序追踪</span></div>
        <div class="card-pad">
          <div class="timeline">
            ${d.nodes.map(n => `
              <div class="tl-node ${n.status === "fail" ? "fail" : "ok"}">
                <div class="tl-head">
                  <span class="tag plain">${n.type}</span>${n.name}
                </div>
                <div class="tl-meta">
                  <span>开始：${n.start}</span><span>耗时：${n.cost}</span>
                  <span>状态：${n.status === "ok" ? "✅ 正常" : "❌ 失败"}</span>
                </div>
              </div>`).join("")}
          </div>
          <div style="margin-top:8px;padding:10px 12px;background:var(--color-fill);border-radius:var(--radius);font-size:12px;color:var(--color-text-tertiary);">
            输入 / 输出仅展示符合权限的摘要或安全引用；AppKey、Token、密码等敏感信息不出现在链路详情中。
          </div>
        </div>
      </div>
    `;
  }
});
