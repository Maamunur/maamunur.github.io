/* CAPEX Procurement Control Tower — demo model (shared by page + tests) */
var PCT = (function () {
  var STAGES = ['PR raised','RFQ issued','Bids received','Evaluation complete','Award','PO / contract','LC / advance','Ready to ship / FAT','Shipped','Port arrival','Customs cleared','Delivered to site','Installed'];
  var DUR = { Import: [0,7,21,14,7,7,14,null,10,30,10,5,null], Local: [0,7,14,7,7,7,7,null,0,0,0,7,null] };
  var M = 30.4;
  var PKG = [
    ['P01','Core processing equipment','Import',true, 12,120,45,31.0,'USD'],
    ['P02','Freezing system','Import',true, 12,90,30,7.2,'USD'],
    ['P03','Pre-processing line','Import',true, 12,75,30,6.1,'USD'],
    ['P04','Packing and QC line','Import',true, 12,60,21,4.6,'USD'],
    ['P05','Process utilities','Import',true, 12,90,45,9.8,'USD'],
    ['P06','Civil works and cold store','Local',true, 12,150,0,24.8,'BDT'],
    ['P07','Food-safety certification','Local',false,15,30,0,1.5,'BDT'],
    ['P08','Site lease','Local',false, 5,0,0,0.9,'BDT'],
    ['P09','Installation and erection','Local',true, 12,15,0,3.4,'BDT'],
    ['P10','Power connection','Local',true, 11,120,30,4.5,'BDT'],
    ['P11','Material handling system','Local',false,12,60,20,1.1,'BDT'],
    ['P12','Engineering and design','Local',false, 4,75,0,0.9,'BDT']
  ];
  var COST_ONLY = [['C13','Freight, insurance and port charges (all imports)',4.2]];
  var TARGET = 20 * M, COMMISSION = 180, AMBER = 14;

  function plan(p) {
    var need = p.need * M, d = DUR[p.type].slice(); d[7] = p.lead;
    var pl = new Array(13); pl[11] = need;
    for (var k = 11; k >= 1; k--) pl[k - 1] = pl[k] - d[k];
    pl[12] = need + p.install;
    return { pl: pl, d: d, need: need };
  }
  function evalPkg(p, st, status) {
    var P = plan(p), d = P.d, s = st.stage, e = new Array(13), k;
    if (s === 0) { e[0] = Math.max(status, status) + st.delay; }
    else { for (k = 0; k < s; k++) e[k] = Math.min(P.pl[k], status); }
    var start = s === 0 ? 1 : s;
    if (s > 0) { e[s] = Math.max(e[s - 1] + d[s], status) + st.delay; start = s + 1; }
    for (k = start; k <= 11; k++) e[k] = e[k - 1] + d[k];
    var earliest = e[11];
    var deliv = Math.max(P.need, earliest);
    var inst = deliv + p.install;
    var hand = Math.round(P.need - earliest);
    var rag = s >= 13 ? 'Complete' : (hand < 0 ? 'Red' : (hand < AMBER ? 'Amber' : 'Green'));
    var next = s >= 13 ? null : (p.type === 'Local' && s >= 7 && s <= 10 ? 11 : s);
    return { plan: P.pl, need: P.need, deliv: deliv, inst: inst, hand: hand, rag: rag, next: next };
  }
  function run(state) {
    var rows = PKG.map(function (a, i) {
      var p = { id: a[0], name: a[1], type: a[2], crit: a[3], need: a[4], lead: a[5], install: a[6], budget: a[7], ccy: a[8] };
      var st = state.pkg[i], r = evalPkg(p, st, state.status);
      var award = st.award === '' || st.award == null ? null : +st.award;
      var eac = award == null ? p.budget : award * (p.ccy === 'USD' ? 1 + state.fx / 100 : 1);
      var committed = st.stage >= 6 ? eac : 0;
      return { p: p, st: st, r: r, award: award, eac: eac, committed: committed, fxImpact: award != null && p.ccy === 'USD' ? award * state.fx / 100 : 0 };
    });
    var crit = rows.filter(function (x) { return x.p.crit; });
    var drive = crit.reduce(function (a, b) { return b.r.inst > a.r.inst ? b : a; });
    var ready = drive.r.inst + COMMISSION;
    var co = COST_ONLY.reduce(function (s, c) { return s + c[2]; }, 0);
    var budget = rows.reduce(function (s, x) { return s + x.p.budget; }, 0) + co;
    var eac = rows.reduce(function (s, x) { return s + x.eac; }, 0) + co;
    var committed = rows.reduce(function (s, x) { return s + x.committed; }, 0);
    var fx = rows.reduce(function (s, x) { return s + x.fxImpact; }, 0);
    var cnt = { Red: 0, Amber: 0, Green: 0, Complete: 0 };
    rows.forEach(function (x) { cnt[x.r.rag]++; });
    var pipe = STAGES.map(function () { return 0; }); var notStarted = 0;
    rows.forEach(function (x) { if (x.st.stage === 0) notStarted++; else pipe[x.st.stage - 1]++; });
    var margin = Math.round(TARGET - ready);
    return { rows: rows, ready: ready, target: TARGET, margin: margin, plantRag: margin < 0 ? 'Red' : (margin < AMBER ? 'Amber' : 'Green'), drive: drive, budget: budget, eac: eac, committed: committed, fx: fx, cnt: cnt, pipe: pipe, notStarted: notStarted, costOnly: co };
  }
  function defaults() {
    var stg = { P01: [4, 0], P02: [6, 0], P03: [4, 0], P04: [3, 0], P05: [3, 0], P06: [4, 0], P07: [0, 0], P08: [13, 0], P09: [0, 0], P10: [2, 0], P11: [1, 0], P12: [13, 0] };
    var aw = { P02: 6.9, P08: 0.9, P12: 0.85 };
    return { status: 6 * M, fx: 0, pkg: PKG.map(function (a) { return { stage: stg[a[0]][0], delay: stg[a[0]][1], award: aw[a[0]] != null ? aw[a[0]] : '' }; }) };
  }
  return { STAGES: STAGES, PKG: PKG, COST_ONLY: COST_ONLY, M: M, run: run, defaults: defaults, plan: plan };
})();
if (typeof module !== 'undefined') module.exports = PCT;

/* ---------- UI ---------- */
(function () {
  var root = document.getElementById('pct-demo');
  if (!root || typeof PCT === 'undefined') return;
  var M = PCT.M, st, tab = 'Dashboard';
  function h(t, a, html) { var e = document.createElement(t); for (var k in (a || {})) e.setAttribute(k, a[k]); if (html != null) e.innerHTML = html; return e; }
  function mo(d) { return 'M' + (d / M).toFixed(1); }
  function rag(r) { return '<span class="rag rag-' + r.toLowerCase() + '">' + r + '</span>'; }
  function stageName(s) { return s === 0 ? 'Not started' : PCT.STAGES[s - 1]; }
  function reset() { st = PCT.defaults(); render(); }
  function num(val, min, max, step, on, label, cls) { var i = h('input', { type: 'number', min: min, max: max, step: step, value: val, 'aria-label': label, 'class': cls || '' }); i.addEventListener('change', function () { var v = parseFloat(i.value); if (isNaN(v)) v = 0; on(Math.max(min, Math.min(max, v))); render(); }); return i; }

  function render() {
    var R = PCT.run(st);
    root.innerHTML = '';
    var bar = h('div', { 'class': 'xl-bar' });
    bar.appendChild(h('span', { 'class': 'xl-file' }, 'CAPEX_Procurement_Control_Tower_DEMO.xlsx · live'));
    var tb = h('span', { 'class': 'xl-tabs', role: 'tablist', 'aria-label': 'Workbook sheets' });
    ['Dashboard', 'Schedule', 'Cost'].forEach(function (t) {
      var b = h('button', { type: 'button', role: 'tab', 'aria-selected': t === tab ? 'true' : 'false', 'class': t === tab ? 'on' : '' }, t);
      b.addEventListener('click', function () { tab = t; render(); }); tb.appendChild(b);
    });
    bar.appendChild(tb); root.appendChild(bar);

    // status slider (all tabs)
    var ctl = h('div', { 'class': 'pct-ctl' });
    var lab = h('label', {}, '<span>Status date</span>');
    var rng = h('input', { type: 'range', min: '1', max: '14', step: '1', value: String(Math.round(st.status / M)), 'aria-label': 'Status date, project month' });
    var out = h('output', {}, 'Month ' + Math.round(st.status / M));
    rng.addEventListener('input', function () { st.status = +rng.value * M; render(); var n = root.querySelector('input[type=range]'); if (n) n.focus(); });
    lab.appendChild(rng); lab.appendChild(out); ctl.appendChild(lab);
    if (tab === 'Cost') {
      var lf = h('label', {}, '<span>FX move on USD contracts</span>');
      var fr = h('input', { type: 'range', min: '-10', max: '20', step: '1', value: String(st.fx), 'aria-label': 'FX move on USD contracts, percent' });
      var fo = h('output', {}, (st.fx > 0 ? '+' : '') + st.fx + '%');
      fr.addEventListener('input', function () { st.fx = +fr.value; render(); var n = root.querySelectorAll('input[type=range]')[1]; if (n) n.focus(); });
      lf.appendChild(fr); lf.appendChild(fo); ctl.appendChild(lf);
    }
    root.appendChild(ctl);

    if (tab === 'Dashboard') {
      var k = h('div', { 'class': 'pct-kpis' });
      k.innerHTML =
        '<div class="pct-kpi k-' + R.plantRag.toLowerCase() + '"><span>Plant ready (forecast)</span><strong>' + mo(R.ready) + '</strong><em>Target M20 · ' + (R.margin >= 0 ? R.margin + ' days in hand' : (-R.margin) + ' days late') + '</em></div>' +
        '<div class="pct-kpi"><span>Driving package</span><strong>' + R.drive.p.id + '</strong><em>' + R.drive.p.name + '</em></div>' +
        '<div class="pct-kpi"><span>Packages R · A · G · ✓</span><strong>' + R.cnt.Red + ' · ' + R.cnt.Amber + ' · ' + R.cnt.Green + ' · ' + R.cnt.Complete + '</strong><em>12 packages</em></div>' +
        '<div class="pct-kpi"><span>Committed</span><strong>' + Math.round(R.committed / R.budget * 100) + '%</strong><em>of budget (index ' + R.budget.toFixed(0) + ')</em></div>' +
        '<div class="pct-kpi"><span>Forecast at completion</span><strong>' + R.eac.toFixed(1) + '</strong><em>' + (R.eac - R.budget >= 0 ? '+' : '') + (R.eac - R.budget).toFixed(1) + ' vs budget</em></div>';
      root.appendChild(k);
      var pp = h('div', { 'class': 'pct-pipe' }); var mx = Math.max.apply(null, R.pipe.concat([R.notStarted, 1]));
      var html = '<p class="pct-h">Pipeline: packages by stage reached</p><ol>';
      html += '<li><span>Not started</span><b style="--w:' + (R.notStarted / mx * 100) + '%"></b><i>' + R.notStarted + '</i></li>';
      PCT.STAGES.forEach(function (s, i) { html += '<li><span>' + s + '</span><b style="--w:' + (R.pipe[i] / mx * 100) + '%"></b><i>' + R.pipe[i] + '</i></li>'; });
      pp.innerHTML = html + '</ol>'; root.appendChild(pp);
      var rows = R.rows.slice().sort(function (a, b) { return (a.r.rag === 'Complete') - (b.r.rag === 'Complete') || a.r.hand - b.r.hand; });
      var w = h('div', { 'class': 'table-scroll' }), t = h('table');
      t.innerHTML = '<caption class="pct-h">Watchlist, tightest first</caption><thead><tr><th scope="col">Package</th><th scope="col">Stage reached</th><th scope="col">Next milestone</th><th scope="col">Days in hand</th><th scope="col">RAG</th></tr></thead>';
      var tbd = h('tbody');
      rows.forEach(function (x) { tbd.innerHTML += '<tr><th scope="row">' + x.p.id + ' · ' + x.p.name + (x.p.crit ? ' <small>critical</small>' : '') + '</th><td>' + stageName(x.st.stage) + '</td><td>' + (x.r.next == null ? '—' : PCT.STAGES[x.r.next]) + '</td><td>' + (x.r.rag === 'Complete' ? '—' : x.r.hand) + '</td><td>' + rag(x.r.rag) + '</td></tr>'; });
      t.appendChild(tbd); w.appendChild(t); root.appendChild(w);
    } else if (tab === 'Schedule') {
      var w2 = h('div', { 'class': 'table-scroll' }), t2 = h('table');
      t2.innerHTML = '<thead><tr><th scope="col">Package</th><th scope="col">Type</th><th scope="col">Need-by</th><th scope="col">Stage reached</th><th scope="col">Slip (+) / expedite (−), days</th><th scope="col">Forecast delivered</th><th scope="col">Days in hand</th><th scope="col">RAG</th></tr></thead>';
      var b2 = h('tbody');
      R.rows.forEach(function (x, i) {
        var tr = h('tr'); tr.appendChild(h('th', { scope: 'row' }, x.p.id + ' · ' + x.p.name + (x.p.crit ? ' <small>critical</small>' : '')));
        tr.appendChild(h('td', {}, x.p.type)); tr.appendChild(h('td', {}, 'M' + x.p.need));
        var sel = h('select', { 'aria-label': 'Stage reached, ' + x.p.name });
        for (var s = 0; s <= 13; s++) { var o = h('option', { value: s }, s === 0 ? 'Not started' : s + ' · ' + PCT.STAGES[s - 1]); if (s === x.st.stage) o.selected = true; sel.appendChild(o); }
        sel.addEventListener('change', function () { st.pkg[i].stage = +sel.value; render(); });
        var td = h('td'); td.appendChild(sel); tr.appendChild(td);
        var td2 = h('td'); td2.appendChild(num(x.st.delay, -60, 180, 1, function (v) { st.pkg[i].delay = Math.round(v); }, 'Slip or expedite in days, ' + x.p.name)); tr.appendChild(td2);
        tr.appendChild(h('td', {}, x.r.rag === 'Complete' ? '—' : mo(x.r.deliv)));
        tr.appendChild(h('td', {}, x.r.rag === 'Complete' ? '—' : String(x.r.hand)));
        tr.appendChild(h('td', {}, rag(x.r.rag)));
        b2.appendChild(tr);
      });
      t2.appendChild(b2); w2.appendChild(t2); root.appendChild(w2);
    } else {
      var w3 = h('div', { 'class': 'table-scroll' }), t3 = h('table');
      t3.innerHTML = '<thead><tr><th scope="col">Package</th><th scope="col">Currency</th><th scope="col">Budget</th><th scope="col">Award value</th><th scope="col">Forecast (EAC)</th><th scope="col">Budget − EAC</th><th scope="col">Committed</th></tr></thead>';
      var b3 = h('tbody');
      R.rows.forEach(function (x, i) {
        var tr = h('tr'); tr.appendChild(h('th', { scope: 'row' }, x.p.id + ' · ' + x.p.name));
        tr.appendChild(h('td', {}, x.p.ccy)); tr.appendChild(h('td', {}, x.p.budget.toFixed(1)));
        var ai = h('input', { type: 'number', min: '0', max: '60', step: '0.1', value: x.award == null ? '' : x.award, placeholder: 'not awarded', 'aria-label': 'Award value, ' + x.p.name });
        ai.addEventListener('change', function () { st.pkg[i].award = ai.value === '' ? '' : Math.max(0, Math.min(60, +ai.value)); render(); });
        var td = h('td'); td.appendChild(ai); tr.appendChild(td);
        var v = x.p.budget - x.eac;
        tr.appendChild(h('td', {}, x.eac.toFixed(1))); tr.appendChild(h('td', { 'class': v < 0 ? 'x' : '' }, (v >= 0 ? '+' : '') + v.toFixed(1)));
        tr.appendChild(h('td', {}, x.committed ? x.committed.toFixed(1) : '—'));
        b3.appendChild(tr);
      });
      b3.innerHTML += '<tr><th scope="row">' + PCT.COST_ONLY[0][1] + ' <small>cost only</small></th><td>BDT</td><td>' + R.costOnly.toFixed(1) + '</td><td>—</td><td>' + R.costOnly.toFixed(1) + '</td><td>+0.0</td><td>—</td></tr>';
      var tv = R.budget - R.eac;
      b3.innerHTML += '<tr class="pct-total"><th scope="row">Total</th><td></td><td>' + R.budget.toFixed(1) + '</td><td></td><td>' + R.eac.toFixed(1) + '</td><td class="' + (tv < 0 ? 'x' : '') + '">' + (tv >= 0 ? '+' : '') + tv.toFixed(1) + '</td><td>' + R.committed.toFixed(1) + '</td></tr>';
      t3.appendChild(b3); w3.appendChild(t3); root.appendChild(w3);
      root.appendChild(h('p', { 'class': 'pct-note' }, 'Commitment switches on when the PO or contract stage is reached. FX moves apply to awarded USD contracts. FX impact now: ' + (R.fx >= 0 ? '+' : '') + R.fx.toFixed(1) + '.'));
    }
    var res = h('div', { 'class': 'xl-result' });
    res.innerHTML = '<span>Plant ready</span><strong class="' + (R.plantRag === 'Red' ? 'x' : '') + '">' + mo(R.ready) + ' · ' + R.plantRag + '</strong><em>' + (R.margin >= 0 ? R.margin + ' days in hand' : (-R.margin) + ' days late') + ' against Month 20 · driven by ' + R.drive.p.id + ' ' + R.drive.p.name + '</em>';
    var rs = h('button', { type: 'button', 'class': 'xl-reset' }, 'Reset demo'); rs.addEventListener('click', reset); res.appendChild(rs);
    root.appendChild(res);
    var live = document.getElementById('pct-demo-live'); if (live) live.textContent = 'Plant ready ' + mo(R.ready) + ', ' + R.plantRag;
  }
  reset();
})();
