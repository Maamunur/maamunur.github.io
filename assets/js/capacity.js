/* Capacity planning case study: base-case chart and what-if calculator.
   Mirrors the Production Capacity Plan workbook (RCCP + Capacity sheets).
   All volumes are indexed: % of the feasibility design capacity (= 100).
   Line rates are stored as "% of design capacity per daily run-hour" so no
   piece counts or machine rates are published. */
(function () {
  'use strict';

  var C = { dem: '#4A7DB3', cap: '#C08A2B', grid: '#E6EBF1', axis: '#5A6676', ink: '#1A2433' };
  var YEARS = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'];
  var DEMAND = [50, 60, 75, 80, 90];           // planned utilisation of design capacity
  var NET_HRS = 8;                             // net run hours per shift
  var CHANGEOVER_HRS = 0.5;                    // per mould change
  // Per scenario, per line: [index rate per run-hour at 100% OEE, mould changes per day]
  var MIX = [
    { name: 'Feasibility basis · pavers only', lines: [[4.04636, 0], [6.47648, 0]] },
    { name: 'Paver-led mix', lines: [[4.04636, 0], [8.70586, 1]] },
    { name: 'Brick-led mix', lines: [[3.17969, 1], [10.37789, 1]] }
  ];

  function capacity(mix, shifts, oee) {
    var t = 0;
    MIX[mix].lines.forEach(function (l) { t += Math.max(0, NET_HRS * shifts - l[1] * CHANGEOVER_HRS) * l[0]; });
    return { rated: t, eff: t * oee };
  }
  function status(load) { return load > 1 ? ['red', 'Red'] : load > 0.85 ? ['amber', 'Amber'] : ['green', 'Green']; }
  function pct(x) { return Math.round(x) + '%'; }

  // ---------- tooltip ----------
  var tip = document.createElement('div');
  tip.className = 'dash-tip'; tip.setAttribute('role', 'status'); tip.hidden = true;
  document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    var r = tip.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    tip.style.left = Math.min(Math.max(8, x + 14), vw - r.width - 8) + 'px';
    var top = y - r.height - 12; tip.style.top = (top < 8 ? y + 16 : top) + 'px';
  }
  function hideTip() { tip.hidden = true; }

  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function roundedTop(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y +
      'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }

  // ---------- base-case chart ----------
  function drawRccp() {
    var host = document.getElementById('chart-rccp');
    if (!host) return;
    host.innerHTML = '';
    var base = capacity(0, 1, 0.85);
    var W = Math.max(320, host.clientWidth || 640), H = 280;
    var m = { t: 30, r: 8, b: 28, l: 40 };
    var pw = W - m.l - m.r, ph = H - m.t - m.b, max = 100;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H, role: 'img',
      'aria-label': 'Planned demand rises from 50% to 90% of design capacity; effective capacity stays at 72%. Load passes 100% in Year 3.' }, host);
    var y = function (v) { return m.t + ph - v / max * ph; };
    [0, 25, 50, 75, 100].forEach(function (v) {
      el('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: C.grid, 'stroke-width': 1 }, svg);
      var t = el('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: C.axis }, svg);
      t.textContent = v + '%';
    });
    var gw = pw / YEARS.length, bw = Math.min(34, gw * 0.3), gap = 2;
    YEARS.forEach(function (yr, i) {
      var cx = m.l + gw * i + gw / 2;
      var load = DEMAND[i] / base.eff, st = status(load);
      el('path', { d: roundedTop(cx - bw - gap / 2, y(DEMAND[i]), bw, y(0) - y(DEMAND[i]), 4), fill: C.dem }, svg);
      el('path', { d: roundedTop(cx + gap / 2, y(base.eff), bw, y(0) - y(base.eff), 4), fill: C.cap }, svg);
      var lbl = el('text', { x: cx, y: y(Math.max(DEMAND[i], base.eff)) - 8, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: st[0] === 'red' ? '#A23B2A' : C.ink }, svg);
      lbl.textContent = pct(load * 100) + ' load';
      var xl = el('text', { x: cx, y: H - 8, 'text-anchor': 'middle', 'font-size': 11, fill: C.axis }, svg);
      xl.textContent = yr;
      var hit = el('rect', { x: m.l + gw * i, y: m.t, width: gw, height: ph, fill: 'transparent', tabindex: 0, role: 'img',
        'aria-label': yr + ': demand ' + DEMAND[i] + '%, capacity ' + pct(base.eff) + ', load ' + pct(load * 100) }, svg);
      var html = '<strong>' + yr + '</strong><span><i style="background:' + C.dem + '"></i>Demand ' + DEMAND[i] + '%</span>' +
        '<span><i style="background:' + C.cap + '"></i>Effective capacity ' + pct(base.eff) + '</span>' +
        '<em>Load ' + pct(load * 100) + ' · OEE needed ' + pct(DEMAND[i] / base.rated * 100) + '</em>';
      hit.addEventListener('mousemove', function (e) { showTip(html, e.clientX, e.clientY); });
      hit.addEventListener('mouseleave', hideTip);
      hit.addEventListener('focus', function () { var r = hit.getBoundingClientRect(); showTip(html, r.left + r.width / 2, r.top + 20); });
      hit.addEventListener('blur', hideTip);
    });
    el('line', { x1: m.l, x2: W - m.r, y1: y(0), y2: y(0), stroke: C.axis, 'stroke-width': 1 }, svg);
  }

  // ---------- what-if ----------
  function whatIf() {
    var form = document.querySelector('.cap-controls');
    if (!form) return;
    var oeeIn = document.getElementById('oee'), out = document.getElementById('oee-out');
    var mixIn = document.getElementById('mix');
    var years = document.getElementById('whatif-years'), verdict = document.getElementById('whatif-verdict');
    function update() {
      var oee = +oeeIn.value / 100;
      var shifts = +form.querySelector('input[name="shifts"]:checked').value;
      var mix = +mixIn.value;
      out.textContent = oeeIn.value + '%';
      var c = capacity(mix, shifts, oee), html = '', firstRed = -1;
      DEMAND.forEach(function (d, i) {
        var load = d / c.eff, st = status(load);
        if (st[0] === 'red' && firstRed < 0) firstRed = i;
        var fill = Math.min(load, 1.4) / 1.4 * 100;
        html += '<div class="cap-year cap-' + st[0] + '"><span class="cy-y">' + YEARS[i] + '</span>' +
          '<span class="cy-v">' + pct(load * 100) + '</span>' +
          '<span class="cy-bar" aria-hidden="true"><b style="width:' + fill.toFixed(1) + '%"></b><i style="left:' + (100 / 1.4).toFixed(1) + '%"></i></span>' +
          '<span class="rag rag-' + st[0] + '">' + st[1] + '</span></div>';
      });
      years.innerHTML = html;
      var y5need = DEMAND[4] / c.rated;
      var msg = 'Effective capacity ' + pct(c.eff) + ' of design. ';
      if (firstRed < 0) msg += 'Demand is met in every year' + (y5need > 0.85 ? ', but Year 5 needs ' + pct(y5need * 100) + ' OEE.' : '.');
      else msg += 'Over capacity from ' + YEARS[firstRed] + '; Year 5 would need ' + pct(y5need * 100) + ' OEE' + (y5need > 1 ? ', which is not possible.' : '.');
      if (shifts === 2) msg += ' A second shift also needs about 70% more pallets on one line and a second crew.';
      if (mix > 0) msg += ' Mixed products are counted per piece, as in the feasibility study.';
      verdict.textContent = msg;
    }
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  function init() {
    drawRccp(); whatIf();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(drawRccp, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
