/* ============ 图表渲染（纯 SVG/CSS，演示用）============ */
window.CHART = (function () {

  // 折线图：total + fail 两条序列
  function line(container, data, { showFail = true } = {}) {
    const W = 720, H = 240, padL = 42, padR = 16, padT = 16, padB = 26;
    const maxV = Math.max(...data.map(d => d.total)) * 1.1;
    const n = data.length;
    const x = i => padL + (i * (W - padL - padR)) / (n - 1);
    const y = v => H - padB - (v / maxV) * (H - padT - padB);
    const path = key => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
    const area = `M${x(0)},${y(0)} ` + data.map((d, i) => `L${x(i).toFixed(1)},${y(d.total).toFixed(1)}`).join(" ") + ` L${x(n - 1)},${y(0)} Z`;
    const yTicks = 4;
    let grid = "";
    for (let t = 0; t <= yTicks; t++) {
      const val = (maxV / yTicks) * t;
      const yy = y(val);
      grid += `<line class="grid-line" x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}"/>`;
      grid += `<text class="axis-label" x="${padL - 6}" y="${yy + 3}" text-anchor="end">${Math.round(val)}</text>`;
    }
    let xlabels = "";
    const step = Math.ceil(n / 8);
    for (let i = 0; i < n; i += step) xlabels += `<text class="axis-label" x="${x(i)}" y="${H - 8}" text-anchor="middle">D${data[i].day}</text>`;
    const dots = key => data.map((d, i) => `<circle class="dot ${key}" cx="${x(i).toFixed(1)}" cy="${y(d[key]).toFixed(1)}" r="2.6"/>`).join("");

    container.innerHTML = `<div class="line-chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1668dc" stop-opacity=".22"/><stop offset="100%" stop-color="#1668dc" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}
      <path class="area-total" d="${area}"/>
      <path class="series-total" d="${path("total")}"/>
      ${showFail ? `<path class="series-fail" d="${path("fail")}"/>` : ""}
      ${dots("total")}${showFail ? dots("fail") : ""}
      ${xlabels}
    </svg></div>
    <div class="legend">
      <span class="lg"><span class="sw" style="background:#1668dc"></span>调用次数</span>
      ${showFail ? '<span class="lg"><span class="sw" style="background:#f53f3f"></span>失败次数</span>' : ""}
    </div>`;
  }

  // 饼图（conic-gradient）
  function pie(container, data) {
    const total = data.reduce((s, d) => s + d.value, 0);
    let acc = 0;
    const stops = data.map(d => {
      const from = (acc / total) * 360;
      acc += d.value;
      const to = (acc / total) * 360;
      return `${d.color} ${from.toFixed(1)}deg ${to.toFixed(1)}deg`;
    }).join(", ");
    const legend = data.map(d =>
      `<div class="pl"><span class="sw" style="background:${d.color}"></span>
        <span class="pl-name">${d.name}</span>
        <span class="pl-val">${d.value.toLocaleString()}</span>
        <span class="pl-pct">${((d.value / total) * 100).toFixed(1)}%</span></div>`).join("");
    container.innerHTML = `<div class="pie-wrap">
      <div class="pie" style="background:conic-gradient(${stops})"></div>
      <div class="pie-legend">${legend}</div>
    </div>`;
  }

  // 直方图
  function bar(container, data) {
    const max = Math.max(...data.map(d => d.cnt));
    container.innerHTML = `<div class="bar-chart">` + data.map(d =>
      `<div class="bar-row">
        <span class="b-name" title="${d.name}">${d.name}</span>
        <span class="b-track"><span class="b-fill" style="width:${(d.cnt / max * 100).toFixed(1)}%"></span></span>
        <span class="b-val">${d.cnt}</span>
      </div>`).join("") + `</div>`;
  }

  return { line, pie, bar };
})();
