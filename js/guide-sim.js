/* =====================================================================
   GUIDED "AGREE TO DISAGREE", part 1: the simulation (try-out, 29 December 2026). The page itself is in js/guide.js.
   It redoes the 10,000 simulations of the tool (js/calc-core.js, js/shrimp-calc.js) with one addition: a question may be still open.
     An answered question: every simulation uses the answer.
     An open question: every simulation picks one of the answers on offer at random, each equally likely. THIS RULE IS OUR OWN JUDGEMENT, and the page says so.
   One scale only: the healthy days lost by a day of pain always come from the same source as the pain weights. The Dutch survey's rate is only ever drawn with the Dutch survey's weights.
   Once every question is answered, the result is the same, simulation by simulation, as the one of the rest of the tool (checked with tools/check-guide.js).
   window.GUIDE_SIM.start(load) -> promise. Then:
     options(key, answers)   the answers on offer for a question
     run(answers)            { chickens, shrimp, both, rabbits }: 10,000 results each, as a multiple of all human disease and injury
     central(answers)        the main estimate (published means), or null while a question is open
   ===================================================================== */
(function () {
  'use strict';
  const N = 10000, LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], KEYS = ['sentS', 'sentC', 'welfS', 'welfC', 'weights', 'rate', 'levels', 'cap', 'hens', 'farm', 'stun'], MIXES = ['hens', 'farm', 'stun'], ID = { C: 'chickens', S: 'shrimp' };
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pair = (seed) => { const r = rng(seed), a = new Float64Array(N), b = new Float64Array(N); for (let i = 0; i < N; i++) { a[i] = r(); b[i] = r(); } return { a, b }; };
  /* the same random numbers as js/calc-core.js (chickens) and js/shrimp-calc.js (shrimp), so that the ends meet; PICK is new: which answer an open question takes */
  const U = { chickens: pair(20261219), shrimp: pair(20261220) }, NAME = { chickens: 'Chickens', shrimp: 'Shrimp' };
  const PICK = (() => { const r = rng(20261229), o = {}; KEYS.forEach((k) => { o[k] = Float64Array.from({ length: N }, r); }); return o; })();
  let STUDIES = null, RAB = null, OPT = null; const painCache = new Map();
  const one = (v) => ({ c: v, chickens: v, p05: v, p50: v, p95: v }), G = (window.GUIDE_SIM = { N, KEYS });

  /* chickens: days of pain a year at each level for ONE animal in each of the farm and slaughter systems of the tool (no weights, no animal numbers yet).
     The numbers of animals are added later, so that the questions on farms and stunning can change them */
  const cut = (cap, d, t) => (cap && t < Infinity ? window.CALC.capDays(d, t) : d);
  function pains(cap) {
    const key = String(cap); if (painCache.has(key)) return painCache.get(key);
    const PD = window.PAIN_DAYS, D = window.SHRIMP.data, nd = D.count.draws;
    const chick = window.CALC.systems(window.CHICKEN_COUNTS).map((x) => {
      const q = LV.map((l) => PD.find((z) => z.animal === x.animal && z.scenario === x.scen && z.intensity === l)), t = window.CALC.timeOf(x.animal, x.scen), d = LV.map(() => new Float64Array(N));
      for (let i = 0; i < N; i++) cut(cap, q.map((z) => (z && z.draws ? z.draws[i] : 0)), t).forEach((v, k) => { d[k][i] = v; });
      return { mid: cut(cap, q.map((z) => (z ? z.days : 0)), t), d };
    });
    const life = D.systems && D.systems.lifeDays, sh = LV.map(() => new Float64Array(N)), sm = cut(cap, LV.map((l) => D.days[l].mean), life).map((v) => v * D.N);
    for (let i = 0; i < N; i++) cut(cap, LV.map((l) => D.days[l].draws[i]), life).forEach((v, k) => { sh[k][i] = v * D.N * nd[i % nd.length]; });
    const out = { chickens: chick, shrimp: { d: sh, mid: sm } }; painCache.set(key, out); return out;
  }
  /* how many chickens are in each system, for given shares (null = our estimate). The tool's own function writes the shares, then everything is put back */
  const COUNTS = new Map();
  function counts(hens, farm, stun) {
    const want = { hens: hens.shares, farm: farm.shares, stun: stun.shares }, key = JSON.stringify(want); let n = COUNTS.get(key);
    if (!n) {
      const CC = window.CHICKEN_COUNTS, keep = Object.assign({}, CC);
      window.CHOICES.MIX.forEach((g) => { if (!(g.id in want)) return; const v = want[g.id] || g.rows.map((r) => r.share); g.apply(g.rows.map((r, i) => ({ name: r.name, share: v[i], n: g.total * v[i] }))); });
      n = window.CALC.systems(CC).map((x) => x.n || 0); Object.assign(CC, keep); COUNTS.set(key, n);
    }
    return n;
  }
  /* the chickens' main estimate of days of pain at each level, all animals */
  const chickMid = (P, n) => LV.map((_, l) => P.chickens.reduce((t, x, s) => t + n[s] * x.mid[l], 0));

  G.start = (load) => G.p || (G.p = (async () => { while (!window.ANIMALS.totals() || !window.SHRIMP.ready || !window.ASSUMPTIONS.painWeightOptions || !window.CHOICES.RATES.length || !window.SHRIMP.data.systems || !window.CHOICES.human() || window.CHOICES.MIX.length < 3) await new Promise((r) => setTimeout(r, 200)); const [s, rab] = await Promise.all([load("data/aim/healthy-days-lost-seven-studies.csv"), window.RABBITS.total(load)]);
    const i = s[0].indexOf('disabling'), rows = s.slice(1).map((r) => ({ study: r[0], v: parseFloat(r[i]) })).sort((a, b) => a.v - b.v);
    STUDIES = { low: rows[0], high: rows[rows.length - 1] };
    /* rabbits, level by level, with the published doubt about what they feel (free) and without it (fixed at 1) */
    const lev = (r) => LV.map((_, l) => { const w = [0, 0, 0, 0]; w[l] = 1; const x = rab.sum({ w, r, s: 1 }); return { d: x.draws, mid: x.total }; });
    RAB = { s: rab.moral.s, free: lev({ c: rab.moral.w.mean }), full: lev(one(1)) };
    build();
  })());

  /* ---------- the answers on offer ----------
     set: what the answer changes in js/choices.js. The rest is what the simulation needs. */
  function build() {
    const V = window.SHRIMP.PV, A = window.ASSUMPTIONS, W = A.painWeightOptions, C = window.CHOICES, cs = window.ANIMALS[0].values();
    const rpS = { chickens: { c: cs.sentience.mean, chickens: cs.sentience.mean, p05: cs.sentience.p05, p50: cs.sentience.median, p95: cs.sentience.p95 }, shrimp: { c: V.sentience.mean, chickens: V.sentience.mean, p05: V.sentience.p05, p50: V.sentience.median, p95: V.sentience.p95 } };
    const rpR = { chickens: { c: cs.welfareRange.mean, chickens: cs.welfareRange.mean }, shrimp: { c: V.welfareRange.mean, chickens: V.welfareRange.mean } };
    const pc = (x) => Math.round(x * 100) + '%', two = window.twoDec;
    const wi = (re) => W.findIndex((o) => re.test(o.name)), wopt = (re, id, name, sub, o) => { const i = wi(re), w = W[i].w; return Object.assign({ id, name, sub: sub + ' One hurtful day is worth ' + num(w[1] / w[0]) + ', one disabling day ' + num(w[2] / w[0]) + '.', w: w.map((x) => x / w[2]), survey: id === 'dutch', index: i }, o); };
    const num = (x) => (x >= 1000 ? Math.round(x).toLocaleString('en') : String(Number(x.toPrecision(x >= 100 ? 3 : 2)))), rate = (id) => C.RATES.find((r) => r.id === id).value;
    const num2 = (x) => two(x);
    const sent = (id, who) => [
      { id: 'rp', def: true, name: pc(rpS[id].c) + ' likely', sub: 'Rethink Priorities\u2019 estimate. We count that share of their pain.', s: rpS[id] },
      { id: 'sure', name: 'Certainly', sub: who + ' feel pain: count all of it.', s: one(1) },
      { id: 'no', name: 'Not at all', sub: 'Their pain then counts for nothing.', s: one(0) }];
    const welf = (id) => [
      { id: 'rp', def: true, name: num2(rpR[id].c) + ' of a person\u2019s', sub: 'Rethink Priorities\u2019 estimate of the welfare range.', r: rpR[id] },
      { id: 'same', name: 'As strong as ours', sub: 'A welfare range of 1.', r: one(1) },
      { id: 'tenth', name: 'A tenth of ours', sub: 'Our own example, no study behind it.', r: one(0.1) }];
    const mix = (first, rest) => [{ id: 'ours', def: true, name: first[0], sub: first[1], shares: null }, ...rest.map(([i, name, shares]) => ({ id: i, name: 'What if: ' + name, sub: 'An imagined change, not an estimate of today.', shares, whatif: true }))];
    OPT = {
      sentC: sent('chickens', 'Chickens'), sentS: sent('shrimp', 'Shrimp'), welfC: welf('chickens'), welfS: welf('shrimp'),
      levels: [
        { id: 'all', def: true, name: 'All four levels', sub: 'From annoying to excruciating.', lv: [1, 1, 1, 1] },
        { id: 'noann', name: 'Leave out mere annoyance', sub: 'Hurtful pain and worse.', lv: [0, 1, 1, 1] },
        { id: 'severe', name: 'Only severe pain', sub: 'Disabling and excruciating.', lv: [0, 0, 1, 1] },
        { id: 'worst', name: 'Only the worst', sub: 'Excruciating pain alone.', lv: [0, 0, 0, 1] }],
      hens: mix(['Our estimate', 'Cages and cage-free, as we count them today.'], [['free', 'all cage-free', [1, 0, 0]], ['cages', 'all in bare cages', [0, 1, 0]]]),
      farm: mix(['All conventional', 'Our estimate: we found no world share for better farms.'], [['half', 'half on better farms', [0.5, 0.5]], ['reformed', 'all on better farms', [0, 1]]]),
      stun: mix(['Our estimate', 'Published for some countries, our guess elsewhere.'], [['gas', 'all gas, done well', [0, 0, 0, 1, 0]], ['poor', 'all gas, done badly', [0, 0, 0, 0, 1]]]),
      cap: [
        { id: 'add', def: true, name: 'Count both', sub: 'Pains add up, even at the same moment.', cap: false, set: { cap: false } },
        { id: 'cap', name: 'Never more than the time lived', sub: 'A caged hen has about twice as many pain hours as waking hours. The mildest pain is dropped first: our own rule.', cap: true, set: { cap: true } }],
      weights: [
        wopt(/^Equal/, 'equal', '1 day: all pain counts the same', 'Only time matters, whatever the level.', { sub: 'Only time matters, whatever the level.' }),
        wopt(/^Average of seven/, 'studies', '31 days', 'The average of seven studies that asked people to trade time against pain. The 31 is extrapolated.', { def: true }),
        wopt(/^EQ-5D/, 'dutch', '76 days', 'A Dutch health survey. The 76 is extrapolated.'),
        wopt(/^Seven studies plus/, 'plus', '396 days, a bit more than a year', 'The seven studies, plus a survey of 70 animal advocates.'),
        wopt(/^Rethink/, 'rp', '83,750 days, about 230 years', 'Rethink Priorities\u2019 shrimp study. Its comparison with people borrows our rate.'),
        wopt(/^Community survey only/, 'advocates', '2.9 million days, about 8,000 years', 'The survey of 70 animal advocates alone.')],
      rate: [
        { id: 'low', name: 'A third of a day', sub: 'The lowest of the seven studies (' + STUDIES.low.study + '): ' + two(STUDIES.low.v) + ' healthy days.', k: 365 / STUDIES.low.v, set: { rate: 'custom', rateOwn: 365 / STUDIES.low.v } },
        { id: 'studies', def: true, name: 'Three quarters of a day', sub: 'The average of the seven studies: 0.74 healthy days.', k: rate('studies'), set: { rate: 'studies' } },
        { id: 'survey', def: true, survey: true, name: 'A day and a quarter', sub: 'The same Dutch survey as your pain weights: 1.24 healthy days. It rates this state as worse than losing the day.', k: rate('survey'), set: { rate: 'survey' } },
        { id: 'full', both: true, name: 'The whole day', sub: 'A simple rule, no study is behind it.', k: rate('full'), set: { rate: 'full' } },
        { id: 'high', name: 'More than the whole day', sub: 'The highest of the seven studies (' + STUDIES.high.study + '): ' + two(STUDIES.high.v) + ' healthy days.', k: 365 / STUDIES.high.v, set: { rate: 'custom', rateOwn: 365 / STUDIES.high.v } }]
    };
  }
  /* the reader's own numbers, as an answer like the others */
  G.own = {
    sent: (v) => ({ id: 'own', s: one(v) }),
    welf: (v) => ({ id: 'own', r: one(v) }),
    weights: (v) => ({ id: 'own', w: v.map((x) => x / v[2]), raw: v.slice(), index: window.ASSUMPTIONS.painWeightOptions.findIndex((o) => o.own) }),
    rate: (v) => ({ id: 'own', k: 365 / v }),
    mix: (v) => { const t = v.reduce((a, b) => a + b, 0); return { id: 'own', shares: v.map((x) => x / t) }; }
  };
  const fits = (list, survey) => list.filter((o) => o.both || !!o.survey === !!survey);
  G.options = (key, ans) => (!OPT ? null : key === 'rate' ? fits(OPT.rate, ans.weights && ans.weights.survey) : OPT[key]);

  /* welfare range x chance of sentience, simulation by simulation, for one pair of answers */
  const CACHE = new Map();
  const feel = (id, s, r) => {
    const key = [id, s.c, s.p05, s.p95, r.c, r.p05].join(); let m = CACHE.get(key);
    if (!m) { const f = window.CALC.moral(NAME[id], r, s), u = U[id]; m = Float64Array.from({ length: N }, (_, i) => f(u.a[i], u.b[i])); if (CACHE.size > 60) CACHE.clear(); CACHE.set(key, m); }
    return m;
  };
  const real = (list) => list.filter((o) => !o.whatif);   // what an open question can take: the what-ifs are left out
  G.run = function (ans) {
    const PS = [pains(false), pains(true)], H = window.CHOICES.human().v, L = {};
    KEYS.forEach((k) => { if (k !== 'rate') L[k] = ans[k] ? [ans[k]] : real(OPT[k]); });
    const rates = L.weights.map((w) => (ans.rate ? [ans.rate] : fits(OPT.rate, w.survey)));
    const at = (key, n, i) => (n === 1 ? 0 : Math.min(n - 1, Math.floor(PICK[key][i] * n)));
    const F = {}; ['C', 'S'].forEach((x) => { F[x] = L['sent' + x].map((s) => L['welf' + x].map((r) => feel(ID[x], s.s, r.r))); });
    const NS = L.hens.map((h) => L.farm.map((f) => L.stun.map((t) => counts(h, f, t))));
    const out = { chickens: new Float64Array(N), shrimp: new Float64Array(N), both: new Float64Array(N), rabbits: new Float64Array(N) };
    for (let i = 0; i < N; i++) {
      const k = at('weights', L.weights.length, i), lv = L.levels[at('levels', L.levels.length, i)].lv, w = L.weights[k].w.map((x, l) => x * lv[l]), R = rates[k], q = 1 / R[at('rate', R.length, i)].k / H;
      const P = PS[L.cap[at('cap', L.cap.length, i)].cap ? 1 : 0], n = NS[at('hens', NS.length, i)][at('farm', L.farm.length, i)][at('stun', L.stun.length, i)];
      let c = 0; for (let s = 0; s < n.length; s++) if (n[s]) { const d = P.chickens[s].d; c += n[s] * (d[0][i] * w[0] + d[1][i] * w[1] + d[2][i] * w[2] + d[3][i] * w[3]); }
      const d = P.shrimp.d;
      out.chickens[i] = c * F.C[at('sentC', L.sentC.length, i)][at('welfC', L.welfC.length, i)][i] * q;
      out.shrimp[i] = (d[0][i] * w[0] + d[1][i] * w[1] + d[2][i] * w[2] + d[3][i] * w[3]) * F.S[at('sentS', L.sentS.length, i)][at('welfS', L.welfS.length, i)][i] * q;
      out.both[i] = out.chickens[i] + out.shrimp[i];
      /* rabbits: the questions about chickens and shrimp leave them as they are */
      const B = ans.rabW != null ? RAB.full : RAB.free; out.rabbits[i] = (B[0].d[i] * w[0] + B[1].d[i] * w[1] + B[2].d[i] * w[2] + B[3].d[i] * w[3]) * (ans.rabW != null ? ans.rabW : 1) * (ans.rabS != null ? ans.rabS : RAB.s) * q;
    }
    return out;
  };
  const dot = (m, w) => m[0] * w[0] + m[1] * w[1] + m[2] * w[2] + m[3] * w[3];
  G.central = function (ans) {
    if (!KEYS.every((k) => ans[k])) return null;
    const P = pains(ans.cap.cap), q = 1 / ans.rate.k / window.CHOICES.human().v, w = ans.weights.w.map((x, l) => x * ans.levels.lv[l]);
    const chickens = dot(chickMid(P, counts(ans.hens, ans.farm, ans.stun)), w) * ans.sentC.s.c * ans.welfC.r.c * q, shrimp = dot(P.shrimp.mid, w) * ans.sentS.s.c * ans.welfS.r.c * q;
    return { chickens, shrimp, both: chickens + shrimp, rabbits: dot((ans.rabW != null ? RAB.full : RAB.free).map((x) => x.mid), w) * (ans.rabW != null ? ans.rabW : 1) * (ans.rabS != null ? ans.rabS : RAB.s) * q };
  };
  /* every combination of the offered answers, main estimate only: calls f(chickens, shrimp, someoneFeels) for each. Returns how many */
  G.all = function (f) {
    const H = window.CHOICES.human().v, moral = (x) => OPT['sent' + x].flatMap((s) => OPT['welf' + x].map((r) => s.s.c * r.r.c)), MC = moral('C'), MS = moral('S'); let count = 0;
    OPT.cap.forEach((cap) => { const P = pains(cap.cap); real(OPT.hens).forEach((h) => real(OPT.farm).forEach((fa) => real(OPT.stun).forEach((st) => { const cm = chickMid(P, counts(h, fa, st));
      OPT.weights.forEach((wo) => OPT.levels.forEach((le) => { const w = wo.w.map((x, l) => x * le.lv[l]), c = dot(cm, w), s = dot(P.shrimp.mid, w);
        fits(OPT.rate, wo.survey).forEach((r) => { const q = 1 / r.k / H; for (const a of MC) for (const b of MS) { f(c * a * q, s * b * q); count++; } }); })); }))); });
    return count;
  };
  /* what the page shows of 10,000 results. The few results below zero (about 1 in 1,000, from Rethink Priorities' own simulated hours) count as nothing in the picture */
  G.sum = function (d) {
    const a = Float64Array.from(d).sort(), p = (x) => a[Math.min(N - 1, Math.floor(x * N))]; let more = 0, zero = 0;
    for (let i = 0; i < N; i++) { if (a[i] > 1) more++; if (a[i] < 1e-3) zero++; }
    return { p5: Math.max(0, p(0.05)), p25: Math.max(0, p(0.25)), p50: Math.max(0, p(0.5)), p75: Math.max(0, p(0.75)), p95: Math.max(0, p(0.95)), p99: Math.max(0, p(0.99)), more: more / N, zero: zero / N };
  };
  /* the answers, written into the shared choices of the tool (js/choices.js) */
  G.apply = function (ans) {
    const A = window.ASSUMPTIONS, sentBy = {}, welfBy = {}, mix = {};
    ['C', 'S'].forEach((x) => { if (ans['sent' + x].id !== 'rp') sentBy[ID[x]] = ans['sent' + x].s.c; if (ans['welf' + x].id !== 'rp') welfBy[ID[x]] = ans['welf' + x].r.c; });
    MIXES.forEach((k) => { if (ans[k].shares) mix[k] = ans[k].shares.slice(); });
    if (ans.weights.raw) A.ownWeights.splice(0, 4, ...ans.weights.raw);
    const r = ans.rate, rate = ['studies', 'survey', 'full'].includes(r.id) ? { rate: r.id } : { rate: 'custom', rateOwn: r.k };
    window.CHOICES.set(Object.assign({ preset: null, levels: ans.levels.lv.map(Boolean), sent: 'rp-mean', welf: 'mean', sentBy, welfBy, mix, cap: ans.cap.cap, weights: ans.weights.index }, rate));
  };
})();
