/* ============ Bootstrap：所有模块加载后启动 Shell 与路由 ============
   依赖顺序：styles → data(mock) → shell(router) → components → pages/subpages → bootstrap
   页面/子页面通过各自文件内的 APP.register(...) 完成注册，本文件仅启动。 */
(function () {
  function boot() {
    if (!window.APP) { console.error("APP shell 未加载"); return; }
    APP.start();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
