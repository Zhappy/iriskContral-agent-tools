/* ============ 页面：工具目录 / 工具列表（TOOL-001~007, 011）============ */
APP.register("catalog", {
  parentMenu: "catalog",
  crumbs: [{ label: "工具目录" }],
  render(root) {
    let filters = { name: "", id: "", type: "", scene: "", status: "", creator: "" };
    let sortKey = "updated", sortDir = "desc";
    let page = 1; const pageSize = 8;

    root.innerHTML = `
      <div class="page-title-row">
        <div class="page-title">工具目录
          <div class="desc">Skill / CLI 工具资产管理；筛选默认全部为空，选择后查询</div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <span class="demo-flag">演示数据</span>
          <button class="btn primary" id="createBtn">创建工具</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="filter-grid">
          <div class="filter-item"><label>工具名称</label><input class="input" id="f-name" placeholder="输入关键词"></div>
          <div class="filter-item"><label>工具 ID</label><input class="input" id="f-id" placeholder="输入关键词"></div>
          <div class="filter-item"><label>工具类型</label>
            <select class="select" id="f-type"><option value="">全部</option><option>CLI</option><option>SKILL</option></select></div>
          <div class="filter-item"><label>业务场景</label>
            <select class="select" id="f-scene"><option value="">全部</option>${MOCK.SCENES.map(s => `<option>${s}</option>`).join("")}</select></div>
          <div class="filter-item"><label>工具状态</label>
            <select class="select" id="f-status"><option value="">全部</option><option value="published">已发布</option><option value="disabled">已停用</option><option value="offline">已下线</option></select></div>
          <div class="filter-item"><label>创建人</label>
            <select class="select" id="f-creator"><option value="">全部</option>${MOCK.owners.map(o => `<option>${o}</option>`).join("")}</select></div>
        </div>
        <div class="filter-actions">
          <button class="btn" id="resetBtn">重置</button>
          <button class="btn primary" id="queryBtn">查询</button>
        </div>
      </div>

      <div class="table-toolbar">
        <div class="count">共 <b id="totalCnt">0</b> 个工具（统计口径：近 30 天）</div>
      </div>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr>
            <th>工具名称</th><th>工具 ID</th><th>业务场景</th><th>类型</th><th>当前版本</th>
            <th>状态</th><th>创建人</th>
            <th class="sortable" data-sort="calls30">30天调用次数<span class="sort-ico">↕</span></th>
            <th class="sortable" data-sort="success">成功率<span class="sort-ico">↕</span></th>
            <th class="sortable" data-sort="updated">更新时间<span class="sort-ico">↕</span></th>
            <th>操作</th>
          </tr></thead>
          <tbody id="toolRows"></tbody>
        </table>
      </div>
      <div class="pagination" id="pager"></div>
    `;

    function applyFilters() {
      let list = MOCK.tools.filter(t =>
        (!filters.name || t.name.includes(filters.name) || t.key.includes(filters.name)) &&
        (!filters.id || t.id.includes(filters.id)) &&
        (!filters.type || t.type === filters.type) &&
        (!filters.scene || t.scene === filters.scene) &&
        (!filters.status || t.status.key === filters.status) &&
        (!filters.creator || t.creator === filters.creator));
      list = list.sort((a, b) => {
        let av = a[sortKey], bv = b[sortKey];
        if (sortKey === "calls30" || sortKey === "success") { av = parseFloat(av); bv = parseFloat(bv); }
        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
      return list;
    }

    function renderTable() {
      const list = applyFilters();
      document.getElementById("totalCnt").textContent = list.length;
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (page > totalPages) page = totalPages;
      const rows = list.slice((page - 1) * pageSize, page * pageSize);
      const tbody = document.getElementById("toolRows");
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="11"><div class="empty-state"><div class="ico">🔍</div><div class="title">无匹配工具</div><div class="hint">请调整筛选条件后重试</div></div></td></tr>`;
        document.getElementById("pager").innerHTML = "";
        return;
      }
      tbody.innerHTML = rows.map(t => `
        <tr>
          <td><span class="link" data-detail="${t.id}">${t.name}</span></td>
          <td class="mono">${t.id}</td>
          <td>${t.scene}</td>
          <td><span class="badge-type ${t.type.toLowerCase()}">${t.type}</span></td>
          <td class="mono">${t.version}</td>
          <td><span class="tag ${t.status.cls}">${t.status.label}</span></td>
          <td>${t.creator}</td>
          <td>${t.calls30.toLocaleString()}</td>
          <td>${t.success}%</td>
          <td>${t.updated}</td>
          <td class="row-actions"><button class="btn text sm" data-detail="${t.id}">详情</button></td>
        </tr>`).join("");
      tbody.querySelectorAll("[data-detail]").forEach(el =>
        el.addEventListener("click", () => APP.go("tool/" + el.dataset.detail)));
      renderPager(list.length, totalPages);
    }

    function renderPager(total, totalPages) {
      let html = `<span class="total">共 ${total} 条</span>`;
      html += `<span class="pg ${page === 1 ? "disabled" : ""}" data-pg="prev">‹</span>`;
      for (let p = 1; p <= totalPages; p++) html += `<span class="pg ${p === page ? "active" : ""}" data-pg="${p}">${p}</span>`;
      html += `<span class="pg ${page === totalPages ? "disabled" : ""}" data-pg="next">›</span>`;
      const pager = document.getElementById("pager");
      pager.innerHTML = html;
      pager.querySelectorAll("[data-pg]").forEach(el => el.addEventListener("click", () => {
        const v = el.dataset.pg;
        if (v === "prev" && page > 1) page--;
        else if (v === "next" && page < totalPages) page++;
        else if (v !== "prev" && v !== "next") page = +v;
        renderTable();
      }));
    }

    // 筛选
    document.getElementById("queryBtn").addEventListener("click", () => {
      filters = {
        name: document.getElementById("f-name").value.trim(),
        id: document.getElementById("f-id").value.trim(),
        type: document.getElementById("f-type").value,
        scene: document.getElementById("f-scene").value,
        status: document.getElementById("f-status").value,
        creator: document.getElementById("f-creator").value
      };
      page = 1; renderTable();
    });
    document.getElementById("resetBtn").addEventListener("click", () => {
      ["f-name", "f-id", "f-type", "f-scene", "f-status", "f-creator"].forEach(id => document.getElementById(id).value = "");
      filters = { name: "", id: "", type: "", scene: "", status: "", creator: "" };
      page = 1; renderTable();
    });
    // 排序
    document.querySelectorAll("th.sortable").forEach(th => th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (sortKey === k) sortDir = sortDir === "asc" ? "desc" : "asc";
      else { sortKey = k; sortDir = "desc"; }
      renderTable();
    }));
    // 创建工具侧窗
    document.getElementById("createBtn").addEventListener("click", openCreateDrawer);

    renderTable();
  }
});

/* ---- 创建工具侧窗（TOOL-005/006/007）---- */
function openCreateDrawer() { openToolForm({ mode: "create" }); }

/* ---- 工具表单（创建 / 编辑基础信息 / 新增版本）三模式共用侧窗 ----
   mode: create | edit | newVersion
   - create：全部可编辑，自动生成 ID / v1.0.0
   - edit：编辑基础信息（名称/类型/场景/适用对象），不涉及版本
   - newVersion：表单同创建，但名称/类型/场景锁定，版本号自动递增 */
function openToolForm(opts) {
  const mode = opts.mode || "create";
  const t = opts.tool || null;
  const isEdit = mode === "edit";
  const isNewVer = mode === "newVersion";
  const lockBase = isNewVer; // 新增版本：名称/类型/场景锁定
  const titleMap = { create: "创建工具", edit: "编辑工具", newVersion: "新增版本" };

  const curName = t ? t.name : "";
  const curType = t ? t.type : "";
  const curScene = t ? t.scene : "";
  const curAud = t ? t.audience : "";
  const autoId = t ? t.id : ("TL-" + (2100 + Math.floor(Math.random() * 800)));
  const nextVer = t ? bumpVersion(t.version) : "v1.0.0";
  const showVer = mode === "create" || isNewVer;
  const showPkg = mode === "create" || isNewVer;
  const showIO = mode === "create" || isNewVer;

  const opt = (v, cur) => `<option ${v === cur ? "selected" : ""}>${v}</option>`;
  const disAttr = lockBase ? "disabled" : "";

  const body = `
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${showPkg ? `<div class="filter-item">
        <label class="req">工具包上传</label>
        <div style="border:1px dashed var(--color-border);border-radius:var(--radius);padding:22px;text-align:center;color:var(--color-text-tertiary);cursor:pointer;background:var(--color-fill);">
          点击或拖拽上传 Skill / CLI 产物包<div style="font-size:12px;margin-top:4px;">作为工具运行依据（.zip / .tar.gz）</div>
        </div>
      </div>` : ""}
      <div class="filter-item"><label class="req">工具名称</label>
        <input class="input" id="c-name" placeholder="请输入工具名称" value="${curName}" ${disAttr}>
        ${lockBase ? '<div class="field-tip">新增版本时工具名称不可修改</div>' : ""}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <div class="filter-item"><label class="req">工具类型</label>
          <select class="select" id="c-type" ${disAttr}><option value="">请选择</option>${opt("CLI", curType)}${opt("SKILL", curType)}</select>
          ${lockBase ? '<div class="field-tip">不可修改</div>' : ""}</div>
        <div class="filter-item"><label class="req">所属场景</label>
          <select class="select" id="c-scene" ${disAttr}><option value="">请选择</option>${MOCK.SCENES.map(s => opt(s, curScene)).join("")}</select>
          ${lockBase ? '<div class="field-tip">不可修改</div>' : ""}</div>
      </div>
      <div class="filter-item">
        <label class="req">适用对象</label>
        <div class="radio-row" id="c-audience">
          <label class="radio-item"><input type="radio" name="c-aud" value="对客" ${curAud === "对客" ? "checked" : ""}><span>对客</span></label>
          <label class="radio-item"><input type="radio" name="c-aud" value="对内" ${curAud === "对内" ? "checked" : ""}><span>对内</span></label>
        </div>
        <div class="field-tip">必填，默认不勾选；单选</div>
      </div>
      ${showVer ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <div class="filter-item"><label>工具 ID</label><input class="input" value="${autoId}" disabled><div class="field-tip">系统自动生成，不可手工填写</div></div>
        <div class="filter-item"><label>版本号</label><input class="input" value="${nextVer}" disabled><div class="field-tip">系统自动生成${isNewVer ? "，在当前最新版本上递增" : "，创建即迭代一个版本"}</div></div>
      </div>` : ""}
      ${showIO ? `<div class="filter-item"><label>输入规范</label>
        <textarea class="input" id="c-input" placeholder='定义输入参数，例如：\n{ "ip": "string(必填)", "product": "string(必填)" }'></textarea>
        <div class="field-tip">列出参数名、类型、是否必填与示例</div>
      </div>
      <div class="filter-item"><label>输出规范</label>
        <textarea class="input" id="c-output" placeholder='定义输出结构，例如：\n{ "status": "success|failed", "data": {}, "evidence": [] }'></textarea>
        <div class="field-tip">遵循统一返回结构（request_id / trace_id / status / data / evidence / error / task）</div>
      </div>` : ""}
      <div style="background:var(--color-primary-bg);border-radius:var(--radius);padding:10px 12px;font-size:12px;color:var(--color-text-secondary);">
        ${isEdit ? "仅修改工具基础信息，不涉及版本变更；保存后记录修改人。" : "创建/新增成功即迭代一个版本；版本可在详情页执行上架，上架后其余版本自动下架，且不影响工具本身运行。授权访问控制与调用统计自动集成。"}
      </div>
    </div>`;
  UI.drawer({
    title: titleMap[mode], width: 560, bodyHtml: body,
    onConfirm: (close) => {
      const name = document.getElementById("c-name").value.trim();
      const type = document.getElementById("c-type").value;
      const scene = document.getElementById("c-scene").value;
      const audEl = document.querySelector('input[name="c-aud"]:checked');
      const aud = audEl ? audEl.value : "";
      if (!name || !type || !scene) { APP.toast("请填写工具名称、类型和所属场景", "error"); return; }
      if (!aud) { APP.toast("请选择适用对象（对客 / 对内）", "error"); return; }
      close();
      if (isEdit && t) {
        t.name = name; t.type = type; t.scene = scene; t.audience = aud;
        t.modifier = "小明";
        APP.toast("工具「" + name + "」基础信息已保存", "info");
        APP.dispatch();
      } else if (isNewVer && t) {
        APP.toast("已为「" + name + "」新增版本 " + nextVer, "info");
        APP.dispatch();
      } else {
        APP.toast("工具「" + name + "」创建成功，已生成 " + type + " · " + autoId + " · v1.0.0", "info");
        APP.dispatch();
      }
    }
  });
}

// 版本号递增（演示）
function bumpVersion(v) {
  const m = /^v(\d+)\.(\d+)\.(\d+)$/.exec(v || "v1.0.0");
  if (!m) return "v1.0.0";
  return "v" + m[1] + "." + m[2] + "." + (parseInt(m[3], 10) + 1);
}
