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
        body: `<div class="md">${UI.md('## ' + b.dataset.kpiHelp + '\n统计窗口为自然日 00:00–24:00（UTC+8），按 CLI 调用完成时间归因，仅统计 CLI 调用，按调用完成时间归因。\n- CLI 调用总次数：成功 + 失败的去重调用数\n- 成功率：成功数 / CLI 调用总数\n- 失败调用：业务错误码 + 超时 + 上游异常\n- 平均耗时：CLI 端到端处理耗时，含 SKILL 执行\n## 更新频率\n每 5 分钟增量汇总，小时级数据 T+1 校准。')}</div>`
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
    return `${head('CLI 工具', '上传版本包体自动解析 SKILL 与命令清单；草稿可直接发布', `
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
    const cur = v.items.find(i => i.status === '已发布') || v.items[0];
    const totalCalls = v.items.reduce((a, b) => a + b.calls, 0);
    const totalFails = v.items.reduce((a, b) => a + b.fails, 0);
    const rate = totalCalls ? ((totalCalls - totalFails) / totalCalls * 100).toFixed(1) : '—';
    const donutData = v.items.filter(i => i.calls > 0).map((i, idx) => ({
      name: `${v.name} ${i.ver}`, value: pct(i.calls, totalCalls), color: COLORS[idx % COLORS.length]
    }));

    const statRows = v.items.filter(i => i.calls > 0).map(i => {
      const ok = i.calls ? ((i.calls - i.fails) / i.calls * 100).toFixed(1) : '—';
      return `<tr data-ver="${i.ver}">
        <td>${i.ver}${i.ver === v.current ? '<span class="cur-mark">当前</span>' : ''}</td>
        <td class="num">${fmtNum(i.calls)}</td>
        <td class="num">${pct(i.calls, totalCalls)}%</td>
        <td class="num">${ok}%</td>
        <td class="num">${fmtNum(i.fails)}</td>
        <td class="num">${i.avg}ms</td>
      </tr>`;
    }).join('');

    const rows = v.items.map(i => `<tr>
      <td>${i.ver}${i.ver === v.current ? '<span class="cur-mark">当前</span>' : ''}</td>
      <td>${UI.statusTag(i.status)}</td>
      <td>${skillList(i.skills)}</td>
      <td>${esc(i.note)}</td>
      <td>${i.created}</td>
      <td>${i.published}</td>
      <td class="num">
        <button class="btn small" data-detail="${i.ver}">详情</button>
        ${i.status === '草稿' ? `<button class="btn small primary" data-pub="${i.ver}">发布</button>` : ''}
      </td>
    </tr>`).join('');

    return `
      <div class="card" data-span="12">
        <div class="banner">
          <div class="banner-ico">${icon('terminal', 18)}</div>
          <div class="banner-b">
            <div class="banner-t">${v.title} · ${v.name}
              ${UI.statusTag(cur && cur.status === '已发布' ? '已发布' : '已下架')}
              <span class="chip blue">当前版本 ${v.current}</span>
            </div>
            <div class="banner-d">${esc(v.desc)}</div>
            <div class="banner-m">
              <span>当前版本发布于 ${cur ? cur.published : '—'}</span>
              <span>包含 ${cur ? cur.skills.length : 0} 个 SKILL · ${cur ? cur.commands.length : 0} 个命令</span>
              <span>近 30 天调用 ${fmtNum(totalCalls)} 次</span>
              <span>成功率 ${rate}%</span>
            </div>
          </div>
          <div class="banner-a">
            <button class="btn" data-detail="${cur ? cur.ver : ''}">查看详情</button>
            ${cur && cur.status === '已发布' ? `<button class="btn danger-ghost" data-hold-off>长按下架</button>` : ''}
            <button class="btn primary" data-new>${icon('plus', 15)} 新建版本</button>
          </div>
        </div>
      </div>

      <div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">版本调用分布</div><div class="card-sub">近 30 天 · 点击版本查看详情</div></div></div>
        <div class="stat-two">
          <div id="ver-donut" class="chart-host" style="min-height:220px"></div>
          <div>${table([
            { text: '版本' }, { text: '调用次数', w: '100px' }, { text: '占比', w: '80px' },
            { text: '成功率', w: '80px' }, { text: '失败', w: '80px' }, { text: '平均耗时', w: '90px' }
          ], statRows)}</div>
        </div>
      </div>

      <div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">版本记录</div><div class="card-sub">草稿可直接发布，无需经过测试流程</div></div>
          <div class="card-tools"><span class="muted">共 ${v.items.length} 个版本</span></div></div>
        <div class="card-body flush">${table([
          { text: '版本', w: '120px' }, { text: '状态', w: '90px' }, { text: '包含 SKILL' },
          { text: '变更说明' }, { text: '创建时间', w: '150px' }, { text: '发布时间', w: '150px' }, { text: '操作', w: '130px' }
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

    panel.querySelectorAll('[data-ver]').forEach(tr => tr.addEventListener('click', () => {
      const item = v.items.find(i => i.ver === tr.dataset.ver);
      if (item) openVersionDrawer(item, key, root);
    }));
    panel.querySelectorAll('[data-detail]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const item = v.items.find(i => i.ver === b.dataset.detail);
      if (item) openVersionDrawer(item, key, root);
    }));
    panel.querySelectorAll('[data-pub]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      const item = v.items.find(i => i.ver === b.dataset.pub);
      if (item) publishVersion(item, key, root);
    }));
    panel.querySelector('[data-new]').addEventListener('click', () => openNewVersion(root, key));
    const off = panel.querySelector('[data-hold-off]');
    if (off) UI.attachHold(off, () => offlineVersion(key, root));
  }

  function refreshPanel(root, key) {
    const panel = root.querySelector('#cli-panel');
    panel.innerHTML = cliPanel(key);
    mountCliPanel(root, key);
  }

  /* 示例包体：演示“上传后自动解析”的结果（真实包体解析接口由后端提供） */
  function demoPkg(key) {
    const internal = key === 'internal';
    const ver = internal ? 'v2.2.0' : 'v1.6.0';
    const skills = internal
      ? ['analysis', 'strategy', 'reverse', 'query', 'intel']
      : ['analysis', 'strategy', 'query', 'intel'];
    return {
      ver, skills,
      commands: M().commandsFor(skills),
      file: (internal ? 'risk-cli-int' : 'risk-cli') + '-' + ver + '.tgz',
      size: internal ? '18.4 MB' : '14.2 MB',
      built: '2026-11-27 09:40',
      sha: M().pkgSha(key + ver)
    };
  }

  function openNewVersion(root, key) {
    const v = M().versions[key];
    UI.modal({
      title: `新建 ${v.name} 版本`, width: 620, kicker: v.title,
      body: `<div class="form">
        <div class="form-row">
          <label class="dropzone" id="nv-drop">
            <input type="file" id="nv-file" accept=".tgz,.tar.gz,.zip" hidden>
            <span class="dz-ico">${icon('upload', 22)}</span>
            <b>点击选择或拖拽上传 CLI 工具包</b>
            <p>支持 .tgz / .tar.gz / .zip，上传后自动解析版本号、SKILL 与命令清单</p>
            <span class="drop-demo">没有现成包体？使用示例 <u data-demo-pkg>${demoPkg(key).file}</u></span>
            <span class="spin"></span>
          </label>
          <div class="pkg-card" id="nv-pkg-card" hidden></div>
        </div>
        <div class="form-row">
          <label class="field"><span>版本号</span><input id="nv-ver" readonly placeholder="上传工具包后自动解析"><i class="field-err" id="nv-ver-err"></i></label>
          <label class="field"><span>包体大小</span><input id="nv-size" readonly placeholder="—"></label>
        </div>
        <div class="form-row" id="nv-parsed" hidden>
          <div class="field"><span>解析出的 SKILL（<i id="nv-skill-n">0</i>）</span><div class="parse-list" id="nv-skills"></div></div>
          <div class="field"><span>解析出的 CLI 命令（<i id="nv-cmd-n">0</i>）</span><div class="parse-list" id="nv-cmds"></div></div>
        </div>
        <div class="form-row">
          <label class="field span-all"><span>变更说明</span><textarea id="nv-note" rows="3" placeholder="描述本次新增或调整的 SKILL / 命令能力"></textarea></label>
        </div>
        <div class="alert info">${icon('info', 15)}<div><b>草稿可直接发布</b><p>版本创建后无需经过测试流程；SKILL 与命令清单均由包体解析得到，无需手工勾选。</p></div></div>
      </div>`,
      okText: '创建草稿',
      onMount: ov => {
        const drop = ov.querySelector('#nv-drop');
        const file = ov.querySelector('#nv-file');
        const card = ov.querySelector('#nv-pkg-card');
        const parsed = ov.querySelector('#nv-parsed');
        const verEl = ov.querySelector('#nv-ver');
        const sizeEl = ov.querySelector('#nv-size');
        const err = ov.querySelector('#nv-ver-err');
        const skillBox = ov.querySelector('#nv-skills');
        const cmdBox = ov.querySelector('#nv-cmds');
        let pkg = null;

        function renderLists(p) {
          ov.querySelector('#nv-skill-n').textContent = p.skills.length;
          ov.querySelector('#nv-cmd-n').textContent = p.commands.length;
          skillBox.innerHTML = p.skills.map(id => `<div class="parse-item"><b>${M().skillName(id)}</b><span>${esc(M().skills[id].scene)}</span></div>`).join('');
          cmdBox.innerHTML = p.commands.map(c => `<div class="parse-item"><b class="mono">${c.cmd}</b><span class="mono">${esc(c.args || '—')}</span></div>`).join('');
        }
        function applyPkg(p, fileName) {
          drop.classList.add('is-parsing');
          drop.querySelector('b').textContent = '正在解析包体清单…';
          setTimeout(() => {
            pkg = p;
            drop.classList.remove('is-parsing');
            drop.hidden = true;
            card.hidden = false;
            card.innerHTML = `<span class="pkg-ico">${icon('file', 20)}</span>
              <div class="pkg-m">
                <b class="mono">${esc(fileName || p.file)}</b>
                <span>${p.size} · 构建于 ${p.built}</span>
                <span class="mono">${p.sha}</span>
              </div>
              <span class="pkg-ok">${icon('check', 14)} 解析完成</span>
              <button class="btn small" data-reupload>重新上传</button>`;
            card.querySelector('[data-reupload]').addEventListener('click', reset);
            verEl.value = p.ver; sizeEl.value = p.size;
            parsed.hidden = false;
            renderLists(p);
            err.textContent = '';
          }, 900);
        }
        function reset() {
          pkg = null;
          card.hidden = true; card.innerHTML = '';
          drop.hidden = false;
          drop.querySelector('b').textContent = '点击选择或拖拽上传 CLI 工具包';
          parsed.hidden = true;
          verEl.value = ''; sizeEl.value = ''; err.textContent = '';
          file.value = '';
        }

        drop.addEventListener('click', e => { if (!e.target.closest('[data-demo-pkg]')) file.click(); });
        drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('is-drag'); });
        drop.addEventListener('dragleave', () => drop.classList.remove('is-drag'));
        drop.addEventListener('drop', e => {
          e.preventDefault(); drop.classList.remove('is-drag');
          const f = e.dataTransfer.files && e.dataTransfer.files[0];
          if (f) applyPkg(demoPkg(key), f.name);
        });
        file.addEventListener('change', () => { if (file.files[0]) applyPkg(demoPkg(key), file.files[0].name); });
        drop.querySelector('[data-demo-pkg]').addEventListener('click', e => {
          e.stopPropagation();
          applyPkg(demoPkg(key), demoPkg(key).file);
        });

        ov._getPkg = () => pkg;
        ov._resetPkg = reset;
      },
      onOk: (ov, ok) => {
        const pkg = ov._getPkg();
        const err = ov.querySelector('#nv-ver-err');
        const drop = ov.querySelector('#nv-drop');
        if (!pkg) {
          drop.classList.add('is-invalid');
          err.textContent = '请先上传 CLI 工具包';
          UI.toast('请先上传 CLI 工具包，系统将自动解析版本与 SKILL', 'warning');
          return;
        }
        const val = pkg.ver;
        if (v.items.some(i => i.ver.toLowerCase() === val.toLowerCase())) {
          ov.querySelector('#nv-ver').classList.add('invalid');
          err.textContent = '包体版本号已存在，请更换包体'; return;
        }
        const note = ov.querySelector('#nv-note').value.trim() || '新增版本';
        loading(ok, () => {
          v.items.unshift({
            ver: val, status: '草稿', note, skills: pkg.skills.slice(),
            commands: M().commandsFor(pkg.skills),
            pkg: { file: pkg.file, size: pkg.size, sha: pkg.sha, built: pkg.built },
            created: '2026-11-27 10:20', published: '—', calls: 0, fails: 0, avg: 0
          });
          UI.closeModal();
          refreshPanel(root, key);
          UI.toast(`${v.name} ${val} 草稿已创建，SKILL 与命令清单来自包体解析`, 'success');
        }, 500);
      }
    });
  }

  function openVersionDrawer(item, key, root) {
    const v = M().versions[key];
    const isDraft = item.status === '草稿';
    const skillRows = item.skills.map(id => {
      const s = M().skills[id];
      return `<tr><td><b>${s.name}</b><div class="row-sub">${esc(s.scene)}</div></td>
        <td class="num"><button class="btn small" data-skill="${id}">查看 skill.md</button></td></tr>`;
    }).join('');
    let footer = `<button class="btn" data-close>关闭</button>`;
    if (isDraft) footer += `<button class="btn primary" data-publish>发布此版本</button>`;
    else if (item.status === '已发布') footer += `<button class="btn danger-ghost" data-offline>长按下架</button>`;
    else if (item.status === '已下架') footer += `<button class="btn" data-archive>归档</button>`;

    const drawer = UI.drawer({
      kicker: v.title, title: `${v.name} ${item.ver}`, width: 660,
      body: `<div class="dw-sec">
          <div class="dw-status">${UI.statusTag(item.status)}
            ${item.ver === v.current ? '<span class="chip blue">当前版本</span>' : ''}
            <span class="chip">包含 ${item.skills.length} 个 SKILL · ${item.commands.length} 个命令</span>
          </div>
          <div class="kv">
            <div><span>版本号</span><b>${item.ver}</b></div>
            <div><span>状态</span><b>${item.status}</b></div>
            <div><span>创建时间</span><b>${item.created}</b></div>
            <div><span>发布时间</span><b>${item.published}</b></div>
            <div><span>近 30 天调用</span><b>${isDraft ? '—' : fmtNum(item.calls)}</b></div>
            <div><span>成功率</span><b>${isDraft ? '—' : item.calls ? ((item.calls - item.fails) / item.calls * 100).toFixed(1) + '%' : '—'}</b></div>
          </div>
          <div class="dw-h pkg-h">包体信息</div>
          <div class="kv">
            <div><span>包体文件</span><b class="mono">${esc(item.pkg.file)}</b></div>
            <div><span>包体大小</span><b>${item.pkg.size}</b></div>
            <div><span>校验和</span><b class="mono">${esc(item.pkg.sha)}</b></div>
            <div><span>构建时间</span><b>${item.pkg.built}</b></div>
          </div>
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
      footer,
      onMount: el => {
        el.querySelectorAll('[data-skill]').forEach(b => b.addEventListener('click', () => {
          const s = M().skills[b.dataset.skill];
          UI.modal({
            title: `${s.name} · skill.md`, width: 620, kicker: 'SKILL 说明',
            body: `<div class="md">${UI.md(s.md)}</div>`,
            footer: `<button class="btn" data-close>关闭</button>`
          });
        }));
        const pub = el.querySelector('[data-publish]');
        if (pub) pub.addEventListener('click', () => { drawer.close(); publishVersion(item, key, root); });
        const off = el.querySelector('[data-offline]');
        if (off) UI.attachHold(off, () => { drawer.close(); offlineVersion(key, root); });
        const arc = el.querySelector('[data-archive]');
        if (arc) arc.addEventListener('click', () => {
          item.status = '已归档';
          drawer.close(); refreshPanel(root, key);
          UI.toast(`${item.ver} 已归档`, 'success');
        });
      }
    });
  }

  function publishVersion(item, key, root) {
    UI.confirm({
      title: `发布 ${item.ver}？`, body: '发布后该版本立即成为当前版本，原已发布版本自动下架。',
      okText: '确认发布',
      onOk: () => {
        const v = M().versions[key];
        v.items.forEach(i => { if (i.status === '已发布') i.status = '已下架'; });
        item.status = '已发布';
        item.published = '2026-11-27 10:24';
        v.current = item.ver;
        refreshPanel(root, key);
        UI.toast(`${item.ver} 已发布，原版本已自动下架`, 'success');
      }
    });
  }

  function offlineVersion(key, root) {
    const v = M().versions[key];
    const cur = v.items.find(i => i.status === '已发布');
    if (!cur) { UI.toast('当前没有可下架的已发布版本', 'info'); return; }
    cur.status = '已下架';
    v.current = '—';
    refreshPanel(root, key);
    UI.toast(`${cur.ver} 已下架，当前版本置空`, 'success');
  }

  /* =========================================================
     调用日志
     ========================================================= */
  function logs() {
    return `${head('调用日志', '按 CLI、版本与来源平台筛选 CLI 调用明细', `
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
            <select id="f-plat">
              <option value="">全部平台</option>
              <option>openclaw</option><option>Codex</option><option>易盾官网</option><option>其他</option>
            </select>
            <select id="f-status">
              <option value="">全部结果</option><option value="ok">成功</option><option value="fail">失败</option>
            </select>
            <label class="field inline">${icon('search', 15)}<input id="f-q" placeholder="调用 ID / 关键字"></label>
            <button class="btn primary" id="f-go" data-loading-text="查询中…">${icon('filter', 15)} 查询</button>
            <button class="btn" id="f-reset">重置</button>
            <div class="filter-spacer"></div><span class="muted" id="f-count"></span>
          </div>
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
  }

  function filteredLogs(root) {
    const time = root.querySelector('#f-time').value;
    const cli = root.querySelector('#f-cli').value;
    const ver = root.querySelector('#f-ver').value;
    const plat = root.querySelector('#f-plat').value;
    const st = root.querySelector('#f-status').value;
    const q = root.querySelector('#f-q').value.trim().toLowerCase();
    const span = { '1h': 3600e3, '24h': 24 * 3600e3, '7d': 7 * 86400e3, '30d': 30 * 86400e3 }[time];
    const end = new Date(2026, 10, 26, 12, 0).getTime();
    return M().logs.filter(l => {
      if (new Date(l.time.replace(' ', 'T')).getTime() < end - span) return false;
      if (cli && l.cli !== cli) return false;
      if (ver && l.ver !== ver) return false;
      if (plat && l.plat !== plat) return false;
      if (st === 'ok' && l.fail) return false;
      if (st === 'fail' && !l.fail) return false;
      if (q) {
        const hay = (l.id + ' ' + l.cli + ' ' + l.ver + ' ' + l.cmd + ' ' + l.plat + ' ' + (l.who || '')).toLowerCase();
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
      <td>${l.plat}</td>
      <td>${l.fail ? UI.statusTag('失败') + `<div class="row-sub">${esc(l.reason)}</div>` : UI.statusTag('成功')}</td>
      <td class="num">${l.cost}ms</td>
      <td class="num">${l.trace ? '<button class="btn small" data-trace="' + l.id + '">查看链路</button>' : '—'}</td>
    </tr>`).join('');
    host.innerHTML = table([
      { text: '调用 ID' }, { text: '时间', w: '150px' }, { text: 'CLI', w: '110px' }, { text: '版本', w: '76px' },
      { text: '来源平台', w: '110px' }, { text: '结果', w: '100px' }, { text: '耗时', w: '76px' }, { text: '操作', w: '90px' }
    ], rows, { foot: foot(total) });
    host.querySelectorAll('tr[data-call]').forEach(tr => tr.addEventListener('click', () => openLogDrawer(tr.dataset.call)));
    host.querySelectorAll('[data-trace]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); showTrace(root, b.dataset.trace);
    }));
  }

  function resetFilters(root) {
    root.querySelector('#f-time').value = '24h';
    root.querySelector('#f-cli').value = '';
    root.querySelector('#f-plat').value = '';
    root.querySelector('#f-status').value = '';
    root.querySelector('#f-q').value = '';
    fillVersions(root, '');
    renderLogs(root, filteredLogs(root));
  }

  function mountLogs(root) {
    fillVersions(root, '');
    const params = new URLSearchParams(location.search);
    if (params.get('status') === 'fail') root.querySelector('#f-status').value = 'fail';
    if (params.get('plat')) root.querySelector('#f-plat').value = params.get('plat');
    if (params.get('cli')) root.querySelector('#f-cli').value = params.get('cli');
    if (params.get('cli')) fillVersions(root, params.get('cli'));
    renderLogs(root, filteredLogs(root));

    root.querySelector('#f-cli').addEventListener('change', e => { fillVersions(root, e.target.value); });
    const query = () => loading(root.querySelector('#f-go'), () => renderLogs(root, filteredLogs(root)), 700);
    root.querySelector('#f-go').addEventListener('click', query);
    root.querySelector('#f-q').addEventListener('keydown', e => { if (e.key === 'Enter') query(); });
    root.querySelector('#f-reset').addEventListener('click', () => resetFilters(root));

    root.querySelectorAll('[data-act="export"]').forEach(b => b.addEventListener('click', () => {
      const list = filteredLogs(root);
      loading(b, () => UI.csv([
        ['调用ID', '时间', 'CLI', '版本', '命令', '来源平台', '结果', '耗时', '失败原因'],
        ...list.map(l => [l.id, l.time, l.cli, l.ver, l.cmd, l.plat, l.fail ? '失败' : '成功', l.cost + 'ms', l.reason])
      ], 'cli_call_logs_20261126.csv'), 800);
    }));
    root.querySelectorAll('[data-act="replay"]').forEach(b => b.addEventListener('click', () => UI.replayBoot()));
  }

  function openLogDrawer(id) {
    const l = M().logs.find(x => x.id === id);
    if (!l) return;
    const p = l.proc;
    const stepList = p && p.steps.length ? `<div class="step-list">${p.steps.map(st => `<div class="step-item ${st.level === 'error' ? 'err' : ''}">
        <span class="step-t mono">+${st.t}ms</span>
        <span class="step-lv ${st.level}">${st.level === 'error' ? 'ERROR' : 'INFO'}</span>
        <span class="step-msg">${esc(st.msg)}</span>
      </div>`).join('')}</div>` : '';
    const procSec = `<div class="dw-sec"><div class="dw-h">CLI 运行过程<span class="dw-sub">进程信息 + 结构化进度日志</span></div>
      ${p ? `<div class="kv">
            <div><span>执行命令</span><b class="mono wrap">${esc(p.argv)}</b></div>
            <div><span>工作目录</span><b class="mono">${esc(p.cwd)}</b></div>
            <div><span>进程 PID</span><b class="mono">${p.pid}</b></div>
            <div><span>退出码</span><b class="${p.exitCode ? 'danger' : 'good'}">${p.exitCode}</b></div>
            <div><span>进程耗时</span><b>${l.cost}ms</b></div>
            <div><span>进度事件</span><b>${p.steps.length} 条</b></div>
          </div>
          <div class="dw-h sub">进度明细<span class="dw-sub">由 CLI 以结构化日志上报</span></div>
          ${stepList}
          ${p.stderr ? `<pre class="code err">${esc(p.stderr)}</pre>` : ''}`
        : `<div class="alert">${icon('info', 16)}<div><b>该调用未采集过程明细</b><p>仅记录了调用结果；开启过程采集后可查看 argv、退出码与 CLI 进度日志。</p></div></div>`}
      <div class="dw-h sub">Agent 平台事件<span class="dw-sub">平台侧工具调用记录</span></div>
      ${l.agent ? `<div class="kv">
            <div><span>来源平台</span><b>${esc(l.agent.platform)}</b></div>
            <div><span>会话</span><b class="mono">${esc(l.agent.session)}</b></div>
            <div><span>工具名</span><b class="mono">${esc(l.agent.tool)}</b></div>
            <div><span>模型</span><b>${esc(l.agent.model)}</b></div>
          </div>
          <div class="step-list">${l.agent.events.map(ev => `<div class="step-item">
            <span class="step-t mono">${ev.t}</span>
            <span class="step-lv ev">${ev.type}</span>
            <span class="step-msg">${esc(ev.summary)}</span>
          </div>`).join('')}</div>
          <p class="dw-note">${icon('info', 13)} Agent 的推理过程、工具调用之间的决策未由平台上报，此处不可见。</p>`
        : `<div class="alert">${icon('info', 16)}<div><b>来源平台未上报 Agent 事件</b><p>无法获取本次 CLI 调用的进程级信息；仅能依赖 CLI 自身上报。</p></div></div>`}
    </div>`;

    UI.drawer({
      kicker: '调用详情', title: l.id, width: 640,
      body: `<div class="dw-sec">
          <div class="dw-status">${UI.statusTag(l.fail ? '失败' : '成功')}<span class="chip">${l.plat}</span><span class="chip">${l.cost}ms</span></div>
          <div class="kv">
            <div><span>调用时间</span><b>${l.time}</b></div>
            <div><span>CLI / 版本</span><b>${l.cli} ${l.ver}</b></div>
            <div><span>命令</span><b class="mono">${l.cmd || '—'}</b></div>
            <div><span>调用方</span><b>${esc(l.who)}</b></div>
            <div><span>失败原因</span><b class="${l.fail ? 'danger' : ''}">${l.reason || '—'}</b></div>
          </div>
        </div>
        ${l.fail ? `<div class="alert danger">${icon('warning', 16)}<div><b>调用失败：${esc(l.reason)}</b><p>该调用已返回失败结果，未产生业务数据。</p></div></div>` : ''}
        <div class="dw-sec"><div class="dw-h">输入</div><pre class="code">${esc(l.input)}</pre></div>
        ${procSec}
        <div class="dw-sec"><div class="dw-h">输出</div><pre class="code ${l.fail ? 'err' : ''}">${esc(l.output)}</pre></div>`,
      footer: `<button class="btn" data-close>关闭</button>
        <button class="btn" data-copy-log>${icon('copy', 14)} 复制调用 ID</button>
        ${l.trace ? `<button class="btn primary" data-trace-btn>${icon('zap', 14)} 查看链路</button>` : ''}`,
      onMount: el => {
        el.querySelectorAll('[data-copy-log]').forEach(b => b.addEventListener('click', () => UI.copy(l.id)));
        const tb = el.querySelector('[data-trace-btn]');
        if (tb) tb.addEventListener('click', () => { UI.closeDrawer(); showTrace(document.getElementById('page-host'), l.id); });
      }
    });
  }

  /* ---------- 调用链路子视图（CLI 进程 → 内部执行步骤） ---------- */
  function showTrace(root, focusId) {
    const t = M().trace;
    const flat = [];
    (function walk(n, depth) {
      (n.children || []).forEach(c => { flat.push({ n: c, depth }); walk(c, depth + 1); });
    })(t, 0);
    const maxCost = t.cost;
    const rows = flat.map((f, i) => {
      const p = Math.max(4, (f.n.cost / maxCost) * 100);
      return `<div class="trace-row ${i === 0 ? 'sel' : ''}" data-node="${i}">
        <div class="trace-label" style="padding-left:${f.depth * 16}px">
          <span class="trace-ico ${f.n.fail ? 'danger' : ''}">${icon(f.n.fail ? 'warning' : 'zap', 14)}</span>
          <div><b>${f.n.tool}</b><span class="mono">${esc(f.n.detail)}</span></div>
        </div>
        <div class="trace-bar"><div class="trace-fill ${f.n.fail ? 'danger' : ''}" style="width:${p}%"></div></div>
        <div class="trace-cost ${f.n.fail ? 'danger' : ''}">${f.n.cost}ms</div>
      </div>`;
    }).join('');

    root.innerHTML = `<div class="page-head">
        <div class="page-head-l">
          <button class="btn small" data-back>${icon('arrow-left', 15)} 返回调用日志</button>
          <h1 class="page-title">调用链路 <span class="mono trace-id">${t.root}</span></h1>
          <p class="page-sub">${t.cli} ${t.ver} · ${t.cmd} · 总耗时 ${t.cost}ms · ${t.fail ? '调用失败' : '调用成功'}</p>
        </div>
        <div class="page-actions">
          <button class="btn" data-copy-trace>${icon('copy', 15)} 复制 TraceID</button>
          <button class="btn" data-replay-trace>${icon('refresh', 15)} 重新采样</button>
        </div>
      </div>
      <div class="trace-alert">${icon('warning', 16)} 超时发生在「数据扫描」步骤，占用 2890ms，已触发 3s 超时阈值。</div>
      <div class="trace-grid">
        <div class="card trace-list">
          <div class="card-head"><div><div class="card-title">调用瀑布</div><div class="card-sub">共 ${flat.length} 个节点 · 按执行顺序</div></div>
            <span class="tag red">${t.reason}</span></div>
          <div class="trace-head"><span>节点</span><span>耗时分布</span><span>耗时</span></div>
          <div class="trace-body">${rows}</div>
        </div>
        <div class="card trace-detail" id="trace-detail"></div>
      </div>`;

    const detail = root.querySelector('#trace-detail');
    function renderDetail(i) {
      const f = flat[i];
      detail.innerHTML = `<div class="card-head"><div><div class="card-title">${f.n.tool}</div><div class="card-sub mono">${esc(f.n.detail)}</div></div>
          <span class="tag ${f.n.fail ? 'red' : 'green'}">${f.n.fail ? '失败' : '成功'}</span></div>
        <div class="card-body">
          <div class="kv">
            <div><span>节点耗时</span><b class="${f.n.fail ? 'danger' : ''}">${f.n.cost}ms</b></div>
            <div><span>失败原因</span><b>${f.n.reason || '—'}</b></div>
            <div><span>节点 ID</span><b class="mono">${f.n.id || t.root}</b></div>
            <div><span>层级</span><b>L${f.depth}</b></div>
          </div>
          <div class="dw-sec"><div class="dw-h">Request</div><pre class="code">${esc(f.n.req || '—')}</pre></div>
          <div class="dw-sec"><div class="dw-h">Response</div><pre class="code ${f.n.fail ? 'err' : ''}">${esc(f.n.resp || '—')}</pre>
            <button class="btn small" data-copy-resp="${esc(f.n.resp || '')}">${icon('copy', 14)} 复制</button></div>
        </div>`;
      detail.querySelector('[data-copy-resp]').addEventListener('click', e => UI.copy(e.target.closest('[data-copy-resp]').dataset.copyResp));
    }
    renderDetail(0);
    root.querySelectorAll('[data-node]').forEach(r => r.addEventListener('click', () => {
      root.querySelectorAll('[data-node]').forEach(x => x.classList.remove('sel'));
      r.classList.add('sel');
      renderDetail(+r.dataset.node);
    }));
    root.querySelector('[data-back]').addEventListener('click', () => {
      root.innerHTML = logs(); mountLogs(root); window.scrollTo(0, 0);
    });
    root.querySelector('[data-copy-trace]').addEventListener('click', () => UI.copy(t.root));
    root.querySelector('[data-replay-trace]').addEventListener('click', e => loading(e.currentTarget, () => UI.toast('采样完成，链路已刷新', 'success'), 800));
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
