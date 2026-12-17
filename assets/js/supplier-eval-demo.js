/* Supplier evaluation live demo — illustrative data, costs as an index (Supplier B landed cost = 100) */
(function () {
  var root = document.getElementById('se-demo');
  if (!root) return;
  var SUP = ['A', 'B', 'C', 'D', 'E'];
  var CRIT = [
    ['A1', 'Process performance', 10], ['A2', 'Energy efficiency', 8], ['A3', 'Hygienic design', 6], ['A4', 'Control and data', 6],
    ['B1', 'Guaranteed throughput', 8], ['B2', 'Configuration resilience', 4], ['B3', 'Expansion path', 3],
    ['D1', 'Response time and local presence', 6], ['D2', 'Spares availability', 5], ['D3', 'Commissioning and training', 4], ['D4', 'Warranty and guarantees', 5],
    ['E1', 'Food-industry references', 4], ['E2', 'Financial stability', 3], ['E3', 'Quality and certification', 3]
  ];
  var AF = (1 - Math.pow(1.1, -10)) / 0.1; // 10 years at 10%
  var PENALTY = 57.14;                       // energy index used when no guarantee
  var DEF = {
    gate: { A: 'Pass', B: 'Pass', C: 'Fail', D: 'Pass', E: 'Pass' },
    score: {
      A: [5, 4, 4, 4, 4, 4, 3, 4, 4, 4, 4, 4, 4, 4], B: [4, 3, 4, 3, 4, 3, 3, 3, 4, 4, 3, 4, 4, 4], C: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
      D: [3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 2, 2, 3, 3], E: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 4, 4]
    },
    visit: { A: 'Pass', B: 'Pass', C: 'Pass', D: 'Pass', E: 'Fail' },
    landed: { A: 109.5, B: 100, C: 114.5, D: 91.7, E: 104.8 },
    energy: { A: 44.29, B: 45.71, C: 42.86, D: 50.0, E: 42.86 },
    guar: { A: true, B: false, C: true, D: true, E: true },
    om: { A: 3.41, B: 4.6, C: 3.57, D: 3.02, E: 3.33 },
    thr: 70
  };
  var st;
  function reset() { st = JSON.parse(JSON.stringify(DEF)); render(); }
  function el(t, a, h) { var e = document.createElement(t); for (var k in (a || {})) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e; }
  function fmt(x, d) { return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); }

  function compute(shift) {
    shift = shift || 0;
    var r = {};
    SUP.forEach(function (s) {
      var pts = 0, aPts = 0;
      CRIT.forEach(function (c, i) { var p = c[2] * st.score[s][i] / 5; pts += p; if (c[0][0] === 'A') aPts += p; });
      var pct = pts / 75;
      var q = st.gate[s] === 'Pass' && pct * 100 >= st.thr;
      var elig = q && st.visit[s] === 'Pass';
      var en = st.guar[s] ? st.energy[s] : PENALTY;
      r[s] = { pts: pts, aPts: aPts, pct: pct, q: q, elig: elig, landed: st.landed[s], pvE: en * AF, pvO: st.om[s] * AF };
      r[s].tco = r[s].landed + r[s].pvE + r[s].pvO;
    });
    var el_ = SUP.filter(function (s) { return r[s].elig; });
    function mn(k) { return Math.min.apply(null, el_.map(function (s) { return r[s][k]; })); }
    SUP.forEach(function (s) {
      var x = r[s];
      if (!x.elig) { x.cost = null; x.total = null; return; }
      x.cost = (5 * mn('landed') / x.landed * 10 + 5 * mn('pvE') / x.pvE * 10 + 5 * mn('pvO') / x.pvO * 5) / 5;
      x.total = x.pts + x.aPts / 30 * shift + x.cost - x.cost / 25 * shift;
    });
    var ranked = el_.slice().sort(function (a, b) { return r[b].total - r[a].total; });
    ranked.forEach(function (s, i) { r[s].rank = i + 1; });
    r._win = ranked[0] || null; r._second = ranked[1] || null;
    return r;
  }

  function why(s, r) {
    if (st.gate[s] !== 'Pass') return 'Out at gate';
    if (!r[s].q) return 'Out at technical';
    if (st.visit[s] !== 'Pass') return 'Out at visit';
    return r[s].rank === 1 ? '1 · Selected' : String(r[s].rank);
  }

  function render() {
    root.innerHTML = '';
    var tabs = ['Gate', 'Technical', 'Visit', 'Cost', 'Summary'];
    var active = root.getAttribute('data-tab') || 'Technical';
    var bar = el('div', { 'class': 'xl-bar' });
    bar.appendChild(el('span', { 'class': 'xl-file' }, 'Supplier_Evaluation_DEMO.xlsx · live'));
    var tb = el('span', { 'class': 'xl-tabs', role: 'tablist', 'aria-label': 'Workbook sheets' });
    tabs.forEach(function (t) {
      var b = el('button', { type: 'button', role: 'tab', 'aria-selected': t === active ? 'true' : 'false', 'class': t === active ? 'on' : '' }, t);
      b.addEventListener('click', function () { root.setAttribute('data-tab', t); render(); });
      tb.appendChild(b);
    });
    bar.appendChild(tb); root.appendChild(bar);

    var wrap = el('div', { 'class': 'table-scroll' }); var tbl = el('table'); wrap.appendChild(tbl); root.appendChild(wrap);
    var head = '<thead><tr><th scope="col">' + (active === 'Technical' ? 'Sub-criterion (weight)' : 'Item') + '</th>' + SUP.map(function (s) { return '<th scope="col">Supplier ' + s + '</th>'; }).join('') + '</tr></thead>';
    tbl.innerHTML = head; var body = el('tbody'); tbl.appendChild(body);
    var r = compute(0);

    function row(label, cells) { var tr = el('tr'); tr.appendChild(el('th', { scope: 'row' }, label)); cells.forEach(function (c) { var td = el('td'); if (typeof c === 'string') td.innerHTML = c; else td.appendChild(c); tr.appendChild(td); }); body.appendChild(tr); }
    function sel(val, opts, on, label) { var s = el('select', { 'aria-label': label }); opts.forEach(function (o) { var op = el('option', { value: o }, o); if (o === val) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { on(s.value); render(); }); return s; }
    function num(val, min, max, step, on, label) { var i = el('input', { type: 'number', min: min, max: max, step: step, value: val, inputmode: 'decimal', 'aria-label': label }); i.addEventListener('change', function () { var v = parseFloat(i.value); if (isNaN(v)) v = min; v = Math.max(min, Math.min(max, v)); on(v); render(); }); return i; }

    if (active === 'Gate') {
      row('Ten mandatory checks (any fail = excluded)', SUP.map(function (s) { return sel(st.gate[s], ['Pass', 'Fail'], function (v) { st.gate[s] = v; }, 'Gate result, Supplier ' + s); }));
      row('Gate result', SUP.map(function (s) { return st.gate[s] === 'Pass' ? 'PASS' : '<b class="x">EXCLUDED</b>'; }));
    } else if (active === 'Technical') {
      CRIT.forEach(function (c, i) {
        row(c[0] + ' ' + c[1] + ' (' + c[2] + ')', SUP.map(function (s) { return num(st.score[s][i], 0, 5, 1, function (v) { st.score[s][i] = Math.round(v); }, c[0] + ' score, Supplier ' + s); }));
      });
      row('<b>Technical total (/75)</b>', SUP.map(function (s) { return '<b>' + fmt(r[s].pts, 1) + '</b> (' + fmt(r[s].pct * 100, 0) + '%)'; }));
      row('Threshold to open cost envelope (%)', [num(st.thr, 50, 90, 1, function (v) { st.thr = v; }, 'Technical threshold percent'), '', '', '', '']);
      row('Opens cost envelope?', SUP.map(function (s) { return st.gate[s] !== 'Pass' ? '—' : (r[s].q ? 'Yes' : '<b class="x">No</b>'); }));
    } else if (active === 'Visit') {
      row('Factory visit and FAT', SUP.map(function (s) { return r[s].q ? sel(st.visit[s], ['Pass', 'Fail'], function (v) { st.visit[s] = v; }, 'Factory visit, Supplier ' + s) : 'Not visited'; }));
      row('Eligible for award?', SUP.map(function (s) { return r[s].elig ? 'Yes' : '<b class="x">No</b>'; }));
    } else if (active === 'Cost') {
      row('Landed cost (index)', SUP.map(function (s) { return num(st.landed[s], 50, 200, 0.1, function (v) { st.landed[s] = v; }, 'Landed cost index, Supplier ' + s); }));
      row('Annual energy cost (index)', SUP.map(function (s) { return num(st.energy[s], 10, 120, 0.1, function (v) { st.energy[s] = v; }, 'Annual energy index, Supplier ' + s); }));
      row('Energy guaranteed?', SUP.map(function (s) { var c = el('input', { type: 'checkbox', 'aria-label': 'Energy guaranteed, Supplier ' + s }); c.checked = st.guar[s]; c.addEventListener('change', function () { st.guar[s] = c.checked; render(); }); return c; }));
      row('Annual spares and maintenance (index)', SUP.map(function (s) { return num(st.om[s], 0.5, 20, 0.01, function (v) { st.om[s] = v; }, 'Annual spares and maintenance index, Supplier ' + s); }));
      row('<b>10-year TCO (index)</b>', SUP.map(function (s) { return '<b>' + fmt(r[s].tco, 0) + '</b>'; }));
      row('Cost score (/25)', SUP.map(function (s) { return r[s].elig ? fmt(r[s].cost, 1) : '—'; }));
    }
    if (active === 'Summary' || true) {
      var sep = el('tr', { 'class': 'xl-sep' }); sep.appendChild(el('th', { scope: 'row', colspan: '6' }, 'Summary')); body.appendChild(sep);
      row('Total score (/100)', SUP.map(function (s) { return r[s].elig ? '<b>' + fmt(r[s].total, 1) + '</b>' : '—'; }));
      row('Result', SUP.map(function (s) { var w = why(s, r); return /^1/.test(w) ? '<b class="ok">' + w + '</b>' : (/Out/.test(w) ? '<span class="x">' + w + '</span>' : w); }));
    }
    var res = el('div', { 'class': 'xl-result' });
    if (r._win) {
      var lead = r._second ? fmt(r[r._win].total - r[r._second].total, 1) + ' points ahead of Supplier ' + r._second : 'only eligible bid';
      var rob = [5, -5].every(function (sh) { var x = compute(sh); return x._win === r._win; });
      res.innerHTML = '<span>Recommended supplier</span><strong>Supplier ' + r._win + '</strong><em>' + lead + ' · ' + (rob ? 'same winner when 5 points move between technology and cost' : 'winner changes when weights shift: review before award') + '</em>';
    } else {
      res.innerHTML = '<span>Recommended supplier</span><strong class="x">None</strong><em>No bid passes all stages. Re-tender or relax a requirement.</em>';
    }
    var rs = el('button', { type: 'button', 'class': 'xl-reset' }, 'Reset demo');
    rs.addEventListener('click', reset); res.appendChild(rs);
    root.appendChild(res);
    var live = document.getElementById('se-demo-live'); if (live) live.textContent = r._win ? 'Recommended supplier: Supplier ' + r._win : 'No eligible supplier';
  }
  reset();
})();
