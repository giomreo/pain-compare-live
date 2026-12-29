/* The calculation of the chicken total, shared by the Chickens tab (js/raw-calc.js) and the Story tab (js/story.js).
   It only computes: it reads nothing from the page and changes nothing on it, so the Story can use its own choices without touching the rest of the tool.
   compute({ w, sA, rA, C, PD }):
     w  = weight of each pain level, in the unit chosen (disabling-pain days or annoying-pain days)
     sA, rA = { chickens, p05, p50, p95 } for the chance of sentience and the welfare range
     C  = chicken numbers (window.CHICKEN_COUNTS), PD = days in pain with their simulated draws (window.PAIN_DAYS)
   Returns the central total per system, and the simulation: 10,000 draws with a fixed seed, as described in step C6.2. Nothing is rounded. */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const groups = ['Laying hens', 'Broilers on the farm', 'Broilers at slaughter (stunning)'];
  const DRAWS = 10000;
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const U = (() => { const r = rng(20261219), a = new Float64Array(DRAWS), b = new Float64Array(DRAWS); for (let i = 0; i < DRAWS; i++) { a[i] = r(); b[i] = r(); } return { a, b }; })();
  const quant = (u, p05, p50, p95) => {
    const clip = (x) => Math.min(1, Math.max(0, x));
    if (u < 0.05) return clip(p05 - (0.05 - u) * (p50 - p05) / 0.45);
    if (u < 0.5) return p05 + (u - 0.05) / 0.45 * (p50 - p05);
    if (u < 0.95) return p50 + (u - 0.5) / 0.45 * (p95 - p50);
    return clip(p95 + (u - 0.95) * (p95 - p50) / 0.45);
  };
  /* welfare range x chance of sentience in one round of the simulation. Rethink Priorities' book gives the range of the two already multiplied (table 8.6), so we draw from it, with one random number.
     The book gives no range for the welfare range on its own, so an rA without p05 means "not fixed".
     Sentience fixed (a typed value, or a source without a range): the same range, scaled so that its mean matches the value in use, and never above that chance. Welfare range fixed: the chance of sentience varies within its own percentiles (table 8.1). */
  const MORAL = 'data/rp/moral-weight-2024.csv', BOOK = {};
  let asked = null;
  const loadBook = (load) => asked || (asked = load(MORAL).then((t) => { t.slice(1).forEach((r) => { BOOK[r[0]] = t[0].slice(1).reduce((o, k, i) => { o[k] = parseFloat(r[i + 1]); return o; }, {}); }); return BOOK; }).catch((e) => { asked = null; throw e; }));
  const QS = [0.05, 0.25, 0.5, 0.75, 0.95];
  const curve = (u, v) => {   // straight lines between the published percentiles, continued at both ends with the slope of the nearest segment, kept between 0 and 1
    let i = 0; while (i < 3 && u >= QS[i + 1]) i++;
    return Math.min(1, Math.max(0, v[i] + (u - QS[i]) / (QS[i + 1] - QS[i]) * (v[i + 1] - v[i])));
  };
  const five = (b) => [b.p5, b.p25, b.median, b.p75, b.p95], free = (r) => r.p05 == null || Number.isNaN(r.p05);
  const moral = (animal, rA, sA) => {
    const b = BOOK[animal], mid = (x) => (x.chickens !== undefined ? x.chickens : x.c);
    if (free(rA)) { if (sA.p95 > sA.p05) return (ua) => curve(ua, five(b)); const k = mid(rA) * mid(sA) / b.mean; return (ua) => Math.min(mid(sA), curve(ua, five(b)) * k); }
    return (ua, ub) => quant(ua, rA.p05, rA.p50, rA.p95) * quant(ub, sA.p05, sA.p50, sA.p95);
  };
  const pct = (arr, p) => { const a = Float64Array.from(arr).sort(); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
  const systems = (C) => {
    const byName = (arr, nm) => { const r = (arr || []).find((x) => x.name === nm || (Array.isArray(x) && x[0] === nm)); return r ? (r.n !== undefined ? r.n : r[1]) : 0; };
    return [
      { g: 'Laying hens', s: 'Cage-free', animal: 'Laying Hens', scen: 'Cage-free', n: C.hensCageFree },
      { g: 'Laying hens', s: 'Conventional cage', animal: 'Laying Hens', scen: 'Conventional cage', n: C.hensConventional },
      { g: 'Laying hens', s: 'Furnished cage', animal: 'Laying Hens', scen: 'Furnished cage', n: C.hensFurnished },
      { g: 'Broilers on the farm', s: 'Conventional', animal: 'Broiler (farm)', scen: 'Conventional', n: byName(C.broilerFarm, 'Conventional') },
      { g: 'Broilers on the farm', s: 'Reformed (BCC)', animal: 'Broiler (farm)', scen: 'Reformed (BCC)', n: byName(C.broilerFarm, 'Reformed (BCC)') },
      ...['Electrical Waterbath: proper', 'Electrical Waterbath: stun-kill', 'Electrical Waterbath: low carcass damage', 'Multi-stage CO2: proper', 'Multi-stage CO2: poor']
        .map((nm) => ({ g: 'Broilers at slaughter (stunning)', s: nm, animal: 'Broiler (slaughter)', scen: nm, n: byName(C.broilerStunning, nm) }))];
  };
  /* true when the numbers needed are all there */
  const ready = (p) => { const C = p.C, PD = p.PD; return !!(BOOK.Chickens && C && C.hensCageFree != null && (C.hensConventional || C.hensConventional === 0) && C.broilerStunning && PD && PD.length && p.w && p.sA && p.rA && p.sA.chickens !== undefined && p.rA.chickens !== undefined); };
  /* "Never more than the time lived" (Agree to disagree). Our own rule: days = [annoying, hurtful, disabling, excruciating]; when they add up to more than the time, the mildest pain goes first */
  const capDays = (days, time) => { let over = days.reduce((t, x) => t + x, 0) - time; return days.map((x) => { const cut = Math.min(x, Math.max(0, over)); over -= cut; return x - cut; }); };
  /* the time each kind of chicken life can hold, in days of 24 hours. Hens: the 5,600 waking hours of laying that WFI's pains cover. Meat chickens: the whole life. Slaughter is a matter of minutes: no limit */
  const TIME = { 'Laying Hens': 5600 / 24, 'Broiler (farm)|Conventional': 42, 'Broiler (farm)|Reformed (BCC)': 56 };
  const timeOf = (animal, scen) => TIME[animal] || TIME[animal + '|' + scen] || Infinity;
  function compute(p) {
    const { w, sA, rA, C, PD } = p, r = rA.chickens, s = sA.chickens;
    const rows = systems(C).map((x) => {
      let d = LV.map((lv) => { const q = PD.find((z) => z.animal === x.animal && z.scenario === x.scen && z.intensity === lv); return q ? q.days : 0; });
      if (p.cap) d = capDays(d, timeOf(x.animal, x.scen));
      const weighted = d.reduce((t, v, i) => t + v * w[i], 0);
      const per = weighted * r * s;
      return Object.assign(x, { d, weighted, per, total: per * x.n });
    });
    const total = rows.reduce((t, x) => t + x.total, 0);
    const draws = rows.map((x) => LV.map((lv) => { const q = PD.find((z) => z.animal === x.animal && z.scenario === x.scen && z.intensity === lv); return q && q.draws; }));
    if (p.cap) rows.forEach((x, j) => { const t = timeOf(x.animal, x.scen), old = draws[j]; if (t === Infinity || old.every((a) => !a)) return; const neu = LV.map(() => new Float64Array(DRAWS));
      for (let i = 0; i < DRAWS; i++) capDays(old.map((a) => (a ? a[i] : 0)), t).forEach((v, l) => { neu[l][i] = v; }); draws[j] = neu; });
    const tot = new Float64Array(DRAWS), gtot = groups.map(() => new Float64Array(DRAWS)), stot = rows.map(() => new Float64Array(DRAWS));   // stot: each system on its own, for the Dashboard
    const lev = [0, 1, 2, 3].map(() => LV.map(() => new Float64Array(DRAWS)));   // [group 0..2 or 3 = all chickens][pain level][draw], no pain-level weights
    const mw = moral('Chickens', rA, sA);
    for (let i = 0; i < DRAWS; i++) {
      const k = mw(U.a[i], U.b[i]);
      rows.forEach((x, j) => { if (!x.n) return; let wd = 0; for (let l = 0; l < 4; l++) if (draws[j][l]) wd += draws[j][l][i] * w[l]; const v = x.n * wd * k; tot[i] += v; stot[j][i] = v; gtot[groups.indexOf(x.g)][i] += v; for (let l = 0; l < 4; l++) if (draws[j][l]) { const u = x.n * draws[j][l][i] * k; lev[groups.indexOf(x.g)][l][i] += u; lev[3][l][i] += u; } });
    }
    const sim = { mean: tot.reduce((a, b) => a + b, 0) / DRAWS, p5: pct(tot, 0.05), p50: pct(tot, 0.5), p95: pct(tot, 0.95) };
    return { rows, total, tot, gtot, stot, lev, sim, groups, LV, s, r };
  }
  window.CALC = { DRAWS, LV, groups, moral, free, bookDraw: (animal, u) => curve(u, five(BOOK[animal])), book: BOOK, loadBook, MORAL, capDays, timeOf, pct, systems, ready, compute };
})();
