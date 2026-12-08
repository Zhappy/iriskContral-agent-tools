/* 页面内容层：概览 / CLI 工具 / 调用日志 —— 与框架骨架解耦 */
(function () {
  const M = () => window.MOCK;
  const esc = s => UI.esc(s == null ? '' : s);
  const icon = (n, s) => UI.icon(n, s);
  const COLORS = ['primary', 'info', 'violet', 'warning', 'muted', 'success'];
  const fmtNum = n => Number(n || 0).toLocaleString('zh-CN');
  const pct = (n, total) => total ? +((n / total) * 100).toFixed(1) : 0;
  const skillList = arr => (arr || []).map(id => M().skillName(id)).join(' / ');

  /* ---------- 通用片段 ---------- */
  function head(title, desc, actions) {
    return `<div class="page-head">
      <div class="page-head-l">
        <h1 class="page-title">${title}</h1>
        ${desc ? `<p class="page-sub">${desc}</p>` : ''}
      </div>
      <div class="page-actions">${actions || ''}</div>
    </div>`;
  }
  function kpiCard(k, span) {
    const good = k.good ? 'good' : 'bad';
    const arrow = k.dir === 'up' ? '↑' : '↓';
    return `<div class="card kpi" data-span="${span || 3}" data-widget="kpi">
      <div class="kpi-top"><span class="kpi-label">${k.label}</span>
        <button class="icon-btn sm" data-kpi-help="${esc(k.label)}" title="查看口径">${icon('help', 15)}</button></div>
      <div class="kpi-val">${k.value}${k.unit ? `<span class="kpi-unit">${k.unit}</span>` : ''}</div>
      <div class="kpi-foot">
        <span class="delta ${good}">${arrow} ${k.delta}<em>较上周</em></span>
        <div class="kpi-spark" data-spark></div>
      </div>
    </div>`;
  }
  function table(heads, rows, opts) {
    return `<div class="table-wrap"><table class="table ${opts && opts.cls ? opts.cls : ''}">
      <thead><tr>${heads.map(h => `<th${h.w ? ` style="width:${h.w}"` : ''}>${h.text}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>
      ${(opts && opts.foot) || ''}`;
  }
  function foot(total) {
    return `<div class="table-foot"><span class="muted">共 ${total} 条记录</span>
      <div class="pager"><button class="pg" disabled>${icon('chevron-left', 14)}</button>
      <button class="pg on">1</button><button class="pg">2</button><button class="pg">3</button>
      <button class="pg">${icon('chevron-right', 14)}</button></div></div>`;
  }
  function loading(btn, done, ms) {
    if (!btn || btn._loading) return;
    btn._loading = true;
    const old = btn.innerHTML;
    btn.classList.add('is-loading');
    btn.innerHTML = `<span class="spin"></span>${btn.dataset.loadingText || '加载中'}`;
    setTimeout(() => {
      btn._loading = false;
      btn.classList.remove('is-loading');
      btn.innerHTML = old;
      done && done();
    }, ms == null ? 700 : ms);
  }

  /* =========================================================
     概览：全部口径均为 CLI 调用
     ========================================================= */
  function overview() {
    const o = M().overview;
    const kpis = o.kpis.map(k => kpiCard(k)).join('');
    const recent = M().logs.slice(0, 8).map(l => `<tr data-call="${l.id}">
      <td class="mono">${l.id}</td>
      <td>${l.time}</td>
      <td>${l.cli}</td>
      <td>${l.ver}</td>
      <td class="mono">${l.cmd}</td>
      <td>${l.plat}</td>
      <td>${l.fail ? UI.statusTag('失败') + `<div class="row-sub">${esc(l.reason)}</div>` : UI.statusTag('成功')}</td>
      <td class="num">${l.cost}ms</td>
    </tr>`).join('');

    return `${head('概览', '实时掌握 CLI 调用、失败与耗时情况', `
        <button class="btn" data-act="replay">${icon('refresh', 15)} 重新加载</button>
        <button class="btn" data-act="export">${icon('download', 15)} 导出日报</button>`)}
      <div class="content">
        ${kpis}
        <div class="card" data-span="8">
          <div class="card-head">
            <div><div class="card-title">调用趋势</div><div class="card-sub" id="trend-sub">近 7 天 · CLI 调用次数 / 失败调用</div></div>
            <div class="card-tools">
              <div class="seg" data-range>
                <button class="on" data-r="7">7 天</button><button data-r="30">30 天</button><button data-r="90">90 天</button>
              </div>
              <div class="pop-wrap">
                <button class="btn small" data-demo-toggle>${icon('more', 14)} 演示态 ${icon('chevron', 12)}</button>
                <div class="pop">
                  <button data-demo="normal">正常数据</button>
                  <button data-demo="empty">空数据</button>
                  <button data-demo="error">统计失败</button>
                </div>
              </div>
            </div>
          </div>
          <div class="card-body"><div id="trend-chart" class="chart-host"></div></div>
        </div>
        <div class="card" data-span="4">
          <div class="card-head"><div><div class="card-title">来源平台分布</div><div class="card-sub">近 30 天 · 按 CLI 调用来源</div></div></div>
          <div class="card-body"><div id="platform-donut" class="chart-host"></div></div>
        </div>
        <div class="card" data-span="4">
          <div class="card-head"><div><div class="card-title">失败原因 TOP5</div><div class="card-sub">近 24 小时</div></div>
            <div class="card-tools"><button class="link" data-goto-logs-fail>查看失败调用 ${icon('chevron-right', 13)}</button></div></div>
          <div class="card-body"><div id="fail-bars"></div></div>
        </div>
        <div class="card" data-span="4">
          <div class="card-head"><div><div class="card-title">版本调用占比</div><div class="card-sub">近 30 天 · 按 CLI 版本</div></div>
            <div class="card-tools"><button class="link" data-goto-cli>版本明细 ${icon('chevron-right', 13)}</button></div></div>
          <div class="card-body"><div id="version-donut" class="chart-host"></div></div>
        </div>
        <div class="card" data-span="4">
          <div class="card-head"><div><div class="card-title">平均耗时 TOP4</div><div class="card-sub">近 30 天 · 按 CLI 版本</div></div></div>
          <div class="card-body"><div id="slow-bars"></div></div>
        </div>
        <div class="card" data-span="12">
          <div class="card-head"><div><div class="card-title">最近调用</div><div class="card-sub">最近 8 次 CLI 调用，点击查看详情</div></div>
            <div class="card-tools"><button class="link" data-goto-logs>全部调用 ${icon('chevron-right', 13)}</button></div></div>
          <div class="card-body flush">${table([
            { text: '调用 ID' }, { text: '时间', w: '150px' }, { text: 'CLI', w: '110px' }, { text: '版本', w: '80px' },
            { text: '命令' }, { text: '来源平台', w: '110px' }, { text: '结果', w: '110px' }, { text: '耗时', w: '80px' }
          ], recent, { foot: foot(M().logs.length) })}</div>
        </div>
      </div>`;
  }

  function mountOverview(root) {
    const o = M().overview;
    o.kpis.forEach((k, i) => {
      const host = root.querySelectorAll('[data-spark]')[i];
      if (host) Charts.spark(host, k.spark, k.good ? 'success' : (i === 1 ? 'primary' : 'danger'));
    });

    const chartHost = root.querySelector('#trend-chart');
    function drawTrend(range) {
      const r = o.ranges[range];
      chartHost.innerHTML = '';
      Charts.line(chartHost, {
        height: 252,
        labels: r.labels,
        series: [
          { name: 'CLI 调用次数', unit: '万', color: 'primary', data: r.values },
          { name: '失败调用', unit: '千', color: 'danger', data: r.fails }
        ]
      });
    }
    drawTrend('7');
    root.querySelectorAll('[data-range] button').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('[data-range] button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      const r = b.dataset.r;
      root.querySelector('#trend-sub').textContent = `近 ${r} 天 · CLI 调用次数 / 失败调用`;
      loading(b, () => drawTrend(r), 420);
    }));

    Charts.donut(root.querySelector('#platform-donut'), {
      data: o.platforms, centerValue: '100%', centerLabel: 'CLI 调用', size: 156, thickness: 16
    });

    Charts.hbars(root.querySelector('#fail-bars'), {
      data: o.failures, unit: ' 次', fmt: v => v.toLocaleString(),
      onclick: () => { location.href = document.body.dataset.logsHref + '?status=fail'; }
    });

    const vTotal = o.versionShare.reduce((a, b) => a + b.value, 0);
    Charts.donut(root.querySelector('#version-donut'), {
      data: o.versionShare.map(d => ({ name: d.name, value: pct(d.value, vTotal), color: d.color })),
      centerValue: '12.8万', centerLabel: '近 30 天', size: 156, thickness: 16
    });

    Charts.hbars(root.querySelector('#slow-bars'), {
      data: o.slow, unit: 'ms', fmt: v => v,
      onclick: () => { location.href = 'views/cli.html'; }
    });

    const demoWrap = root.querySelector('.pop-wrap');
    root.querySelector('[data-demo-toggle]').addEventListener('click', e => {
      e.stopPropagation(); demoWrap.classList.toggle('open');
    });
    document.addEventListener('click', () => demoWrap.classList.remove('open'));
    root.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => {
      demoWrap.classList.remove('open');
      const mode = b.dataset.demo;
      const err = () => {
        let el = root.querySelector('.trend-error');
        if (!el) { el = UI.el('<div class="trend-error"></div>'); chartHost.parentNode.appendChild(el); }
        return el;
      };
      if (mode === 'normal') {
        chartHost.style.display = '';
        const e = root.querySelector('.trend-error'); if (e) e.remove();
        drawTrend(root.querySelector('[data-range] .on').dataset.r);
        UI.toast('已恢复实时数据', 'success');
      } else if (mode === 'empty') {
        chartHost.style.display = 'none';
        err().innerHTML = UI.empty('暂无趋势数据', '当前时间范围内没有 CLI 调用记录', '<button class="btn small primary" data-demo="normal">重新查询</button>');
      } else {
        chartHost.style.display = 'none';
        err().innerHTML = UI.errorState('趋势统计失败', '数据服务返回 503，请稍后重试（演示态）', true);
        err().querySelector('[data-retry]').addEventListener('click', e => {
          loading(e.currentTarget, () => {
            err().remove(); chartHost.style.display = '';
            drawTrend('7'); UI.toast('重试成功，数据已恢复', 'success');
          }, 900);
        });
      }
    }));

    root.querySelectorAll('[data-kpi-help]').forEach(b => b.addEventListener('click', () => {
      UI.modal({
        title: '指标口径', width: 520, kicker: '数据说明',
        body: `<div class="md">${UI.md('## ' + b.dataset.kpiHelp + '\n统计窗口为自然日 00:00–24:00（UTC+8），按 CLI 调用完成时间归因，仅统计 CLI 调用，按调用完成时间归因。\n- CLI 调用总次数：成功 + 失败的去重调用数\n- 成功率：成功数 / CLI 调用总数\n- 失败调用：业务错误码 + 超时 + 上游异常\n- 平均耗时：服务端处理耗时 duration_ms，由统一过滤器采集，不含 CLI 进程启动 / 退出耗时\n## 更新频率\n每 5 分钟增量汇总，小时级数据 T+1 校准。')}</div>`
      });
    }));

    root.querySelectorAll('[data-act="replay"]').forEach(b => b.addEventListener('click', () => UI.replayBoot()));
    root.querySelectorAll('[data-act="export"]').forEach(b => b.addEventListener('click', () => {
      loading(b, () => UI.csv([
        ['指标', '数值', '环比'],
        ['CLI 调用总次数', '128,430', '+12.4%'], ['调用成功率', '98.6%', '-0.3%'],
        ['失败调用', '1,798', '+8.1%'], ['平均耗时', '412ms', '+23ms']
      ], 'cli_overview_20261126.csv'), 600);
    }));
    root.querySelectorAll('[data-goto-logs]').forEach(b => b.addEventListener('click', () => { location.href = document.body.dataset.logsHref; }));
    root.querySelectorAll('[data-goto-logs-fail]').forEach(b => b.addEventListener('click', () => { location.href = document.body.dataset.logsHref + '?status=fail'; }));
    root.querySelectorAll('[data-goto-cli]').forEach(b => b.addEventListener('click', () => { location.href = 'views/cli.html'; }));
    root.querySelectorAll('tr[data-call]').forEach(tr => tr.addEventListener('click', () => openLogDrawer(tr.dataset.call)));
  }

  /* =========================================================
     CLI 工具：版本管理（SKILL 随版本走）
     ========================================================= */
  function cli() {
    return `${head('CLI 工具', '版本由技术侧后台上传发布，平台仅做展示与调用观测；多个版本同时在线', `
      <button class="btn" data-act="replay">${icon('refresh', 15)} 刷新</button>
      <button class="btn" data-goto-logs>${icon('list', 15)} 调用日志</button>`)}
      <div class="content">
        <div class="card" data-span="12" style="padding:0">
          <div class="tabs" data-tabs="cli">
            <button class="tab on" data-t="customer">对客 CLI <span class="tab-n">${M().versions.customer.items.length}</span></button>
            <button class="tab" data-t="internal">对内 CLI <span class="tab-n">${M().versions.internal.items.length}</span></button>
          </div>
        </div>
        <div class="content" id="cli-panel" data-span="12" style="gap:var(--gap)"></div>
      </div>`;
  }

  function cliPanel(key) {
    const v = M().versions[key];
    const totalCalls = v.items.reduce((a, b) => a + b.calls, 0);
    const totalFails = v.items.reduce((a, b) => a + b.fails, 0);
    const rate = totalCalls ? ((totalCalls - totalFails) / totalCalls * 100).toFixed(1) : '—';
    const donutData = v.items.filter(i => i.calls > 0).map((i, idx) => ({
      name: `${v.name} ${i.ver}`, value: pct(i.calls, totalCalls), color: COLORS[idx % COLORS.length]
    }));
    const latest = v.items[0];

    const statRows = v.items.filter(i => i.calls > 0).map(i => {
      const ok = i.calls ? ((i.calls - i.fails) / i.calls * 100).toFixed(1) : '—';
      return `<tr data-ver="${i.ver}">
        <td>${i.ver}</td>
        <td class="num">${fmtNum(i.calls)}</td>
        <td class="num">${pct(i.calls, totalCalls)}%</td>
        <td class="num">${ok}%</td>
        <td class="num">${fmtNum(i.fails)}</td>
        <td class="num">${i.avg}ms</td>
      </tr>`;
    }).join('');

    const rows = v.items.map(i => `<tr data-ver="${i.ver}">
      <td>${i.ver}</td>
      <td>${UI.statusTag('在线')}</td>
      <td>${skillList(i.skills)}</td>
      <td>${esc(i.note)}</td>
      <td>${i.online}</td>
      <td class="num">${fmtNum(i.calls)}</td>
      <td class="num"><button class="btn small" data-detail="${i.ver}">详情</button></td>
    </tr>`).join('');

    return `
      <div class="card" data-span="12">
        <div class="banner">
          <div class="banner-ico">${icon('terminal', 18)}</div>
          <div class="banner-b">
            <div class="banner-t">${v.title} · ${v.name}
              ${UI.statusTag('多版本在线')}
              <span class="chip blue">在线版本 ${v.items.length} 个</span>
            </div>
            <div class="banner-d">${esc(v.desc)}</div>
            <div class="banner-m">
              <span>最新上线 ${latest.ver} · ${latest.online}</span>
              <span>共 ${v.items.reduce((a, b) => a + b.skills.length, 0)} 个 SKILL · ${v.items.reduce((a, b) => a + b.commands.length, 0)} 个命令</span>
              <span>近 30 天调用 ${fmtNum(totalCalls)} 次</span>
              <span>成功率 ${rate}%</span>
            </div>
          </div>
          <div class="banner-a">
            <span class="chip">${icon('server', 13)} 版本发布已收敛至技术后台</span>
            <button class="btn" data-detail="${latest.ver}">查看最新版本</button>
          </div>
        </div>
      </div>

      <div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">版本调用分布</div><div class="card-sub">近 30 天 · 多版本同时在线，点击版本查看详情</div></div></div>
        <div class="stat-two">
          <div id="ver-donut" class="chart-host" style="min-height:220px"></div>
          <div>${table([
            { text: '版本' }, { text: '调用次数', w: '100px' }, { text: '占比', w: '80px' },
            { text: '成功率', w: '80px' }, { text: '失败', w: '80px' }, { text: '平均耗时', w: '90px' }
          ], statRows)}</div>
        </div>
      </div>

      <div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">版本记录</div><div class="card-sub">版本由技术同学在后台上传发布，平台不提供新建 / 上传 / 发布 / 下架操作</div></div>
          <div class="card-tools"><span class="muted">在线 ${v.items.length} 个版本</span></div></div>
        <div class="card-body flush">${table([
          { text: '版本', w: '110px' }, { text: '状态', w: '80px' }, { text: '包含 SKILL' },
          { text: '变更说明' }, { text: '上线时间', w: '150px' }, { text: '近 30 天调用', w: '110px' }, { text: '操作', w: '80px' }
        ], rows, { foot: foot(v.items.length) })}</div>
      </div>`;
  }

  function mountCli(root) {
    let key = 'customer';
    root.querySelectorAll('[data-tabs="cli"] .tab').forEach(t => t.addEventListener('click', () => {
      root.querySelectorAll('[data-tabs="cli"] .tab').forEach(x => x.classList.remove('on'));
      t.classList.add('on');
      key = t.dataset.t;
      loading(t, () => {
        root.querySelector('#cli-panel').innerHTML = cliPanel(key);
        mountCliPanel(root, key);
      }, 360);
    }));
    root.querySelector('#cli-panel').innerHTML = cliPanel(key);
    mountCliPanel(root, key);
    root.querySelectorAll('[data-act="replay"]').forEach(b => b.addEventListener('click', () => UI.replayBoot()));
    root.querySelectorAll('[data-goto-logs]').forEach(b => b.addEventListener('click', () => { location.href = document.body.dataset.logsHref; }));
  }

  function mountCliPanel(root, key) {
    const v = M().versions[key];
    const panel = root.querySelector('#cli-panel');
    const totalCalls = v.items.reduce((a, b) => a + b.calls, 0);
    const data = v.items.filter(i => i.calls > 0).map((i, idx) => ({
      name: `${v.name} ${i.ver}`, value: pct(i.calls, totalCalls), color: COLORS[idx % COLORS.length]
    }));
    if (data.length) Charts.donut(panel.querySelector('#ver-donut'), {
      data, centerValue: fmtNum(totalCalls), centerLabel: '近 30 天调用', size: 156, thickness: 16
    });
    else panel.querySelector('#ver-donut').innerHTML = UI.empty('暂无调用数据', '当前版本尚未产生调用');

    const open = ver => {
      const item = v.items.find(i => i.ver === ver);
      if (item) openVersionDrawer(item, key);
    };
    panel.querySelectorAll('tr[data-ver]').forEach(tr => tr.addEventListener('click', () => open(tr.dataset.ver)));
    panel.querySelectorAll('[data-detail]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); open(b.dataset.detail);
    }));
  }

  function openVersionDrawer(item, key) {
    const v = M().versions[key];
    const skillRows = item.skills.map(id => {
      const s = M().skills[id];
      return `<tr><td><b>${s.name}</b><div class="row-sub">${esc(s.scene)}</div></td>
        <td class="num"><button class="btn small" data-skill="${id}">查看 skill.md</button></td></tr>`;
    }).join('');
    const ok = item.calls ? ((item.calls - item.fails) / item.calls * 100).toFixed(1) + '%' : '—';

    const drawer = UI.drawer({
      kicker: v.title, title: `${v.name} ${item.ver}`, width: 660,
      body: `<div class="dw-sec">
          <div class="dw-status">${UI.statusTag('在线')}
            <span class="chip">包含 ${item.skills.length} 个 SKILL · ${item.commands.length} 个命令</span>
            <span class="chip blue">技术侧后台上传</span>
          </div>
          <div class="kv">
            <div><span>版本号</span><b>${item.ver}</b></div>
            <div><span>状态</span><b>在线（多版本并行）</b></div>
            <div><span>上线时间</span><b>${item.online}</b></div>
            <div><span>近 30 天调用</span><b>${fmtNum(item.calls)}</b></div>
            <div><span>成功率</span><b>${ok}</b></div>
            <div><span>平均耗时</span><b>${item.avg}ms</b></div>
          </div>
          <div class="dw-h pkg-h">包体信息<span class="dw-sub">由技术后台解析</span></div>
          <div class="kv">
            <div><span>包体文件</span><b class="mono">${esc(item.pkg.file)}</b></div>
            <div><span>包体大小</span><b>${item.pkg.size}</b></div>
            <div><span>校验和</span><b class="mono">${esc(item.pkg.sha)}</b></div>
            <div><span>构建时间</span><b>${item.pkg.built}</b></div>
          </div>
          <p class="dw-note">${icon('server', 13)} 版本由技术同学在后台上传发布，平台仅展示版本信息与调用情况，不支持在此新建、发布或下架版本。</p>
        </div>
        <div class="dw-sec"><div class="dw-h">变更说明</div><p class="dw-p">${esc(item.note)}</p></div>
        <div class="dw-sec"><div class="dw-h">CLI 命令（${item.commands.length}）<span class="dw-sub">由包体解析</span></div>
          ${table([
            { text: '命令' }, { text: '参数' }, { text: '说明' }
          ], item.commands.map(c => `<tr>
            <td class="mono nw"><b>${c.cmd}</b></td>
            <td class="mono row-sub">${esc(c.args || '—')}</td>
            <td>${esc(c.desc)}</td>
          </tr>`).join(''))}
        </div>
        <div class="dw-sec"><div class="dw-h">包含的 SKILL（${item.skills.length}）<span class="dw-sub">由包体解析</span></div>
          ${table([{ text: 'SKILL' }, { text: '操作', w: '120px' }], skillRows)}
        </div>`,
      footer: `<button class="btn" data-close>关闭</button>`,
      onMount: el => {
        el.querySelectorAll('[data-skill]').forEach(b => b.addEventListener('click', () => {
          const s = M().skills[b.dataset.skill];
          UI.modal({
            title: `${s.name} · skill.md`, width: 620, kicker: 'SKILL 说明',
            body: `<div class="md">${UI.md(s.md)}</div>`,
            footer: `<button class="btn" data-close>关闭</button>`
          });
        }));
      }
    });
  }

  /* =========================================================
     调用日志
     ========================================================= */
  function logs() {
    return `${head('调用日志', '服务端统一采集 CLI 调用明细；结果、耗时与失败原因由服务端判定', `
      <button class="btn" data-act="export">${icon('download', 15)} 导出 CSV</button>
      <button class="btn" data-act="replay">${icon('refresh', 15)} 刷新</button>`)}
      <div class="content">
        <div class="card" data-span="12">
          <div class="filter-bar">
            <select id="f-time">
              <option value="1h">近 1 小时</option>
              <option value="24h" selected>近 24 小时</option>
              <option value="7d">近 7 天</option>
              <option value="30d">近 30 天</option>
            </select>
            <select id="f-cli">
              <option value="">全部 CLI</option>
              <option value="risk-cli">risk-cli（对客）</option>
              <option value="risk-cli-int">risk-cli-int（对内）</option>
            </select>
            <select id="f-ver"><option value="">全部版本</option></select>
            <select id="f-cmd"><option value="">全部命令</option></select>
            <select id="f-plat">
              <option value="">全部平台</option>
              <option>openclaw</option><option>Codex</option><option>易盾官网</option><option>其他</option>
            </select>
            <select id="f-status">
              <option value="">全部结果</option><option value="ok">成功</option><option value="fail">失败</option>
            </select>
            <select id="f-reason"><option value="">全部失败原因</option></select>
            <label class="field inline">${icon('search', 15)}<input id="f-q" placeholder="调用 ID / 会话 ID / 调用方"></label>
            <button class="btn primary" id="f-go" data-loading-text="查询中…">${icon('filter', 15)} 查询</button>
            <button class="btn" id="f-reset">重置</button>
            <div class="filter-spacer"></div><span class="muted" id="f-count"></span>
          </div>
          <div class="filter-note">${icon('info', 13)} 明细保留 90 天，单次最多查询 30 天；导出单次上限 1000 条。来源平台 / 会话 / 轮次由 CLI 读取宿主环境变量后随请求头上报，会话 ID 为空属常态，显示「未识别」。</div>
          <div class="stat-grid" id="log-stats"></div>
          <div class="card-body flush" id="log-table"></div>
        </div>
      </div>`;
  }

  function fillVersions(root, cliVal) {
    const sel = root.querySelector('#f-ver');
    const cur = sel.value;
    sel.innerHTML = '<option value="">全部版本</option>';
    const set = new Set();
    M().logs.forEach(l => { if (!cliVal || l.cli === cliVal) set.add(l.ver); });
    [...set].sort().reverse().forEach(v => sel.insertAdjacentHTML('beforeend', `<option value="${v}">${v}</option>`));
    sel.value = [...set].includes(cur) ? cur : '';
    const cmdSel = root.querySelector('#f-cmd'); if (cmdSel) {
      const cmds = new Set(); M().logs.forEach(l => { if (!cliVal || l.cli === cliVal) cmds.add(l.cmd); });
      const cv = cmdSel.value;
      cmdSel.innerHTML = '<option value="">全部命令</option>' + [...cmds].sort().map(c => `<option>${c}</option>`).join('');
      cmdSel.value = [...cmds].includes(cv) ? cv : '';
    }
    const rsnSel = root.querySelector('#f-reason'); if (rsnSel) {
      const rs = new Set(); M().logs.forEach(l => { if (l.reason) rs.add(l.reason); });
      const rv = rsnSel.value;
      rsnSel.innerHTML = '<option value="">全部失败原因</option>' + [...rs].sort().map(r => `<option value="${r}">${M().failReason[r] || r}</option>`).join('');
      rsnSel.value = [...rs].includes(rv) ? rv : '';
    }
  }

  function filteredLogs(root) {
    const val = id => (root.querySelector(id) || {}).value || '';
    const time = val('#f-time'), cli = val('#f-cli'), ver = val('#f-ver'), cmd = val('#f-cmd');
    const plat = val('#f-plat'), st = val('#f-status'), reason = val('#f-reason');
    const q = val('#f-q').trim().toLowerCase();
    const span = { '1h': 3600e3, '24h': 24 * 3600e3, '7d': 7 * 86400e3, '30d': 30 * 86400e3 }[time];
    const end = new Date(2026, 10, 26, 12, 0).getTime();
    return M().logs.filter(l => {
      if (new Date(l.time.replace(' ', 'T')).getTime() < end - span) return false;
      if (cli && l.cli !== cli) return false;
      if (ver && l.ver !== ver) return false;
      if (cmd && l.cmd !== cmd) return false;
      if (plat && l.plat !== plat) return false;
      if (reason && l.reason !== reason) return false;
      if (st === 'ok' && l.fail) return false;
      if (st === 'fail' && !l.fail) return false;
      if (q) {
        const hay = [l.id, l.cli, l.ver, l.cmd, l.plat, l.raw, l.session, l.turn, l.caller, l.op, l.customer].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderLogs(root, list) {
    const stats = root.querySelector('#log-stats');
    const total = list.length;
    const fail = list.filter(l => l.fail).length;
    const ok = total - fail;
    const avg = total ? Math.round(list.reduce((a, b) => a + b.cost, 0) / total) : 0;
    stats.innerHTML = `
      <div class="card mini"><div class="mini-k"><span>总调用</span><b>${fmtNum(total)}</b><small>次</small></div></div>
      <div class="card mini"><div class="mini-k"><span>成功调用</span><b>${fmtNum(ok)}</b><em class="good">${total ? (ok / total * 100).toFixed(1) : 0}%</em></div></div>
      <div class="card mini"><div class="mini-k"><span>失败调用</span><b class="danger">${fmtNum(fail)}</b><em class="bad">${total ? (fail / total * 100).toFixed(1) : 0}%</em></div></div>
      <div class="card mini"><div class="mini-k"><span>平均耗时</span><b>${avg}</b><small>ms</small></div></div>`;
    root.querySelector('#f-count').textContent = `共 ${total} 条`;

    const host = root.querySelector('#log-table');
    if (!total) {
      host.innerHTML = UI.empty('没有匹配的调用记录', '调整筛选条件后重试', '<button class="btn small" id="f-reset-2">清空筛选</button>');
      host.querySelector('#f-reset-2').addEventListener('click', () => resetFilters(root));
      return;
    }
    const rows = list.map(l => `<tr data-call="${l.id}">
      <td class="mono">${l.id}</td>
      <td>${l.time}</td>
      <td>${l.cli}</td>
      <td>${l.ver}</td>
      <td class="mono">${l.cmd}</td>
      <td>${l.plat}</td>
      <td class="mono ${l.session ? '' : 'muted'}">${esc(l.session || '未识别')}</td>
      <td>${l.fail ? UI.statusTag('失败') + `<div class="row-sub">${esc(l.reasonText)}</div>` : UI.statusTag('成功')}</td>
      <td class="num">${l.cost}ms</td>
      <td class="num"><button class="btn small" data-open="${l.id}">详情</button></td>
    </tr>`).join('');
    host.innerHTML = table([
      { text: '调用 ID' }, { text: '时间', w: '150px' }, { text: 'CLI', w: '110px' }, { text: '版本', w: '76px' },
      { text: '命令', w: '130px' }, { text: '来源平台', w: '100px' }, { text: '会话 ID', w: '130px' },
      { text: '结果', w: '100px' }, { text: '耗时', w: '80px' }, { text: '操作', w: '70px' }
    ], rows, { foot: foot(total) });
    host.querySelectorAll('tr[data-call]').forEach(tr => tr.addEventListener('click', () => openLogDrawer(tr.dataset.call)));
    host.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); openLogDrawer(b.dataset.open);
    }));
  }

  function resetFilters(root) {
    root.querySelector('#f-time').value = '24h';
    root.querySelector('#f-cli').value = '';
    root.querySelector('#f-cmd').value = '';
    root.querySelector('#f-plat').value = '';
    root.querySelector('#f-status').value = '';
    root.querySelector('#f-reason').value = '';
    root.querySelector('#f-q').value = '';
    fillVersions(root, '');
    renderLogs(root, filteredLogs(root));
  }

  function mountLogs(root) {
    fillVersions(root, '');
    const params = new URLSearchParams(location.search);
    if (params.get('status') === 'fail') root.querySelector('#f-status').value = 'fail';
    if (params.get('plat')) root.querySelector('#f-plat').value = params.get('plat');
    if (params.get('cli')) { root.querySelector('#f-cli').value = params.get('cli'); fillVersions(root, params.get('cli')); }
    renderLogs(root, filteredLogs(root));

    const query = () => loading(root.querySelector('#f-go'), () => renderLogs(root, filteredLogs(root)), 700);
    root.querySelector('#f-cli').addEventListener('change', e => { fillVersions(root, e.target.value); });
    root.querySelector('#f-go').addEventListener('click', query);
    root.querySelector('#f-q').addEventListener('keydown', e => { if (e.key === 'Enter') query(); });
    root.querySelector('#f-reset').addEventListener('click', () => resetFilters(root));

    root.querySelectorAll('[data-act="export"]').forEach(b => b.addEventListener('click', () => {
      const list = filteredLogs(root);
      loading(b, () => UI.csv([
        ['调用ID', '调用时间', 'CLI', '版本', '命令', '来源平台', '来源平台原始标识', '会话ID', '轮次ID', '调用方',
         'HTTP状态', '错误码', '结果', '失败原因', '耗时(ms)', '操作ID', '客户ID', '输入', '输出'],
        ...list.map(l => [l.id, l.time, l.cli, l.ver, l.cmd, l.plat, l.raw, l.session || '未识别', l.turn || '未识别', l.caller,
          l.http, l.code || '', l.fail ? '失败' : '成功', l.fail ? l.reasonText + '(' + l.reason + ')' : '', l.cost, l.op, l.customer, l.input, l.output])
      ], 'cli_call_logs_20261126.csv'), 800);
    }));
    root.querySelectorAll('[data-act="replay"]').forEach(b => b.addEventListener('click', () => UI.replayBoot()));
  }

  function openLogDrawer(id) {
    const l = M().logs.find(x => x.id === id);
    if (!l) return;
    const stateText = { ok: '完整', too_large: '已截断', missing: '未采集' };
    const sess = l.session || '未识别';
    const turn = l.turn || '未识别';
    const ioBlock = (label, val, state, bytes) => `<div class="dw-h sub">${label}
        <span class="dw-sub">${stateText[state] || state}${state === 'too_large' ? '（超过 64KB，仅保留前 64KB）' : ''}${bytes ? ' · ' + fmtNum(bytes) + ' bytes' : ''}</span></div>
      ${state === 'missing'
        ? `<div class="alert">${icon('info', 16)}<div><b>未采集</b><p>该调用未上报${label}内容。</p></div></div>`
        : `<pre class="code ${l.fail && label === '输出' ? 'err' : ''}">${esc(val || '—')}</pre>`}`;

    UI.drawer({
      kicker: '调用详情', title: l.id, width: 680,
      body: `<div class="dw-sec">
          <div class="dw-status">${UI.statusTag(l.fail ? '失败' : '成功')}<span class="chip">${l.plat}</span><span class="chip">${l.cost}ms</span><span class="chip">服务端采集</span></div>
          <div class="kv">
            <div><span>调用时间</span><b>${l.time}</b></div>
            <div><span>处理耗时</span><b class="${l.cost >= 1500 ? 'danger' : ''}">${l.cost}ms <i class="row-sub">duration_ms</i></b></div>
            <div><span>HTTP 状态</span><b class="mono">${l.http}</b></div>
            <div><span>错误码</span><b class="mono">${l.code || '—'}</b></div>
            <div><span>结果</span><b>${l.fail ? '失败' : '成功'}</b></div>
            <div><span>失败原因</span><b class="${l.fail ? 'danger' : ''}">${l.fail ? l.reasonText + '（' + l.reason + '）' : '—'}</b></div>
            <div><span>操作 ID</span><b class="mono">${l.op}</b></div>
            <div><span>客户 ID</span><b class="mono">${l.customer || '—'}</b></div>
            <div><span>信任级别</span><b>服务端判定</b></div>
            <div><span>采集路径</span><b class="mono">AccessLogFilter</b></div>
          </div>
          <p class="dw-note">${icon('info', 13)} 结果、失败原因与耗时均由服务端统一过滤器（AccessLogFilter）采集并判定，不接受客户端自报。</p>
        </div>
        <div class="dw-sec"><div class="dw-h">CLI 身份<span class="dw-sub">由 CLI 读取宿主环境变量后随请求头上报</span></div>
          <div class="kv">
            <div><span>CLI / 版本</span><b>${l.cli} ${l.ver}</b></div>
            <div><span>命令</span><b class="mono">${l.cmd || '—'}</b></div>
            <div><span>来源平台</span><b>${esc(l.plat)}${l.raw ? `<i class="row-sub mono">raw: ${esc(l.raw)}</i>` : '<i class="row-sub">服务端从请求上下文判定</i>'}</b></div>
            <div><span>会话 ID</span><b class="mono ${sess === '未识别' ? 'muted' : ''}">${esc(sess)}</b></div>
            <div><span>轮次 ID</span><b class="mono ${turn === '未识别' ? 'muted' : ''}">${esc(turn)}</b></div>
            <div><span>调用方</span><b>${esc(l.caller)}</b></div>
          </div>
          <p class="dw-note">${icon('info', 13)} 平台 / 会话 / 轮次由 CLI 从宿主环境变量读取（如 CODEX_THREAD_ID、CLAUDE_CODE_SESSION_ID、OPENCLAW_*），通过 X-Yd-* 请求头上报；平台识别规则内置配置，不联网拉取。会话 ID 为空属正常情况，不作异常处理。</p>
        </div>
        <div class="dw-sec">
          ${ioBlock('输入', l.input, l.inState, l.inBytes)}
          ${ioBlock('输出', l.output, l.outState, l.outBytes)}
          ${l.redacted && l.redacted.length ? `<p class="dw-note">${icon('shield', 13)} 已脱敏字段：${l.redacted.map(esc).join('、')}</p>` : ''}
        </div>
        <div class="dw-sec"><div class="dw-h">平台事件<span class="dw-sub">OTLP，可选接入</span></div>
          <div class="alert">${icon('info', 16)}<div><b>暂无平台事件</b><p>本期未接入平台事件上报（OTLP）；Agent 推理过程、工具调用事件与 CLI 进程信息（argv / PID / 退出码）均不在本期采集范围。</p></div></div>
        </div>`,
      footer: `<button class="btn" data-close>关闭</button>
        <button class="btn" data-copy-log>${icon('copy', 14)} 复制调用 ID</button>`,
      onMount: el => {
        el.querySelectorAll('[data-copy-log]').forEach(b => b.addEventListener('click', () => UI.copy(l.id)));
      }
    });
  }

  /* ---------- 对外入口 ---------- */
  window.Content = {
    render(page, host) {
      const map = { overview, cli, logs };
      host.innerHTML = (map[page] || overview)();
      this.mount(page, host);
    },
    mount(page, root) {
      const map = { overview: mountOverview, cli: mountCli, logs: mountLogs };
      if (map[page]) map[page](root);
      window.dispatchEvent(new Event('resize'));
    }
  };
})();
