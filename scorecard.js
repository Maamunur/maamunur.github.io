/* CAPEX case study: interactive weighted supplier scorecard.
   Scores are ILLUSTRATIVE (not the actual evaluation). Scale 1-5.
   Gate rule: a score below 3 on a gated criterion excludes the supplier. */
(function () {
  'use strict';
  var root = document.getElementById('scorecard');
  if (!root) return;

  var CRITERIA = [
    { id: 'tech', name: 'Technical fit & capacity', w: 25, gate: true },
    { id: 'cost', name: 'Landed cost / TCO', w: 25, gate: false },
    { id: 'build', name: 'Build quality & core parts', w: 15, gate: false },
    { id: 'after', name: 'After-sales & spares', w: 15, gate: true },
    { id: 'lead', name: 'Delivery lead time', w: 10, gate: false },
    { id: 'terms', name: 'Payment & warranty terms', w: 10, gate: false }
  ];
  var DEFAULT_W = CRITERIA.map(function (c) { return c.w; });
  var SUPPLIERS = [
    { n: 'Supplier 1', s: [5, 3, 4, 4, 3, 3] },
    { n: 'Supplier 2', s: [4, 4, 4, 5, 4, 3] },
    { n: 'Supplier 3', s: [3, 5, 3, 2, 4, 4], note: 'Lowest price' },
    { n: 'Supplier 4', s: [4, 3, 3, 3, 3, 4] },
    { n: 'Supplier 5', s: [3, 4, 3, 3, 5, 3] }
  ];

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // weights controls
  var wBox = root.querySelector('.sc-weights');
  wBox.innerHTML = CRITERIA.map(function (c, i) {
    return '<label class="sc-w"><span class="sc-wname">' + esc(c.name) + (c.gate ? ' <b class="sc-gate">Gate ≥ 3</b>' : '') + '</span>' +
      '<input type="range" min="0" max="40" step="5" value="' + c.w + '" data-i="' + i + '" aria-label="Weight for ' + esc(c.name) + '">' +
      '<output>' + c.w + '%</output></label>';
  }).join('');

  // scores table (static)
  var tBody = root.querySelector('.sc-table tbody');
  tBody.innerHTML = SUPPLIERS.map(function (s) {
    return '<tr><th scope="row">' + esc(s.n) + (s.note ? '<small>' + esc(s.note) + '</small>' : '') + '</th>' +
      s.s.map(function (v, i) { var low = CRITERIA[i].gate && v < 3; return '<td class="' + (low ? 'low' : '') + '">' + v + '</td>'; }).join('') + '</tr>';
  }).join('');

  var out = root.querySelector('.sc-results');
  var sumEl = root.querySelector('.sc-sum');

  function render() {
    var w = CRITERIA.map(function (c) { return c.w; });
    var total = w.reduce(function (a, b) { return a + b; }, 0);
    sumEl.textContent = 'Weights total ' + total + '%' + (total === 100 ? '' : ' — scores are normalised to 100');
    sumEl.classList.toggle('warn', total !== 100);
    var rows = SUPPLIERS.map(function (s) {
      var pts = total ? s.s.reduce(function (a, v, i) { return a + v * w[i]; }, 0) / (5 * total) * 100 : 0;
      var failed = CRITERIA.filter(function (c, i) { return c.gate && s.s[i] < 3; }).map(function (c) { return c.name; });
      return { n: s.n, p: pts, failed: failed };
    });
    rows.sort(function (a, b) {
      if (!!a.failed.length !== !!b.failed.length) return a.failed.length ? 1 : -1;
      return b.p - a.p;
    });
    var rank = 0;
    out.innerHTML = rows.map(function (r) {
      var ok = !r.failed.length; if (ok) rank++;
      return '<li class="' + (ok ? '' : 'out') + '"><span class="sc-rank">' + (ok ? rank : '—') + '</span>' +
        '<span class="sc-name">' + esc(r.n) + (ok ? '' : '<small>Excluded: ' + esc(r.failed.join(', ')) + ' below 3</small>') + '</span>' +
        '<span class="sc-track"><span class="sc-bar" style="width:' + r.p.toFixed(1) + '%"></span></span>' +
        '<span class="sc-val">' + r.p.toFixed(0) + '</span></li>';
    }).join('');
  }

  wBox.addEventListener('input', function (e) {
    var i = e.target.getAttribute('data-i'); if (i === null) return;
    CRITERIA[i].w = +e.target.value;
    e.target.nextElementSibling.textContent = e.target.value + '%';
    render();
  });
  root.querySelector('.sc-reset').addEventListener('click', function () {
    CRITERIA.forEach(function (c, i) { c.w = DEFAULT_W[i]; });
    wBox.querySelectorAll('input').forEach(function (inp, i) { inp.value = DEFAULT_W[i]; inp.nextElementSibling.textContent = DEFAULT_W[i] + '%'; });
    render();
  });
  render();
})();
