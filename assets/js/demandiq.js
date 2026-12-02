/* DemandIQ case study: interactive live demo.
   Calculations mirror the DemandIQ v1.0 Excel workbook (Demand Planning and Inventory Planning sheets).
   Data: window.DEMANDIQ (assets/js/demandiq-data.js), fictional demo products and volumes. */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- calculations
  // Inverse standard normal CDF (Acklam), equivalent to Excel NORMSINV.
  function normsinv(p) {
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function reliability(wape) { return wape <= 0.2 ? 'Good' : wape <= 0.5 ? 'Fair' : 'Low'; }

  // Inventory Planning sheet: safety stock, reorder point, projections, alert.
  function inventory(f, rmse, leadTime, service, stock, dpm) {
    var total = f[0] + f[1] + f[2], avgMonth = total / 3, daily = avgMonth / dpm;
    var ltDemand = daily * leadTime, z = normsinv(service);
    var sigmaLT = rmse * Math.sqrt(leadTime / dpm), ss = z * sigmaLT, rop = ltDemand + ss;
    var proj = [stock - f[0], stock - f[0] - f[1], stock - f[0] - f[1] - f[2]];
    var cover = avgMonth > 0 ? stock / avgMonth : null;
    var alert = stock <= rop ? 'REORDER NOW' : Math.min.apply(null, proj) <= rop ? 'Reorder within 3 months' : 'OK';
    return { avgMonth: avgMonth, ltDemand: ltDemand, z: z, ss: ss, rop: rop, proj: proj, cover: cover, alert: alert };
  }

  // Demand Planning sheet: base plan with low / high scenarios.
  function scenarios(f, low, high) {
    var base = f[0] + f[1] + f[2];
    return { base: base, low: base * (1 + low), high: base * (1 + high),
             months: f.map(function (v) { return { low: v * (1 + low), base: v, high: v * (1 + high) }; }) };
  }

  var calc = { normsinv: normsinv, reliability: reliability, inventory: inventory, scenarios: scenarios };
  if (typeof module !== 'undefined' && module.exports) { module.exports = calc; return; }

  // ---------------------------------------------------------------- UI
  var D = root.DEMANDIQ, app = document.getElementById('dq-app');
  if (!D || !app) return;

  var C = { actual: '#0B1F3A', fc: '#B08D57', other: '#C3CDD9', grid: '#E6EBF1', axis: '#5A6676',
            bar: '#A9BCD0', best: '#0B1F3A', rop: '#A23B2A', ss: '#B08D57', proj: '#4F6D8C' };
  var state = { sku: 0, method: 'auto', low: D.scn.low, high: D.scn.high, inv: null };

  var fmt0 = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var pct1 = function (v) { return (v * 100).toFixed(1) + '%'; };
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var tip = document.createElement('div');
  tip.className = 'dash-tip'; tip.hidden = true; document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    var r = tip.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    tip.style.left = Math.min(Math.max(8, x + 14), vw - r.width - 8) + 'px';
    var top = y - r.height - 12; tip.style.top = (top < 8 ? y + 16 : top) + 'px';
  }
  function hideTip() { tip.hidden = true; }
  window.addEventListener('scroll', hideTip, { passive: true });

  function sku() { return D.skus[state.sku]; }
  function method() { return state.method === 'auto' ? sku().best : state.method; }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v || 1))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

  // ---- controls
  $('dq-skus').innerHTML = D.skus.map(function (s, i) {
    return '<button type="button" class="dq-chip" data-sku="' + i + '" aria-pressed="false"><strong>' + esc(s.id) + '</strong><span>' + esc(s.name) + '</span></button>';
  }).join('');
  $('dq-methods').innerHTML = ['auto'].concat(D.methods).map(function (m) {
    return '<button type="button" class="dq-chip dq-chip-sm" data-method="' + esc(m) + '" aria-pressed="false">' + (m === 'auto' ? 'Best (auto)' : esc(m)) + '</button>';
  }).join('');
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sku],[data-method]');
    if (!b) return;
    if (b.hasAttribute('data-sku')) { state.sku = +b.getAttribute('data-sku'); state.inv = null; }
    else state.method = b.getAttribute('data-method');
    render();
  });

  function resetInv() {
    var s = sku();
    state.inv = { lt: s.inv.leadTime, sl: s.inv.service, stock: s.inv.stock };
    var maxStock = niceMax(Math.max(s.inv.stock * 2, 3 * Math.max.apply(null, D.methods.map(function (m) { return s.f[m][0]; }))));
    $('dq-stock').max = maxStock; $('dq-stock').step = maxStock >= 1000 ? 10 : 1;
    $('dq-lt').value = state.inv.lt; $('dq-sl').value = state.inv.sl * 1000; $('dq-stock').value = state.inv.stock;
  }
  ['dq-lt', 'dq-sl', 'dq-stock'].forEach(function (id) {
    $(id).addEventListener('input', function () {
      state.inv.lt = +$('dq-lt').value; state.inv.sl = +$('dq-sl').value / 1000; state.inv.stock = +$('dq-stock').value;
      renderInventory();
    });
  });
  $('dq-inv-reset').addEventListener('click', function () { resetInv(); renderInventory(); });
  ['dq-low', 'dq-high'].forEach(function (id) {
    $(id).addEventListener('input', function () { state.low = +$('dq-low').value / 100; state.high = +$('dq-high').value / 100; renderPlan(); });
  });

  // ---- charts
  function onResize(el, draw) {
    if ('ResizeObserver' in window) new ResizeObserver(function () { draw(); }).observe(el);
    else window.addEventListener('resize', draw);
  }

  function drawForecast() {
    var el = $('dq-chart-fc'), s = sku(), m = method();
    var W = el.clientWidth, H = el.clientHeight; if (!W) return;
    var hist = s.h.slice(-24), n = hist.length, total = n + 3, narrow = W < 520;
    var mg = { l: 46, r: 26, t: 12, b: 28 }, iw = W - mg.l - mg.r, ih = H - mg.t - mg.b;
    var all = hist.map(function (d) { return d[1]; });
    D.methods.forEach(function (k) { all = all.concat(s.f[k]); });
    var ymax = niceMax(Math.max.apply(null, all) * 1.08);
    var x = function (i) { return mg.l + iw * i / (total - 1); };
    var y = function (v) { return mg.t + ih * (1 - v / ymax); };
    var g = '';
    for (var t = 0; t <= 4; t++) {
      var v = ymax * t / 4;
      g += '<line x1="' + mg.l + '" x2="' + (mg.l + iw) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + C.grid + '"/>';
      g += '<text x="' + (mg.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="ax">' + fmt0(v) + '</text>';
    }
    var labels = hist.map(function (d) { return d[0]; }).concat(D.months);
    labels.forEach(function (lab, i) {
      if (i % (narrow ? 6 : 3) !== (total - 1) % (narrow ? 6 : 3)) return;
      g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + lab + '</text>';
    });
    g += '<rect x="' + x(n - 1) + '" y="' + mg.t + '" width="' + (x(total - 1) - x(n - 1) + 6) + '" height="' + ih + '" fill="#FBF8F2"/>';
    if (!narrow) g += '<text x="' + (x(n - 1) + 6) + '" y="' + (mg.t + 12) + '" class="ax">Forecast</text>';
    var lastA = hist[n - 1][1];
    D.methods.forEach(function (k) {
      if (k === m) return;
      var p = 'M' + x(n - 1) + ' ' + y(lastA) + s.f[k].map(function (v, j) { return 'L' + x(n + j) + ' ' + y(v); }).join('');
      g += '<path d="' + p + '" fill="none" stroke="' + C.other + '" stroke-width="1.5"/>';
    });
    g += '<path d="' + hist.map(function (d, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d[1]).toFixed(1); }).join('') + '" fill="none" stroke="' + C.actual + '" stroke-width="2.5"/>';
    var fp = 'M' + x(n - 1) + ' ' + y(lastA) + s.f[m].map(function (v, j) { return 'L' + x(n + j) + ' ' + y(v); }).join('');
    g += '<path d="' + fp + '" fill="none" stroke="' + C.fc + '" stroke-width="2.75" stroke-dasharray="7 5"/>';
    s.f[m].forEach(function (v, j) { g += '<circle cx="' + x(n + j) + '" cy="' + y(v) + '" r="4.5" fill="' + C.fc + '" stroke="#fff" stroke-width="2"/>'; });
    g += '<line class="xh" y1="' + mg.t + '" y2="' + (mg.t + ih) + '" stroke="' + C.axis + '" opacity="0"/>';
    g += '<rect class="hit" x="' + mg.l + '" y="' + mg.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/>';
    el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(s.id + ': last 24 months of actual demand and the next 3 months forecast by ' + m + '.') + '">' + g + '</svg>';
    var svg = el.firstChild, xh = svg.querySelector('.xh'), hit = svg.querySelector('.hit');
    function move(ev) {
      var b = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - b.left;
      var i = Math.max(0, Math.min(total - 1, Math.round((px - mg.l) / iw * (total - 1))));
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('opacity', '.45');
      var html;
      if (i < n) html = '<strong>' + hist[i][0] + '</strong><span><i style="background:' + C.actual + '"></i>Actual ' + fmt0(hist[i][1]) + '</span>';
      else {
        var j = i - n;
        html = '<strong>' + D.months[j] + ' forecast</strong>' + D.methods.map(function (k) {
          return '<span>' + (k === m ? '<b>' : '') + esc(k) + ': ' + fmt0(s.f[k][j]) + (k === m ? '</b>' : '') + '</span>';
        }).join('');
      }
      showTip(html, b.left + x(i), b.top + mg.t + 20);
    }
    hit.addEventListener('mousemove', move); hit.addEventListener('touchstart', move, { passive: true });
    hit.addEventListener('mouseleave', function () { xh.setAttribute('opacity', '0'); hideTip(); });
  }

  function drawAccuracy() {
    var s = sku(), m = method();
    var max = Math.max.apply(null, D.methods.map(function (k) { return s.wape[k]; }));
    var top = niceMax(max * 1.05);
    $('dq-chart-acc').innerHTML = D.methods.map(function (k) {
      var w = s.wape[k], cls = 'dq-bar' + (k === s.best ? ' is-best' : '') + (k === m ? ' is-sel' : '');
      return '<button type="button" class="' + cls + '" data-method="' + esc(k) + '" aria-label="' + esc(k + ': backtest error ' + pct1(w) + (k === s.best ? ', most accurate' : '')) + '">' +
        '<span class="dq-bar-lab">' + esc(k) + (k === s.best ? ' <em>Best</em>' : '') + '</span>' +
        '<span class="dq-bar-track"><span class="dq-bar-fill" style="width:' + (w / top * 100).toFixed(1) + '%"></span></span>' +
        '<span class="dq-bar-val">' + pct1(w) + '</span></button>';
    }).join('');
  }

  function renderPlan() {
    var s = sku(), f = s.f[method()], sc = scenarios(f, state.low, state.high);
    $('dq-low-val').textContent = (state.low * 100).toFixed(0) + '%';
    $('dq-high-val').textContent = '+' + (state.high * 100).toFixed(0) + '%';
    var rows = sc.months.map(function (r, j) {
      return '<tr><th scope="row">' + D.months[j] + '</th><td>' + fmt0(r.low) + '</td><td class="b">' + fmt0(r.base) + '</td><td>' + fmt0(r.high) + '</td></tr>';
    }).join('');
    rows += '<tr class="tot"><th scope="row">3-month total</th><td>' + fmt0(sc.low) + '</td><td class="b">' + fmt0(sc.base) + '</td><td>' + fmt0(sc.high) + '</td></tr>';
    $('dq-plan').innerHTML = rows;
  }

  function renderInventory() {
    var s = sku(), m = method(), v = state.inv;
    var r = inventory(s.f[m], s.rmse[m], v.lt, v.sl, v.stock, D.dpm);
    $('dq-lt-val').textContent = v.lt + ' days';
    $('dq-sl-val').textContent = (v.sl * 100).toFixed(1) + '%';
    $('dq-stock-val').textContent = fmt0(v.stock) + ' units';
    $('dq-ss').textContent = fmt0(r.ss);
    $('dq-rop').textContent = fmt0(r.rop);
    $('dq-cover').textContent = r.cover === null ? '–' : r.cover.toFixed(1);
    var a = $('dq-alert');
    a.textContent = r.alert;
    a.className = 'rag ' + (r.alert === 'OK' ? 'rag-green' : r.alert === 'REORDER NOW' ? 'rag-red' : 'rag-amber');
    drawInventory(r, v.stock);
  }

  function drawInventory(r, stock) {
    var el = $('dq-chart-inv'), W = el.clientWidth, H = el.clientHeight; if (!W) return;
    var pts = [stock].concat(r.proj), labs = ['Now'].concat(D.months.map(function (mm) { return (W < 480 ? '' : 'End ') + mm; }));
    var lo = Math.min(0, Math.min.apply(null, pts)), hi = niceMax(Math.max(stock, r.rop) * 1.1);
    var mg = { l: 50, r: 14, t: 12, b: 26 }, iw = W - mg.l - mg.r, ih = H - mg.t - mg.b;
    var x = function (i) { return mg.l + iw * (i + 0.5) / 4; };
    var y = function (v) { return mg.t + ih * (hi - v) / (hi - lo); };
    var bw = Math.min(46, iw / 4 * 0.55), g = '';
    [lo, (lo + hi) / 2, hi].concat(lo < 0 ? [0] : []).forEach(function (v) {
      g += '<line x1="' + mg.l + '" x2="' + (mg.l + iw) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 0 ? '#9AA5B1' : C.grid) + '"/>';
      g += '<text x="' + (mg.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="ax">' + fmt0(v) + '</text>';
    });
    pts.forEach(function (v, i) {
      var y0 = y(Math.max(v, 0)), h = Math.abs(y(v) - y(0));
      g += '<rect x="' + (x(i) - bw / 2) + '" y="' + (v >= 0 ? y0 : y(0)) + '" width="' + bw + '" height="' + Math.max(h, 1) + '" fill="' + (v <= r.rop ? '#D98C7F' : C.proj) + '" rx="2"/>';
      g += '<text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="middle" class="ax">' + labs[i] + '</text>';
    });
    g += '<line x1="' + mg.l + '" x2="' + (mg.l + iw) + '" y1="' + y(r.rop) + '" y2="' + y(r.rop) + '" stroke="' + C.rop + '" stroke-width="2" stroke-dasharray="6 4"/>';
    g += '<line x1="' + mg.l + '" x2="' + (mg.l + iw) + '" y1="' + y(r.ss) + '" y2="' + y(r.ss) + '" stroke="' + C.ss + '" stroke-width="1.5" stroke-dasharray="2 3"/>';
    el.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Projected inventory now and at the end of the next 3 months against the reorder point of ' + fmt0(r.rop) + ' units.">' + g + '</svg>';
  }

  function renderKpis() {
    var s = sku(), m = method(), f = s.f[m], tot = f[0] + f[1] + f[2], rel = reliability(s.wape[m]);
    $('dq-k-avg').textContent = fmt0(s.avg);
    $('dq-k-avg-sub').textContent = s.trend + ' · ' + s.var.toLowerCase() + ' variability';
    $('dq-k-class').textContent = s.cls;
    $('dq-k-class-sub').textContent = s.zeros ? s.zeros + ' of ' + s.h.length + ' months with zero demand' : 'CV ' + s.cv.toFixed(2) + ' · ' + s.season.replace(/\s*\(.*\)/, '');
    $('dq-k-method').textContent = m;
    $('dq-k-method-sub').innerHTML = 'Backtest error ' + pct1(s.wape[m]) + ' <span class="rag ' + (rel === 'Good' ? 'rag-green' : rel === 'Fair' ? 'rag-amber' : 'rag-red') + '">' + rel + '</span>';
    $('dq-k-total').textContent = fmt0(tot);
    $('dq-k-total-sub').textContent = D.months[0] + ' to ' + D.months[2] + ' · units';
    $('dq-fc-cap').textContent = s.name + ': last 24 months and the next 3 months. Gold = ' + m + (state.method === 'auto' ? ' (picked automatically)' : '') + '; grey = the other four methods.';
    $('dq-model').textContent = s.model[m];
  }

  function render() {
    var s = sku();
    app.querySelectorAll('[data-sku]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-sku') === state.sku)); });
    app.querySelectorAll('#dq-methods [data-method]').forEach(function (b) {
      var k = b.getAttribute('data-method'); b.setAttribute('aria-pressed', String(k === state.method));
      if (k === 'auto') b.textContent = 'Best (auto): ' + s.best;
    });
    if (!state.inv) resetInv();
    renderKpis(); drawForecast(); drawAccuracy(); renderPlan(); renderInventory();
    $('dq-live').textContent = s.id + ', ' + method() + ' forecast. Reorder status: ' + $('dq-alert').textContent + '.';
  }

  $('dq-low').value = Math.round(state.low * 100); $('dq-high').value = Math.round(state.high * 100);
  render();
  onResize($('dq-chart-fc'), drawForecast);
  onResize($('dq-chart-inv'), renderInventory);
})(typeof window !== 'undefined' ? window : this);
