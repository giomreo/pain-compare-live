/* Log axis shared by the total-SADs charts (rule: totals are horizontal bars on a log axis, so small values stay visible).
   vals = every number the chart draws; zeros are ignored. Returns the decades shown and a function that maps a value to x. */
window.logAxis = function (vals, x0, x1) {
  const pos = vals.filter((v) => v > 0), lo = Math.pow(10, Math.floor(Math.log10(Math.min(...pos)))), hi = Math.pow(10, Math.ceil(Math.log10(Math.max(...pos))));
  const a = Math.log10(lo), b = Math.log10(hi), every = (b - a) > 9 ? 2 : 1, ticks = [];
  for (let e = a; e <= b + 1e-9; e += every) ticks.push(Math.pow(10, e));
  return { lo, hi, ticks, X: (v) => x0 + (x1 - x0) * (Math.log10(Math.max(v, lo)) - a) / (b - a) };
};

/* Numbers as the whole tool shows them: 5.11574e-4 when very small or very large. */
window.showNum = (x, sig) => { if (x === 0) return '0'; const a = Math.abs(x); if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(sig - 1).split('e'); return m + 'e' + String(Number(e)); } return Number(x.toPrecision(sig)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false }); };

/* Big numbers in words, for the pages that give results (the files and steps keep 5.11574e-4): 5.21 billion, or 5.21B where room is short (axis marks). */
/* a chance of sentience or a welfare range: always two decimals (0.40, not 0.4); a very small value keeps its digits */
window.twoDec = (x) => (x > 0 && x < 0.01 ? window.showNum(x, 2) : Number(x).toFixed(2));
window.wordNum = (x, sig, short) => { const u = [[1e12, 'trillion', 'T'], [1e9, 'billion', 'B'], [1e6, 'million', 'M']].find(([n]) => Math.abs(x) >= n * 0.9995); return u ? Number((x / u[0]).toPrecision(sig)) + (short ? u[2] : ' ' + u[1]) : window.showNum(x, sig); };
/* a range says the unit once when both ends share it: 59.8 to 89.2 million */
const wordRange = (lo, hi) => { const a = window.wordNum(lo, 3), b = window.wordNum(hi, 3), unit = b.split(' ')[1]; return (unit && a.endsWith(' ' + unit) ? a.slice(0, -unit.length - 1) : a) + ' to ' + b; };

/* THE bar chart of the site: one row per bar with its name, the bar and its range on a shared ruled axis, then the value and the range in columns.
   rows = [{ label, v, lo, hi, color, bold, tip, more }] or { head: 'Chickens' } for a small heading. o.scale = 'log' or 'linear'; o.axis = text under the axis; o.range = heading of the range column; o.words = big numbers in words; o.dots = a dot instead of a bar (for a log axis, where lengths mislead).
   It is built from page elements, not a picture, so the words keep their size on a phone. */
window.barRows = function (h, rows, o) {
  'use strict';
  const fmt = o.words ? window.wordNum : window.showNum, data = rows.filter((r) => !r.head), log = o.scale === 'log';
  let pos, ticks;
  if (log) {
    const A = window.logAxis(data.flatMap((r) => [r.v, r.lo, r.hi]).filter((x) => x != null), 0, 100); pos = A.X;
    ticks = A.ticks.map((v) => ({ v, t: o.words ? window.wordNum(v, 1, true) : '1e' + Math.round(Math.log10(v)) }));
  } else {
    const top = Math.max(...data.map((r) => (r.hi != null ? r.hi : r.v))) * 1.04, step = Math.pow(10, Math.floor(Math.log10(top / 4))), tick = step * ([1, 2, 5, 10].find((m) => top / (step * m) <= 5) || 10);
    pos = (v) => 100 * v / top; ticks = [];
    for (let v = 0; v <= top; v += tick) ticks.push({ v, t: v === 0 ? '0' : fmt(v, 2, true) });
  }
  const at = (v) => pos(v).toFixed(3) + '%', grid = () => ticks.map((t) => h('i', { class: 'bg', style: 'left:' + at(t.v) }));
  return h('div', { class: 'barchart' + (o.words ? ' words' : '') + (o.dots ? ' dots' : ''), role: 'group', 'aria-label': o.aria || '' },
    h('div', { class: 'br brhead' }, h('span', {}), h('span', {}), h('span', { class: 'bv' }, 'Central'), h('span', { class: 'brange' }, o.range || '5th to 95th percentile')),
    ...rows.map((r) => r.head ? h('div', { class: 'br brgroup' }, h('b', {}, r.head)) : h('div', { class: 'br' + (r.bold ? ' strong' : '') + (r.total ? ' brtotal' : ''), title: r.tip || '' },
      h('span', { class: 'bl' }, r.label),
      h('span', { class: 'bt' }, ...grid(), o.dots ? h('i', { class: 'bdot', style: 'left:' + at(r.v) + '; background:' + r.color }) : h('i', { class: 'bb', style: 'width:max(1px,' + at(r.v) + '); background:' + r.color }),
        r.lo != null ? h('i', { class: 'bw' + (o.dots && !(r.lo > 0) ? ' open' : ''), style: 'left:' + at(r.lo) + '; width:calc(' + at(r.hi) + ' - ' + at(r.lo) + ')' }) : null),
      h('span', { class: 'bv' }, fmt(r.v, 3), r.more ? h('small', {}, ' (' + r.more + ')') : null),
      h('span', { class: 'brange' }, r.lo == null ? '' : o.words ? wordRange(r.lo, r.hi) : fmt(r.lo, 3) + ' to ' + fmt(r.hi, 3)))),
    h('div', { class: 'br braxis' }, h('span', {}), h('span', { class: 'bt' }, ...ticks.map((t, i) => h('span', { class: 'bk' + (i && pos(t.v) > 97 ? ' end' : ''), style: 'left:' + at(t.v) }, ticks.length > 7 && i % 2 ? '' : t.t)))),
    o.axis ? h('p', { class: 'baxis' }, o.axis) : null);
};
const SPECIES_COLOR = { Chickens: 'var(--sp-chickens)', Shrimp: 'var(--sp-shrimp)' };
window.speciesColor = (name) => SPECIES_COLOR[Object.keys(SPECIES_COLOR).find((k) => name.startsWith(k))] || 'var(--sp-all)';

/* The total of one animal (central value and simulated range), on a log axis.
   opts.levels = true: below it, one bar per pain level (its weighted contribution, so the four add up to the total), in the pain-level colours (--pi1 to --pi4).
   Reads window.CHICKEN_TOTAL and window.CHICKEN_TOTAL_SIM unless opts.T and opts.SIM are given; opts.what and opts.axis rename the unit. */
window.drawTotalBar = function (h, opts) {
  'use strict';
  const T = opts.T || window.CHICKEN_TOTAL, SIM = opts.SIM || window.CHICKEN_TOTAL_SIM, what = opts.what || 'SADs', fmt = window.showNum;
  if (!T || !SIM || (opts.levels && (!T.weightedByLevel || !T.weights))) return h('p', { class: 'meta' }, 'Waiting for the numbers\u2026');
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], animal = opts.animal || 'chickens';
  const rows = [{ label: 'Total', v: T.total, lo: SIM.p5, hi: SIM.p95, color: opts.color ? opts.color : opts.levels ? 'var(--tot)' : window.speciesColor(animal === 'shrimp' ? 'Shrimp' : 'Chickens'), bold: true, total: !!opts.levels,   /* next to its pain levels a total is grey, larger and set apart */
    tip: 'Total: ' + fmt(T.total, 3) + ' ' + what + ' a year' }];
  if (opts.levels) LV.forEach((n, l) => {
    const c = T.weightedByLevel[l], b = T.byLevel[3], w = T.weights[l];
    rows.push({ label: n, v: c, lo: b.p5[l] * w, hi: b.p95[l] * w, color: 'var(--pi' + (l + 1) + ')', more: fmt(c / T.total * 100, 2) + '%', tip: n + ' pain: ' + fmt(c, 3) + ' SADs a year (' + fmt(c / T.total * 100, 3) + '% of the total)' });
  });
  return h('div', { class: 'totchart' }, window.barRows(h, rows, { scale: 'log', aria: 'Total ' + what + ' for ' + animal + ' per year, log axis', axis: (opts.axis || 'SADs a year (in ' + T.unit.toLowerCase() + ')') + ', log scale' }),
    h('p', { class: 'meta' }, 'Bars show the main estimate, thin lines the 5th to 95th percentile of the simulation. Each gridline is ten times the one before, so a bar twice as long means far more than twice as much.' + (opts.levels ? ' The four levels add up to the total, each with its weight.' : '')));
};

/* Independent pain levels (no pain-level weights): for each species, one bar per pain level that is switched on, in the pain-level colours.
   opts.species = [{ name, central: [4], p5: [4], p95: [4] }] in days a year (days at that level x animals x welfare range x chance of sentience).
   opts.on = [bool x4]. One shared log axis so the bars can be compared. A new species is one more entry of opts.species. */
window.drawLevelBars = function (h, opts) {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], on = opts.on || [true, true, true, true], sp = opts.species || [], fmt = window.showNum;
  if (!sp.length) return h('p', { class: 'meta' }, 'Waiting for the numbers\u2026');
  const rows = sp.flatMap((s) => [{ head: s.name }, ...LV.map((n, i) => ({ label: n, v: s.central[i], lo: s.p5[i], hi: s.p95[i], color: 'var(--pi' + (i + 1) + ')', tip: n + ' pain, ' + s.name + ': ' + fmt(s.central[i], 3) + ' days a year (5th to 95th percentile ' + fmt(s.p5[i], 3) + ' to ' + fmt(s.p95[i], 3) + ')' })).filter((_, i) => on[i])]);
  return h('div', { class: 'totchart' }, window.barRows(h, rows, { scale: 'log', aria: 'Days a year at each pain level, each level on its own, for ' + sp.map((s) => s.name).join(', '), axis: 'Days in pain a year, adjusted for what each animal can feel, log scale' }),
    h('p', { class: 'meta' }, 'Bars show the main estimate, thin lines the 5th to 95th percentile of the simulation. Each gridline is ten times the one before, so a bar twice as long means far more than twice as much. Each value is the days in pain at that level, times the number of animals, their welfare range and their chance of sentience.'));
};

/* One bar per animal on one shared log axis (the Dashboard's weighted total).
   opts.species = [{ name, total, p5, p95, color, bold }]; opts.what = 'SADs'; opts.axis = axis text. A new animal is one more entry. */
window.drawSpeciesBars = function (h, opts) {
  'use strict';
  const sp = opts.species || [], what = opts.what || 'SADs', fmt = window.showNum;
  if (!sp.length) return h('p', { class: 'meta' }, 'Waiting for the numbers\u2026');
  return h('div', { class: 'totchart' }, window.barRows(h, sp.map((s) => ({ label: s.name, v: s.total, lo: s.p5, hi: s.p95, bold: s.bold, color: s.color || window.speciesColor(s.name), tip: s.name + ': ' + fmt(s.total, 3) + ' ' + what + ' a year (5th to 95th percentile ' + fmt(s.p5, 3) + ' to ' + fmt(s.p95, 3) + ')' })),
    { scale: 'log', aria: 'Total ' + what + ' per year: ' + sp.map((s) => s.name + ' ' + fmt(s.total, 3)).join(', '), axis: (opts.axis || what + ' per year') + ', log scale' }),
    h('p', { class: 'meta' }, 'Bars show the main estimate, thin lines the 5th to 95th percentile of the simulation. Each gridline is ten times the one before, so a bar twice as long means far more than twice as much.' + (opts.note ? ' ' + opts.note : '')));
};

/* The simulated totals of one animal, as bars on a log axis: the same distance is always the same number of times more, so groups of small and of large totals can both be seen.
   draws = the simulated totals; o = { central, p5, p95, name, small, color }. small = the little graph of one pain level. Totals of 0 have no place on a log axis: they are left out, and a mark that is 0 gets an arrow at the left edge. */
window.simHisto = function (h, draws, o) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', fmt = window.showNum, el = (t, a, tx) => { const e = document.createElementNS(NS, t); Object.keys(a || {}).forEach((k) => e.setAttribute(k, a[k])); if (tx !== undefined) e.textContent = tx; return e; };
  const m = o.small, W = m ? 220 : 640, H = m ? 120 : 220, L = m ? 6 : 14, R = L, T = m ? 22 : 34, B = m ? 30 : 40, NB = m ? 32 : 64, pos = Array.from(draws).filter((v) => v > 0).map(Math.log10).sort((a, b) => a - b);
  if (!pos.length) return h('p', { class: 'meta' }, 'Every simulated total is 0.');
  const q = (p) => pos[Math.min(pos.length - 1, Math.floor(p * pos.length))], a = q(0.001), z = q(0.999), pad = Math.max((z - a) * 0.03, 0.01), lo = a - pad, hi = z + pad, bw = (W - L - R) / NB, cnt = new Array(NB).fill(0), X = (v) => L + (Math.log10(v) - lo) / (hi - lo) * (W - L - R);
  pos.forEach((v) => { const k = Math.floor((v - lo) / (hi - lo) * NB); if (k >= 0 && k < NB) cnt[k]++; });
  const mx = Math.max(...cnt, 1), base = H - B, svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', class: m ? 'minih' : '', 'aria-label': o.name + ': ' + draws.length + ' simulated totals on a log axis, 5th percentile ' + fmt(o.p5, 3) + ', 95th percentile ' + fmt(o.p95, 3) });
  cnt.forEach((c, i) => { const hh = (base - T) * c / mx, r = { x: L + i * bw + 0.5, y: base - hh, width: Math.max(1, bw - 1), height: hh, rx: 1.5 }; svg.append(el('rect', o.color ? { ...r, style: 'fill: ' + o.color } : { ...r, class: 'hbar' })); });
  svg.append(el('line', { x1: L, x2: W - R, y1: base, y2: base, class: 'haxis' }));
  const off = (v) => !(v > 0) || Math.log10(v) < lo, xv = (v) => (off(v) ? L : Math.min(W - R, X(v)));
  const line = (v, cls) => svg.append(el('line', { x1: xv(v), x2: xv(v), y1: T - (m ? 4 : 6), y2: base, class: cls })), word = (x, y, t, anchor, cls) => svg.append(el('text', { x, y, 'text-anchor': anchor, class: cls }, t));
  line(o.p5, 'hline'); line(o.p95, 'hline'); line(o.central, m ? 'hmid' : 'hline');
  if (m) { word(W / 2, 12, o.name, 'middle', 'hlab'); word(L, H - 14, fmt(Math.pow(10, lo), 2), 'start', 'hlab muted'); word(W - R, H - 14, fmt(Math.pow(10, hi), 2), 'end', 'hlab muted'); word(W / 2, H - 2, '5%: ' + fmt(o.p5, 2) + '  95%: ' + fmt(o.p95, 2), 'middle', 'hlab muted'); return svg; }
  const mark = (v, label, y) => word(Math.min(W - 70, Math.max(off(v) ? 50 : 70, xv(v))), y, (off(v) ? '\u25c2 ' : '') + label, 'middle', 'hlab');
  mark(o.p5, '5%: ' + fmt(o.p5, 3), 12); mark(o.p95, '95%: ' + fmt(o.p95, 3), 12); mark(o.central, 'central: ' + fmt(o.central, 3), 26);
  for (let e = Math.floor(lo); e <= hi; e++) (hi - lo < 3 ? [1, 2, 5] : [1]).forEach((k) => { const v = Number(k + 'e' + e), x = X(v); if (x < L || x > W - R) return; svg.append(el('line', { x1: x, x2: x, y1: base, y2: base + 4, class: 'haxis' })); if (x > L + 12 && x < W - R - 12) word(x, base + 16, k + 'e' + e, 'middle', 'hlab muted'); });
  word(W / 2, H - 6, 'SADs per year, ' + draws.length.toLocaleString('en') + ' simulated totals, log scale', 'middle', 'hlab muted');
  return h('div', { class: 'histo' }, svg);
};

/* The sentences under that graph: why the bars come in two groups. sA, rA = the chance of sentience and welfare range in use; nothing is said when one of them is fixed, because the graph then no longer follows the book's range. */
window.simShape = function (h, animal, one, sA, rA) {
  'use strict';
  const b = window.CALC.book[animal], n = (x) => String(Number(x.toPrecision(2))), log = 'Each labelled step on the axis multiplies the total, so that small and large totals can both be seen.';
  if (!b || !sA || !rA || !(sA.p95 > sA.p05) || !window.CALC.free(rA)) return h('p', { class: 'meta' }, log);
  return h('p', { class: 'meta' }, h('b', {}, 'Why two groups of bars? '), 'The published range of how much ' + one + ' can feel, compared with a human, is split in two (Rethink Priorities, table 8.6, p. 233). A quarter of it is at ' + n(b.p25) + ' or below: the group on the left. Another quarter is between ' + n(b.median) + ' and ' + n(b.p75) + ': the tallest bars on the right. The book only gives five markers, not its full results. Between two markers, we don\u2019t know which values are more likely, so we treat them all as equally likely. The low bars between the two groups come from this assumption, not from the book. ' + log);
};
