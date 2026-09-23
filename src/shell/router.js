/* ============ Shell：路由 / 全局状态 / 导航（两级菜单）/ 反馈 ============ */
window.APP = (function () {
  // 一级菜单（分组）→ 二级菜单（页面）；无 emoji，图标用简短文字缩写
  const MENU = [
    {
      key: "agent", abbr: "AG", label: "Agent 管理", route: "agent",
      children: []
    },
    {
      key: "intel", abbr: "IN", label: "黑产情报管理", route: "intel",
      children: []
    },
    {
      key: "tool", abbr: "TM", label: "工具管理", defaultRoute: "overview",
      children: [
        { key: "overview", label: "工具概览", route: "overview" },
        { key: "catalog",  label: "工具目录", route: "catalog" },
        { key: "logs",     label: "调用日志", route: "logs" }
      ]
    }
  ];

  const routes = {};
  function register(name, def) { routes[name] = def; }

  let current = null;

  function parseHash() {
    const raw = (location.hash || "#/overview").replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    const params = {};
    if (qs) qs.split("&").forEach(kv => { const [k, v] = kv.split("="); params[k] = decodeURIComponent(v || ""); });
    return { name: parts[0] || "overview", args: parts.slice(1), params };
  }

  function go(route) { location.hash = "#/" + route; }

  // 记录展开的一级分组
  let expanded = { tool: true, agent: false, intel: false };

  function renderMenu(activeRoute, activeGroupKey) {
    const nav = document.getElementById("navMenu");
    nav.innerHTML = MENU.map(m => {
      const hasChildren = m.children && m.children.length;
      const isActiveGroup = m.key === activeGroupKey;
      const groupOpen = hasChildren && (expanded[m.key] || isActiveGroup);
      const groupCls = hasChildren
        ? `nav-group ${isActiveGroup ? "active-group" : ""}`
        : `nav-item ${isActiveGroup ? "active" : ""}`;
      let html = `<div class="${groupCls}" data-group="${m.key}" ${hasChildren ? "" : `data-route="${m.route}"`}>
          <span class="nav-ico">${m.abbr}</span><span class="nav-txt">${m.label}</span>
          ${hasChildren ? `<span class="nav-caret">${groupOpen ? "\u2303" : "\u2304"}</span>` : ""}
        </div>`;
      if (hasChildren && groupOpen) {
        html += `<div class="nav-sub">` + m.children.map(c =>
          `<div class="nav-item sub ${c.route === activeRoute ? "active" : ""}" data-route="${c.route}">
            <span class="nav-txt">${c.label}</span>
          </div>`).join("") + `</div>`;
      }
      return html;
    }).join("");

    // 一级分组：展开/收起或（无子项）直接跳转
    nav.querySelectorAll(".nav-group").forEach(el => el.addEventListener("click", () => {
      const k = el.dataset.group;
      expanded[k] = !expanded[k];
      renderMenu(activeRoute, activeGroupKey);
    }));
    nav.querySelectorAll(".nav-item[data-route]").forEach(el =>
      el.addEventListener("click", (e) => { e.stopPropagation(); go(el.dataset.route); }));
  }

  function renderCrumbs(crumbs) {
    const bc = document.getElementById("breadcrumb");
    bc.innerHTML = crumbs.map((c, i) => {
      const sep = i > 0 ? '<span class="sep">/</span>' : "";
      if (c.route) return `${sep}<span class="crumb link" data-route="${c.route}">${c.label}</span>`;
      return `${sep}<span class="crumb ${i === crumbs.length - 1 ? "current" : ""}">${c.label}</span>`;
    }).join("");
    bc.querySelectorAll(".crumb.link").forEach(el =>
      el.addEventListener("click", () => go(el.dataset.route)));
  }

  // 由路由名反查所属一级分组
  function groupOf(routeName) {
    const def = routes[routeName];
    const pm = def && def.parentMenu ? def.parentMenu : routeName;
    for (const m of MENU) {
      if (m.key === pm) return m.key;
      if (m.children && m.children.some(c => c.route === pm)) return m.key;
    }
    return null;
  }

  function dispatch() {
    const { name, args, params } = parseHash();
    const def = routes[name];
    const root = document.getElementById("pageRoot");
    if (!def) {
      renderMenu(null, null);
      renderCrumbs([{ label: "未知页面" }]);
      root.innerHTML = `<div class="empty-state">
        <div class="ico">—</div>
        <div class="title">页面不存在</div>
        <div class="hint">路由 “#/${name}” 未注册，<a href="#/overview">返回工具概览</a></div>
      </div>`;
      return;
    }
    current = { name, args, params };
    const pm = def.parentMenu || name;
    renderMenu(pm, groupOf(name));
    root.scrollTop = 0;
    root.innerHTML = "";
    const crumbs = typeof def.crumbs === "function" ? def.crumbs(args, params) : (def.crumbs || [{ label: def.title }]);
    renderCrumbs(crumbs);
    def.render(root, args, params);
  }

  function toast(msg, type) {
    const host = document.getElementById("toastHost");
    const el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; }, 2200);
    setTimeout(() => el.remove(), 2600);
  }

  function initShell() {
    const sb = document.getElementById("sidebar");
    document.getElementById("collapseBtn").addEventListener("click", () => {
      sb.classList.toggle("collapsed");
      document.getElementById("collapseBtn").textContent = sb.classList.contains("collapsed") ? "»" : "«";
    });
    window.addEventListener("hashchange", dispatch);
  }

  function start() { initShell(); dispatch(); }

  return { register, go, dispatch, toast, start, parseHash, MENU };
})();

/* ---- 一级菜单占位页：Agent 管理 / 黑产情报管理（空态：参考生产环境）---- */
APP.register("agent", {
  parentMenu: "agent",
  crumbs: [{ label: "Agent 管理" }],
  render(root) {
    root.innerHTML = `
      <div class="page-title-row"><div class="page-title">Agent 管理</div></div>
      <div class="card"><div class="empty-state">
        <div class="ico">—</div>
        <div class="title">参考生产环境</div>
        <div class="hint">该模块在生产环境中呈现，本原型不展开。</div>
      </div></div>`;
  }
});
APP.register("intel", {
  parentMenu: "intel",
  crumbs: [{ label: "黑产情报管理" }],
  render(root) {
    root.innerHTML = `
      <div class="page-title-row"><div class="page-title">黑产情报管理</div></div>
      <div class="card"><div class="empty-state">
        <div class="ico">—</div>
        <div class="title">参考生产环境</div>
        <div class="hint">该模块在生产环境中呈现，本原型不展开。</div>
      </div></div>`;
  }
});
