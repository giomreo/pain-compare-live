/* AIM SADs BOTEC helper: a workbench on top of AIM's per-animal SADs spreadsheets, for back-of-the-envelope estimates of how much one change on farms reduces pain.
   Reads the AIM files kept inside this tool (data/aim-sads/<animal>-*.csv) exactly as they are, and does what the sheet does:
     days in pain per animal, per source of pain and pain level = days in pain when affected x share of animals affected x times it happens
                                                                  x chance of that pain level (weighted mean of the estimators).
   A change is a move from one situation ("before") to another ("after"); the result is the difference, before minus after (positive = pain averted).
   "After" is another situation of the sheet, or "My own change": a copy of Before that the user alters.
   Three ways to alter something, from quick to precise:
     1. the slider of a source of pain (-100% = gone, +100% = twice as much): multiplies its days in the situation after;
     2. every number of the sheet, before and after (open a source of pain);
     3. the time at slaughter and the death rate: the values that the sheet ties to them (data/aim-sads/<animal>-links.csv) move with them.
   A welfare range and a chance of sentience turn days into SADs, with the sheet's Monte Carlo:
     each is drawn from a normal curve (mean as published, standard deviation = (95th - 5th percentile) / 3.29) cut off at 0 and 1;
     days in pain are not varied (AIM's read-me: "point estimate inputs for days in a given type of pain").
   HOW THE PAGE IS DRAWN: paint() builds everything (new animal or situation, a source opened...). refresh() only updates the numbers, through the
     functions that each part has put in LIVE: this is what runs while a slider moves, so the slider is never rebuilt under the mouse.
   Nothing here is rounded in the calculation; numbers are only shortened on screen (the copy buttons give them in full). */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const SHEET_ANIMAL = { pigs: 'Pigs', salmon: 'Salmon', silkworm: 'Silkworms', layers: 'Chickens', broilers: 'Chickens', shrimp: 'Shrimp' };   // the animal of the sheet, as named in the Moral weights files (rabbits: none; silkworms: no welfare range)
  const DRAWS = 10000, Z90 = 3.29;
  const num = (x) => { const v = parseFloat(x); return isFinite(v) ? v : null; };
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, tx) => { const e = document.createElementNS(NS, t); Object.keys(a || {}).forEach((k) => e.setAttribute(k, a[k])); if (tx !== undefined) e.textContent = tx; return e; };
  /* short on screen: 5.11574e-4 for very small or very large numbers, plain otherwise */
  const fmt = (x, sig) => { if (x == null) return '\u2013'; if (x === 0) return '0'; const a = Math.abs(x); if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential((sig || 6) - 1).split('e'); return m.replace(/\.?0+$/, '') + 'e' + String(Number(e)); } return String(Number(x.toPrecision(sig || 6))); };
  const raw = (x) => (x == null ? '' : String(x));   // full precision, for copying
  /* final tables: two decimals on screen (the numbers themselves are not rounded); very small numbers in scientific notation, as everywhere on the page */
  const d2 = (x) => { if (!isFinite(x)) return ''; if (x === 0) return '0.00'; const a = Math.abs(x); if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(2).split('e'); return m + 'e' + String(Number(e)); } return x.toFixed(2); };
  /* the group of a source of pain: its name without the bracket, up to the first " - " (Slaughter - Fear - CO2 stunning -> Slaughter) */
  const groupOf = (n) => n.replace(/\s*\(.*\)\s*$/, '').split(' - ')[0].trim();

  const OWN = '__own';   // the situation "My own change"
  const START = () => ({ sp: 'pigs', from: null, to: null, off: new Set(), animals: 1, wrA: null, sA: null, edits: new Map(), scEdits: new Map(), wrOv: null, seOv: null, pw: 0, pwOwn: null });   // pw: the pain weights of this tool only, never those of the rest of the site
  const state = START();                                                                              // the estimate itself: what Undo and Keep remember
  const view = { open: new Set(), num: new Set(), all: false, only: false, filter: '', res: null, det: {}, lev: new Set() };          // what is shown on the page: not part of the estimate
  const data = {};   // per animal: { scenarios, issues: Map scen -> Map issue -> {t,p,o,why}, inten: Map key -> [{w,q}], res: Map key -> value, order: [issue names] }
  let ctx = null, root = null, wrRows = [], senRows = [], LIVE = [], D = null;
  const csv = (load, path) => load(path).then((rows) => { const head = rows[0].slice(); head[0] = head[0].replace(/^\ufeff/, ''); return rows.slice(1).map((r) => Object.fromEntries(head.map((k, i) => [k, r[i]]))); });

  function loadAnimal(k) {
    if (data[k]) return Promise.resolve(data[k]);
    const L = ctx.load, base = 'data/aim-sads/' + k + '-';
    return Promise.all([csv(L, base + 'scenarios.csv'), csv(L, base + 'issues.csv'), csv(L, base + 'intensity.csv'), csv(L, base + 'results.csv'), csv(L, base + 'links.csv')]).then(([sc, is, it, rs, lk]) => {
      const d = { scenarios: sc.filter((r) => r.scenario_name).map((r) => r.scenario_name), scen: new Map(), links: new Map(), issues: new Map(), inten: new Map(), res: new Map(), order: [] };
      sc.forEach((r) => { if (r.scenario_name) d.scen.set(r.scenario_name, { m: num(r.mortality_rate), mref: r.mortality_ref || '', s: num(r.time_at_slaughter_days), sref: r.slaughter_ref || '', notes: r.notes || '' }); });
      lk.forEach((r) => { if (!r.scenario_name) return; const key = r.scenario_name + '|' + r.issue + '|' + r.field; if (!d.links.has(key)) d.links.set(key, []); d.links.get(key).push({ inp: r.input, a: num(r.a), b: num(r.b), how: r.how }); });
      is.forEach((r) => {
        if (!r.scenario_name) return;
        if (!d.issues.has(r.scenario_name)) d.issues.set(r.scenario_name, new Map());
        d.issues.get(r.scenario_name).set(r.issue, { t: num(r.absolute_time_in_pain_days), p: num(r.prevalence), o: num(r.occurrences), why: { t: r.ref_time_in_pain || '', p: r.ref_prevalence || '', o: r.ref_occurrences || '' } });
        if (!d.order.includes(r.issue)) d.order.push(r.issue);
      });
      it.forEach((r) => { const key = r.scenario + '|' + r.issue + '|' + r.pain_level.replace(/ pain$/, ''); if (!d.inten.has(key)) d.inten.set(key, []); d.inten.get(key).push({ w: num(r.estimator_weight) == null ? 1 : num(r.estimator_weight), q: num(r.probability) || 0 }); });
      rs.forEach((r) => d.res.set(r.scenario_name + '|' + r.issue + '|' + r.metric.replace(/ pain$/, ''), num(r.value)));
      data[k] = d; return d;
    });
  }

  /* the sheet's calculation for one source of pain in one situation. Values the user changed (state.edits) replace the sheet's: key situation|issue|field, field t, p, o or c0..c3; field x = the slider (0.5 = 50% more, -1 = gone), used only in the situation after */
  const FIELDS = ['t', 'p', 'o', 'c0', 'c1', 'c2', 'c3'];
  const baseOf = (s) => (s === OWN ? state.from : s);
  const scenValue = (d, s, inp) => { const v = state.scEdits.get(s + '|' + inp); return v != null ? v : s === OWN ? scenValue(d, state.from, inp) : (d.scen.get(s) || {})[inp === 'time' ? 's' : 'm']; };
  function calc(d, scen, issue) {
    const b = baseOf(scen), i = d.issues.get(b) && d.issues.get(b).get(issue);
    if (!i) return null;
    let orig;
    if (scen === OWN) orig = calc(d, b, issue).cur;   // "My own change" starts from the situation before, with the user's own values for it
    else {
      const chance0 = LV.map((lv) => { const L = d.inten.get(scen + '|' + issue + '|' + lv) || []; const sw = L.reduce((t, x) => t + x.w, 0); return sw ? L.reduce((t, x) => t + x.w * x.q, 0) / sw : 0; });
      orig = { t: i.t, p: i.p, o: i.o, c0: chance0[0], c1: chance0[1], c2: chance0[2], c3: chance0[3] };
    }
    /* a value the sheet ties to the time at slaughter or death rate moves with it: start value + a x (new value - start value) */
    const key = scen + '|' + issue + '|', cur = {}, edited = {}, derived = {}, viaScen = {};
    FIELDS.forEach((f) => {
      derived[f] = orig[f];
      (d.links.get(b + '|' + issue + '|' + f) || []).forEach((L) => { const nv = state.scEdits.get(scen + '|' + L.inp), o = scen === OWN ? scenValue(d, b, L.inp) : (d.scen.get(b) || {})[L.inp === 'time' ? 's' : 'm']; if (nv != null && o != null && nv !== o) { derived[f] += L.a * (nv - o); viaScen[f] = true; } });
      edited[f] = state.edits.has(key + f); cur[f] = edited[f] ? state.edits.get(key + f) : derived[f];
    });
    const x = scen === state.to ? state.edits.get(key + 'x') || 0 : 0, base = cur.t * cur.p * cur.o, chance = [cur.c0, cur.c1, cur.c2, cur.c3];
    return { cur, derived, viaScen, edited, x, anyEdit: !!x || FIELDS.some((f) => edited[f] || viaScen[f]), base, chance, why: i.why, days: chance.map((c) => (x ? base * c * (1 + x) : base * c)), sheet: LV.map((lv) => d.res.get(scen + '|' + issue + '|' + lv)) };
  }

  function weights() {
    const A = window.ASSUMPTIONS || {};
    const O = A.painWeightOptions || [], o = O[state.pw], w = !o ? A.painWeightsInUnit || [1, 1, 1, 1] : o.own ? state.pwOwn || O[0].w : o.w;
    return { w: w.map((x) => x / w[0]), unit: 'Annoying-pain days', name: o ? o.name : A.painWeightsName };
  }

  /* welfare range and sentience of an animal of the Moral weights tab: mean, and 5th / 95th percentile when the files give them */
  function wrOf(name) { const r = wrRows.find((x) => x.animal === name); if (!r || num(r.mean) == null) return null; return { mean: num(r.mean), p5: num(r.p5), p95: num(r.p95), note: r.stand_in_for ? 'stand-in for ' + r.stand_in_for : '' }; }
  function senOf(name) {
    const r = senRows.find((x) => x.animal === name); if (!r) return null;
    const m = num(r.aim_combined) != null ? num(r.aim_combined) : num(r.rp_book_2024_mean); if (m == null) return null;
    return { mean: m, p5: num(r.rp_book_2024_p5), p95: num(r.rp_book_2024_p95), note: (num(r.aim_combined) != null ? 'AIM combined estimate' : 'Rethink Priorities book mean') + (r.stand_in_for ? ', stand-in for ' + r.stand_in_for : '') };
  }
  const spread = (p) => (p && p.p5 != null && p.p95 != null ? Math.max(0, (p.p95 - p.p5) / Z90) : 0);
  const MINE = '__mine', real = (a) => a && a !== MINE;   // MINE: a value typed by the user, of no animal in particular
  const merged = (name, of, ov) => { const b = real(name) ? of(name) : name === MINE ? { mean: null, p5: null, p95: null, note: 'your own value' } : null; if (!b) return null; const v = ov ? Object.assign({}, b, ov) : b; return v.mean == null ? null : v; };
  const curWR = () => merged(state.wrA, wrOf, state.wrOv), curSE = () => merged(state.sA, senOf, state.seOv);

  const inSheet = (d, s) => !!(d.issues.get(baseOf(s)) || new Map()).size;
  function threatNames(d) {
    const set = new Set(); [state.from, state.to].forEach((s) => { const m = s && d.issues.get(baseOf(s)); if (m) m.forEach((_, n) => set.add(n)); });
    return d.order.filter((n) => set.has(n));
  }
  const title = (s) => (s === OWN ? 'My own change' : s);
  const wsum = (lev, w) => lev.reduce((t, v, i) => t + v * w[i], 0);
  const add = (a, b) => a.map((v, i) => v + b[i]);

  /* ---------- Monte Carlo of the sheet: welfare range and sentience only ---------- */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function normalDraws(P, r) {
    const sd = spread(P), out = new Float64Array(DRAWS);
    for (let i = 0; i < DRAWS; i++) {
      if (!sd) { out[i] = P.mean; continue; }
      let x; do { const u = Math.max(r(), 1e-12), v = r(); x = P.mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); } while (x < 0 || x > 1);   // cut off at 0 and 1: draw again
      out[i] = x;
    }
    return out;
  }
  /* the draws of welfare range x sentience, sorted once and reused: days in pain are not varied, so every SADs figure is its days x these draws */
  let SIM = { key: null };
  function draws(WR, SE) {
    const key = JSON.stringify([WR.mean, WR.p5, WR.p95, SE.mean, SE.p5, SE.p95]); if (SIM.key === key) return SIM;
    const r = rng(20261220), a = normalDraws(WR, r), b = normalDraws(SE, r), u = a.map((v, i) => v * b[i]).sort(); let m = 0; for (let i = 0; i < u.length; i++) m += u[i];
    return (SIM = { key, u, mean: m / u.length });
  }
  const simOf = (v, S) => { const n = S.u.length, lo = Math.floor(0.05 * n), hi = Math.min(n - 1, Math.floor(0.95 * n)); return v >= 0 ? { mean: v * S.mean, p5: v * S.u[lo], p95: v * S.u[hi] } : { mean: v * S.mean, p5: v * S.u[n - 1 - lo], p95: v * S.u[n - 1 - hi] }; };

  /* everything the page shows, worked out again after each change: days by pain level for one animal, before, after and the difference */
  function result() {
    const d = D, W = weights(), names = threatNames(d), one = names.map((n) => { const b = calc(d, state.from, n), a = state.to ? calc(d, state.to, n) : null, z = [0, 0, 0, 0]; return { n, on: !state.off.has(n), b, a, bd: b ? b.days : z, ad: a ? a.days : z }; });
    const S = one.filter((x) => x.on), before = S.reduce((t, x) => add(t, x.bd), [0, 0, 0, 0]), two = !!state.to, after = two ? S.reduce((t, x) => add(t, x.ad), [0, 0, 0, 0]) : null, delta = two ? before.map((v, i) => v - after[i]) : null;
    const WR = curWR(), SE = curSE(), k = WR && SE ? WR.mean * SE.mean : null;
    return { W, one, by: new Map(one.map((x) => [x.n, x])), before, after, delta, two, B: wsum(before, W.w), A: two ? wsum(after, W.w) : null, X: two ? wsum(delta, W.w) : null, WR, SE, k, S: k != null ? draws(WR, SE) : null };
  }

  /* the files this estimate uses: where each comes from, with the link and the date AIM last changed the sheet */
  function usedBox(h, d) {
    const S = window.AIM_SPECIES[state.sp], W = weights(), files = [];
    ['scenarios', 'issues', 'intensity', 'results', 'links'].forEach((t) => files.push({ path: 'data/aim-sads/' + state.sp + '-' + t + '.csv', why: { scenarios: 'the scenarios, with their time at slaughter and death rate (which you can change)', links: 'which values of the Issues tab move with a scenario\u2019s time at slaughter or death rate', issues: 'days in pain when affected, share affected, times per animal', intensity: 'the chance of each pain level', results: 'only to check our calculation against AIM\u2019s own results' }[t], aim: true }));
    files.push({ path: 'data/aim/pain-level-weights.csv', why: 'the pain weights (chosen in Moral weights: ' + W.name + ')' });
    if (real(state.wrA)) files.push({ path: 'data/aim/welfare-range-estimates-by-animal.csv', why: 'welfare range of ' + state.wrA });
    if (real(state.sA)) files.push({ path: 'data/aim/sentience-estimates-by-animal.csv', why: 'chance of sentience of ' + state.sA });
    const link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
    return h('div', { class: 'bfiles' }, h('div', { class: 'bfile' }, h('p', {}, h('b', {}, 'Where AIM\u2019s sheet for ' + S.label.toLowerCase() + ' gets its data')), window.aimAbout(state.sp, h)), files.map((f) => {
        const r = (window.RAW_FILES || []).find((x) => x.path === f.path) || {};
        return h('div', { class: 'bfile' }, h('p', {}, h('b', {}, r.name || f.path), ' ', h('code', {}, f.path)),
          h('p', { class: 'meta' }, 'Used for: ' + f.why + '.'),
          h('p', { class: 'meta' }, h('b', {}, 'Source: '), r.source || '', r.page ? [' \u00b7 ', link(r.page, f.aim ? 'AIM\u2019s Google Sheet' : 'original page')] : null,
            f.aim ? ' \u00b7 AIM last changed the sheet on ' + S.modified + ' \u00b7 copied from the sheet on 20 Dec 2026' : null),
          r.origin ? h('p', { class: 'meta' }, h('b', {}, 'Original data from: '), r.origin) : null,
          r.made ? h('p', { class: 'meta' }, h('b', {}, 'What we did: '), r.made) : null);
      }));
  }

  /* one table layout for the whole helper: fixed column widths (in %), so a table never changes size with its text; text wraps; no scrolling.
     heads = [{ t, w, num }], rows = arrays of cells (text or elements), { group: 'title' } rows, or { cells, cls } */
  const tab = (h, heads, rows, cls, headTop) => h('div', { class: 'btw' }, h('table', { class: 'hbt ' + (cls || '') },
    h('colgroup', {}, heads.map((c) => h('col', { style: 'width:' + c.w + '%' }))),
    h('thead', {}, headTop || null, h('tr', {}, heads.map((c) => h('th', { class: c.num ? 'num' : '' }, c.t)))),
    h('tbody', {}, rows.map((r) => (r && r.group != null ? h('tr', { class: 'bgrp' }, h('td', { colspan: String(heads.length) }, r.group)) : r && r.note != null ? h('tr', { class: 'bnote' }, h('td', { colspan: String(heads.length) }, r.note)) : h('tr', { class: r.cls || '' }, (r.cells || r).map((c, k) => h('td', { class: heads[k].num ? 'num' : '' }, c))))))));

  /* ---------- changing something: every change goes through edit(), so that Undo can take it back ---------- */
  const COPY = (s) => ({ ...s, off: new Set(s.off), edits: new Map(s.edits), scEdits: new Map(s.scEdits), wrOv: s.wrOv && { ...s.wrOv }, seOv: s.seOv && { ...s.seOv } });
  const past = []; let last = { k: null, t: 0 };
  function edit(kind, fn, rebuild) {   // kind: moving one slider is one step for Undo, not fifty
    const now = Date.now(); if (kind !== last.k || now - last.t > 1500) { past.push(COPY(state)); if (past.length > 100) past.shift(); } last = { k: kind, t: now };
    fn(); if (rebuild) repaint(); else refresh();
  }
  const undo = () => { if (!past.length) return; Object.assign(state, past.pop()); last.k = null; repaint(); };
  const put = (map, key, v, start) => { if (v == null || v === start) map.delete(key); else map.set(key, v); };
  function refresh() { const R = result(); LIVE.forEach((f) => f(R)); }
  const repaint = () => { const y = window.scrollY, a = document.activeElement, id = a && root.contains(a) && a.getAttribute('data-k'); return paint().then(() => { window.scrollTo(0, y); const e = id && root.querySelector('[data-k="' + CSS.escape(id) + '"]'); if (e) e.focus({ preventScroll: true }); }); };

  /* a box for a number. get(R) = the value now, start(R) = the value without the user's change, set(v) = store it (null = back to the start value) */
  const trim = (v) => (v == null ? '' : String(Number(v.toPrecision(4))));
  function numBox(h, o) {
    const e = h('input', { type: 'number', step: o.step || 'any', min: String(o.lo == null ? 0 : o.lo), max: o.hi == null ? null : String(o.hi), 'aria-label': o.label, 'data-k': o.k, class: 'bx-n', placeholder: o.empty || null });
    const ok = (v) => isFinite(v) && v >= (o.lo == null ? 0 : o.lo) && (o.hi == null || v <= o.hi);
    e.addEventListener('input', () => { if (e.value.trim() === '') { if (o.empty) edit(o.k, () => o.set(null, true)); return; } const v = parseFloat(e.value); if (ok(v)) edit(o.k, () => o.set(v)); });
    e.addEventListener('change', () => { if (!o.empty && (e.value.trim() === '' || !ok(parseFloat(e.value)))) { edit(o.k, () => o.set(null)); } show(result(), true); });
    const show = (R, force) => { const v = o.get(R), s = o.start ? o.start(R) : v; if (force || document.activeElement !== e) e.value = trim(v); const ed = o.start && v !== s; e.classList.toggle('ed', !!ed); e.classList.toggle('mv', !ed && !!(o.moved && o.moved(R))); e.title = ed ? 'Your value. ' + (o.from || 'AIM\u2019s') + ': ' + trim(s) : o.moved && o.moved(R) ? 'Moved by the time at slaughter or death rate you changed' : 'Exact value: ' + raw(v); };
    LIVE.push(show); return e;
  }
  const live = (h, tag, attrs, fn) => { const e = h(tag, attrs); LIVE.push((R) => { const v = fn(R, e); if (v !== undefined) e.replaceChildren(...[].concat(v).filter((x) => x != null)); }); return e; };
  const pct = (x) => (Math.abs(x) >= 100 ? Math.round(x) : Number(x.toPrecision(2))) + '%';
  const pctT = (x) => (x > 0 ? '+' : x < 0 ? '\u2212' : '') + pct(Math.abs(x));

  /* ---------- the page ---------- */
  function paint() {
    const { h } = ctx;
    return loadAnimal(state.sp).then((d) => {
      D = d; const ok = d.scenarios.filter((s) => inSheet(d, s));
      if (!ok.includes(state.from)) state.from = ok[0];
      if (state.to == null || (state.to && state.to !== OWN && !ok.includes(state.to))) state.to = ok.find((s) => s !== state.from) || OWN;
      if (state.to === state.from) state.to = OWN;
      const own = SHEET_ANIMAL[state.sp]; if (state.wrA == null) state.wrA = own && wrOf(own) ? own : ''; if (state.sA == null) state.sA = own && senOf(own) ? own : '';
      LIVE = [];
      root.className = 'bx';
      root.replaceChildren(h('h2', { class: 'dx-sr' }, 'Estimate an intervention'), sideBox(h, d), h('div', { class: 'bx-main' }, h('div', { class: 'bx-intro' }, h('p', {}, h('b', {}, 'Estimate how much suffering a change on farms would avoid, for one animal.'), ' A quick, rough estimate (a back-of-the-envelope calculation, or BOTEC), with exact values to copy into AIM\u2019s.'), h('p', { class: 'meta' }, 'Its results differ from the Dashboard\u2019s: it uses AIM\u2019s own sheets, with their chance of sentience and some sources of pain, such as lack of sunlight, that the rest of the tool does not count.')), strip(h), sentence(h, d), sourcesBox(h, d), levelsBox(h), keptBox(h), h('section', { class: 'bx-sec bx-rest' }, situationsBox(h, d), howBox(h, d), filesBox(h, d))));
      refresh();
    }).catch((e) => root.replaceChildren(h('p', { class: 'warn' }, 'Could not load the AIM files: ' + e.message)));
  }

  /* ---------- left: what is compared, for how many animals, and how much the animal counts ---------- */
  const PWL = ['annoying', 'hurtful', 'disabling', 'excruciating'];
  function painBox(h) {
    const O = (window.ASSUMPTIONS || {}).painWeightOptions || [], s = h('select', { 'aria-label': 'Pain weights', 'data-k': 'pw', onchange: (e) => edit('pw', () => { state.pw = +e.target.value; if (O[state.pw].own && !state.pwOwn) state.pwOwn = O[0].w.map((x) => x / O[0].w[0]); }, true) }, O.map((o, i) => h('option', { value: String(i) }, o.name))); s.value = String(state.pw);
    return h('div', { class: 'bx-f' }, h('span', { class: 'ak' }, 'Pain weights'), s, O[state.pw] && O[state.pw].own ? h('div', { class: 'bx-3 bx-4' }, PWL.map((t, i) => h('label', {}, h('span', {}, t), numBox(h, { k: 'pw' + i, label: 'Weight of ' + t + ' pain', lo: i ? 0 : 0.000001, get: () => state.pwOwn[i], start: () => O[0].w[i] / O[0].w[0], from: O[0].name, set: (v) => { const w = state.pwOwn.slice(); w[i] = v == null ? O[0].w[i] / O[0].w[0] : v; state.pwOwn = w; } })))) : null);
  }
  function sideBox(h, d) {
    const ok = d.scenarios.filter((s) => inSheet(d, s)), field = (label, ...k) => h('div', { class: 'bx-f' }, h('span', { class: 'ak' }, label), ...k);
    const animals = h('div', { class: 'bx-an', role: 'group', 'aria-label': 'Animal' }, Object.keys(window.AIM_SPECIES).map((k) => h('button', { type: 'button', 'data-k': 'an' + k, 'aria-pressed': String(k === state.sp), onclick: () => { if (k !== state.sp) { view.open = new Set(); view.num = new Set(); view.filter = ''; view.all = false; edit('sp', () => { const { animals, pw, pwOwn } = state; Object.assign(state, START(), { sp: k, animals, pw, pwOwn }); }, true); } } }, window.AIM_SPECIES[k].label)));
    const note = (s) => live(h, 'p', { class: 'bx-note' }, (R) => {
      const S = s === state.from ? R.one.filter((x) => x.b).map((x) => [x.n, wsum(x.b.days, R.W.w)]) : R.one.filter((x) => x.a).map((x) => [x.n, wsum(x.a.days, R.W.w)]), G = new Map(); S.forEach(([n, v]) => G.set(groupOf(n), (G.get(groupOf(n)) || 0) + v));
      const T = S.reduce((t, x) => t + x[1], 0), top = [...G].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2), t = s === OWN ? 'A copy of Before. Change anything in it with the sliders or the numbers.' : ((d.scen.get(s) || {}).notes || '').replace(/\s*(Link to notes\.|See notes\.)\s*$/, '');
      return [t ? t + ' ' : '', T > 0 && top.length ? 'Mostly ' + top.map(([g, v]) => low(g) + ' (' + pct(v / T * 100) + ')').join(' and ') + '.' : ''];
    });
    const sel = (key, label, opts) => { const s = h('select', { 'aria-label': label, 'data-k': 'sel' + key, onchange: (e) => edit('sel' + key, () => { const v = e.target.value; if (key === 'from' && v === state.to) state.to = state.from; state[key] = v; }, true) }, opts.map(([v, t]) => h('option', { value: v }, t))); s.value = state[key]; return s; };
    const from = sel('from', 'Before', ok.map((s) => [s, s])), to = sel('to', 'After', [...ok.filter((s) => s !== state.from).map((s) => [s, s]), [OWN, 'My own change'], ['', 'Nothing: look at Before only']]);
    const swap = state.to && state.to !== OWN ? h('button', { type: 'button', class: 'bx-swap', 'data-k': 'swap', title: 'Swap before and after', 'aria-label': 'Swap before and after', onclick: () => edit('swap', () => { const f = state.from; state.from = state.to; state.to = f; }, true) }, '\u21c5 Swap') : null;
    return h('aside', { class: 'dx-side bx-side' }, h('div', { class: 'bx-blk' }, h('h3', {}, 'Animal'), animals),
      h('div', { class: 'bx-blk' }, h('h3', {}, 'What changes'), field('Before', from), note(state.from), swap, field('After', to), state.to ? note(state.to) : null,
      scenInputs(h, d),
      field('Number of animals', numBox(h, { k: 'animals', label: 'Number of animals', step: '1', get: () => state.animals, set: (v) => { state.animals = v == null ? 1 : v; } }))),
      h('div', { class: 'bx-blk' }, h('h3', {}, 'From days in pain to SADs'), moralBox(h, 'wrA', 'wrOv', 'Welfare range', wrRows.filter((r) => num(r.mean) != null).map((r) => r.animal), wrOf), moralBox(h, 'sA', 'seOv', 'Chance of sentience', senRows.filter((r) => senOf(r.animal)).map((r) => r.animal), senOf), painBox(h), h('p', { class: 'bx-note' }, 'The ranges of the welfare range come from AIM\u2019s sheet, which divides one low or high end by another. This does not give true ends, so the simulated ranges here are rough, and the rest of the tool does not use them.'), h('p', { class: 'bx-note' }, 'Nothing you change here affects the other tabs.')));
  }
  const low = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  function moralBox(h, key, ovk, label, names, of) {
    const s = h('select', { 'aria-label': label, 'data-k': key, onchange: (e) => edit(key, () => { state[key] = e.target.value; state[ovk] = null; }, true) }, [['', 'None (days in pain only)'], ...names.map((n) => [n, n + (of(n).note.includes('stand-in') ? ' (stand-in)' : '')]), [MINE, 'My own value']].map(([v, t]) => h('option', { value: v }, t))); s.value = state[key];
    const base = real(state[key]) ? of(state[key]) : { mean: null, p5: null, p95: null }, val = (f) => (state[ovk] && f in state[ovk] ? state[ovk][f] : base[f]);
    const box = (f, t) => h('label', {}, h('span', {}, t), numBox(h, { k: key + f, label: label + ', ' + t, hi: 1, step: '0.05', empty: f === 'mean' ? (state[key] === MINE ? '0 to 1' : null) : 'none', get: () => val(f), start: real(state[key]) ? () => base[f] : null,
      set: (v, cleared) => { const o = Object.assign({ mean: base.mean, p5: base.p5, p95: base.p95 }, state[ovk]); o[f] = v == null && !cleared ? base[f] : v; state[ovk] = ['mean', 'p5', 'p95'].every((q) => o[q] === base[q]) ? null : o; } }));
    return h('div', { class: 'bx-f' }, h('span', { class: 'ak' }, label), s, state[key] ? h('div', { class: 'bx-3' }, box('mean', 'mean'), box('p5', '5th pct.'), box('p95', '95th pct.')) : null);
  }

  /* time at slaughter and death rate: closed by default, because they are rarely changed */
  const SCEN_INPUTS = [{ inp: 'time', label: 'Time at slaughter, days', hi: null, step: '1' }, { inp: 'mortality', label: 'Death rate on the farm, 0 to 1', hi: 1, step: '0.05' }];
  const tied = (d, s, inp) => { const u = new Set(); d.links.forEach((arr, k) => { const [ks, kn] = k.split('|'); if (ks === baseOf(s)) arr.forEach((L) => { if (L.inp === inp) u.add(kn); }); }); return u; };
  function scenInputs(h, d) {
    const S = state.to ? [state.from, state.to] : [state.from], rows = SCEN_INPUTS.filter((I) => S.some((s) => scenValue(d, s, I.inp) != null && tied(d, s, I.inp).size));
    if (!rows.length) return null;
    const box = (I, s, w) => { if (scenValue(d, s, I.inp) == null || !tied(d, s, I.inp).size) return h('label', {}, h('span', {}, w), h('small', {}, 'not used')); const o = () => (s === OWN ? scenValue(d, state.from, I.inp) : (d.scen.get(s) || {})[I.inp === 'time' ? 's' : 'm']), k = s + '|' + I.inp; return h('label', {}, h('span', {}, w), numBox(h, { k: 'sc' + k, label: I.label + ', ' + w, hi: I.hi, step: I.step, get: () => scenValue(d, s, I.inp), start: o, from: s === OWN ? 'Before' : 'AIM\u2019s', set: (v) => put(state.scEdits, k, v, o()) })); };
    return keepOpen(h, 'scen', 'bx-d', 'Time at slaughter and death rate', ...rows.map((I) => h('div', { class: 'bx-f' }, h('span', { class: 'ak' }, I.label), h('div', { class: 'bx-3' }, ...S.map((s, i) => box(I, s, i ? 'after' : 'before'))),
      live(h, 'p', { class: 'bx-note' }, (R) => { const s = state.to && tied(d, state.to, I.inp).size ? state.to : state.from, n = tied(d, s, I.inp), e = effect(d, s, I, R); return 'Sets ' + (n.size === 1 ? 'one number of ' + low([...n][0]) : 'numbers of ' + n.size + ' sources of pain') + '. 10% more: ' + e + '.'; }))));
  }
  /* what 10% more of it does to all the pain of that situation */
  function effect(d, s, I, R) {
    const k = s + '|' + I.inp, had = state.scEdits.has(k), prev = state.scEdits.get(k), cur = scenValue(d, s, I.inp); if (!(cur > 0)) return 'no effect at 0';
    const all = () => [...d.issues.get(baseOf(s)).keys()].filter((n) => !state.off.has(n)).reduce((t, n) => t + wsum(calc(d, s, n).days, R.W.w), 0), a = all();
    state.scEdits.set(k, I.hi != null ? Math.min(I.hi, cur * 1.1) : cur * 1.1); const b = all(); if (had) state.scEdits.set(k, prev); else state.scEdits.delete(k);
    const x = a ? (b - a) / a * 100 : 0; return Math.abs(x) < 1e-9 ? 'no effect' : pctT(x) + ' pain' + (state.to ? (s === state.to ? ' after' : ' before') : '');
  }
  /* a part that can be opened, and stays as the user left it */
  const keepOpen = (h, id, cls, t, ...kids) => { const e = h('details', { class: cls, ontoggle: (x) => { view.det[id] = x.target.open; } }, h('summary', { 'data-k': 'det' + id }, t), ...kids); if (view.det[id]) e.setAttribute('open', ''); return e; };

  /* ---------- top: the result, always in view ---------- */
  function strip(h) {
    const cell = (cls, label, big, small) => h('div', { class: cls }, live(h, 'span', {}, label), live(h, 'b', {}, big), live(h, 'small', {}, small)), unit = (R) => R.W.unit.toLowerCase();
    const word = (x) => (x < 0 ? 'added' : 'averted'), sm = (R, v) => simOf(v, R.S), range = (a) => { const [x, y] = [Math.abs(a.p5), Math.abs(a.p95)].sort((p, q) => p - q); return d2(x) + ' to ' + d2(y); };
    const btn = (k, t, fn, on) => { const e = h('button', { type: 'button', class: 'btn', 'data-k': k, onclick: fn }, t); if (on) LIVE.push(() => { e.disabled = !on(); }); return e; };
    const live4 = (e) => { LIVE.push(() => { e.hidden = state.animals === 1; }); return e; };   // with one animal it would repeat the box before it
    return h('div', { class: 'bx-strip' },
      cell('bx-hero', (R) => (R.two ? 'Pain ' + word(R.X) + ', one animal' : 'Pain, one animal'), (R) => d2(R.two ? Math.abs(R.X) : R.B), (R) => (R.two && R.B ? unit(R) + ', ' + pct(Math.abs(R.X) / R.B * 100) + (R.X < 0 ? ' more pain' : ' less pain') : unit(R))),
      cell('', (R) => (R.two ? 'Before and after' : 'Before'), (R) => (R.two ? d2(R.B) + ' \u2192 ' + d2(R.A) : d2(R.B)), unit),
      cell('bx-hero', (R) => 'SADs' + (R.two ? ' ' + word(R.X) : '') + ', one animal', (R) => (R.k == null ? '\u2013' : d2(Math.abs(R.two ? R.X : R.B) * R.k)), (R) => (R.k == null ? 'needs a welfare range and a chance of sentience' : range(sm(R, R.two ? R.X : R.B)))),
      live4(cell('', (R) => (R.k == null ? 'Days' : 'SADs') + (R.two ? ' ' + word(R.X) : '') + ', ' + (state.animals === 1 ? 'for 1 animal' : state.animals.toLocaleString('en') + ' animals'), (R) => d2(Math.abs(R.two ? R.X : R.B) * (R.k == null ? 1 : R.k) * state.animals), (R) => (R.k == null ? unit(R) : range(sm(R, (R.two ? R.X : R.B) * state.animals))))),
      h('div', { class: 'bx-acts' }, btn('undo', 'Undo', undo, () => past.length > 0), btn('reset', 'Reset', () => { view.open = new Set(); edit('reset', () => { const s = state.sp; Object.assign(state, START(), { sp: s }); }, true); }), btn('keep', 'Keep this estimate', keep)));
  }

  /* one sentence that says what happens, then the list of what the user has changed */
  function sentence(h, d) {
    const say = live(h, 'p', { class: 'bx-say' }, (R) => {
      if (!R.two) return ['This is the pain of one animal in ', h('b', {}, title(state.from)), '. Choose an After to see what a change would do.'];
      const G = groups(R), L = G.map((g) => [g.g, g.B - g.A]).filter((x) => Math.abs(x[1]) > 1e-12), less = L.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]), more = L.filter((x) => x[1] < 0).sort((a, b) => a[1] - b[1]), list = (a) => a.slice(0, 3).map(([g, v]) => low(g) + ' (' + d2(Math.abs(v)) + ')').join(', ') + (a.length > 3 ? ' and ' + (a.length - 3) + ' more' : '');
      if (!L.length) return [state.to === OWN ? 'Nothing is changed yet. ' : 'Nothing differs between the two. ', h('b', {}, 'Move a slider below'), ' to say how much of a pain the change removes.'];
      if (R.one.every((x) => !x.b || !x.a)) return [h('b', {}, 'These two situations share no source of pain'), ', so the comparison probably means little. Choose another Before or After.'];
      return [less.length ? [h('b', {}, 'Less pain'), ' from ' + list(less) + '. '] : '', more.length ? [h('b', {}, 'More pain'), ' from ' + list(more) + '.'] : ''].flat();
    });
    const LAB1 = { t: 'days if affected', p: 'share affected', o: 'times per animal', c0: 'chance annoying', c1: 'chance hurtful', c2: 'chance disabling', c3: 'chance excruciating' };
    const chips = live(h, 'div', { class: 'bx-chips' }, (R) => {
      const out = [], where = (s) => (s === state.from ? 'before' : 'after'), chip = (t, fn) => out.push(h('button', { type: 'button', title: 'Take this change back', onclick: () => edit('chip' + t, fn, true) }, t, h('i', {}, ' \u00d7')));
      const X = new Map(); state.edits.forEach((v, k) => { const [s, n, f] = k.split('|'); if (![state.from, state.to].includes(s) || !R.by.has(n)) return; if (f === 'x') { if (s !== state.to) return; const g = groupOf(n), kk = g + '|' + v; if (!X.has(kk)) X.set(kk, []); X.get(kk).push(n); } else chip(n + ', ' + LAB1[f] + ' ' + where(s) + ': ' + trim(v), () => state.edits.delete(k)); });
      X.forEach((ns, kk) => { const v = Number(kk.slice(kk.lastIndexOf('|') + 1)), g = groupOf(ns[0]), whole = R.one.filter((x) => groupOf(x.n) === g).length === ns.length; chip((whole ? g : ns.join(', ')) + ': ' + pctT(v * 100), () => ns.forEach((n) => state.edits.delete(state.to + '|' + n + '|x'))); });
      state.scEdits.forEach((v, k) => { const [s, i] = k.split('|'); if ([state.from, state.to].includes(s)) chip((i === 'time' ? 'Time at slaughter' : 'Death rate') + ' ' + where(s) + ': ' + trim(v), () => state.scEdits.delete(k)); });
      if (state.wrOv) chip('Welfare range: ' + trim(state.wrOv.mean), () => { state.wrOv = null; }); if (state.seOv) chip('Sentience: ' + trim(state.seOv.mean), () => { state.seOv = null; });
      if (state.pw) chip('Pain weights: ' + R.W.name, () => { state.pw = 0; });
      const off = R.one.filter((x) => !x.on).length; if (off) chip((off <= 3 ? R.one.filter((x) => !x.on).map((x) => x.n).join(', ') : off + ' sources of pain') + ' left out', () => { state.off = new Set(); });
      return out.length ? [h('span', { class: 'meta' }, 'Your changes'), ...out] : [];
    });
    return h('div', { class: 'bx-top' }, h('div', { class: 'bx-what' }, say), chips);
  }

  /* ---------- the sources of pain: where the tweaking happens ---------- */
  function groups(R) {
    const M = new Map(); R.one.forEach((x) => { const g = groupOf(x.n); if (!M.has(g)) M.set(g, { g, items: [] }); M.get(g).items.push(x); });
    return [...M.values()].map((G) => { const on = G.items.filter((x) => x.on), z = [0, 0, 0, 0]; G.bd = on.reduce((t, x) => add(t, x.bd), z); G.ad = on.reduce((t, x) => add(t, x.ad), z); G.B = wsum(G.bd, R.W.w); G.A = R.two ? wsum(G.ad, R.W.w) : 0; G.on = on.length; return G; });
  }
  const SHOW = 8;
  function sourcesBox(h, d) {
    const R0 = result(), two = R0.two, full = (G) => { const z = [0, 0, 0, 0]; return Math.max(wsum(G.items.reduce((t, x) => add(t, x.bd), z), R0.W.w), wsum(G.items.reduce((t, x) => add(t, x.ad), z), R0.W.w)); };
    const diff = (G) => G.items.some((x) => x.bd.some((v, i) => Math.abs(v - x.ad[i]) > 1e-15)), q = view.filter.trim().toLowerCase(), all = groups(R0).map((G) => Object.assign(G, { size: full(G), diff: two && diff(G) })).sort((a, b) => b.size - a.size);
    const hit = all.filter((G) => (!q || G.items.some((x) => x.n.toLowerCase().includes(q))) && (!view.only || G.diff)), list = view.all || q || view.only ? hit : hit.slice(0, SHOW).concat(hit.slice(SHOW).filter((G) => view.open.has(G.g) || G.items.some((x) => view.num.has(x.n))));
    const top = Math.max(...all.map((G) => G.size), 1e-12), scale = (R) => Math.max(top, ...groups(R).map((G) => Math.max(G.B, G.A)));
    const holder = h('div', { class: 'bx-rows' + (two ? '' : ' one') }, h('div', { class: 'bx-r bx-h' }, h('span', {}, 'Source of pain'), h('span', {}, ''), h('span', { class: 'n' }, two ? 'Before' : 'Days'), two ? h('span', { class: 'n' }, 'After') : null, two ? h('span', { class: 'n' }, 'Averted') : null, two ? h('span', { class: 'tw' }, 'Less or more of it') : null, h('span', {}, '')), ...list.map((G) => row(h, d, G, two, scale, q)));
    const rest = hit.length - list.length, find = h('input', { type: 'search', class: 'filter', 'data-k': 'find', placeholder: 'Find a source of pain', 'aria-label': 'Find a source of pain', oninput: (e) => { view.filter = e.target.value; repaint().then(() => { const x = root.querySelector('[data-k="find"]'); x.focus({ preventScroll: true }); x.setSelectionRange(x.value.length, x.value.length); }); } }); find.value = view.filter;
    const names = threatNames(d), cats = all.filter((G) => G.items.length > 1).map((G) => G.g), wide = cats.length && cats.every((g) => view.open.has(g));
    return h('section', { class: 'bx-sec bx-src' }, h('div', { class: 'bx-hd' }, h('h3', {}, 'Sources of pain'), find,
        two ? h('div', { class: 'dx-seg', role: 'group', 'aria-label': 'Sources shown' }, [[false, 'All'], [true, 'Only what changes']].map(([v, t]) => h('button', { type: 'button', 'data-k': 'only' + v, 'aria-pressed': String(view.only === v), onclick: () => { view.only = v; repaint(); } }, t))) : null,
        h('button', { type: 'button', class: 'bx-link', 'data-k': 'tickall', onclick: () => edit('tick', () => { const none = names.every((n) => state.off.has(n)); state.off = none ? new Set() : state.off.size ? new Set() : new Set(names); }) }, live(h, 'span', {}, () => (state.off.size ? 'Tick all' : 'Untick all'))),
        cats.length ? h('button', { type: 'button', class: 'bx-link', 'data-k': 'opencats', onclick: () => { if (wide) view.open = new Set(); else { view.open = new Set(cats); view.all = true; } repaint(); } }, wide ? 'Close all categories' : 'Open all categories') : null),
      holder, !list.length ? h('p', { class: 'meta' }, q ? 'No source of pain with this name.' : 'Nothing changes yet.') : null,
      rest > 0 || (view.all && !q && !view.only && hit.length > SHOW) ? h('button', { type: 'button', class: 'btn', 'data-k': 'more', onclick: () => { view.all = !view.all; repaint(); } }, view.all ? 'Show the largest only' : 'Show ' + rest + ' smaller sources') : null,
      h('div', { class: 'dx-key' }, ...LV.map((n, i) => h('span', {}, h('i', { style: 'background:var(--pi' + (i + 1) + ')' }), n)), h('span', { class: 'meta' }, live(h, 'span', {}, (R) => 'Bars: ' + R.W.unit.toLowerCase() + ' for one animal' + (two ? ', pale before, full after' : '') + '.'))));
  }
  /* one line = one source of pain, or a category of several. A category opens into the lines of its members, each with its own tick box and slider; "Numbers" opens the values behind one source */
  function row(h, d, G, two, scale, q) {
    const key = G.g, many = G.items.length > 1; if (!many) return line(h, d, key, G.items[0].n, [G.items[0].n], two, scale);
    const hits = q && !key.toLowerCase().includes(q) ? G.items.filter((x) => x.n.toLowerCase().includes(q)) : G.items, open = view.open.has(key) || (q && hits.length < G.items.length), size = (x) => Math.max(...[x.bd, x.ad].map((v) => v.reduce((a, b) => a + b, 0)));
    const top = line(h, d, key, key, G.items.map((x) => x.n), two, scale, { open, toggle: () => { if (view.open.has(key)) view.open.delete(key); else view.open.add(key); repaint(); } });
    if (!open) return top;
    const fine = (x) => member(key, x.n).replace(/\s*\([^()]*\)$/, ''), kind = new Set(G.items.map(fine)).size > 8 ? (x) => fine(x).split(' - ')[0] : fine, kinds = new Map(); G.items.forEach((x) => { const k = kind(x); if (!kinds.has(k)) kinds.set(k, { names: [], size: 0 }); const K = kinds.get(k); K.names.push(x.n); K.size += size(x); });
    const set = (id, names, on) => edit('pick' + id + Date.now(), () => names.forEach((n) => { if (on) state.off.delete(n); else state.off.add(n); })), every = G.items.map((x) => x.n), order = [...kinds].sort((a, b) => b[1].size - a[1].size), rank = new Map(order.map(([k], i) => [k, i]));
    const pick = (k, names) => { const b = h('button', { type: 'button', class: 'bx-p', 'data-k': 'pk' + key + k, onclick: () => set(key + k, names, names.some((n) => state.off.has(n))) }, k); LIVE.push(() => { const on = names.filter((n) => !state.off.has(n)).length; b.setAttribute('aria-pressed', on === names.length ? 'true' : on ? 'mixed' : 'false'); }); return b; };
    const picks = h('div', { class: 'bx-picks' }, h('span', {}, 'Count'), kinds.size > 1 && kinds.size < every.length ? order.map(([k, K]) => pick(k, K.names)) : null,
      h('button', { type: 'button', class: 'bx-link', 'data-k': 'pkall' + key, onclick: () => set(key + 'all', every, true) }, 'All'), h('button', { type: 'button', class: 'bx-link', 'data-k': 'pknone' + key, onclick: () => set(key + 'none', every, false) }, 'None'));
    return h('div', { class: 'bx-g bx-cat' }, top, picks, ...hits.slice().sort((a, b) => rank.get(kind(a)) - rank.get(kind(b)) || size(b) - size(a)).map((x) => line(h, d, '\u203a' + x.n, member(key, x.n), [x.n], two, scale)));
  }
  const member = (g, n) => { const t = (n.startsWith(g) ? n.slice(g.length) : n).replace(/^\s*-\s*/, '').trim().replace(/^\(([^()]*)\)$/, '$1'); return t || n; };   // "Mutilations - Fear" inside Mutilations = "Fear"
  function line(h, d, key, label, names, two, scale, cat) {
    const z = [0, 0, 0, 0], now = (R) => { const S = names.map((n) => R.by.get(n)), on = S.filter((x) => x.on), k = on.length ? on : [], bd = k.reduce((t, x) => add(t, x.bd), z), ad = k.reduce((t, x) => add(t, x.ad), z); return { bd, ad, B: wsum(bd, R.W.w), A: two ? wsum(ad, R.W.w) : 0 }; };
    const nums = !cat && view.num.has(names[0]), open = cat ? cat.open : nums, toggle = cat ? cat.toggle : () => { if (nums) view.num.delete(names[0]); else view.num.add(names[0]); repaint(); };
    const cb = h('input', { type: 'checkbox', 'aria-label': 'Count ' + (cat ? 'all of ' + label : names[0]), 'data-k': 'cb' + key, onchange: (e) => edit('cb' + key + Date.now(), () => names.forEach((n) => { if (e.target.checked) state.off.delete(n); else state.off.add(n); })) }), count = h('small', {});
    const bars = live(h, 'span', { class: 'bx-b' }, (R) => { const g = now(R), top = scale(R), bar = (days, c) => h('i', { class: c }, ...days.map((v, i) => h('i', { style: 'width:' + (v * R.W.w[i] / top * 100) + '%;background:var(--pi' + (i + 1) + ')' }))); return two ? [bar(g.bd, 'pale'), bar(g.ad, 'full')] : [bar(g.bd, 'full')]; });
    const n = (fn) => live(h, 'span', { class: 'n' }, fn), name = h('label', { class: 'lb' }, cb, h('span', {}, label, cat ? ' ' : null, cat ? count : null));
    const e = h('div', { class: 'bx-r' + (open ? ' open' : '') + (key[0] === '\u203a' ? ' sub' : '') }, h('span', { class: 'nm' }, name), bars,
      n((R) => d2(now(R).B)), two ? n((R) => d2(now(R).A)) : null,
      two ? n((R, el2) => { const g = now(R), v = g.B - g.A, zero = Math.abs(v) < 1e-12; el2.className = 'n av' + (zero ? ' zero' : v < 0 ? ' neg' : ' pos'); return zero ? '0' : (v > 0 ? '' : '\u2212') + d2(Math.abs(v)); }) : null,
      two ? tweak(h, key, names) : null, h('button', { type: 'button', class: 'bx-open' + (cat ? ' cat' : ''), 'data-k': 'op' + key, 'aria-expanded': String(!!open), 'aria-label': (cat ? 'Choose inside ' : 'Numbers of ') + label, onclick: toggle }, h('span', {}, cat ? 'Choose' : 'Numbers')));
    LIVE.push(() => { const on = names.filter((x) => !state.off.has(x)).length; cb.checked = on === names.length; cb.indeterminate = on > 0 && on < names.length; e.classList.toggle('off', !on); if (cat) count.textContent = on === names.length ? names.length + ' kinds' : on + ' of ' + names.length + ' counted'; });
    return nums ? h('div', { class: 'bx-g' }, e, h('div', { class: 'bx-in' }, detail(h, d, names[0], two, false))) : e;
  }
  /* the slider: -100% = this pain is gone, 0 = as in the situation after, +100% = twice as much. In a group it moves all its members together */
  function tweak(h, label, names) {
    const k = (n) => state.to + '|' + n + '|x', has = names.filter((n) => D.issues.get(baseOf(state.to)).has(n)); if (!has.length) return h('span', { class: 'tw meta' }, 'not in After');
    const get = () => { const v = has.map((n) => state.edits.get(k(n)) || 0); return v.every((x) => x === v[0]) ? v[0] : null; }, set = (v) => has.forEach((n) => put(state.edits, k(n), v, 0));
    const s = h('input', { type: 'range', min: '-100', max: '100', step: '5', 'aria-label': label.replace(/^\u203a/, '') + ': less or more pain after the change, in percent', 'data-k': 'tw' + label, oninput: (e) => edit('tw' + label, () => set(Number(e.target.value) / 100)) });
    const b = h('input', { type: 'number', min: '-100', step: '5', class: 'bx-n', 'aria-label': label.replace(/^\u203a/, '') + ': change in percent', 'data-k': 'tn' + label, oninput: (e) => { const v = parseFloat(e.target.value); if (isFinite(v) && v >= -100) edit('tw' + label, () => set(v / 100)); }, onchange: () => sync(true) });
    const sync = (force) => { const v = get(), t = v == null ? 0 : Math.round(v * 1e6) / 1e4; if (document.activeElement !== s) s.value = String(t); if (force || document.activeElement !== b) b.value = v == null ? '' : String(t); b.placeholder = v == null ? 'mixed' : ''; b.classList.toggle('ed', v !== 0); s.classList.toggle('ed', v !== 0); };
    LIVE.push(() => sync()); return h('span', { class: 'tw' }, s, b, h('i', {}, '%'));
  }
  /* all the numbers behind one source of pain, before and after, with AIM's reason for each */
  function detail(h, d, n, two, many) {
    const S = two ? [state.from, state.to] : [state.from], C = (R, s) => (s === state.from ? R.by.get(n).b : R.by.get(n).a), has = (s) => d.issues.get(baseOf(s)).has(n), why = (f) => { const i = d.issues.get(baseOf(state.from)).get(n) || d.issues.get(baseOf(state.to)).get(n); return (i.why[f] || '').trim(); };
    const box = (s, f, hi, step) => (has(s) ? numBox(h, { k: s + '|' + n + '|' + f, label: n + ', ' + f + ', ' + (s === state.from ? 'before' : 'after'), hi, step, from: s === OWN ? 'Before' : 'AIM\u2019s', get: (R) => C(R, s).cur[f], start: (R) => C(R, s).derived[f], moved: (R) => C(R, s).viaScen[f], set: (v) => { const c = calc(d, s, n); put(state.edits, s + '|' + n + '|' + f, v, c.derived[f]); } }) : h('span', { class: 'meta' }, 'not there'));
    const src = (f) => { const t = why(f); return t ? (/^https?:\/\/\S+$/.test(t) ? h('a', { href: t, target: '_blank', rel: 'noopener' }, 'AIM\u2019s source') : t) : ''; };
    const line = (t, f, hi, step) => h('div', { class: 'bx-l' }, h('span', {}, t), ...S.map((s) => box(s, f, hi, step)), h('span', { class: 'meta' }, src(f)));
    const cb = many ? h('input', { type: 'checkbox', 'aria-label': 'Count ' + n, 'data-k': 'ci' + n, onchange: (e) => edit('cb', () => { if (e.target.checked) state.off.delete(n); else state.off.add(n); }) }) : null; if (cb) LIVE.push(() => { cb.checked = !state.off.has(n); });
    return h('div', { class: 'bx-one' + (two ? '' : ' single') }, many ? h('div', { class: 'bx-oh' }, h('label', {}, cb, h('b', {}, n)), two ? tweak(h, n, [n]) : null) : null,
      h('div', { class: 'bx-l bx-lh' }, h('span', {}, ''), ...S.map((s, i) => h('span', {}, i ? 'After' : 'Before')), h('span', {}, 'Why, in AIM\u2019s words')),
      line('Days in pain, if affected', 't', null, 'any'), line('Share of animals affected, 0 to 1', 'p', 1, '0.05'), line('Times it happens per animal', 'o', null, '1'),
      ...LV.map((l, i) => { const e = line('Chance it is ' + l.toLowerCase(), 'c' + i, 1, '0.05'); if (i === 0) e.lastChild.replaceChildren('Chances come from AIM\u2019s Intensity tab'); return e; }),
      live(h, 'p', { class: 'bx-note' }, (R) => S.filter(has).map((s) => { const c = C(R, s), sum = c.chance.reduce((a, b) => a + b, 0), t = wsum(c.days, R.W.w); return h('span', {}, h('b', {}, s === state.from ? (two ? 'Before: ' : '') : 'After: '), fmt(c.cur.t, 4) + ' \u00d7 ' + fmt(c.cur.p, 4) + ' \u00d7 ' + fmt(c.cur.o, 4) + ' = ' + fmt(c.base, 4) + ' days' + (c.x ? ', ' + pctT(c.x * 100) + ' = ' + fmt(c.base * (1 + c.x), 4) : '') + '; once weighted, ' + d2(t) + '.', ['c0', 'c1', 'c2', 'c3'].some((f) => c.edited[f]) && Math.abs(sum - 1) > 0.005 ? h('b', { class: 'neg' }, ' The four chances add up to ' + trim(sum) + ', not 1.') : null, ' '); })));
  }

  /* ---------- the result by pain level: table to copy and the two charts ---------- */
  function levelsBox(h) {
    const cells = (a) => a.map((x) => (typeof x === 'number' ? numCell(h, x) : x));
    const tabs = h('div', { class: 'dx-seg', role: 'group', 'aria-label': 'Unit of the result' }), out = h('div', {});
    const paint2 = (R) => {
      const sads = R.k != null && view.res !== 'days', k = (sads ? R.k : 1) * state.animals, unit = R.W.unit.toLowerCase(), v5 = (L) => [...L, wsum(L, R.W.w)].map((v) => v * k);
      tabs.replaceChildren(...[['days', 'Days in pain'], ['sads', 'SADs']].map(([id, t]) => h('button', { type: 'button', disabled: id === 'sads' && R.k == null ? '' : null, 'aria-pressed': String((id === 'sads') === sads), onclick: () => { view.res = id; refresh(); } }, t)));
      const sim = (L) => [...L, wsum(L, R.W.w)].map((v) => simOf(v * state.animals, R.S)), mk = (name, L) => { const r = { name, v: v5(L) }; if (sads) { const m = sim(L); r.p5 = m.map((x) => x.p5); r.p95 = m.map((x) => x.p95); r.m = m.map((x) => x.mean); } return r; };
      const T = [mk((R.two ? 'Before: ' : '') + title(state.from), R.before), ...(R.two ? [mk('After: ' + title(state.to), R.after), mk('Pain averted', R.delta)] : [])];
      let heads, rows, copy, seen = null;
      if (sads) {
        const lab = [...LV, 'Weighted total (' + unit + ')'], cols = ['Row', 'Measure', 'SADs (mean inputs)', 'Simulation mean', '5th percentile', '95th percentile'], full = T.flatMap((t) => lab.map((l, i) => [t.name, l, raw(t.v[i]), raw(t.m[i]), raw(t.p5[i]), raw(t.p95[i])]));
        copy = [cols, ...full]; heads = [{ t: 'Weighted total (' + unit + ')', w: 40 }, ...cols.slice(2).map((t) => ({ t, w: 15, num: true }))]; 
        /* a click on a row opens its four pain levels: SADs before the pain weights, with the weight each one gets in the total */
        const pick5 = (t, k) => [t.v[k], t.m[k], t.p5[k], t.p95[k]], levName = (k, full) => LV[k] + ' (\u00d7 ' + (full ? raw(R.W.w[k]) : fmt(R.W.w[k], 4)) + ' in the total)';
        rows = T.flatMap((t, i) => { const on = view.lev.has(i); return [
          { cells: [h('button', { type: 'button', class: 'brow', 'data-row': i, 'aria-expanded': String(on), title: on ? 'Hide the pain levels' : 'Show the pain levels' }, t.name), ...cells(pick5(t, 4))], cls: 'bopen' + (i === 2 ? ' bstrong' : '') },
          ...(on ? LV.map((l, k) => ({ cells: [levName(k), ...cells(pick5(t, k))], cls: 'blev' })) : [])]; });
        seen = [heads.map((c) => c.t), ...T.flatMap((t, i) => [[t.name, ...pick5(t, 4).map(raw)], ...(view.lev.has(i) ? LV.map((l, k) => [t.name + ', ' + levName(k, true), ...pick5(t, k).map(raw)]) : [])])];
      } else {
        const cols = ['Row', ...LV.map((l) => l + ' pain days'), 'Weighted total (' + unit + ')']; copy = [cols, ...T.map((t) => [t.name, ...t.v.map(raw)])];
        heads = cols.map((t, i) => ({ t: i ? t : '', w: i === 0 ? 30 : 14, num: i > 0 })); rows = T.map((t, i) => ({ cells: cells([t.name, ...t.v]), cls: i === 2 ? 'bstrong' : '' }));
      }
      const t = tab(h, heads, rows, 'bfinal'), text = (a) => a.map((r) => r.join('\t')).join('\n');
      t.addEventListener('copy', copyFull);
      const flip = (list) => { const all = list.every((i) => view.lev.has(i)); list.forEach((i) => (all ? view.lev.delete(i) : view.lev.add(i))); paint2(R); };
      t.addEventListener('click', (e) => { const row = e.target.closest('tr.bopen'); if (!row || e.target.closest('.bnum') || String(getSelection())) return; const i = +row.querySelector('.brow').dataset.row; flip([i]); out.querySelector('.brow[data-row="' + i + '"]').focus({ preventScroll: true }); });
      out.replaceChildren(t,
        seen ? h('p', { class: 'meta blevs' }, h('button', { type: 'button', class: 'bx-link', onclick: () => { flip(T.map((x, i) => i)); out.querySelector('.blevs button').focus({ preventScroll: true }); } }, T.every((x, i) => view.lev.has(i)) ? 'Hide the pain levels' : 'Show all pain levels'), ' or click a row to open it.') : '',
        h('div', { class: 'switchrow start' }, copyButton(h, text(seen || copy), 'Copy the table', true), seen ? copyButton(h, text(copy), 'Copy with every pain level', true) : '', h('span', { class: 'meta' }, 'Click a number to copy it alone. The screen shows 2 decimals; every copy has all the digits.')),
        h('div', { class: 'bright' }, chart(h, T.slice(0, 2), sads ? 'SADs' : 'Days in pain', unit, sads), R.two ? deltaChart(h, T[2], sads ? 'SADs' : 'Days in pain', unit, sads) : ''));
    };
    let wait = 0; LIVE.push((R) => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => paint2(R)); });
    return h('section', { class: 'bx-sec bx-lev' }, h('div', { class: 'bx-hd' }, h('h3', {}, 'Result by pain level'), tabs, live(h, 'span', { class: 'meta' }, () => 'for ' + (state.animals === 1 ? 'one animal' : state.animals.toLocaleString('en') + ' animals'))), out);
  }
  /* a number of the final table: 2 decimals on screen, a click copies it with every digit */
  const say = (b, t) => { const w = b.style.minWidth, old = b.textContent; if (b.dataset.busy) return; b.dataset.busy = '1'; b.style.minWidth = b.offsetWidth + 'px'; b.textContent = t; setTimeout(() => { b.textContent = old; b.style.minWidth = w; delete b.dataset.busy; }, 1200); };
  const pick = (el) => { const g = getSelection(); g.removeAllRanges(); const a = document.createRange(); a.selectNodeContents(el); g.addRange(a); };
  const numCell = (h, v) => { const full = raw(v), b = h('button', { type: 'button', class: 'bnum', 'data-full': full, title: full + ' (click to copy)', 'aria-label': 'Copy ' + full, onclick: () => { if (String(getSelection())) return; try { navigator.clipboard.writeText(full).then(() => say(b, 'Copied'), () => pick(b)); } catch (e) { pick(b); } } }, d2(v)); return b; };
  /* cells selected by hand with the mouse: what goes to the clipboard is the full numbers, one column per cell */
  function copyFull(e) {
    const g = getSelection(); if (!g || g.isCollapsed) return;
    const lines = [...e.currentTarget.querySelectorAll('tr')].map((tr) => [...tr.children].filter((c) => g.containsNode(c, true)).map((c) => { const n = c.querySelector('.bnum'); return n ? n.dataset.full : c.textContent; })).filter((l) => l.length);
    if (!lines.length) return; e.clipboardData.setData('text/plain', lines.map((l) => l.join('\t')).join('\n')); e.preventDefault();
  }
  function copyButton(h, tsv, label, bare) {
    const note = h('textarea', { class: 'bcopy', readonly: '', rows: '4', hidden: '' });
    const b = h('button', { class: 'btn', type: 'button', onclick: () => { const fall = () => { note.hidden = false; note.value = tsv; note.focus(); note.select(); }; try { navigator.clipboard.writeText(tsv).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = label || 'Copy the table'; }, 2000); }, fall); } catch (e) { fall(); } } }, label || 'Copy the table');
    if (bare) return h('span', { class: 'bcp' }, b, note);
    return h('div', { class: 'switchrow start' }, b, h('span', { class: 'meta' }, 'The copy has every digit' + (label ? '.' : ' and every pain level.')), note);
  }

  /* ---------- estimates kept side by side ---------- */
  const STORE = 'botec-kept'; let KEPT = [], stored = false;
  const pack = () => JSON.stringify(KEPT.map((k) => ({ ...k, s: { ...k.s, off: [...k.s.off], edits: [...k.s.edits], scEdits: [...k.s.scEdits] } }))), save = () => { try { localStorage.setItem(STORE, pack()); stored = true; } catch (e) { stored = false; } };
  try { KEPT = (JSON.parse(localStorage.getItem(STORE)) || []).map((k) => ({ ...k, s: { ...k.s, off: new Set(k.s.off), edits: new Map(k.s.edits), scEdits: new Map(k.s.scEdits) } })); stored = true; } catch (e) { KEPT = []; }
  function keep() {
    const R = result(), v = R.two ? R.X : R.B, m = R.k == null ? null : simOf(v, R.S);
    KEPT.push({ name: 'Estimate ' + (KEPT.reduce((t, k) => Math.max(t, k.id || 0), 0) + 1), id: KEPT.reduce((t, k) => Math.max(t, k.id || 0), 0) + 1, s: COPY(state), animal: window.AIM_SPECIES[state.sp].label, what: R.two ? title(state.from) + ' \u2192 ' + title(state.to) : title(state.from), n: state.animals, days: v, unit: R.W.unit.toLowerCase(), pw: R.W.name, sads: m && v * R.k, p5: m && m.p5, p95: m && m.p95, changes: state.edits.size + state.scEdits.size }); save();
    repaint().then(() => { const e = root.querySelector('.bx-kept'); if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  }
  function keptBox(h) {
    if (!KEPT.length) return null;
    const top = Math.max(...KEPT.map((k) => Math.abs(k.sads == null ? 0 : k.sads * k.n)), 1e-12);
    const rows = KEPT.map((k, i) => [h('input', { type: 'text', class: 'bx-t', value: k.name, 'aria-label': 'Name of the estimate', 'data-k': 'kn' + i, oninput: (e) => { k.name = e.target.value; save(); } }),
      h('span', {}, h('b', {}, k.animal), h('br', {}), h('span', { class: 'meta' }, k.what + (k.changes ? ', with your changes' : ''))), h('span', { title: k.unit + ', pain weights: ' + k.pw }, d2(k.days)), k.sads == null ? '\u2013' : h('span', {}, d2(k.sads), h('br', {}), h('span', { class: 'meta' }, d2(k.p5) + ' to ' + d2(k.p95))), k.n.toLocaleString('en'),
      k.sads == null ? '\u2013' : h('span', {}, d2(k.sads * k.n), h('span', { class: 'bx-kb' + (k.sads < 0 ? ' neg' : '') }, h('i', { style: 'width:' + Math.abs(k.sads * k.n) / top * 100 + '%' }))),
      h('span', { class: 'bx-ka' }, h('button', { type: 'button', class: 'bx-link', 'data-k': 'ko' + i, onclick: () => { view.open = new Set(); edit('open', () => Object.assign(state, START(), COPY(k.s)), true); window.scrollTo({ top: 0 }); } }, 'Open'), h('button', { type: 'button', class: 'bx-link', 'data-k': 'kd' + i, onclick: () => { KEPT.splice(i, 1); save(); repaint(); } }, 'Remove'))]);
    const cols = ['Name', 'Animal', 'Change', 'Pain averted, one animal', 'Unit', 'SADs averted, one animal', '5th percentile', '95th percentile', 'Animals', 'SADs averted, all animals'];
    return h('section', { class: 'bx-sec bx-kept' }, h('div', { class: 'bx-hd' }, h('h3', {}, 'Estimates kept'), h('span', { class: 'meta' }, stored ? 'Kept in this browser. Numbers are the ones of the moment you kept them.' : 'Kept until you reload the page. Numbers are the ones of the moment you kept them.')),
      tab(h, [{ t: 'Name', w: 16 }, { t: 'Change', w: 26 }, { t: 'Pain averted, one animal', w: 11, num: true }, { t: 'SADs averted, one animal', w: 13, num: true }, { t: 'Animals', w: 10, num: true }, { t: 'SADs averted, all', w: 12, num: true }, { t: '', w: 12 }], rows),
      copyButton(h, [cols, ...KEPT.map((k) => [k.name, k.animal, k.what, raw(k.days), k.unit, raw(k.sads), raw(k.p5), raw(k.p95), raw(k.n), k.sads == null ? '' : raw(k.sads * k.n)])].map((r) => r.join('\t')).join('\n'), 'Copy the estimates'));
  }

  /* ---------- closed by default: every situation of the animal, the calculation, the files ---------- */
  function situationsBox(h, d) {
    const S = d.scenarios.filter((s) => inSheet(d, s)); if (S.length < 2) return null;
    const cells = (R) => S.map((s) => { const G = new Map(); let t = 0; d.issues.get(s).forEach((_, n) => { const v = wsum(calc(d, s, n).days, R.W.w); t += v; G.set(groupOf(n), (G.get(groupOf(n)) || 0) + v); }); return { s, t, top: [...G].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3) }; });
    const out = live(h, 'div', {}, (R) => { const C = cells(R); return tab(h, [{ t: 'Situation', w: 26 }, { t: 'AIM\u2019s note', w: 28 }, { t: 'Pain of one animal', w: 14, num: true }, { t: 'Mostly from', w: 32 }], C.map((c) => ({ cells: [h('span', {}, h('b', {}, c.s), c.s === state.from ? h('span', { class: 'bmark' }, 'Before') : c.s === state.to ? h('span', { class: 'bmark' }, 'After') : null), ((d.scen.get(c.s) || {}).notes || '').replace(/\s*(Link to notes\.|See notes\.)\s*$/, '') || h('span', { class: 'meta' }, 'none'), d2(c.t), c.top.map(([g, v]) => g + ' ' + pct(v / c.t * 100)).join(', ')], cls: c.s === state.from || c.s === state.to ? 'bhl' : '' }))); });
    return keepOpen(h, 'sit', 'bx-sec bx-more', 'All situations in AIM\u2019s sheet for ' + window.AIM_SPECIES[state.sp].label.toLowerCase(), out);
  }
  function howBox(h, d) {
    return keepOpen(h, 'how', 'bx-sec bx-more', 'How it is calculated, and the check against AIM\u2019s sheet',
      h('p', {}, 'The calculation is the same as in AIM\u2019s sheets. For each source of pain and each pain level:'),
      h('p', { class: 'bformula' }, 'days at a level = days in pain if affected \u00d7 share of animals affected \u00d7 times it happens per animal \u00d7 chance that the pain is of that level'),
      h('p', {}, 'Then the ticked sources are added up, before and after, and the difference is before minus after. The slider multiplies the days after: at \u221250%, half of that pain is left.'),
      live(h, 'p', {}, (R) => 'Weighted total: ' + LV.map((l, i) => l.toLowerCase() + ' \u00d7 ' + fmt(R.W.w[i], 4)).join(', ') + ' (' + R.W.name + ').' + (R.k != null ? ' SADs = days \u00d7 welfare range (' + fmt(R.WR.mean, 4) + ') \u00d7 chance of sentience (' + fmt(R.SE.mean, 4) + ').' : '')),
      h('p', {}, 'Range of the SADs, as in AIM\u2019s sheet: ' + DRAWS.toLocaleString('en') + ' draws of the welfare range and the chance of sentience, each from a normal curve with the mean on the left and a standard deviation of (95th minus 5th percentile) \u00f7 3.29, cut off at 0 and 1. Days in pain are not varied, so the real uncertainty is larger. Without the two percentiles a value stays fixed.'),
      h('p', {}, 'Time at slaughter and death rate move the numbers that AIM\u2019s own formulas tie to them. For rabbits, the same number was typed separately in several places of the sheet; we move those together, which is our reading.'),
      live(h, 'p', {}, (R) => { let mx = 0, c = 0, left = 0; const see = (s, x) => { if (!x || s === OWN) return; if (x.anyEdit) { left++; return; } x.days.forEach((v, i) => { if (x.sheet[i] != null) { c++; mx = Math.max(mx, Math.abs(v - x.sheet[i])); } }); }; R.one.forEach((x) => { see(state.from, x.b); if (state.to) see(state.to, x.a); }); return h('span', { class: c && mx < 1e-6 ? 'bok' : 'warn' }, 'Check against AIM\u2019s own Results tab: ' + c + ' values compared, largest difference ' + fmt(mx, 3) + (mx < 1e-6 ? ' (they match)' : ' (they differ: please tell us)') + (left ? '. Sources with your changes are left out' : '') + '.'); }));
  }
  function filesBox(h, d) { return keepOpen(h, 'files', 'bx-sec bx-more', 'Files used by this estimate', h('p', { class: 'meta' }, 'The numbers are AIM\u2019s own estimates, from its public spreadsheets, so please treat the result as a rough guide. Nothing you change here changes the rest of the tool, except the pain weights.'), live(h, 'div', {}, () => usedBox(h, d))); }

  /* THE TWO RESULT CHARTS, side by side and row for row: the four pain levels, then the weighted total.
     Left: before and after (pale and full colour) on a log axis. Right: the difference, from a zero in the middle. Built from page elements, so the words keep their size.
     rows = [{ name, v: [5 values], p5?, p95? }] in the order four levels then weighted total. */
  const LAB = [...LV, 'Weighted total'], COL = [1, 2, 3, 4].map((i) => 'var(--pi' + i + ')').concat('var(--tot)');
  const pc = (x) => x.toFixed(3) + '%';
  const figure = (h, title, sub, body, note) => h('figure', { class: 'rfig' }, h('h4', {}, title), h('p', { class: 'meta' }, sub), h('div', { class: 'rbody' }, body), h('p', { class: 'meta rnote' }, note));

  function chart(h, rows, what, unit, whisk) {
    const vals = rows.flatMap((t) => [...t.v, ...(whisk ? [...t.p5, ...t.p95] : [])]).map(Math.abs).filter((v) => v > 0);
    if (!vals.length) return h('p', { class: 'meta' }, 'All the values are 0 for this choice, so there is nothing to draw.');
    /* bars from zero, so that a bar twice as long is twice the value (suggestion 27) */
    const top = Math.max(...vals) * 1.05, stp = Math.pow(10, Math.floor(Math.log10(top / 3))), st = stp * ([1, 2, 5, 10].find((m) => top / (stp * m) <= 5) || 10), A = { lo: 0, ticks: [], X: (v) => v / top * 100 }, two = rows.length > 1, every = 1; for (let v = 0; v <= top; v += st) A.ticks.push(v);
    const grid = () => A.ticks.map((v) => h('i', { class: 'bg', style: 'left:' + pc(A.X(v)) }));
    const bar = (t, k, side) => h('span', { class: 'rb ' + side, title: t.name + ', ' + LAB[k] + ': ' + fmt(t.v[k], 6) },
      t.v[k] > 0 ? h('i', { class: 'bb', style: '--c:' + COL[k] + '; width:max(2px,' + pc(A.X(t.v[k])) + ')' }) : null,
      whisk && t.p95[k] > 0 ? h('i', { class: 'bw', style: 'left:' + pc(A.X(Math.max(t.p5[k], A.lo))) + '; width:' + pc(A.X(t.p95[k]) - A.X(Math.max(t.p5[k], A.lo))) }) : null);
    return figure(h, two ? 'Before and after' : 'The result', two ? 'Pale bar: before. Full bar: after. Weighted total in ' + unit + '.' : 'Weighted total in ' + unit + '.', [
      h('div', { class: 'rr rhead' }, h('span', {}, ''), h('span', {}, ''), h('span', { class: 'rv' }, two ? 'Before' : what), two ? h('span', { class: 'rv' }, 'After') : null),
      ...LAB.map((n, k) => h('div', { class: 'rr' + (k === 4 ? ' rtot' : '') }, h('span', { class: 'rl' }, n), h('span', { class: 'rt' }, ...grid(), ...rows.map((t, i) => bar(t, k, two && !i ? 'before' : 'after'))),
        ...rows.map((t) => h('span', { class: 'rv' }, d2(t.v[k]))))),
      h('div', { class: 'rr raxis' }, h('span', {}, ''), h('span', { class: 'rt' }, ...A.ticks.filter((_, i) => i % every === 0).map((v, i) => h('span', { class: 'bk' + (i % 3 ? ' extra' : ''), style: 'left:' + pc(A.X(v)) }, fmt(v, 2)))))
    ].map((r) => { if (!two) r.classList.add('one'); return r; }),
    what + ', from zero: a bar twice as long is twice the value. Very small levels stay invisible; read their numbers.' + (whisk ? ' Thin lines: 5th to 95th percentile of the simulation.' : ''));
  }

  /* the axis of the difference is symmetric-logarithmic: linear very close to 0, then each gridline is ten times the one before, so a tiny change at one level stays visible next to a big one */
  function deltaChart(h, row, what, unit, whisk) {
    const ab = Math.abs, vals = [...row.v, ...(whisk ? [...row.p5, ...row.p95] : [])].filter((x) => isFinite(x)), mx = Math.max(...vals.map(ab));
    if (!(mx > 0)) return h('p', { class: 'meta' }, 'No change for this choice, so there is nothing to draw.');
    const nz = vals.map(ab).filter((x) => x > 0), c = Math.max(Math.min(...nz) * 0.1, mx * 1e-9), T = (x) => Math.sign(x) * Math.log10(1 + ab(x) / c), top = T(mx) * 1.04, X = (x) => 50 + T(x) / top * 50;
    const e0 = Math.ceil(Math.log10(c)) + 1, e1 = Math.floor(Math.log10(mx)), ticks = [0];
    for (let e = e1; e >= e0; e--) ticks.push(Math.pow(10, e), -Math.pow(10, e));
    const every = Math.max(1, Math.ceil((e1 - e0 + 1) / 3)), named = ticks.filter((v) => v === 0 || ((e1 - Math.round(Math.log10(ab(v)))) % every === 0 && ab(X(v) - 50) > 9));
    const grid = () => ticks.map((v) => h('i', { class: 'bg' + (v === 0 ? ' zero' : ''), style: 'left:' + pc(X(v)) }));
    return figure(h, 'Pain averted', 'Before minus after. Right of zero: pain averted. Left of zero: pain added.', [
      h('div', { class: 'rr one rhead' }, h('span', {}, ''), h('span', { class: 'rdir' }, h('span', {}, '\u2190 added'), h('span', {}, 'averted \u2192')), h('span', { class: 'rv' }, 'Difference')),
      ...LAB.map((n, k) => { const v = row.v[k], x = X(v);
        return h('div', { class: 'rr one' + (k === 4 ? ' rtot' : ''), title: n + ': ' + fmt(v, 6) }, h('span', { class: 'rl' }, n), h('span', { class: 'rt' }, ...grid(), h('span', { class: 'rb after' },
          v ? h('i', { class: 'bb', style: '--c:' + COL[k] + '; left:' + pc(Math.min(50, x)) + '; width:max(2px,' + pc(ab(x - 50)) + ')' }) : null,
          whisk && isFinite(row.p5[k]) && isFinite(row.p95[k]) && row.p5[k] !== row.p95[k] ? h('i', { class: 'bw', style: 'left:' + pc(X(row.p5[k])) + '; width:' + pc(X(row.p95[k]) - X(row.p5[k])) }) : null)),
          h('span', { class: 'rv' }, (v > 0 ? '+' : '') + d2(v))); }),
      h('div', { class: 'rr one raxis' }, h('span', {}, ''), h('span', { class: 'rt' }, ...named.map((v) => h('span', { class: 'bk' + (v !== 0 && Math.round(Math.log10(ab(v))) !== e1 ? ' extra' : ''), style: 'left:' + pc(X(v)) }, v === 0 ? '0' : (v < 0 ? '\u2212' : '') + '1e' + Math.round(Math.log10(ab(v)))))))
    ], what + '. Away from zero, each gridline is ten times the one before, so small changes stay visible.' + (whisk ? ' Thin lines: 5th to 95th percentile of the simulation.' : ''));
  }

  window.drawBotec = function (c, r) {
    ctx = c; root = r;
    Promise.all([csv(c.load, 'data/aim/welfare-range-estimates-by-animal.csv'), csv(c.load, 'data/aim/sentience-estimates-by-animal.csv')]).then(([a, b]) => { wrRows = a; senRows = b; }).catch(() => { /* optional */ }).then(paint);
    if (!window.__botecListen) { window.__botecListen = true; document.addEventListener('assumptions-changed', () => { if (D && root && !root.closest('[hidden]')) refresh(); }); document.addEventListener('page-shown', () => { if (D && root && !root.closest('[hidden]')) refresh(); }); }
  };
})();
