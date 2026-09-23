/* ============ 覆盖层：Drawer（侧窗）/ Modal / 确认层 ============ */
window.UI = window.UI || {};

// 侧窗（创建工具等）
UI.drawer = function ({ title, bodyHtml, width = 520, footerHtml, onMount, onConfirm }) {
  const mask = document.createElement("div");
  mask.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:100;animation:fadeIn .2s;";
  const drawer = document.createElement("div");
  drawer.style.cssText = `position:fixed;top:0;right:0;bottom:0;width:${width}px;max-width:92vw;background:#fff;z-index:101;box-shadow:var(--shadow-lg);display:flex;flex-direction:column;animation:slideIn .22s ease;`;
  drawer.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--color-border-light);">
      <h3 style="margin:0;font-size:16px;font-weight:600;">${title}</h3>
      <span style="cursor:pointer;font-size:20px;color:var(--color-text-tertiary);" data-close>×</span>
    </div>
    <div style="flex:1;overflow-y:auto;padding:20px;">${bodyHtml}</div>
    <div style="padding:12px 20px;border-top:1px solid var(--color-border-light);display:flex;justify-content:flex-end;gap:10px;">
      ${footerHtml || '<button class="btn" data-close>取消</button><button class="btn primary" data-confirm>确定</button>'}
    </div>`;
  document.body.appendChild(mask);
  document.body.appendChild(drawer);
  const close = () => { mask.remove(); drawer.remove(); };
  mask.addEventListener("click", close);
  drawer.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", close));
  const confirmBtn = drawer.querySelector("[data-confirm]");
  if (confirmBtn && onConfirm) confirmBtn.addEventListener("click", () => onConfirm(close, drawer));
  if (onMount) onMount(drawer, close);
  return close;
};

// 确认弹窗
UI.confirm = function ({ title, content, okText = "确定", danger, onOk }) {
  const mask = document.createElement("div");
  mask.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:110;display:grid;place-items:center;animation:fadeIn .18s;";
  const box = document.createElement("div");
  box.style.cssText = "width:400px;max-width:90vw;background:#fff;border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);overflow:hidden;";
  box.innerHTML = `
    <div style="padding:18px 22px 8px;font-size:16px;font-weight:600;">${title}</div>
    <div style="padding:0 22px 18px;color:var(--color-text-secondary);font-size:14px;">${content}</div>
    <div style="padding:12px 22px;background:var(--color-fill);display:flex;justify-content:flex-end;gap:10px;">
      <button class="btn" data-close>取消</button>
      <button class="btn ${danger ? "" : "primary"}" data-ok ${danger ? 'style="background:var(--color-error);border-color:var(--color-error);color:#fff;"' : ""}>${okText}</button>
    </div>`;
  mask.appendChild(box);
  document.body.appendChild(mask);
  const close = () => mask.remove();
  box.querySelector("[data-close]").addEventListener("click", close);
  mask.addEventListener("click", e => { if (e.target === mask) close(); });
  box.querySelector("[data-ok]").addEventListener("click", () => { close(); onOk && onOk(); });
};

// 贴近组件的浮窗（Popover）：用于日期/时长等少量内容选择
UI.popover = function ({ anchor, bodyHtml, width = 280, onMount, onConfirm, confirmText = "确定", cancelText = "取消" }) {
  // 点击外部关闭的遮罩（透明）
  const mask = document.createElement("div");
  mask.style.cssText = "position:fixed;inset:0;z-index:120;background:transparent;";
  const pop = document.createElement("div");
  pop.style.cssText = `position:fixed;z-index:121;width:${width}px;max-width:92vw;background:#fff;border:1px solid var(--color-border-light);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);padding:14px;animation:popIn .14s ease;`;
  pop.innerHTML = `<div>${bodyHtml}</div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
      <button class="btn sm" data-close>${cancelText}</button>
      <button class="btn primary sm" data-confirm>${confirmText}</button>
    </div>`;
  document.body.appendChild(mask);
  document.body.appendChild(pop);
  // 定位到锚点下方（不足时上翻，右对齐避免超出）
  const r = anchor.getBoundingClientRect();
  const pr = pop.getBoundingClientRect();
  let top = r.bottom + 6;
  if (top + pr.height > window.innerHeight - 8) top = Math.max(8, r.top - pr.height - 6);
  let left = r.right - pr.width;
  if (left < 8) left = 8;
  pop.style.top = top + "px";
  pop.style.left = left + "px";
  const close = () => { mask.remove(); pop.remove(); };
  mask.addEventListener("click", close);
  pop.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", close));
  const cb = pop.querySelector("[data-confirm]");
  if (cb && onConfirm) cb.addEventListener("click", () => onConfirm(close, pop));
  if (onMount) onMount(pop, close);
  return close;
};

// 注入动画
(function () {
  const s = document.createElement("style");
  s.textContent = "@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(30px);opacity:.6}to{transform:none;opacity:1}}@keyframes popIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}";
  document.head.appendChild(s);
})();
