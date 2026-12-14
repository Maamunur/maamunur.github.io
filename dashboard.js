/* Project Controls case study: renders the illustrative dashboard charts.
   Data: exported from the illustrative demo workbook (Greenfield Project Control Dashboard).
   All money values are shown as % of Budget at Completion (BAC); no absolute BDT figures. */
(function () {
  'use strict';

  var C = { plan: '#7C8798', ev: '#4A7DB3', ac: '#C08A2B', grid: '#E6EBF1', axis: '#5A6676', ink: '#1A2433', crit: '#A23B2A' };

  var MONTHS = [
    { m: 'Jan', pv: 20.8, ev: 5.2, ac: 5.6, spi: 0.25, cpi: 0.92 },
    { m: 'Feb', pv: 34.1, ev: 16.7, ac: 18.3, spi: 0.49, cpi: 0.91 },
    { m: 'Mar', pv: 45.6, ev: 18.7, ac: 20.5, spi: 0.41, cpi: 0.91 },
    { m: 'Apr', pv: 56.1, ev: 25.8, ac: 27.9, spi: 0.46, cpi: 0.92 },
    { m: 'May', pv: 68.5, ev: 35.9, ac: 38.6, spi: 0.52, cpi: 0.93 },
    { m: 'Jun', pv: 78.5, ev: 46.0, ac: 49.3, spi: 0.59, cpi: 0.93 },
    { m: 'Jul', pv: 94.8, ev: 59.6, ac: 64.1, spi: 0.63, cpi: 0.93 },
    { m: 'Aug', pv: 98.9, ev: 73.8, ac: 79.7, spi: 0.75, cpi: 0.93 },
    { m: 'Sep', pv: 100.0, ev: 81.5, ac: 88.4, spi: 0.82, cpi: 0.92 },
    { m: 'Oct', pv: 100.0, ev: 88.4, ac: 96.2, spi: 0.88, cpi: 0.92 }
  ];

  var MILESTONES = [
    ['Project initiation', '09 Jan', '09 Jan', 0, 'Low'],
    ['Company formation', '28 Jan', '02 Feb', 5, 'Low'],
    ['Loan approval', '23 Feb', '15 Mar', 20, 'Medium'],
    ['Site prepared', '03 Mar', '15 Mar', 12, 'Medium'],
    ['Engineering package', '04 Mar', '14 Mar', 10, 'Medium'],
    ['Approvals secured', '13 May', '19 Jun', 37, 'Medium'],
    ['Machinery delivered', '08 Jun', '27 Sep', 111, 'Critical'],
    ['Civil works complete', '15 Jul', '14 Nov', 122, 'High'],
    ['Utilities ready', '25 Jul', '16 Nov', 114, 'Critical'],
    ['Machines installed', '13 Jul', '20 Nov', 130, 'Critical'],
    ['Office & dormitory ready', '14 Aug', '01 Dec', 109, 'Medium'],
    ['Commissioning', '24 Aug', '09 Dec', 107, 'Critical'],
    ['Handover & closure', '18 Sep', '21 Dec', 94, 'Critical']
  ];

  var WORKSTREAMS = [
    ['Testing & commissioning', 10, 0],
    ['Manufacturing readiness', 5, 8.6],
    ['Machinery installation', 9, 53.4],
    ['Project management', 13, 69.4],
    ['Electrical & utilities', 12, 74.1],
    ['Civil works', 38, 81.7],
    ['Import & logistics', 4, 93.0],
    ['Machinery procurement', 2, 100],
    ['Supplier coordination', 3, 100],
    ['Legal, regulatory & financing', 22, 100],
    ['Land & site', 14, 100],
    ['Layout & engineering', 17, 100]
  ];

  var EAC = [
    ['BAC ÷ CPI', 'Current cost efficiency continues', 108.8],
    ['AC + (BAC − EV)', 'Past variance does not repeat', 107.7],
    ['AC + (BAC − EV) ÷ (CPI × SPI)', 'Cost and schedule both drag', 110.4],
    ['Bottom-up by phase', 'Sum of phase-level forecasts', 108.7]
  ];

  // ---------- helpers ----------
  var tip = document.createElement('div');
  tip.className = 'dash-tip'; tip.setAttribute('role', 'status'); tip.hidden = true;
  document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    var r = tip.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    var left = Math.min(Math.max(8, x + 14), vw - r.width - 8);
    var top = y - r.height - 12; if (top < 8) top = y + 16;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function hideTip() { tip.hidden = true; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function onResize(el, draw) {
    draw();
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { draw(); }); ro.observe(el); }
    else window.addEventListener('resize', draw);
  }

  // ---------- 1. S-curve ----------
  var sEl = document.getElementById('chart-scurve');
  if (sEl) onResize(sEl, function drawS() {
    var W = sEl.clientWidth, H = sEl.clientHeight, narrow = W < 520;
    var m = { l: 40, r: narrow ? 14 : 112, t: 14, b: 30 };
    var iw = W - m.l - m.r, ih = H - m.t - m.b, n = MONTHS.length;
    var x = function (i) { return m.l + iw * i / (n - 1); };
    var y = function (v) { return m.t + ih * (1 - v / 100); };
    var path = function (k) { return MONTHS.map(function (d, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d[k]).toFixed(1); }).join(''); };
    var s = '';
    [0, 25, 50, 75, 100].forEach(function (v) {
      s += '<line x1="' + m.l + '" x2="' + (m.l + iw) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + C.grid + '"/>';
      s += '<text x="' + (m.l - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="ax">' + v + '%</text>';
    });
    MONTHS.forEach(function (d, i) {
      if (narrow && i % 2) return;
      s += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + d.m + '</text>';
    });
    // schedule gap at reporting month
    var last = MONTHS[n - 1], gx = x(n - 1);
    s += '<rect x="' + (gx - 3) + '" y="' + y(last.pv) + '" width="6" height="' + (y(last.ev) - y(last.pv)) + '" fill="' + C.ev + '" opacity=".18" rx="2"/>';
    s += '<path d="' + path('pv') + '" fill="none" stroke="' + C.plan + '" stroke-width="2" stroke-dasharray="6 5"/>';
    s += '<path d="' + path('ac') + '" fill="none" stroke="' + C.ac + '" stroke-width="2.25"/>';
    s += '<path d="' + path('ev') + '" fill="none" stroke="' + C.ev + '" stroke-width="2.75"/>';
    ['ev', 'ac'].forEach(function (k) { s += '<circle cx="' + gx + '" cy="' + y(last[k]) + '" r="4.5" fill="' + C[k] + '" stroke="#fff" stroke-width="2"/>'; });
    if (!narrow) {
      s += '<text x="' + (gx + 10) + '" y="' + (y(last.pv) - 4) + '" class="dl">Planned 100%</text>';
      s += '<text x="' + (gx + 10) + '" y="' + (y(last.ac) + 11) + '" class="dl">Actual cost 96%</text>';
      s += '<text x="' + (gx + 10) + '" y="' + (y(last.ev) + 14) + '" class="dl strong">Earned 88%</text>';
    }
    s += '<line class="xh" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ih) + '" stroke="' + C.axis + '" stroke-width="1" opacity="0"/>';
    s += '<rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/>';
    sEl.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="S-curve: planned, earned and actual cost as percent of budget, January to October 2027. Earned value ends at 88 percent against 100 percent planned; actual cost at 96 percent.">' + s + '</svg>';
    var svg = sEl.firstChild, xh = svg.querySelector('.xh'), hit = svg.querySelector('.hit');
    function move(ev) {
      var b = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - b.left;
      var i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / iw * (n - 1)))), d = MONTHS[i];
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('opacity', '.5');
      showTip('<strong>' + d.m + ' 2027</strong><span><i style="border-color:' + C.plan + ';border-style:dashed"></i>Planned ' + d.pv + '%</span><span><i style="background:' + C.ev + '"></i>Earned ' + d.ev + '%</span><span><i style="background:' + C.ac + '"></i>Actual cost ' + d.ac + '%</span><em>SPI ' + d.spi.toFixed(2) + ' · CPI ' + d.cpi.toFixed(2) + '</em>', b.left + x(i), b.top + y(d.ev));
    }
    hit.addEventListener('mousemove', move); hit.addEventListener('touchstart', move, { passive: true });
    hit.addEventListener('mouseleave', function () { xh.setAttribute('opacity', '0'); hideTip(); });
  });

  // ---------- 2. Milestone slippage ----------
  var mEl = document.getElementById('chart-milestones');
  if (mEl) {
    var max = 140;
    mEl.innerHTML = MILESTONES.map(function (r) {
      var w = Math.max(r[3] / max * 100, r[3] ? 1.5 : 0), crit = r[4] === 'Critical';
      return '<div class="hb-row" tabindex="0" data-tip="' + esc('<strong>' + r[0] + '</strong><span>Baseline ' + r[1] + ' → now ' + r[2] + '</span><em>' + r[3] + ' days late · ' + r[4] + '</em>') + '">' +
        '<span class="hb-label">' + esc(r[0]) + (crit ? ' <b class="crit-tag">Critical</b>' : '') + '</span>' +
        '<span class="hb-track"><span class="hb-bar" style="width:calc((100% - 3.6rem) * ' + (w / 100).toFixed(4) + ')"></span><span class="hb-val">' + (r[3] ? '+' + r[3] + ' d' : 'On time') + '</span></span></div>';
    }).join('');
  }

  // ---------- 3. Workstream progress ----------
  var wEl = document.getElementById('chart-workstreams');
  if (wEl) {
    wEl.innerHTML = WORKSTREAMS.map(function (r) {
      var done = r[2] >= 100;
      return '<div class="hb-row" tabindex="0" data-tip="' + esc('<strong>' + r[0] + '</strong><span>' + r[1] + ' activities</span><em>' + r[2] + '% complete (cost-weighted)</em>') + '">' +
        '<span class="hb-label">' + esc(r[0]) + '</span>' +
        '<span class="hb-track"><span class="hb-bar' + (done ? ' done' : '') + '" style="width:calc((100% - 3.2rem) * ' + (Math.max(r[2], 0.8) / 100).toFixed(4) + ')"></span><span class="hb-val">' + (done ? '100%' : r[2] + '%') + '</span></span></div>';
    }).join('');
  }

  // ---------- 4. EAC methods dot plot ----------
  var eEl = document.getElementById('chart-eac');
  if (eEl) {
    var lo = 100, hi = 112, pos = function (v) { return (v - lo) / (hi - lo) * 100; };
    eEl.innerHTML = '<div class="eac-scale"><span style="left:0">100%</span><span style="left:' + pos(106) + '%">106%</span><span style="left:100%">112%</span></div>' +
      EAC.map(function (r) {
        return '<div class="eac-row" tabindex="0" data-tip="' + esc('<strong>' + r[0] + '</strong><span>' + r[1] + '</span><em>Forecast ' + r[2] + '% of budget (+' + (r[2] - 100).toFixed(1) + '%)</em>') + '">' +
          '<span class="eac-label"><strong>' + esc(r[0]) + '</strong>' + esc(r[1]) + '</span>' +
          '<span class="eac-track"><span class="eac-base"></span><span class="eac-seg" style="width:' + pos(r[2]) + '%"></span><span class="eac-dot" style="left:' + pos(r[2]) + '%"></span><span class="eac-val" style="left:' + pos(r[2]) + '%">' + r[2] + '%</span></span></div>';
      }).join('');
  }

  // shared hover / focus tooltips for HTML rows
  document.querySelectorAll('[data-tip]').forEach(function (el) {
    var show = function (e) { var b = el.getBoundingClientRect(); showTip(el.getAttribute('data-tip'), e && e.clientX ? e.clientX : b.left + b.width / 2, b.top); };
    el.addEventListener('mousemove', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', hideTip); el.addEventListener('blur', hideTip);
  });
  window.addEventListener('scroll', hideTip, { passive: true });
})();
