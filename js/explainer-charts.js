/* Charts for the Moral weight explainer (sentience and welfare range). The numbers are the ones quoted in the page text and come from the
   Rethink Priorities book (2024) and the Ambitious Impact sheets. Each chart has a "Show table" button that opens the same numbers as a table.
   Used by drawExplainers in app.js: any <div class="mwchart" data-chart="sentience|welfare"> is replaced by its chart. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, tx) => { const e = document.createElementNS(NS, t); Object.keys(a || {}).forEach((k) => e.setAttribute(k, a[k])); if (tx != null) e.textContent = tx; return e; };
  const f2 = (x) => x.toFixed(2);

  /* The numbers are NOT typed here: they are read from the two files in the Data tab (Moral weights):
     data/aim/sentience-estimates-by-animal.csv and data/own/welfare-range-by-animal.csv (made from the two raw files next to it).
     Sentience rows: rp = [mean, 5th, 95th] (Rethink Priorities book), op = Coefficient Giving [as defined, moral], staff = Rethink Priorities staff 2019 (one or two researchers), aim = AIM combined value, standIn = text.
     Welfare range rows: m = mean, lo = 5th, md = median, hi = 95th, proxy = the animal whose value is borrowed, none = no value. */
  const FILES = { sentience: 'data/aim/sentience-estimates-by-animal.csv', welfare: 'data/own/welfare-range-by-animal.csv', both: 'data/rp/moral-weight-2024.csv' };
  const num = (x) => (x === '' || x == null ? null : parseFloat(x));
  const table = (rows) => { const [head, ...body] = rows; return body.map((r) => { const o = {}; head.forEach((k, i) => { o[k] = r[i]; }); return o; }); };
  const many = (n) => (n === 'Black soldier fly' ? 'Black soldier flies' : n);   // plural, like the other animals
  const toSent = (rows) => table(rows).map((r) => {
    const list = (...ks) => ks.map((k) => num(r[k])).filter((v) => v != null);
    const o = { a: many(r.animal), aim: num(r.aim_combined) };
    const op = list('coefficient_giving_2017_as_defined', 'coefficient_giving_2017_moral_standing'); if (op.length) o.op = op;
    const staff = list('rp_staff_2019_marcus_davies', 'rp_staff_2019_peter_hurford'); if (staff.length) o.staff = staff;
    const rp = list('rp_book_2024_mean', 'rp_book_2024_p5', 'rp_book_2024_p95'); if (rp.length === 3) o.rp = rp;
    const rp23 = list('rp_2023_mean', 'rp_2023_p5', 'rp_2023_p95'); if (!o.rp && rp23.length === 3) { o.rp = rp23; o.rp23 = true; }   // not in the book: the 2023 model, where we use it
    if (r.stand_in_for) o.standIn = r.stand_in_for;
    return o;
  });
  const toWr = (rows) => table(rows).map((r) => (num(r.mean) == null ? { a: many(r.animal), none: true } : Object.assign({ a: many(r.animal), m: num(r.mean), lo: num(r.p5), md: num(r.median), hi: num(r.p95) }, r.stand_in_for ? { proxy: r.stand_in_for } : {})));

  const dataNote = (what) => { const p = document.createElement('p'); p.className = 'mwsrc datanote'; p.innerHTML = 'The numbers in this ' + what + ' are read from the file in the <a href="#data-all-species" class="xl">Data tab, Moral weights</a>.'; return p; };
  function frame(rows, legend, aria, build, rowH, max) {   // max: the end of the scale, 1 unless a value goes above
    const W = 680, L = 150, R = 24, TOP = 14, RH = rowH || 30, H = TOP + rows.length * RH + 34;
    const X = (v) => L + (W - L - R) * v / (max || 1);
    const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', class: 'mwsvg', 'aria-label': aria });
    const defs = el('defs', {}); const pat = el('pattern', { id: 'mwhatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    pat.append(el('rect', { width: 3, height: 6, class: 'mwhatchrect' })); defs.append(pat); svg.append(defs);
    [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].filter((v) => v <= (max || 1)).forEach((v) => {
      svg.append(el('line', { x1: X(v), x2: X(v), y1: TOP - 4, y2: TOP + rows.length * RH, class: 'tgrid' }));
      svg.append(el('text', { x: X(v), y: TOP + rows.length * RH + 16, 'text-anchor': 'middle', class: 'hlab muted' }, String(v)));
    });
    rows.forEach((r, i) => {
      const cy = TOP + i * RH + RH / 2;
      if (i % 2 === 0) svg.insertBefore(el('rect', { x: 0, y: TOP + i * RH, width: W, height: RH, class: 'mwband' }), svg.firstChild);
      if (r.proxy) {
        svg.append(el('text', { x: L - 10, y: cy - 1, 'text-anchor': 'end', class: 'hlab' }, r.a));
        svg.append(el('text', { x: L - 10, y: cy + 11, 'text-anchor': 'end', class: 'hlab muted small' }, 'stand-in: ' + r.proxy));
      } else svg.append(el('text', { x: L - 10, y: cy + 4, 'text-anchor': 'end', class: 'hlab' }, r.a));
      build(svg, r, cy, X);
    });
    const wrap = document.createElement('div');
    wrap.className = 'mwchartbox';
    wrap.append(svg);
    const lg = document.createElement('div'); lg.className = 'mwlegend'; lg.innerHTML = legend; wrap.append(lg);
    return wrap;
  }

  function toggle(tableHtml) {
    const box = document.createElement('div'); box.className = 'mwtable';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mwbtn'; b.setAttribute('aria-expanded', 'false'); b.textContent = 'Show table \u25BE';
    const body = document.createElement('div'); body.className = 'table-wrap'; body.hidden = true; body.innerHTML = tableHtml;
    b.onclick = () => { const open = body.hidden; body.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Hide table \u25B4' : 'Show table \u25BE'; };
    box.append(b, body);
    return box;
  }

  /* Sentience: one row per animal, one column per source. Each cell is a small bar on a 0 to 1 track with its value written beside it. */
  function sentience(SENT, opts) {
    const rows = SENT.slice().sort((a, b) => b.aim - a.aim);
    const COLS = [
      { k: 'op', name: 'Coefficient Giving, 2017', sub: 'top bar: consciousness as defined; bottom bar: moral standing', cls: 'c2' },
      { k: 'staff', name: 'Rethink Priorities staff, 2019', sub: 'one bar per researcher (two researchers: two bars)', cls: 'c3' },
      { k: 'rp', name: 'Rethink Priorities book, 2024', sub: 'bar = mean, line = 5th to 95th percentile', cls: 'c1' },
      { k: 'aim', name: 'AIM\u2019s combined value', sub: 'geometric mean of the sources', cls: 'c4' }
    ];
    const el2 = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const line = (v, cls, label, range, hollow) => {
      const ln = el2('div', 'sline');
      const tr = el2('div', 'strack'); const f = el2('div', 'sfill ' + cls + (hollow ? ' hollow' : '')); f.style.width = (v * 100) + '%'; tr.append(f);
      if (range) { const r = el2('div', 'srange'); r.style.left = (range[0] * 100) + '%'; r.style.width = ((range[1] - range[0]) * 100) + '%'; tr.append(r); }
      ln.append(tr, el2('span', 'sval', label)); return ln;
    };
    const box = el2('div', 'sgrid'); box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Sentience estimates by animal and source, on a scale from 0 to 1. The same numbers are in the table below.');
    box.append(el2('div', 'shead sname', 'Animal'));
    COLS.forEach((c) => { const h = el2('div', 'shead ' + c.cls); h.append(el2('b', null, c.name), el2('span', null, c.sub)); box.append(h); });
    rows.forEach((r) => {
      box.append(el2('div', 'sname', r.a));
      COLS.forEach((c) => {
        const cell = el2('div', 'scell');
        if (c.k === 'rp' && r.rp) { cell.append(line(r.rp[0], c.cls, f2(r.rp[0]), [r.rp[1], r.rp[2]])); cell.append(el2('span', 'sstand', (r.rp23 ? '2023 model, not the book. ' : '') + '5th to 95th: ' + f2(r.rp[1]) + ' to ' + f2(r.rp[2]))); }
        else if (c.k === 'op' && r.op) r.op.forEach((v) => cell.append(line(v, c.cls, f2(v))));
        else if (c.k === 'staff' && r.staff) r.staff.forEach((v) => cell.append(line(v, c.cls, f2(v))));
        else if (c.k === 'aim') { cell.append(line(r.aim, c.cls, f2(r.aim), null, !!r.standIn)); if (r.standIn) cell.append(el2('span', 'sstand', 'stand-in: ' + r.standIn)); }
        else cell.append(el2('span', 'snone', 'no estimate'));
        box.append(cell);
      });
    });
    const wrap = el2('div', 'mwchartbox sentbox'); wrap.append(box);
    const dash = '&ndash;';
    const trs = SENT.map((r) => '<tr><td>' + r.a + '</td><td class="n">' + (r.op ? r.op.map(f2).join(', ') : dash) + '</td><td class="n">' + (r.staff ? r.staff.map(f2).join(', ') : dash) +
      '</td><td class="n">' + (r.rp ? f2(r.rp[0]) + ' (' + f2(r.rp[1]) + '&ndash;' + f2(r.rp[2]) + ')' + (r.rp23 ? ', 2023 model' : '') : dash) + '</td><td class="n">' + f2(r.aim) + (r.standIn ? ' (stand-in: ' + r.standIn + ')' : '') + '</td></tr>').join('');
    const t = '<table><thead><tr><th>Animal</th><th>Coefficient Giving 2017<br>(as defined, moral)</th><th>Rethink Priorities staff 2019<br>(two researchers)</th><th>Rethink Priorities book, 2024<br>(5th&ndash;95th percentile)</th><th>AIM&rsquo;s combined value</th></tr></thead><tbody>' + trs + '</tbody></table>';
    const d = document.createElement('div'); d.append(wrap); if (!(opts && opts.noTable)) d.append(toggle(t), dataNote('chart and table')); return d;
  }

  /* the two multiplied, for the six animals of the 2024 book: the only values with a range in the book */
  const DRAW = { sentience: (rows, o) => sentience(toSent(rows), o), welfare: (rows, o) => welfare(toWr(rows), o), both: (rows, o) => welfare(toWr(rows), Object.assign({ both: true }, o)) };
  const has = (r) => r.lo != null && r.hi != null;
  function welfare(WR, opts) {
    const both = !!(opts && opts.both), d2 = (x) => (x > 0 && x < 0.01 ? String(x) : f2(x));
    const chart = frame(WR,
      '<span><i class="lg lg-bar"></i>5th to 95th percentile</span><span><i class="lg lg-med"></i>Median</span><span><i class="lg lg-mean"></i>Mean</span>' + (both ? '' : '<span><i class="lg lg-hatch"></i>Hatched = stand-in value</span>'),
      both ? 'Welfare range times chance of sentience by animal, relative to a human, where a human is 1' : 'Welfare range by animal, relative to a human, where a human is 1',
      (svg, r, cy, X) => {
        if (r.none) { svg.append(el('text', { x: X(0) + 6, y: cy + 4, class: 'hlab muted' }, 'no value yet')); return; }
        const g = el('g', {}); g.append(el('title', {}, r.a + (r.proxy ? ' (stand-in: ' + r.proxy + ')' : '') + ': mean ' + f2(r.m) + (has(r) ? ', median ' + f2(r.md) + ', 5th percentile ' + d2(r.lo) + ', 95th percentile ' + f2(r.hi) : '')));
        if (has(r)) g.append(el('rect', { x: X(r.lo), y: cy - 6, width: Math.max(2, X(r.hi) - X(r.lo)), height: 12, rx: 3, class: r.proxy ? 'mwbar mwproxy' : 'mwbar' }));
        if (has(r)) g.append(el('line', { x1: X(r.md), x2: X(r.md), y1: cy - 9, y2: cy + 9, class: 'mwmed' }));
        g.append(el('circle', { cx: X(r.m), cy, r: 4.6, class: 'mwmean' })); svg.append(g);
      }, 36, Math.max(1, Math.ceil(Math.max(...WR.map((r) => r.hi || 0)) * 4) / 4));
    const rows = WR.map((r) => r.none ? '<tr><td>' + r.a + '</td><td class="n" colspan="4">no value</td></tr>' : '<tr><td>' + r.a + (r.proxy ? ' (stand-in: ' + r.proxy + ')' : '') + '</td>' + [r.m, r.lo, r.md, r.hi].map((x) => '<td class="n">' + (x == null ? '&ndash;' : x > 0 && x < 0.01 ? String(x) : f2(x)) + '</td>').join('') + '</tr>').join('');
    const t = '<table><thead><tr><th>Animal</th><th>Mean</th><th>5th percentile</th><th>Median</th><th>95th percentile</th></tr></thead><tbody>' + rows + '</tbody></table>';
    const src = document.createElement('p'); src.className = 'mwsrc'; src.innerHTML = both ? '<b>Source:</b> Rethink Priorities, <i>Weighing Animal Welfare</i> (Fischer, ed., 2024), chapter 8, table 8.6 (p. 233).' : '<b>Source:</b> Rethink Priorities, worked out from <i>Weighing Animal Welfare</i> (Fischer, ed., 2024), chapter 8, tables 8.1 (p. 224) and 8.6 (p. 233), and its online estimates of 2023 for salmon, crabs and silkworms.';
    const d = document.createElement('div'); d.append(src, chart); if (!(opts && opts.noTable)) d.append(toggle(t), dataNote('chart and table')); return d;
  }

  /* the same charts, for the Data tab (Moral weights): returns a promise of the chart element; opts.noTable leaves out the "Show table" button (the file box has its own) */
  window.speciesChart = (kind, load, opts) => load(FILES[kind]).then((rows) => DRAW[kind](rows, opts));

  window.drawExplainerCharts = function (root, load) {
    root.querySelectorAll('.mwchart').forEach((n) => {
      const k = n.getAttribute('data-chart');
      n.textContent = 'Loading\u2026';
      load(FILES[k]).then((rows) => { n.replaceChildren(DRAW[k](rows)); })
        .catch(() => { n.textContent = 'This chart could not be loaded.'; });
    });
  };
})();
