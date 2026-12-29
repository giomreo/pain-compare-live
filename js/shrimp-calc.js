/* THE SHRIMP TOTAL. Reads the shrimp files of the Data tab (window.SHRIMP.start(load) loads them once) and the choices made in the Data tab and the Dashboard,
   and computes the total SADs for shrimp a year, with the same formula and the same choices as chickens (see js/calc-core.js):
     shrimp a year x days in pain at each level x weight of the level x welfare range x chance of sentience.
   - days in pain per shrimp: stage 1 of the Shrimp tab (sum of RP's 18 threats, hours / 24). Nothing is rounded.
   - shrimp a year: stage 2. RP's 608 billion for 2020, split by species and grown with FAO's tonnes to 2024 (S.countOf, steps S2.1 to S2.3).
   - the simulation: 10,000 draws. Days in pain: RP's own draws (the file made in step S1.4, first 10,000 of RP's 100,000, threats added draw by draw).
     Welfare range x chance of sentience: drawn from the range the book gives for the two multiplied (window.CALC.moral), with their own random numbers
     (not those of chickens: nothing says the two uncertainties move together). The number of shrimp varies too (RP's 5,000 simulated counts, used twice). The pain-level weights are not varied.
   Sets window.SHRIMP_TOTAL, window.SHRIMP_TOTAL_SIM and window.SHRIMP_TOT_DRAWS, in the same shape as the chicken ones, and repaints the pages through 'assumptions-changed'. */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const S = (window.SHRIMP = { ready: false, data: null, PV: null });
  const DRAWS = window.CALC.DRAWS, moral = window.CALC.moral, pct = window.CALC.pct;
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const U = (() => { const r = rng(20261220), a = new Float64Array(DRAWS), b = new Float64Array(DRAWS); for (let i = 0; i < DRAWS; i++) { a[i] = r(); b[i] = r(); } return { a, b }; })();

  /* registered when the file loads, so it always runs before the pages that repaint on the same event */
  document.addEventListener('assumptions-changed', () => { if (!S.own) S.refresh(false); });

  /* THE NUMBER OF SHRIMP (steps S2.1 to S2.3). cnt = RP's reported number, sm = RP's simulated deaths on farms, fao = FAO's farmed tonnes.
     Each group of species has its own number in RP's report (p. 13, footnote 2: deaths on farms minus deaths as larvae) and grows with its own tonnes from 2020 to 2024.
     draws = the 5,000 simulated counts, each group brought to its number of 2024, then divided by their mean: they give the spread around N, not N itself. */
  const GROUPS = [{ id: 'vannamei', name: 'Whiteleg shrimp (vannamei)', col: 'vannamei', is: (s) => s === 'Penaeus vannamei' }, { id: 'monodon', name: 'Black tiger shrimp (monodon)', col: 'monodon', is: (s) => s === 'Penaeus monodon' },
    { id: 'other', name: 'Other marine shrimp', col: 'other_pen', is: (s) => s !== 'Penaeus vannamei' && s !== 'Penaeus monodon' }];
  S.groupOf = (scientific) => GROUPS.find((g) => g.is(scientific)).id;   // for the shrimp of each country (js/country-dalys.js)
  S.countOf = function (cnt, sm, fao) {
    const base = parseFloat(cnt[1][cnt[0].indexOf('value')]), sh = sm[0].map((x) => x.replace(/^\uFEFF/, '').trim()), rows = sm.slice(1).filter((r) => r[0] !== '' && r[0] != null), fh = fao[0], iS = fh.indexOf('scientific_name'), iY = fh.indexOf('PERIOD'), iV = fh.indexOf('VALUE');
    const groups = GROUPS.map((g) => {
      const x = Float64Array.from(rows, (r) => parseFloat(r[sh.indexOf(g.col)])), t = (y) => fao.slice(1).reduce((a, r) => a + (r[iY] === y && g.is(r[iS]) ? parseFloat(r[iV]) : 0), 0);
      return { id: g.id, name: g.name, x, mean: x.reduce((a, b) => a + b, 0) / x.length, t0: t('2020'), t1: t('2024') };
    });
    const iQ = cnt[0].indexOf('quantity'), iN = cnt[0].indexOf('value');
    groups.forEach((g) => { g.n0 = parseFloat(cnt.find((r) => r[iQ].startsWith(g.name))[iN]); g.share = g.n0 / base; g.growth = g.t1 / g.t0; g.n1 = g.n0 * g.growth; });
    const N = groups.reduce((a, g) => a + g.n1, 0), draws = Float64Array.from(rows, (_, i) => groups.reduce((a, g) => a + g.x[i] / g.mean * g.n1, 0)), m = draws.reduce((a, b) => a + b, 0) / draws.length;
    for (let i = 0; i < draws.length; i++) draws[i] /= m;
    return { base, groups, N, draws, p5: N * pct(draws, 0.05), p95: N * pct(draws, 0.95) };
  };

  /* how much of the shrimp total comes from one source of pain, with the weights given (0 to 1). Used for crowding, which RP says may be far too high */
  S.shareOf = (source, w) => { let a = 0, t = 0; S.data.threats.forEach((x) => { const v = x.days * w[LV.indexOf(x.level)]; t += v; if (x.source === source) a += v; }); return a / t; };
  S.CROWDING = 'High stocking density';

  S.start = function (load) {
    if (S.loading) return S.loading;
    return (S.loading = Promise.all([
      load('data/rp-shrimp/all-welfare-threats.csv'), load('data/rp-shrimp/total-hours-by-pain-level.csv'), load('data/rp-shrimp/total-hours-draws.csv'),
      load('data/rp-shrimp/penaeid-shrimp-dying-on-farms-reported.csv'), load('data/aim/sentience-estimates-by-animal.csv'), load('data/own/welfare-range-by-animal.csv'),
      load('data/rp-shrimp/die_on_farm_samples.csv'), load('data/fao/fao-farmed-shrimp-2020-2024.csv'),
      window.shrimpSystems(load).catch(() => null), window.CALC.loadBook(load)   // the systems: the four types of farm: for comparison only, the total does not use them
    ]).then(([all, tot, dr, cnt, se, wr, sm, fao, systems]) => {
      /* days in pain per shrimp: the mean is the sum of the 18 threats' means; the range comes from the draw-by-draw totals */
      const hd = all[0], iRow = hd.indexOf('row'), iMean = hd.indexOf('Mean'), days = {};
      LV.forEach((l) => { days[l] = { mean: all.slice(1).filter((r) => r[iRow].split('_')[0] === l).reduce((s, r) => s + parseFloat(r[iMean]), 0) / 24 }; });
      const th = tot[0];
      tot.slice(1).forEach((r) => { const g = (c) => parseFloat(r[th.indexOf(c)]); const d = days[r[0]]; d.p5 = g('hours_5th_percentile') / 24; d.p50 = g('hours_median') / 24; d.p95 = g('hours_95th_percentile') / 24; });
      const dh = dr[0], draws = LV.map((l) => { const c = dh.indexOf(l.toLowerCase() + '_hours'), a = new Float64Array(dr.length - 1); for (let i = 1; i < dr.length; i++) a[i - 1] = parseFloat(dr[i][c]) / 24; return a; });
      LV.forEach((l, i) => { days[l].draws = draws[i]; });
      const count = S.countOf(cnt, sm, fao), N = count.N;
      const row = (rows, name) => { const r = rows.find((x) => x[0] === name), o = {}; rows[0].forEach((k, i) => { o[k] = r ? r[i] : ''; }); return o; };
      const s = row(se, 'Shrimp'), w = row(wr, 'Shrimp'), f = (x) => parseFloat(x);
      S.PV = { sentience: { mean: f(s.rp_book_2024_mean), median: f(s.rp_book_2024_median), p05: f(s.rp_book_2024_p5), p95: f(s.rp_book_2024_p95), aim: f(s.aim_combined) },
        welfareRange: { mean: f(w.mean), median: f(w.median), p05: f(w.p5), p95: f(w.p95) } };
      const threats = all.slice(1).map((r) => ({ source: r[0], level: r[iRow].split('_')[0], days: parseFloat(r[iMean]) / 24 })).filter((x) => LV.includes(x.level));   // before the threats are added up (Results > Inside one life)
      S.data = { days, N, count, threats, systems };
      S.ready = true;
      let n = 0; const first = () => { if (!S.refresh(true) && n++ < 80) setTimeout(first, 250); };   // the choices of the Data tab may not be ready yet: try again until they are
      first();
    }).catch(() => { S.loading = null; }));
  };

  /* the pain-level weights, as for chickens (Data tab choice, or the Dashboard override) */
  S.choices = function () {
    const A = window.ASSUMPTIONS || {}, OV = window.OVERRIDES || {}, sel = A.sel || {}, PV = S.PV;
    if (!PV || !A.painWeightsInUnit) return null;
    const UNITS = ['Annoying-pain days', 'Disabling-pain days'];
    let w = A.painWeightsInUnit, unitName = A.painUnit;
    if (OV.weights != null || OV.unit != null) {
      const o = (A.painWeightOptions || [])[OV.weights != null ? OV.weights : (sel.weights || 0)], un = OV.unit != null ? OV.unit : (sel.unit || 0);
      if (o) { const kk = un === 0 ? o.w[0] : o.w[2]; w = o.w.map((x) => x / kk); unitName = UNITS[un]; }
    }
    const one = (v) => ({ c: v, p05: v, p50: v, p95: v });
    const pick = (key, v, aim) => {
      const mine = window.ownValue(key, 'shrimp'); if (mine != null) return one(mine);   // typed for shrimp, or for every animal
      if (aim != null && (sel[key + 'Source'] || 0) === 1) return one(aim);
      const k = sel[key] || 0; return { c: k === 0 ? v.mean : v.median, p05: v.p05, p50: v.median, p95: v.p95 };
    };
    const sA = pick('sentience', PV.sentience, PV.sentience.aim), rA = pick('welfareRange', PV.welfareRange, null);
    const on = (OV.levels && OV.levels.length === 4) ? OV.levels : [true, true, true, true];
    const overridden = [OV.weights != null || OV.unit != null ? 'pain-level weights or unit' : null, window.ownValue('sentience', 'shrimp') != null ? 'sentience' : null, window.ownValue('welfareRange', 'shrimp') != null ? 'welfare range' : null].filter(Boolean);
    return { w, wEff: w.map((x, i) => (on[i] ? x : 0)), cap: !!OV.cap, unitName, sA, rA, on, overridden };
  };

  /* if a range holds zeros, a percentile that falls among them is 0 */
  const pctz = (arr, p) => { let z = 0; for (let i = 0; i < arr.length; i++) if (arr[i] === 0) z++; return z > 0 && z >= Math.floor(p * arr.length) ? 0 : pct(arr, p); };

  /* the calculation itself: wEff = weights (0 for levels switched off), sA and rA = { c, p05, p50, p95 } */
  S.compute = function (p) {
    const { days, N, count } = S.data, nd = count.draws, { wEff, sA, rA } = p, k0 = sA.c * rA.c;
    let d = LV.map((l) => days[l].mean), DR = LV.map((l) => days[l].draws);
    if (p.cap) { const t = S.data.systems.lifeDays; d = window.CALC.capDays(d, t); const neu = LV.map(() => new Float64Array(DR[0].length)); for (let i = 0; i < DR[0].length; i++) window.CALC.capDays(DR.map((a) => a[i]), t).forEach((v, l) => { neu[l][i] = v; }); DR = neu; }
    const central = d.map((x) => N * x * k0);   // days a year at each level, no weights
    const weightedByLevel = central.map((c, l) => c * wEff[l]), total = weightedByLevel.reduce((a, b) => a + b, 0);
    const tot = new Float64Array(DRAWS), one = new Float64Array(DRAWS), lev = LV.map(() => new Float64Array(DRAWS));
    const mw = moral('Shrimp', rA, sA);
    for (let i = 0; i < DRAWS; i++) {
      const k = mw(U.a[i], U.b[i]);
      let t = 0; const n = N * nd[i % nd.length]; for (let l = 0; l < 4; l++) { const v = n * DR[l][i] * k; lev[l][i] = v; t += v * wEff[l]; }
      tot[i] = t; one[i] = t / nd[i % nd.length];   // one: the same without the uncertainty about the number of shrimp, for values per animal
    }
    const sim = { mean: tot.reduce((a, b) => a + b, 0) / DRAWS, p5: pctz(tot, 0.05), p50: pctz(tot, 0.5), p95: pctz(tot, 0.95) };
    return { N, d, central, weightedByLevel, total, tot, one, lev, sim, s: sA.c, r: rA.c };
  };

  S.refresh = function (announce) {
    const ch = S.choices(); if (!ch || !S.ready) return false;
    const R = S.compute(ch);
    const b = { group: 'All shrimp', central: R.central, p5: LV.map((_, l) => pctz(R.lev[l], 0.05)), p95: LV.map((_, l) => pctz(R.lev[l], 0.95)) };
    window.SHRIMP_TOTAL = { total: R.total, rows: [{ group: 'Penaeid shrimp', system: 'all farming systems', shrimp: R.N, total: R.total }], unit: ch.unitName, overridden: ch.overridden, sentience: R.s, welfareRange: R.r, weightsUsed: ch.w, levelsOn: ch.on.slice(),
      weightedByLevel: R.weightedByLevel, weights: ch.wEff.slice(), byLevel: [b, b, b, b], shrimp: R.N, days: R.d };   // byLevel[3] = all shrimp, as byLevel[3] = all chickens
    window.SHRIMP_TOTAL_SIM = Object.assign({ unit: ch.unitName }, R.sim);
    window.SHRIMP_TOT_DRAWS = R.tot; window.SHRIMP_ONE_DRAWS = R.one;
    if (announce) { S.own = true; document.dispatchEvent(new Event('assumptions-changed')); S.own = false; }
    return true;
  };
})();
