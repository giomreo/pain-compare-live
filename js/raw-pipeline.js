/* =====================================================================
   DATA > Chickens > "Time in pain (WFI)": from the three raw WFI files to the dataset the tool uses.
   Every step drawn here is an approved step (C1.1 to C1.8, in the order of the page). The code that does the work is the code that draws the page,
   so what you read here is exactly what the tool uses. Nothing is rounded in the calculation; numbers are rounded only for display.
   Result: window.PAIN_DAYS = [{ animal, scenario, intensity, days, hours, sources, p5, p95, simMean }]  (days in pain per average animal)
   ===================================================================== */
window.drawTimeInPain = function (S, root) {
  'use strict';
  const h = S.h;
  const INT = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const SOURCES = [
    { id: 'hens', title: 'Laying hens', short: 'laying hens', path: 'data/wfi/laying-hens-time-in-pain.csv' },
    { id: 'farm', title: 'Broilers on the farm', short: 'broiler farm', path: 'data/wfi/broiler-farm-time-in-pain.csv' },
    { id: 'stun', title: 'Broilers at slaughter (stunning)', short: 'slaughter', path: 'data/wfi/broiler-stunning-time-in-pain.csv' }
  ];
  const INCOMPLETE = 'Waterbath: low carcass damage';
  const DRAWS = 10000;

  /* display formats (the calculation itself is never rounded) */
  /* numbers with many decimals (or very large) are shown in scientific notation: 0.000511574 -> 5.11574e-4 */
  const fmt = (x, sig) => {
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(sig - 1).split('e'); return m + 'e' + String(Number(e)); }
    return Number(x.toPrecision(sig)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false });
  };
  const f6 = (x) => fmt(x, 6);
  const f3 = (x) => fmt(x, 3);
  const n = (x) => x.toLocaleString('en');

  /* C1.8: Monte Carlo. A fixed seed, so the page shows the same numbers every time. */
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function triangular(u, lo, mode, hi) {
    if (!(hi > lo)) return lo;
    const m = Math.min(Math.max(mode, lo), hi), fc = (m - lo) / (hi - lo);
    return u < fc ? lo + Math.sqrt(u * (hi - lo) * (m - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - m));
  }
  function simulate(parts, seed) {
    const r = rng(seed), out = new Float64Array(DRAWS);
    for (let i = 0; i < DRAWS; i++) { let s = 0; for (const p of parts) s += triangular(r(), p.lowD, p.days, p.highD); out[i] = s; }
    const draws = out.slice();   // in draw order, kept for the total of chicken SADs (C6.2)
    out.sort();
    const q = (p) => out[Math.min(DRAWS - 1, Math.floor(p * DRAWS))];
    let sum = 0; for (let i = 0; i < DRAWS; i++) sum += out[i];
    return { samples: out, draws, p5: q(0.05), p95: q(0.95), mean: sum / DRAWS };
  }

  /* on the farm, these rows of WFI are not felt by the meat chicken itself: they are the pain of the hens that lay the eggs it comes from, shared between their 120 to 140 chicks (broilers book, chapter 7, p. 11 and 12) */
  const MOTHERS = { Hunger: 'Hunger of their mothers', 'Acute Peritonitis': 'Peritonitis of their mothers', 'Chronic Peritonitis': 'Peritonitis of their mothers' };

  Promise.all(SOURCES.map((src) => S.load(src.path))).then((files) => {
    window.PAIN_DAYS = [];
    window.PAIN_SOURCES = [];   // the same days before step C1.7 adds them up: one entry per source of pain (Results > Inside one life)
    const res = files.map((rows, i) => process(SOURCES[i], rows));
    const sims = new Map();   // key: group|scenario|intensity -> simulation
    res.forEach((x) => x.tot.forEach((t) => t.parts.forEach((p) => window.PAIN_SOURCES.push({ animal: t.animal, scenario: t.scenario, level: t.intensity, source: (/farm/i.test(t.animal) && MOTHERS[p.challenge]) || p.challenge + (/Transport/.test(p.category) ? ' (depopulation and transport)' : ''), days: p.days }))));
    res.forEach((x, fi) => x.tot.forEach((t, k) => { const sm = simulate(t.parts, 1000 * (fi + 1) + sims.size); sims.set(fi + '|' + k, { t, sm, fi });
      window.PAIN_DAYS.push({ animal: t.animal, scenario: t.scenario, intensity: t.intensity, days: t.days, hours: t.hours, sources: t.sources, p5: sm.p5, p95: sm.p95, simMean: sm.mean, draws: sm.draws }); }));
    document.dispatchEvent(new Event('assumptions-changed'));
    const badMean = res.reduce((a, x) => a + x.outside, 0);

    const arrow = () => h('div', { class: 'conn' });
    const arrows = (k) => h('div', { class: 'arrows', style: `grid-template-columns:repeat(${k},minmax(0,1fr))` }, ...Array.from({ length: k }, arrow));
    const stepBox = (s) => window.stepBox(h, s);
    const span = (...k) => h('div', { class: 'span3' }, ...k);

    /* Steps that only some files need. Files next to each other that need the same steps share ONE box that spans their columns. */
    const per = (g, pick, tail) => g.length === 1 ? `${n(pick(g[0]).length)} rows${tail}` : g.map((x, i) => `${n(pick(x).length)}${i === 0 ? ' rows' + tail : ''} in the ${SOURCES[x.fi].short} file`).join(', ');
    const D = {
      T5: { id: 'C1.1', title: 'Correct a spelling slip', pick: (x) => x.typo, did: (g) => 'The file writes “Electrial Waterbath” in some places. We read it as “Electrical” (' + per(g, (x) => x.typo, '') + ').', why: 'Two spellings would split one stunning method into two.' },
      T7: { id: 'C1.2', title: 'Join a scenario split in two', pick: (x) => x.joined, did: (g) => `The file has two rows named “${INCOMPLETE}” (without “Electrical”). We read them as part of “Electrical ${INCOMPLETE}”.`, why: 'They hold the disabling and excruciating pain of hanging by the legs. The other scenario lists only the two milder levels of that same pain, so each half completes the other.', check: 'Joined, and with the unit corrected below, the bird spends 92.9 seconds in disabling pain. WFI’s book says “93 [25-161] seconds” (chapter 8, p. 41).' },
      T3: { id: 'C1.6', title: 'Count repeated rows once', pick: (x) => x.repeated, did: (g) => 'Severe lameness appears in several rows with exactly the same average. We count each of them once (' + per(g, (x) => x.repeated, ' skipped') + '). Heat stress also has rows that look the same, but we keep them all.', why: 'The lameness rows seem to describe sub-groups of birds, with the average of the whole flock copied into each. Adding them all would count the same pain several times. The heat stress rows are different weeks of life, so they add up: multiplying the hours of each week by the share of birds affected that week, both given in WFI’s book (chapter 4, pain-tracks and table 2), gives every one of them.', check: 'Reformed farms now spare each bird 35 hours of disabling pain and 75 hours of hurtful pain, exactly what WFI’s book says (chapter 7, p. 13). They also add 56 hours of annoying pain, because the birds live two weeks longer.' }
    };
    const lane = (ids) => {
      const need = res.map((x) => ids.filter((id) => (id === 'TU' ? x.unitfix : D[id].pick(x)).length));
      if (!need.some((a) => a.length)) return [];
      const cells = []; let i = 0;
      while (i < 3) {
        const key = need[i].join('+');
        if (!key) { cells.push(h('div', { class: 'lane', style: `grid-column:${i + 1}` }, h('div', { class: 'conn grow' }))); i++; continue; }
        let j = i; while (j + 1 < 3 && need[j + 1].join('+') === key) j++;
        const group = res.slice(i, j + 1);
        cells.push(h('div', { class: 'lane', style: `grid-column:${i + 1} / span ${j - i + 1}` }, arrows(j - i + 1), h('div', { class: 'stack' }, ...need[i].flatMap((id, k) => { const d = typeof D[id] === 'function' ? D[id](group) : { ...D[id], what: D[id].did(group) }, b = stepBox(d); return k ? [arrow(), b] : [b]; })), arrows(j - i + 1)));
        i = j + 1;
      }
      return cells;
    };
    const row1 = lane(['T5', 'T7']), row2 = lane(['T3']);
    /* C1.3: one step, two files, two different slips */
    const farmFix = res.find((x) => SOURCES[x.fi].id === 'farm' && x.unitfix.length);
    const unitStep = span(stepBox({ id: 'C1.3', title: 'Correct two unit slips',
      what: [`Farm file: excruciating pain is marked in seconds. We read it in hours, like the other levels (${n(farmFix ? farmFix.unitfix.length : 0)} rows, of which one is not zero).`, 'Slaughter file: two rows, the fear felt during scalding with a weak current, are 60 times too long. We divide them by 60.'],
      calc: [['Farm file', '0.65 hour × 60', '39 minutes'], ['Slaughter file', '64.2 seconds ÷ 60', '1.07 seconds']],
      why: ['Farm file: the row that is not zero describes a bird dying of ascites, a heart and lung failure. For that bird the file says 0.65 “seconds”. WFI’s book says “39 min [18-60]” (chapter 3, p. 7), which is 0.65 hour.', 'Slaughter file: it gives 64.2 seconds for the average bird, but 35 seconds for a bird that is scalded alive. An average over all birds cannot be longer than the time of the birds affected. With 1.07 seconds, 3% of the birds are affected, exactly as in the file’s own row on the physical pain of scalding.'],
      check: ['Farm file: the book says that reformed farms prevent “an average of 25 seconds of Excruciating pain (78% reduction)” (chapter 7, p. 1), so about 32 seconds per bird on a conventional farm. We now get 36. As written, it would be 0.01.', 'Slaughter file: excruciating pain with a weak current is now 6.4 seconds per bird, as in WFI’s book: “6.4 [0.5-12.3] seconds in Excruciating pain” (chapter 8, p. 41). As written, it would be 69.5.'],
      limits: ['The farm file is rounded to 0.01 hour, which is why we get 36 seconds and not 32. On reformed farms the same rounding gives zero, where the book implies about 7 seconds.', 'We found both slips ourselves, and WFI has not confirmed them.'] }));

    /* C1.8 box: how the simulation is done, with a short graph */
    const keys = [...sims.keys()];
    const pick = h('select', { class: 'simpick', 'aria-label': 'Choose a system and pain level' }, keys.map((k) => { const { t, fi } = sims.get(k); return h('option', { value: k }, `${SOURCES[fi].title}: ${t.scenario} \u00b7 ${t.intensity}`); }));
    const chart = h('div', { class: 'simchart' });
    const defaultKey = keys.find((k) => k.endsWith('|Conventional cage|Disabling')) || keys[0];
    pick.value = defaultKey;
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, txt) => { const e = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); if (txt != null) e.textContent = txt; return e; };
    function drawChart() {
      const { t, sm } = sims.get(pick.value), s = sm.samples;
      const W = 720, H = 230, L = 20, R = 20, T = 34, B = 40, bins = 44;
      const lo = s[0], hi = s[s.length - 1], span1 = hi > lo ? hi - lo : 1;
      const cnt = new Array(bins).fill(0); for (const v of s) cnt[Math.min(bins - 1, Math.floor((v - lo) / span1 * bins))]++;
      const mx = Math.max(...cnt), X = (v) => L + (v - lo) / span1 * (W - L - R), bw = (W - L - R) / bins;
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Histogram of ${n(DRAWS)} simulated totals: 5th percentile ${f3(sm.p5)}, main estimate ${f3(t.days)}, 95th percentile ${f3(sm.p95)} days` });
      cnt.forEach((c, i) => { const hh = (H - T - B) * c / mx; svg.append(el('rect', { x: L + i * bw + 1, y: H - B - hh, width: Math.max(1, bw - 2), height: hh, rx: 2, class: 'hbar' })); });
      svg.append(el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'haxis' }));
      const mark = (v, label, cls, dy) => { svg.append(el('line', { x1: X(v), x2: X(v), y1: T - 6, y2: H - B, class: cls })); svg.append(el('text', { x: Math.min(W - 60, Math.max(60, X(v))), y: dy, 'text-anchor': 'middle', class: 'hlab' }, label)); };
      mark(sm.p5, '5%: ' + f3(sm.p5), 'hline', 12); mark(sm.p95, '95%: ' + f3(sm.p95), 'hline', 12); mark(t.days, 'central: ' + f3(t.days), 'hmid', 26);
      [lo, lo + span1 / 2, hi].forEach((v, i) => svg.append(el('text', { x: X(v), y: H - B + 16, 'text-anchor': i === 0 ? 'start' : i === 2 ? 'end' : 'middle', class: 'hlab muted' }, f3(v))));
      svg.append(el('text', { x: W / 2, y: H - 6, 'text-anchor': 'middle', class: 'hlab muted' }, `days in pain per animal, ${n(DRAWS)} simulated totals (${n(t.sources)} sources added each time)`));
      chart.replaceChildren(svg, h('p', { class: 'meta' }, `Central value (sum of the published means) ${f6(t.days)} days. Simulated mean ${f6(sm.mean)} days. Range between the 5th and 95th percentile: ${f6(sm.p5)} to ${f6(sm.p95)} days.`));
    }
    pick.addEventListener('change', drawChart); drawChart();
    const t6 = stepBox({ id: 'C1.8', title: 'Work out how uncertain the totals are',
      what: ['Every source of pain comes with a mean, a lower and an upper bound. We pick a value at random between the bounds, values near the mean being the most likely, and add up all the sources.', `We repeat this ${n(DRAWS)} times.`, 'Nine totals out of ten fall between the 5th and the 95th percentile: that is the range in the table below. The main estimate is still the plain sum of the published means.'],
      why: 'Adding up all the lowest or all the highest bounds would describe a chicken that is unlucky, or lucky, in every way at once. A simulation gives a more believable range. AIM reports its results in the same way.',
      check: 'The random numbers are the same at every visit, so the page always shows the same result. ' + (badMean ? n(badMean) + ' rows have a published mean outside their own bounds, so the most likely value was moved to the nearest bound.' : 'Every published mean lies within its own bounds.'),
      limits: 'Each source of pain is drawn on its own. If the errors are linked in reality, the true range is wider.',
      extra: h('div', { class: 'bextra' }, h('label', { class: 'simlab' }, 'See one example ', pick), chart) });

    const tl = [
      ...SOURCES.map((src) => S.fileCard(S.rawFile(src.path))),
      ...(row1.length ? row1 : [span(arrows(3))]),
      unitStep,
      span(stepBox({ id: 'C1.4', title: 'Follow the average animal', what: 'Each row gives two times: one for a chicken that has the problem, one for the average chicken. We keep the average one, with its bounds.', why: 'The average already takes into account how many birds are affected. It can therefore be multiplied by all the chickens in a system, healthy ones included.' })),
      span(arrows(3)),
      span(stepBox({ id: 'C1.5', title: 'Turn every time into days', what: 'We write every time in the same unit. Nothing is rounded, so even 1.2 seconds at slaughter still counts.', calc: [['From seconds', 'seconds ÷ 3,600', 'hours'], ['From hours', 'hours ÷ 24', 'days']], why: 'The files mix hours and seconds, and a SAD is counted in days.' })),
      ...(row2.length ? row2 : [span(arrows(3))]),
      span(stepBox({ id: 'C1.7', title: 'Add up the sources of pain', what: 'For each system and each pain level, we add the days of every source of pain: fractures, hunger, fear, heat and so on.', why: 'This gives the total time an average chicken spends at each level. WFI adds them up in the same way.', limits: 'Two pains felt at the same time count twice.' })),
      span(arrows(3)),
      span(t6),
      span(arrows(3))
    ];

    /* the single final table */
    const head = ['Group', 'Scenario', ...INT.map((i) => i + ' (days)')];
    const body = res.flatMap((x, fi) => x.order.map((sc, i) => h('tr', { class: i === 0 ? 'grp' : '' }, h('td', {}, i === 0 ? SOURCES[fi].title : ''), h('td', {}, sc), ...INT.map((it) => {
      const e = sims.get(fi + '|' + sc + '|' + it); if (!e) return h('td', { class: 'n' }, '\u2013');
      const { t, sm } = e;
      return h('td', { class: 'n', title: `${n(t.sources)} sources, ${f6(t.hours)} hours` }, f6(t.days), sm.p95 > sm.p5 ? h('div', { class: 'rng' }, f3(sm.p5) + ' to ' + f3(sm.p95)) : null);
    }))));
    const final = h('div', { class: 'pbox final' },
      h('div', { class: 'phead' }, h('b', {}, 'Result: days in pain per chicken'), h('span', { class: 'pnote' }, 'used in stage 6')),
      h('p', { class: 'meta' }, 'What one average chicken goes through: a hen over her whole life, a meat chicken on the farm, then at slaughter. In small type, the range from step C1.8. Pains felt at the same time are each counted: a hen in a conventional cage adds up to about 11,150 hours of pain for about 5,600 waking hours (2.0 times), a hen in a furnished cage to 1.7 times, a cage-free hen to 0.67 times (WFI counts waking hours only). You can stop at the time lived in Agree to disagree. Hover a value to see it in hours. There is no total row, because these are different lives: no chicken lives all of them. Stages 2 and 3 count how many chickens live each one.'),
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))), h('tbody', {}, body))));
    root.replaceChildren(h('div', { class: 'tl' }, ...tl, span(final, arrow(), window.solidBox(h, 'chickens', 'time'))));
    if (S.after) S.after();
  }).catch((e) => { console.error(e); root.replaceChildren(h('p', { class: 'warn' }, 'The time-in-pain files could not be loaded. ' + e)); });

  function process(src, raw) {
    let rows = raw.slice(1).map((r) => ({ animal: r[0], scenario: r[1], category: r[3], challenge: r[4], intensity: r[5], unit: r[6].trim().toLowerCase(),
      meanS: r[7], lowS: r[8], highS: r[9], mean: Number(r[7]), low: Number(r[8]), high: Number(r[9]) }));
    /* C1.1: Electrial -> Electrical */
    const typo = rows.filter((r) => r.scenario.includes('Electrial'));
    rows.forEach((r) => { r.scenario = r.scenario.replace('Electrial', 'Electrical'); });
    /* C1.2: two rows of "Electrical Waterbath: low carcass damage" are written without "Electrical": join them */
    const joined = rows.filter((r) => r.scenario === INCOMPLETE);
    joined.forEach((r) => { r.scenario = 'Electrical ' + INCOMPLETE; });
    /* C1.3: two unit slips of the source files, corrected from WFI's own book. Farm: excruciating rows marked "seconds" hold hours. Slaughter: the fear of scalding (weak current) is 60 times too long. */
    const unitfix = rows.filter((r) => (src.id === 'farm' && r.unit.startsWith('sec')) || (src.id === 'stun' && r.scenario === 'Electrical ' + INCOMPLETE && r.category === 'Scalding' && r.challenge === 'Fear' && r.meanS === '64.2'));
    unitfix.forEach((r) => { if (src.id === 'farm') r.unit = 'hour'; else { r.mean /= 60; r.low /= 60; r.high /= 60; } });
    /* C1.4: the average-animal columns (read above). C1.5: units to hours, then days. The bounds follow the same conversion. */
    rows.forEach((r) => { const f = (r.unit.startsWith('sec') ? 1 / 3600 : 1); r.hours = r.mean * f; r.days = r.hours / 24; r.lowD = r.low * f / 24; r.highD = r.high * f / 24; });
    /* C1.6: count repeated rows once, except heat stress, whose rows are the weeks of life (WFI's book, ch. 4, table 2) */
    const seen = new Map(); const repeated = [];
    rows.forEach((r) => { const k = [r.animal, r.scenario, r.category, r.challenge, r.intensity, r.meanS, r.lowS, r.highS].join('|'); if (r.category !== 'Heat Stress' && seen.has(k)) { r.rep = true; repeated.push(r); } else { r.rep = false; seen.set(k, r); } });
    const kept = rows.filter((r) => !r.rep);
    const outside = kept.filter((r) => r.days < r.lowD - 1e-15 || r.days > r.highD + 1e-15).length;
    /* C1.7: sum the sources of pain per scenario and pain level */
    const tot = new Map(); const order = [];
    kept.forEach((r) => { const k = r.scenario + '|' + r.intensity; let t = tot.get(k); if (!t) { t = { animal: r.animal, scenario: r.scenario, intensity: r.intensity, days: 0, hours: 0, sources: 0, parts: [] }; tot.set(k, t); if (!order.includes(r.scenario)) order.push(r.scenario); }
      t.days += r.days; t.hours += r.hours; t.sources++; t.parts.push(r); });
    return { fi: SOURCES.indexOf(src), typo, joined, unitfix, repeated, tot, order, outside };
  }
};
