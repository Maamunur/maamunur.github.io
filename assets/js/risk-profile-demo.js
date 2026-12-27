/* Risk Profile, demo model. Demo data only; budget index = 100. Shared by the page and tests. */
var RPD = (function () {
  var PB = [0, 0.1, 0.25, 0.45, 0.7];      // probability bands, rating 1..5
  var CB = [0, 0.5, 1.5, 4, 8];            // cost bands, index points of budget
  var DB = [0, 10, 21, 45, 90];            // delay bands, days
  var LEVELS = ['Very low', 'Low', 'Medium', 'High', 'Very high'];
  // id, category, risk, critical path, owner, before [p, cost, days, other 1-5], strategy, action, response cost, after [p, cost, days, other]
  var R = [
    ['R01', 'Site & approvals', 'Land title registration late', true, 'Project Manager', [0.35, 1, 45, 1], 'Mitigate', 'Title search before the last land payment; register early', 0.1, [0.2, 0.5, 21, 1]],
    ['R02', 'Site & approvals', 'Environmental clearance late', true, 'Project Manager', [0.4, 1.5, 45, 1], 'Mitigate', 'File early; meet the regulator on category beforehand', 0.2, [0.25, 1, 21, 1]],
    ['R03', 'Site & approvals', 'Power connection late', true, 'Project Manager', [0.55, 3, 90, 1], 'Mitigate', 'Apply early; monthly review with the utility; standby generator', 0.8, [0.35, 2, 45, 1]],
    ['R04', 'Financing', 'Loan sanction later than plan', true, 'Accounts Manager', [0.45, 1, 60, 3], 'Mitigate', 'Sponsor documents ready; approach two lenders in parallel', 0.2, [0.3, 0.5, 30, 2]],
    ['R05', 'Procurement', 'Quotations above the estimates', false, 'Supply Chain Manager', [0.55, 6, 0, 1], 'Mitigate', 'Three quotations per package; fixed-price contracts', 0.1, [0.35, 3, 0, 1]],
    ['R06', 'Procurement', 'Supplier default after advance payment', false, 'Supply Chain Manager', [0.1, 15, 120, 3], 'Transfer', 'Pay by L/C or against an advance payment guarantee; hold back 5-10% to site acceptance', 0.8, [0.03, 3, 30, 2]],
    ['R07', 'Procurement', 'Main equipment delivered late', true, 'Supply Chain Manager', [0.35, 2, 30, 1], 'Mitigate', 'Weekly factory progress reports; book the vessel at factory test', 0.1, [0.25, 1, 14, 1]],
    ['R08', 'Construction', 'Civil works slip in the monsoon', true, 'Project Manager', [0.5, 2, 45, 1], 'Mitigate', 'Dry-season foundations; liquidated damages in the contract', 0.5, [0.25, 1, 21, 1]],
    ['R09', 'Technical & operations', 'Equipment below rated throughput', false, 'Production Manager', [0.3, 4, 30, 4], 'Avoid', 'Written performance guarantee with a penalty; trial on local fruit', 0.2, [0.12, 2, 14, 3]],
    ['R10', 'Technical & operations', 'Commissioning faults', true, 'Production Manager', [0.35, 1.5, 21, 2], 'Mitigate', 'Supplier engineers on site; factory and site acceptance tests in the order', 0.5, [0.2, 1, 10, 2]],
    ['R11', 'Raw material', 'Seasonal crop shortfall', false, 'Supply Chain Manager', [0.25, 0, 0, 4], 'Mitigate', 'Two sourcing regions; frozen buffer stock', 0.3, [0.15, 0, 0, 3]],
    ['R12', 'Market & commercial', 'Export price below plan', false, 'Export Sales Manager', [0.5, 0, 0, 5], 'Mitigate', 'Letters of intent with price and volume before financial close', 0.3, [0.3, 0, 0, 4]],
    ['R13', 'Market & commercial', 'Slower sales ramp-up', false, 'Export Sales Manager', [0.45, 0, 0, 4], 'Mitigate', 'Hire the export lead early; buyer samples; trade fairs', 0.5, [0.3, 0, 0, 3]],
    ['R14', 'Food safety', 'Shipment rejected for residue', false, 'QA Manager', [0.15, 0, 0, 5], 'Mitigate', 'Grower program; residue test on every lot', 0.3, [0.08, 0, 0, 4]],
    ['R15', 'Economic & fiscal', 'Exchange rate moves before payment', false, 'Accounts Manager', [0.35, 4, 0, 1], 'Transfer', 'Forward cover on the main import payments', 0.1, [0.35, 2, 0, 1]]
  ];
  var KRI = [
    ['Estimated packages with three quotations', '%', 99, 50, 'lower', 40, 'R05'],
    ['Float before financial close', 'days', 10, 0, 'lower', 6, 'R01-R04'],
    ['Exchange rate move since budget', '%', 2, 5, 'higher', 1.5, 'R15'],
    ['Buyer letters of intent signed', 'number', 2, 1, 'lower', 1, 'R12'],
    ['Contingency used, less work done', '% points', 5, 15, 'higher', 0, 'R05'],
    ['Supplier guarantees received', 'of 3', 3, 2, 'lower', 1, 'R09']
  ];
  function band(v, b) { var r = 1; for (var i = 1; i < b.length; i++) if (v >= b[i]) r = i + 1; return r; }
  function rate(v) {
    var p = band(v[0], PB), i = Math.max(band(v[1], CB), band(v[2], DB), v[3]);
    var s = p * i, r = s >= 15 ? 'Critical' : s >= 10 ? 'High' : s >= 5 ? 'Medium' : 'Low';
    if (i >= 4 && r === 'Low') r = 'Medium';
    return { p: p, i: i, s: s, r: r };
  }
  function defaults() {
    return {
      risks: R.map(function (a) { return { before: a[5].slice(), after: a[9].slice(), on: true }; }),
      kri: KRI.map(function (k) { return k[5]; }), contingency: 8
    };
  }
  function cur(st, i) { return st.risks[i].on ? st.risks[i].after : st.risks[i].before; }
  function rows(st) {
    return R.map(function (a, i) {
      var b = rate(st.risks[i].before), c = rate(cur(st, i));
      return { id: a[0], cat: a[1], name: a[2], crit: a[3], owner: a[4], strat: a[6], action: a[7], cost: a[8], on: st.risks[i].on, before: b, now: c, vb: st.risks[i].before, vn: cur(st, i) };
    });
  }
  function kri(st) {
    return KRI.map(function (k, i) {
      var v = st.kri[i], amber = k[2], red = k[3], lower = k[4] === 'lower', s;
      if (v === '' || v == null || isNaN(v)) s = 'No data';
      else if (lower) s = v <= red ? 'Red' : v < amber ? 'Amber' : 'Green';
      else s = v >= red ? 'Red' : v > amber ? 'Amber' : 'Green';
      return { name: k[0], unit: k[1], amber: amber, red: red, dir: k[4], value: v, status: s, link: k[6] };
    });
  }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function tri(u, a, m, b) { var f = (m - a) / (b - a); return u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); }
  function simulate(st, mode, n) {
    n = n || 1000; var rnd = rng(20261227), cost = [], days = [];
    for (var k = 0; k < n; k++) {
      var c = tri(rnd(), -2, 1, mode === 'before' ? 6 : 4), dmax = 0, dsum = 0;
      for (var i = 0; i < R.length; i++) {
        var v = mode === 'before' ? st.risks[i].before : cur(st, i), u = rnd(), u2 = rnd(), u3 = rnd();
        if (u < v[0]) {
          c += v[1] * tri(u2, 0.6, 1, 1.6);
          if (R[i][3]) { var d = v[2] * tri(u3, 0.6, 1, 1.5); dsum += d; if (d > dmax) dmax = d; }
        }
      }
      cost.push(c); days.push(dmax + 0.3 * (dsum - dmax));
    }
    cost.sort(function (a, b) { return a - b; }); days.sort(function (a, b) { return a - b; });
    function q(a, p) { return a[Math.min(a.length - 1, Math.floor(p * a.length))]; }
    var enough = cost.filter(function (x) { return x <= st.contingency; }).length / n;
    var lo = -2, hi = 30, bins = 16, w = (hi - lo) / bins, hist = new Array(bins).fill(0);
    cost.forEach(function (x) { var b = Math.min(bins - 1, Math.max(0, Math.floor((x - lo) / w))); hist[b]++; });
    var resp = mode === 'before' ? 0 : R.reduce(function (s, a, i) { return s + (st.risks[i].on ? a[8] : 0); }, 0);
    return { p50: q(cost, 0.5), p80: q(cost, 0.8), p90: q(cost, 0.9), enough: enough, d50: q(days, 0.5), d80: q(days, 0.8), hist: hist, lo: lo, w: w, resp: resp };
  }
  function summary(st) {
    var rs = rows(st), ch = function (k) { return rs.filter(function (x) { return x[k].r === 'Critical' || x[k].r === 'High'; }).length; };
    var red = kri(st).filter(function (x) { return x.status === 'Red'; }).length;
    return { rows: rs, chBefore: ch('before'), chNow: ch('now'), kriRed: red, before: simulate(st, 'before'), now: simulate(st, 'now') };
  }
  return { R: R, KRI: KRI, LEVELS: LEVELS, rate: rate, defaults: defaults, rows: rows, kri: kri, simulate: simulate, summary: summary };
})();
if (typeof module !== 'undefined') module.exports = RPD;

/* ---------- UI ---------- */
(function () {
  if (typeof document === 'undefined') return;
  var root = document.getElementById('rpd-demo');
  if (!root || typeof RPD === 'undefined') return;
  var st, tab = 'Dashboard', map = 'now';
  function h(t, a, html) { var e = document.createElement(t); for (var k in (a || {})) e.setAttribute(k, a[k]); if (html != null) e.innerHTML = html; return e; }
  function badge(r) { return '<span class="rpd-r rpd-' + r.toLowerCase().replace(' ', '') + '">' + r + '</span>'; }
  function f1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function reset() { st = RPD.defaults(); render(); }
  function num(val, min, max, step, label, on) {
    var i = h('input', { type: 'number', min: min, max: max, step: step, value: val, 'aria-label': label });
    i.addEventListener('change', function () { var v = parseFloat(i.value); if (isNaN(v)) v = +min; v = Math.max(+min, Math.min(+max, v)); on(v); render(); });
    return i;
  }
  function heat(rs, key) {
    var g = {}; rs.forEach(function (x) { var k = x[key].p + '-' + x[key].i; (g[k] = g[k] || []).push(x.id.slice(1)); });
    var t = '<table class="rpd-heat"><caption>' + (key === 'before' ? 'Before response' : 'After response') + '</caption><tbody>';
    for (var p = 5; p >= 1; p--) {
      t += '<tr><th scope="row">' + RPD.LEVELS[p - 1] + '</th>';
      for (var i = 1; i <= 5; i++) { var s = p * i, z = s >= 15 ? 'c' : s >= 10 ? 'h' : s >= 5 ? 'm' : 'l'; t += '<td class="z-' + z + '">' + (g[p + '-' + i] || []).join(' ') + '</td>'; }
      t += '</tr>';
    }
    t += '<tr class="rpd-ax"><th scope="row"></th>' + RPD.LEVELS.map(function (l) { return '<th scope="col">' + l + '</th>'; }).join('') + '</tr></tbody></table>';
    return t;
  }
  function render() {
    var S = RPD.summary(st), rs = S.rows;
    root.innerHTML = '';
    var bar = h('div', { 'class': 'xl-bar' });
    bar.appendChild(h('span', { 'class': 'xl-file' }, 'Risk_Profile_DEMO.xlsx · live'));
    var tb = h('span', { 'class': 'xl-tabs', role: 'tablist', 'aria-label': 'Workbook sheets' });
    ['Dashboard', 'Register', 'Responses', 'Simulation', 'KRI'].forEach(function (t) {
      var b = h('button', { type: 'button', role: 'tab', 'aria-selected': t === tab ? 'true' : 'false', 'class': t === tab ? 'on' : '' }, t);
      b.addEventListener('click', function () { tab = t; render(); }); tb.appendChild(b);
    });
    bar.appendChild(tb); root.appendChild(bar);

    if (tab === 'Dashboard') {
      var k = h('div', { 'class': 'pct-kpis' });
      k.innerHTML =
        '<div class="pct-kpi"><span>Critical + High threats</span><strong>' + S.chBefore + ' → ' + S.chNow + '</strong><em>before → after response, of 15</em></div>' +
        '<div class="pct-kpi"><span>Contingency need, P80</span><strong>' + f1(S.before.p80) + ' → ' + f1(S.now.p80) + '</strong><em>index points; contingency ' + st.contingency + '</em></div>' +
        '<div class="pct-kpi"><span>Chance contingency is enough</span><strong>' + pct(S.before.enough) + ' → ' + pct(S.now.enough) + '</strong><em>1,000 simulated runs</em></div>' +
        '<div class="pct-kpi"><span>Delay to start, P80</span><strong>' + Math.round(S.before.d80) + ' → ' + Math.round(S.now.d80) + '</strong><em>days, critical-path risks</em></div>' +
        '<div class="pct-kpi"><span>Indicators at red</span><strong>' + S.kriRed + '</strong><em>of 6</em></div>';
      root.appendChild(k);
      var sw = h('div', { 'class': 'pct-ctl' });
      var lab = h('label', {}, '<span>Heat map</span>');
      ['before', 'now'].forEach(function (m) {
        var b = h('button', { type: 'button', 'class': 'rpd-tog' + (map === m ? ' on' : ''), 'aria-pressed': map === m ? 'true' : 'false' }, m === 'before' ? 'Before response' : 'After response');
        b.addEventListener('click', function () { map = m; render(); }); lab.appendChild(b);
      });
      sw.appendChild(lab); root.appendChild(sw);
      var hm = h('div', { 'class': 'rpd-heatwrap' });
      hm.innerHTML = '<p class="rpd-axis">Probability ↑ · Impact →</p>' + heat(rs, map) + '<p class="rpd-note">Numbers are risk IDs: 03 = R03. Turn responses on or off in the Responses sheet.</p>';
      root.appendChild(hm);
      var top = rs.slice().sort(function (a, b) { return b.before.s - a.before.s || a.id.localeCompare(b.id); }).slice(0, 6);
      var w = h('div', { 'class': 'table-scroll' }), t = h('table');
      t.innerHTML = '<caption class="pct-h">Top threats before response</caption><thead><tr><th scope="col">Risk</th><th scope="col">Score</th><th scope="col">Rating</th><th scope="col">Now</th><th scope="col">Strategy</th><th scope="col">Owner</th></tr></thead>';
      var bd = h('tbody');
      top.forEach(function (x) { bd.innerHTML += '<tr><th scope="row">' + x.id + ' · ' + x.name + '</th><td>' + x.before.s + '</td><td>' + badge(x.before.r) + '</td><td>' + badge(x.now.r) + '</td><td>' + x.strat + '</td><td>' + x.owner + '</td></tr>'; });
      t.appendChild(bd); w.appendChild(t); root.appendChild(w);
    } else if (tab === 'Register') {
      root.appendChild(h('p', { 'class': 'rpd-help' }, 'Yellow cells are inputs. Impact is the highest of cost, delay and other (quality, safety, market or financing, 1 to 5). Score = probability rating × impact rating.'));
      var w2 = h('div', { 'class': 'table-scroll' }), t2 = h('table');
      t2.innerHTML = '<thead><tr><th scope="col">Risk</th><th scope="col">Category</th><th scope="col">Probability %</th><th scope="col">Cost (index)</th><th scope="col">Delay (days)</th><th scope="col">Other (1-5)</th><th scope="col">P × I</th><th scope="col">Rating</th></tr></thead>';
      var b2 = h('tbody');
      rs.forEach(function (x, i) {
        var tr = h('tr'); tr.appendChild(h('th', { scope: 'row' }, x.id + ' · ' + x.name + (x.crit ? ' <small>critical path</small>' : '')));
        tr.appendChild(h('td', {}, x.cat));
        var v = st.risks[i].before;
        [[Math.round(v[0] * 100), 0, 95, 5, 'Probability, ' + x.name, function (n) { v[0] = n / 100; }],
         [v[1], 0, 30, 0.5, 'Cost, ' + x.name, function (n) { v[1] = n; }],
         [v[2], 0, 180, 5, 'Delay in days, ' + x.name, function (n) { v[2] = Math.round(n); }],
         [v[3], 1, 5, 1, 'Other impact rating, ' + x.name, function (n) { v[3] = Math.round(n); }]].forEach(function (c) { var td = h('td'); td.appendChild(num(c[0], c[1], c[2], c[3], c[4], c[5])); tr.appendChild(td); });
        tr.appendChild(h('td', {}, x.before.p + ' × ' + x.before.i + ' = ' + x.before.s));
        tr.appendChild(h('td', {}, badge(x.before.r)));
        b2.appendChild(tr);
      });
      t2.appendChild(b2); w2.appendChild(t2); root.appendChild(w2);
    } else if (tab === 'Responses') {
      root.appendChild(h('p', { 'class': 'rpd-help' }, 'Tick a response to put it in place. The dashboard, heat map and simulation use the after-response values for every ticked row.'));
      var w3 = h('div', { 'class': 'table-scroll' }), t3 = h('table');
      t3.innerHTML = '<thead><tr><th scope="col">Risk</th><th scope="col">In place</th><th scope="col">Strategy</th><th scope="col">Action</th><th scope="col">Cost (index)</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>';
      var b3 = h('tbody');
      rs.forEach(function (x, i) {
        var tr = h('tr'); tr.appendChild(h('th', { scope: 'row' }, x.id + ' · ' + x.name));
        var cb = h('input', { type: 'checkbox', 'aria-label': 'Response in place, ' + x.name }); cb.checked = st.risks[i].on;
        cb.addEventListener('change', function () { st.risks[i].on = cb.checked; render(); });
        var td = h('td'); td.appendChild(cb); tr.appendChild(td);
        tr.appendChild(h('td', {}, x.strat)); tr.appendChild(h('td', { 'class': 'rpd-act' }, x.action)); tr.appendChild(h('td', {}, f1(x.cost)));
        tr.appendChild(h('td', {}, badge(x.before.r))); tr.appendChild(h('td', {}, badge(RPD.rate(st.risks[i].after).r)));
        b3.appendChild(tr);
      });
      t3.appendChild(b3); w3.appendChild(t3); root.appendChild(w3);
    } else if (tab === 'Simulation') {
      var ctl = h('div', { 'class': 'pct-ctl' });
      var lb = h('label', {}, '<span>Contingency in the budget</span>');
      var r = h('input', { type: 'range', min: '0', max: '20', step: '1', value: String(st.contingency), 'aria-label': 'Contingency, index points' });
      var o = h('output', {}, st.contingency + ' pts');
      r.addEventListener('input', function () { st.contingency = +r.value; render(); var n = root.querySelector('input[type=range]'); if (n) n.focus(); });
      lb.appendChild(r); lb.appendChild(o); ctl.appendChild(lb); root.appendChild(ctl);
      var sm = h('div', { 'class': 'rpd-sim' });
      [['before', 'Before response', S.before], ['now', 'With responses in place', S.now]].forEach(function (m) {
        var R2 = m[2], mx = Math.max.apply(null, R2.hist.concat([1]));
        var bars = R2.hist.map(function (c, j) { var x0 = R2.lo + j * R2.w, over = x0 + R2.w > st.contingency; return '<i class="' + (over ? 'ov' : '') + '" style="--h:' + (c / mx * 100) + '%" title="' + f1(x0) + ' to ' + f1(x0 + R2.w) + ': ' + c + ' runs"></i>'; }).join('');
        sm.innerHTML += '<div class="rpd-simcol"><p class="pct-h">' + m[1] + '</p><div class="rpd-hist" role="img" aria-label="' + m[1] + ': distribution of cost above the base estimate">' + bars + '</div><p class="rpd-hx"><span>' + R2.lo + '</span><span>cost above base estimate, index points</span><span>' + (R2.lo + R2.w * R2.hist.length) + '</span></p>' +
          '<dl><div><dt>P50</dt><dd>' + f1(R2.p50) + '</dd></div><div><dt>P80</dt><dd>' + f1(R2.p80) + '</dd></div><div><dt>P90</dt><dd>' + f1(R2.p90) + '</dd></div><div><dt>Contingency enough</dt><dd>' + pct(R2.enough) + '</dd></div><div><dt>Delay P80</dt><dd>' + Math.round(R2.d80) + ' d</dd></div>' + (m[0] === 'now' ? '<div><dt>Response cost</dt><dd>' + f1(R2.resp) + '</dd></div>' : '') + '</dl></div>';
      });
      root.appendChild(sm);
      root.appendChild(h('p', { 'class': 'rpd-note' }, 'Each run draws every risk against its probability, then a cost and delay from a range around its value, plus base-estimate uncertainty. Bars beyond the contingency are shaded. The seed is fixed, so results repeat.'));
    } else {
      var K = RPD.kri(st), w4 = h('div', { 'class': 'table-scroll' }), t4 = h('table');
      t4.innerHTML = '<thead><tr><th scope="col">Indicator</th><th scope="col">Linked risk</th><th scope="col">Unit</th><th scope="col">Amber</th><th scope="col">Red</th><th scope="col">Latest value</th><th scope="col">Status</th></tr></thead>';
      var b4 = h('tbody');
      K.forEach(function (x, i) {
        var tr = h('tr'); tr.appendChild(h('th', { scope: 'row' }, x.name)); tr.appendChild(h('td', {}, x.link)); tr.appendChild(h('td', {}, x.unit));
        tr.appendChild(h('td', {}, (x.dir === 'lower' ? 'below ' : 'above ') + x.amber)); tr.appendChild(h('td', {}, (x.dir === 'lower' ? 'at or below ' : 'at or above ') + x.red));
        var td = h('td'); td.appendChild(num(x.value, -100, 200, 0.5, 'Latest value, ' + x.name, function (n) { st.kri[i] = n; })); tr.appendChild(td);
        tr.appendChild(h('td', {}, x.status === 'No data' ? 'No data' : '<span class="rag rag-' + x.status.toLowerCase() + '">' + x.status + '</span>'));
        b4.appendChild(tr);
      });
      t4.appendChild(b4); w4.appendChild(t4); root.appendChild(w4);
    }
    var res = h('div', { 'class': 'xl-result' });
    res.innerHTML = '<span>Contingency</span><strong class="' + (S.now.enough < 0.8 ? 'x' : '') + '">' + pct(S.now.enough) + ' chance it is enough</strong><em>P80 need ' + f1(S.now.p80) + ' against ' + st.contingency + ' points · ' + S.chNow + ' Critical or High threats left</em>';
    var rsb = h('button', { type: 'button', 'class': 'xl-reset' }, 'Reset demo'); rsb.addEventListener('click', reset); res.appendChild(rsb);
    root.appendChild(res);
    var live = document.getElementById('rpd-demo-live'); if (live) live.textContent = pct(S.now.enough) + ' chance contingency is enough; ' + S.chNow + ' Critical or High threats';
  }
  reset();
})();
