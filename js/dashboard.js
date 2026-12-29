/* =====================================================================
   DASHBOARD: the workbench of the tool. Graphs, tables and switches, no explanations.
   Left: which lives count, and the assumptions (the same ones as everywhere else, js/choices.js). Right: the graphs, all drawn from the same selection.
   Everything is computed from the files of the Data tab. Nothing is rounded before it is shown.

   How it is built
     model()      every kind of life with its days in pain (by cause and by level), its numbers and its moral weight
     MEASURES     what can be measured (SADs a year, DALYs, SADs for one animal, days...). To add a measure: one entry.
     groupBy()    adds the selected lives up by animal, by kind of life, by cause of pain or by pain level
     CARDS        the graphs. To add a graph: one entry { id, title, controls, draw }. draw(w) returns the picture for a width of w pixels.
   A new animal appears by itself once it is in window.ANIMALS (js/choices.js). Until then it is in the list, greyed (js/app.js passes the list).
   ===================================================================== */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], PI = (i) => 'var(--pi' + (i + 1) + ')', YEAR = ' a year';
  const num = (x, s) => short(x, s || 3), pc = (x) => (x >= 1000 ? Math.round(x) : num(x, 3)) + '%', sum = (a) => a.reduce((x, y) => x + y, 0), low = (s) => s[0].toLowerCase() + s.slice(1);
  /* numbers on axes and in tables: 1.2 billion is written 1.2B */
  const short = (x, s) => { const a = Math.abs(x); if (a < 0.01 && a >= 1e-6) return String(Number(x.toPrecision(s || 3))); const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e4, 'k', 1e3]].find((q) => a >= q[0] * 0.99999); return u ? Number((x / (u[2] || u[0])).toPrecision(s || 3)) + u[1] : window.showNum(x, s || 3); };
  const FILES = { pigs: 'Pigs', salmon: 'Salmon', rabbits: 'Rabbits', silkworm: 'Silkworms' };   // animals with an experimental time in pain: name in the files of moral weights. From AIM's sheets, except rabbits (js/rabbit-time.js)
  /* plain names for the kinds of life in AIM's sheets; the name in the file is shown on hover */
  const PLAIN = { 'Piglets (HIC)': 'Pig for meat, factory farm', 'Piglets (mutilations banned)': 'Pig for meat, mutilations banned', 'Sows (HIC)': 'Sow, factory farm', 'Sows (Crate free)': 'Sow, crate-free farm',
    'Farmed salmon (HIC)': 'Salmon, sea cage', 'Farmed salmon (HIC) with sea lice skirts': 'Salmon, sea cage with lice skirts', 'Farmed silkworm larvae': 'Silkworm, farmed' };
  const inFile = (l) => (l.file && l.file !== l.label ? '\nIn the file: ' + l.file : '');
  let h, load, root, list = [];

  /* what is chosen on this page (the assumptions live in js/choices.js) */
  const DEF = { was: null, kinds: { peer: true, official: true, report: true, research: true, est: true, own: true }, early: false, view: 'bars', measure: 'sads', split: 'animal', stack: 'one', scale: 'log', top: 12, off: {}, est: {}, hide: {}, wide: { map: true }, open: { chickens: true, shrimp: true }, dist: 'daly', heat: 'sads1', mix: 'w', a: null, b: null, rows: 'weights', cols: 'rate', moral: 'both', map: 'all', farm: 'top', sfarm: 'sads1', guess: true, hare: false, lines: ['USA', 'DEU', 'GBR', 'FRA'], wi: { hens: 0, meat: 0, chickens: 0, shrimp: 0 }, sort: null, people: true };
  const ST = JSON.parse(JSON.stringify(DEF)), KEPT = [];
  const EXTRA = { rab: null, est: null, moral: null, geo: null, burden: null, cage: null, count: {} };   // files read by this page only

  /* ---------- the files this page reads itself: AIM's estimates, moral weights of every animal, hens by country ---------- */
  function start() {
    const rows = (t) => t.slice(1).map((r) => Object.fromEntries(t[0].map((k, i) => [k, r[i]])));
    Promise.all([load('data/aim/sentience-estimates-by-animal.csv'), load('data/own/welfare-range-by-animal.csv'), ...Object.keys(FILES).map((a) => (a === 'rabbits' ? window.RABBITS.model(load) : load('data/aim-sads/' + a + '-results.csv')))]).then(([s, w, ...est]) => {
      const S = rows(s), W = rows(w), f = (x) => (x === '' || x == null ? null : parseFloat(x));
      EXTRA.moral = S.map((x) => { const y = W.find((q) => q.animal === x.animal) || {}; return { animal: x.animal, aim: f(x.aim_combined), aimFrom: x.stand_in_for, s: { mean: f(x.rp_book_2024_mean || x.rp_2023_mean), p5: f(x.rp_book_2024_p5 || x.rp_2023_p5), median: f(x.rp_book_2024_median || x.rp_2023_median), p95: f(x.rp_book_2024_p95 || x.rp_2023_p95) }, w: { mean: f(y.mean), p5: f(y.p5), median: f(y.median), p95: f(y.p95) }, wFrom: y.stand_in_for }; });
      EXTRA.est = {};
      Object.keys(FILES).forEach((a, i) => { const L = new Map();
        if (a === 'rabbits') { EXTRA.est[a] = est[i].systems.map((s, k) => ({ id: a + ':' + s.name, name: s.life, sources: est[i].problems.map((p) => ({ name: p.plain, days: [...p.days[k], 0] })) })); return; }
        rows(est[i]).forEach((r) => { const l = LV.findIndex((n) => r.metric.startsWith(n)); if (l < 0) return; if (!L.has(r.scenario_name)) L.set(r.scenario_name, new Map()); const m = L.get(r.scenario_name); if (!m.has(r.issue)) m.set(r.issue, [0, 0, 0, 0]); m.get(r.issue)[l] += parseFloat(r.value) || 0; });
        EXTRA.est[a] = [...L].map(([name, m]) => ({ id: a + ':' + name, name, sources: [...m].map(([n, days]) => ({ name: n, days })) })); });
      changed();
    });
    /* rabbits: the only experimental animals with a yearly total, by kind of housing and by country (js/rabbit-total.js) */
    window.RABBITS.total(load).then((r) => { EXTRA.rab = r; changed(); });
    /* the number of animals of the whole species (stage 2 of its page), for the bubbles only: it never enters a total */
    Object.keys(FILES).forEach((a) => window.countOf(a, load).then((c) => { EXTRA.count[a] = c.used; changed(); }));
    /* the timeline: cage-free hens over the years. The map: js/country-dalys.js (step C6.3). The farming systems: js/hen-systems.js (step C3.5) */
    Promise.all([window.countryBurden(load), load('data/owid/eggs-cage-free.csv')]).then(([g, o]) => {
      const O = rows(o).filter((r) => r.Code && r.Code.length === 3), k = Object.keys(O[0]).find((x) => /^Share/.test(x)), own = {};
      O.forEach((r) => { (own[r.Code] = own[r.Code] || { name: r.Entity, pts: [] }).pts.push([+r.Year, parseFloat(r[k])]); }); Object.values(own).forEach((c) => c.pts.sort((a, b) => a[0] - b[0]));
      EXTRA.geo = g.G; EXTRA.burden = g; EXTRA.cage = own; changed();
    });
  }

  /* ---------- kinds of data (the tags of the Data tab): what is unticked is left out, with everything that is worked out from it ---------- */
  const KIND = Object.fromEntries(Object.entries(window.KINDS).map(([k, v]) => [k, [v.label, v.ex]]));
  KIND.own[0] = 'Our own values';   // the tag Experimental covers two things: our own values (this box) and the time in pain of a few animals (ST.early, its own box, off by default). Neither changes the other
  const has = (...k) => k.flat().every((x) => ST.kinds[x]);
  /* which kinds a number needs. Time in pain, sentience and welfare range: white papers (Rethink Priorities' book, even if we read it in AIM's sheets). Anything AIM worked out itself, its pain weights and its combined sentience: estimates. Chickens counted by FAO, shrimp grown to 2024 with FAO's tonnes. Rabbits (experimental): EFSA, official report. People: GBD, peer-reviewed. SADs per DALY: our own placeholder */
  const NEED = {
    weights: (i) => { const o = window.ASSUMPTIONS.painWeightOptions[i == null ? window.CHOICES.state.weights : i]; return !o || o.own || /^Equal/.test(o.name) ? ['own'] : [o.rp ? 'research' : 'est']; },
    sads: () => { const C = window.CHOICES.state; return [...NEED.weights(), 'research', ...(C.sent === 'aim' ? ['est'] : []), ...(C.sent === 'own' || C.welf === 'own' || window.ANIMALS.some((a) => C.sentBy[a.id] != null || C.welfBy[a.id] != null) ? ['own'] : [])]; },
    daly: () => [...NEED.sads(), 'own'], human: () => ['peer'], share: () => [...NEED.daly(), 'peer', 'official']
  };
  const lacks = (k) => [...new Set(k)].filter((x) => !ST.kinds[x]).map((x) => KIND[x][0]);
  const canDo = (m) => has(/^daly/.test(m) ? NEED.daly() : /^sads/.test(m) ? NEED.sads() : []);
  /* a graph set to something that is left out falls back on what is left */
  function settle() {
    if (!canDo(ST.measure)) ST.measure = canDo('sads') ? 'sads' : ST.view === 'tree' ? 'days' : ST.measure === 'sads1' ? 'days1' : 'days';
    if (!canDo(ST.dist)) ST.dist = 'sads'; if (!canDo('sads')) { if (ST.view === 'bubble') ST.view = 'bars'; ST.heat = 'days1'; ST.mix = 'd'; }
    if (ST.map === 'rabbits' && !M.rab) ST.map = 'all'; if (ST.map !== 'people' && !has(NEED.share())) ST.map = 'people';
    if (!has('official') && /^(n|sads)$/.test(ST.sfarm)) ST.sfarm = 'sads1'; if (!has(NEED.sads()) && /^sads/.test(ST.sfarm)) ST.sfarm = 'days1';
  }
  const cardNeeds = (id) => (id === 'people' ? NEED.human() : id === 'sim' || id === 'whatif' ? NEED.sads() : ['tornado', 'cross', 'kept'].includes(id) ? NEED.share() : ['moral', 'time', 'shrimpfarm'].includes(id) ? ['research'] : id === 'map' ? NEED.human() : id === 'farm' ? ['research', 'official'] : id === 'pw' ? (has('own') || has('est') ? [] : ['research']) : M && M.lives.some((l) => !l.gone) ? [] : ['research']);
  const shut = (id) => !has(cardNeeds(id));

  /* ---------- the lives and their numbers ---------- */
  let M = null, stale = true;
  function model() {
    if (!stale) return M;
    const T = window.ANIMALS.totals(), H = window.CHOICES.human(), rate = window.CHOICES.rate(); if (!T || !H || !rate || !(window.PAIN_SOURCES || []).length || !window.CHICKEN_SYS_DRAWS) return null;
    const lives = [], avg = {}, w = window.ANIMALS[0].T().weights, on = window.ANIMALS[0].T().levelsOn;
    T.rows.forEach((x) => { const t = x.a.T(), farms = (x.a.farms && x.a.farms()) || []; x.a.lives().forEach((l) => { const one = { id: x.id + ':' + l.id, animal: x.label, aid: x.id, name: l.short, label: l.short, file: x.id === 'chickens' ? l.name : null, part: l.part, n: l.n, r: t.welfareRange, s: t.sentience, days: l.days, sources: l.sources, est: false,
      draws: x.id === 'chickens' ? window.CHICKEN_SYS_DRAWS[l.group.replace('Laying hens, whole life', 'Laying hens').replace('Meat chickens, on the farm', 'Broilers on the farm').replace('Meat chickens, at slaughter', 'Broilers at slaughter (stunning)') + '|' + l.name] : x.a.draws(), draws1: x.id === 'shrimp' ? window.SHRIMP_ONE_DRAWS : null, color: window.speciesColor(x.label) };
        if (farms.length) avg[x.id] = one; else lives.push(one); });
      /* an animal known by type of farm (shrimp): the types replace the average farm, each with its share of the animals, so nothing is counted twice. Their draws are not known one by one: see drawn() */
      /* with "never more than the time lived", each type of farm is cut like the average farm, so the totals match the results pages */
      const full = farms.length ? x.a.lives(false, false)[0].days : null, cut1 = (d) => d.map((v, i) => (full[i] ? v * avg[x.id].days[i] / full[i] : v));
      farms.forEach((f0) => { const f = { ...f0, days: cut1(f0.days), sources: f0.sources.map((q) => ({ ...q, days: cut1(q.days) })) }; const t2 = x.label + ', ' + f.id.toLowerCase() + ' farm'; lives.push({ id: x.id + ':' + f.id.toLowerCase(), animal: x.label, aid: x.id, name: t2, label: t2, n: f.share * avg[x.id].n, share: f.share, r: t.welfareRange, s: t.sentience, days: f.days, sources: f.sources, est: false, farm: true, draws: null, draws1: null, color: window.speciesColor(x.label) }); }); });
    const C = window.CHOICES.state;
    if (EXTRA.est) Object.keys(EXTRA.est).forEach((a) => { const m = EXTRA.moral.find((q) => q.animal === FILES[a]) || { s: {}, w: {} };
      const pick = (key, now) => { const v = C[key + 'By'][a]; return v == null ? now : has('own') ? v : null; };   // a value chosen for this species (a preset) wins
      const s0 = C.sent === 'own' ? C.sentOwn : C.sent === 'aim' || m.s.mean == null ? m.aim : m.s[C.sent === 'rp-mean' ? 'mean' : 'median'], r0 = C.welf === 'own' ? C.welfOwn : m.w[C.welf], s = pick('sent', s0), r = pick('welf', r0);
      if (a === 'rabbits' && EXTRA.rab) {
        /* their chance of sentience and welfare range are borrowed (estimates), and their number comes from FAO. A value chosen by the reader has no range */
        const own = C.welf === 'own' || C.welfBy.rabbits != null, sv = C.sent !== 'own' && C.sentBy.rabbits == null && !has('est') ? null : s, rv = !own && !has('est') ? null : r, ok = sv != null && rv != null, W = EXTRA.rab.moral.w;
        const R = ok && EXTRA.rab.sum({ w, s: sv, r: own ? { c: rv, p05: rv, p50: rv, p95: rv } : { c: rv } }), can = ok && has('official', 'research');
        EXTRA.est[a].forEach((l, i) => { const x = R && R.lives[i], n = can && x.n ? x.n : null; lives.push({ id: l.id, animal: FILES[a], aid: a, name: l.name, label: l.name, file: l.name, n, all: null, r: rv, s: sv, days: LV.map((_, j) => sum(l.sources.map((q) => q.days[j]))), sources: l.sources, est: true, draws: n ? x.draws : null, color: 'var(--dx-est)' }); });
        return;
      }
      EXTRA.est[a].forEach((l) => lives.push({ id: l.id, animal: FILES[a], aid: a, name: PLAIN[l.name] || l.name, label: PLAIN[l.name] || l.name, file: l.name, n: null, all: has(window.EVIDENCE[a].countKind) ? EXTRA.count[a] : null, r: r == null ? null : r, s: s == null ? null : s, days: LV.map((_, i) => sum(l.sources.map((q) => q.days[i]))), sources: l.sources, est: true, color: 'var(--dx-est)' })); });
    Object.values(avg).forEach((l) => { l.k = l.r * l.s; if (!has('official')) { l.n = null; l.draws = null; } });
    lives.forEach((l) => { l.gone = l.est ? !ST.early || (l.aid === 'rabbits' && !has('report')) : !has('research'); if ((l.aid === 'chickens' || l.aid === 'shrimp') && !has('official')) { l.n = null; l.draws = null; } l.on = !l.gone && (l.est ? !!ST.est[l.id] : !ST.off[l.id]); l.k = l.r == null || l.s == null ? null : l.r * l.s; });
    stale = false;
    return (M = { T, H, rate, w, on, fd: T.fd, lives, avg, rab: lives.some((l) => l.aid === 'rabbits' && l.on && l.n), sel: lives.filter((l) => l.on), toDaly: T.fd / rate, unit: T.unit.replace('-pain days', ' pain').toLowerCase() });
  }
  /* what can be measured. f(days, life) = the four levels for ONE animal; one = a value for one animal (else for the whole year) */
  const MEASURES = {
    sads: { t: 'SADs a year', f: (d, l) => (l.k == null ? null : d.map((v, i) => v * M.w[i] * l.k)), range: () => 1 },
    daly: { t: 'DALYs a year', f: (d, l) => (l.k == null ? null : d.map((v, i) => v * M.w[i] * l.k * M.toDaly)), range: () => M.toDaly },
    days: { t: 'Days in pain a year', f: (d) => d.map((v, i) => (M.on[i] ? v : 0)) },
    n: { t: 'Animals a year', f: null },
    sads1: { t: 'SADs per animal', one: true, f: (d, l) => (l.k == null ? null : d.map((v, i) => v * M.w[i] * l.k)), range: () => 1 },
    days1: { t: 'Days in pain per animal', one: true, f: (d) => d.map((v, i) => (M.on[i] ? v : 0)) }
  };
  const SPLITS = { animal: 'Animal', life: 'Kind of life', source: 'Cause of pain', level: 'Pain level' };
  const heads = (L) => sum(L.filter((l) => !l.part).map((l) => l.n || 0)) || sum(L.map((l) => l.n || 0));   // slaughtered chickens are the ones that lived on the farm: counted once
  const name = (s) => window.plainSource(s);
  /* adds lives up. Returns [{ key, label, v, parts: [4 levels], lo, hi, color, est }], or [] when the measure does not exist for them */
  function groupBy(split, meas, L) {
    const m = MEASURES[meas], G = new Map(); L = L || M.sel; const single = L.length === 1, H = heads(L);
    const put = (key, label, color, parts, l) => { if (!G.has(key)) G.set(key, { key, label, color, parts: [0, 0, 0, 0], lives: new Set(), est: true }); const g = G.get(key); parts.forEach((v, i) => { g.parts[i] += v; }); g.lives.add(l); if (!l.est) g.est = false; if (g.color !== color && split === 'source') g.color = 'var(--sp-all)'; };
    L.forEach((l) => {
      const times = l.n == null ? (m.one && (split === 'life' || single) ? 1 : null) : m.one && (split === 'life' || single) ? 1 : l.n; if (times == null) return;
      if (split === 'animal') { const p = m.f ? m.f(l.days, l) : [0, 0, 0, 0]; if (p) put(l.aid, l.animal, l.color, p.map((v) => v * times), l); }
      else if (split === 'life') { const p = m.f ? m.f(l.days, l) : [0, 0, 0, 0]; if (p) put(l.id, l.label, l.color, p.map((v) => v * times), l); }
      else if (!m.f) return;
      else if (split === 'level') { const p = m.f(l.days, l); if (p) p.forEach((v, i) => put(LV[i], LV[i], PI(i), [0, 1, 2, 3].map((j) => (j === i ? v * times : 0)), l)); }
      else l.sources.forEach((q) => { const p = m.f(q.days, l); if (p && sum(p) > 0) put(name(q.name), name(q.name), l.color, p.map((v) => v * times), l); });
    });
    const out = [...G.values()].map((g) => { const Ls = [...g.lives]; let div = 1; if (m.one && split !== 'life' && !single) div = split === 'animal' ? heads(Ls) : H;
      g.parts = g.parts.map((v) => v / div); g.v = m.f ? sum(g.parts) : split === 'life' ? Ls[0].n : heads(Ls);
      if (m.range && (split === 'animal' || split === 'life') && drawn(Ls)) { const k = m.range() / (m.one ? (split === 'life' ? Ls[0].n : div) : 1), q = band(Ls, m.one); g.lo = q[0] * k; g.hi = q[1] * k; }
      return g; }).filter((g) => g.v > 0 && isFinite(g.v));
    return split === 'level' ? out.sort((a, b) => LV.indexOf(a.key) - LV.indexOf(b.key)) : out.sort((a, b) => b.v - a.v);
  }
  /* lives added up draw by draw, then the 5th and 95th percentile (0 when at least 5% of the draws are 0, as in the rest of the tool) */
  /* the lives whose draws add up to these ones, or null when we have no range for them. We have draws for all shrimp together, not for one type of farm: the four types together take those of the average farm, fewer than four have no range */
  function drawn(L) {
    const own = L.filter((l) => !l.farm), ids = [...new Set(L.filter((l) => l.farm).map((l) => l.aid))];
    if (own.some((l) => !l.draws) || ids.some((a) => !M.avg[a].draws || L.filter((l) => l.farm && l.aid === a).length < M.lives.filter((l) => l.farm && l.aid === a).length)) return null;
    return [...own, ...ids.map((a) => M.avg[a])];
  }
  const total = (L, one) => { const t = new Float64Array(window.CALC.DRAWS); drawn(L).forEach((l) => { for (let i = 0; i < t.length; i++) t[i] += (one && l.draws1 || l.draws)[i]; }); return t; };   // one = for one animal: without the uncertainty about how many there are (draws1, shrimp only)
  let BAND = new Map();
  function band(L, one) { const key = (one ? '1:' : '') + L.map((l) => l.id).sort().join('|'); if (!BAND.has(key)) { const t = Float64Array.from(total(L, one)).sort(), n = t.length; BAND.set(key, [t[Math.floor(0.05 * n)] === 0 || t[Math.max(0, Math.floor(0.05 * n) - 1)] === 0 ? 0 : t[Math.floor(0.05 * n)], t[Math.floor(0.95 * n)]]); } return BAND.get(key); }

  /* ---------- drawing ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, a, ...kids) => { const e = document.createElementNS(NS, tag); Object.entries(a || {}).forEach(([k, v]) => { if (v == null || v === false) return; if (k === 'on') e.addEventListener('click', v); else if (k === 'tip') e.setAttribute('data-tip', v); else e.setAttribute(k, v); }); kids.flat(9).forEach((k) => { if (k != null && k !== '') e.append(k); }); return e; };
  const svg = (w, hh, label, ...k) => s('svg', { viewBox: '0 0 ' + w + ' ' + hh, width: w, height: hh, role: 'img', 'aria-label': label }, ...k);
  const txt = (x, y, t, c, anchor, more) => s('text', Object.assign({ x, y, class: c || '', 'text-anchor': anchor || 'start' }, more), t);
  const cut = (t, px, size) => { const n = Math.floor(px / ((size || 13) * 0.53)); return t.length > n ? t.slice(0, Math.max(1, n - 1)).trim() + '\u2026' : t; };
  const none = () => h('p', { class: 'dx-none' }, 'No data for this selection');
  /* an axis from the smallest to the largest value: log (whole powers of ten) or from zero */
  function axis(vals, log, x0, x1, fmt) {
    const pos = vals.filter((v) => v > 0 && isFinite(v)); if (!pos.length) return null; fmt = fmt || ((v) => short(v, 2));
    if (log) { const A = window.logAxis(pos, x0, x1), n = A.ticks.length, step = Math.max(1, Math.ceil(n / Math.max(2, Math.abs(x1 - x0) / 58))); if (A.lo === A.hi) return axis(vals, false, x0, x1, fmt); return { X: A.X, zero: x0, ticks: A.ticks.map((v, i) => [A.X(v), i % step ? '' : fmt(v)]) }; }
    const top = Math.max(...pos) * 1.03, st = Math.pow(10, Math.floor(Math.log10(top / 4))), k = st * ([1, 2, 5, 10].find((m) => top / (st * m) <= Math.max(2, Math.abs(x1 - x0) / 75)) || 10), X = (v) => x0 + (x1 - x0) * v / top, t = [];
    for (let v = 0; v <= top; v += k) t.push([X(v), v ? fmt(v) : '0']); return { X, zero: x0, ticks: t };
  }
  const gridV = (A, y0, y1) => A.ticks.map(([x, t], i) => [s('line', { x1: x, x2: x, y1: y0, y2: y1, class: 'g' }), t ? txt(x, y1 + 16, t, 'ax', i === 0 ? 'start' : i === A.ticks.length - 1 ? 'end' : 'middle') : null]);
  const gridH = (A, x0, x1) => A.ticks.map(([y, t]) => [s('line', { x1: x0, x2: x1, y1: y, y2: y, class: 'g' }), t ? txt(x0 - 6, y + 4, t, 'ax', 'end') : null]);
  const hatch = (id) => s('defs', {}, s('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 6, height: 6, fill: 'var(--panel-2)' }), s('line', { x1: 0, x2: 0, y1: 0, y2: 6, stroke: 'var(--dx-est)', 'stroke-width': 5 })));
  /* horizontal bars: rows = [{ label, v, parts, lo, hi, color, est, tip, on }] */
  function hbars(rows, w, o) {
    if (!rows.length) return none(); o = o || {};
    const small = w < 520, lw = small ? 0 : Math.min(240, w * 0.3), rw = o.noval ? 14 : 64, bh = small ? 14 : 17, rh = small ? 40 : 28, y0 = 6, x0 = lw + (small ? 0 : 10), x1 = w - rw, A = axis(rows.flatMap((r) => [r.v, r.hi, r.lo]).filter((v) => v != null), o.log, x0, x1, o.fmt), hh = y0 + rows.length * rh + 24; if (!A) return none();
    const f = o.fmt || ((v) => short(v));
    return svg(w, hh, o.label, hatch('dxh'), gridV(A, y0, hh - 22), ...(o.lines || []).map((l) => s('line', { x1: A.X(l.v), x2: A.X(l.v), y1: y0, y2: hh - 22, class: 'ref', tip: l.t })), rows.map((r, i) => { const y = y0 + i * rh + (small ? 18 : (rh - bh) / 2), mid = y + bh / 2, end = Math.max(x0 + 1, A.X(r.v));
      let bar; if (o.stack && r.parts) { let x = x0; bar = r.parts.map((p, j) => { const wd = r.v ? (end - x0) * p / r.v : 0; const b = s('rect', { x, y, width: Math.max(0, wd), height: bh, fill: r.colors ? r.colors[j] : PI(j) }); x += wd; return b; }); } else bar = s('rect', { x: x0, y, width: end - x0, height: bh, fill: r.est ? 'url(#dxh)' : r.color });
      return s('g', { class: 'row' + (r.on ? ' hit' : ''), tip: r.tip, on: r.on }, s('rect', { x: 0, y: y0 + i * rh, width: w, height: rh, fill: 'transparent' }), small ? txt(0, y - 5, cut(r.label, w - 10), 'lb') : txt(lw, mid + 4.5, cut(r.label, lw), 'lb' + (r.bold ? ' b' : ''), 'end'), bar,
        r.hi != null ? [s('line', { x1: A.X(r.lo), x2: A.X(r.hi), y1: mid, y2: mid, class: 'wk' }), s('line', { x1: A.X(r.lo), x2: A.X(r.lo), y1: mid - 4, y2: mid + 4, class: 'wk' }), s('line', { x1: A.X(r.hi), x2: A.X(r.hi), y1: mid - 4, y2: mid + 4, class: 'wk' })] : null, o.noval ? null : txt(w, mid + 4.5, f(r.v), 'val', 'end')); }));
  }
  const whose = (aid) => (aid === 'rabbits' ? 'Experimental: our own first estimates' : 'Experimental: AIM\u2019s estimates');
  const say = (g, m) => g.label + (g.lives && g.lives.size === 1 && [...g.lives][0].label === g.label ? inFile([...g.lives][0]) : '') + '\n' + MEASURES[m].t + ': ' + num(g.v, 4) + (g.hi != null ? '\n5th to 95th percentile: ' + num(g.lo) + ' to ' + num(g.hi) : '') + (sum(g.parts) ? '\n' + LV.map((n, i) => (g.parts[i] ? n + ': ' + num(g.parts[i]) + ' (' + pc(g.parts[i] / g.v * 100) + ')' : null)).filter(Boolean).join('\n') : '') + (g.est ? '\n' + whose(g.lives ? [...g.lives][0].aid : '') : '');

  /* controls */
  const pick = (label, key, opts, on) => h('label', { class: 'dx-pick' }, h('span', {}, label), h('select', { onchange: (e) => { on ? on(e.target.value) : (ST[key] = e.target.value); paintAll(); } }, ...opts.map(([v, t, off, group]) => h('option', { value: v, selected: String(ST[key]) === String(v) ? 'selected' : null, disabled: off ? 'disabled' : null }, t))));
  const seg = (key, opts, label) => h('div', { class: 'dx-seg', role: 'group', 'aria-label': label || '' }, ...opts.map(([v, t, off]) => h('button', { type: 'button', 'aria-pressed': String(ST[key] === v), disabled: off ? 'disabled' : null, title: off || null, onclick: () => { ST[key] = v; paintAll(); } }, t)));
  const range = (key, label, id) => { const out = h('b', {}, ST.wi[key] + '%'); return h('label', { class: 'dx-slide' }, h('span', {}, label), h('input', { type: 'range', min: '0', max: '100', step: '1', value: String(ST.wi[key]), 'aria-label': label, oninput: (e) => { ST.wi[key] = +e.target.value; out.textContent = e.target.value + '%'; paintOne('whatif'); } }), out); };

  /* ---------- the assumptions, each with every value it can take ---------- */
  const AX = {
    weights: { t: 'Pain weights', opts: () => (window.ASSUMPTIONS.painWeightOptions || []).map((o, i) => ({ t: o.name.replace(/ \(.*\)$/, ''), v: i, w: o.w, wr: window.CHOICES.rateWith(i), set: { weights: i }, on: window.CHOICES.state.weights === i })).filter((o, i) => !window.ASSUMPTIONS.painWeightOptions[i].own) },
    sent: { t: 'Chance of sentience', opts: () => [['rp-mean', 'Mean', 'mean'], ['rp-median', 'Median', 'median'], ['aim', 'AIM'], ['p05', '5th', 'p05'], ['p95', '95th', 'p95']].map(([v, t, k]) => ({ t, s: (a) => { const V = a.values(); return v === 'aim' ? V.aim : V.sentience[k]; }, set: k === 'p05' || k === 'p95' ? null : { sent: v }, on: window.CHOICES.state.sent === v })) },
    welf: { t: 'Welfare range', opts: () => [{ t: 'Mean', r: (a) => a.values().welfareRange.mean, set: { welf: 'mean' }, on: window.CHOICES.state.welf === 'mean' }, ...[0.1, 0.25, 0.5, 1].map((v) => ({ t: v + ' for all', r: () => v, set: { welf: 'own', welfOwn: v }, on: window.CHOICES.state.welf === 'own' && window.CHOICES.state.welfOwn === v }))] },   // the book gives no range for the welfare range alone, so the other columns are plain values, the same for every animal
    rate: { t: 'SADs per DALY', opts: () => [...new Set([30, 100, ...window.CHOICES.RATES.filter((r) => r.value).map((r) => r.value), 1000, 3000])].sort((a, b) => a - b).map((v) => { const p = window.CHOICES.RATES.find((r) => r.value === v); return { t: String(v), rate: v, set: p ? { rate: p.id } : { rate: 'custom', rateOwn: v }, on: M.rate === v }; }) }
  };
  /* rabbits, in the shape of an entry of window.ANIMALS. Their chance of sentience has no range: every option gives the same value */
  const asAnimal = () => { const l = M.lives.find((x) => x.aid === 'rabbits'), m = EXTRA.rab.moral, s = m.s; return { id: 'rabbits', T: () => ({ welfareRange: l.r, sentience: l.s }), values: () => ({ sentience: { mean: s, median: s, p05: s, p95: s }, aim: s, welfareRange: m.w }) }; };
  /* animals as a share of all human disease and injury, for the selected lives, with some assumptions replaced (main estimate) */
  function shareWith(...ch) {
    const o = Object.assign({}, ...ch), raw = o.w || M.T.w, w = raw.map((x, i) => (M.on[i] ? x / raw[2] : 0)), A = {}; [...window.ANIMALS, ...(M.rab ? [asAnimal()] : [])].forEach((a) => { const C = window.CHOICES.state, by = (m, f, now) => (m[a.id] != null ? m[a.id] : f ? f(a) : now); A[a.id] = by(C.welfBy, o.r, a.T().welfareRange) * by(C.sentBy, o.s, a.T().sentience); });
    return sum(M.sel.filter((l) => l.n != null).map((l) => l.n * A[l.aid] * sum(l.days.map((d, i) => d * w[i])))) / (o.rate || o.wr || M.rate) / M.H.v * 100;
  }
  /* blue below 100% (people weigh more), gold above (animals weigh more); paler near 100% */
  const lean = (p) => { const k = Math.min(1, Math.abs(Math.log10(Math.max(p, 1e-6) / 100)) / 1.5); return 'color-mix(in srgb, ' + (p < 100 ? 'var(--sp-people)' : 'var(--sp-chickens)') + ' ' + Math.round(8 + 62 * k) + '%, var(--panel))'; };

  /* ---------- the graphs ---------- */
  const brief = (l) => l.label.replace('Slaughter, electric bath, ', 'Slaughter, ').replace(/^(Shrimp, .*) farm$/, '$1');   // the short name, where there is little room
  const lifeOpts = () => M.lives.filter((l) => !l.gone).map((l) => [l.id, l.label]);
  const CARDS = [
    { id: 'explore', title: 'Compare', full: true,
      controls: () => { const tot = !MEASURES[ST.measure].one, v = ST.view; return [seg('view', [['bars', 'Bars'], ['tree', 'Treemap'], ['bubble', 'Bubbles', !canDo('sads') && 'Needs: ' + lacks(NEED.sads()).join(', ')], ['table', 'Table']], 'Kind of graph'),
        v === 'table' || v === 'bubble' ? null : pick('Measure', 'measure', Object.entries(MEASURES).map(([k, m]) => [k, m.t, !canDo(k) || (v === 'tree' && (m.one || k === 'n'))])), v === 'bubble' ? null : pick('Split by', 'split', Object.entries(SPLITS).map(([k, t]) => [k, t, ST.measure === 'n' && v !== 'table' && (k === 'source' || k === 'level')])),
        v === 'bars' ? h('button', { type: 'button', class: 'btn dx-mini', 'aria-expanded': String(!!ST.more), onclick: () => { ST.more = !ST.more; paintAll(); } }, ST.more ? 'Less \u25B4' : 'More \u25BE') : null,
        v === 'bars' && ST.more ? pick('Colour', 'stack', [['one', 'Animal'], ['levels', 'Pain level']]) : null, v === 'bars' && ST.more ? pick('Scale', 'scale', [['log', 'Log'], ['linear', 'Linear']]) : null, v === 'bars' && ST.more ? pick('Show', 'top', [[12, 'Top 12'], [25, 'Top 25'], [999, 'All']], (x) => { ST.top = +x; }) : null]; },
      draw: (w) => ({ bars: drawBars, tree: drawTree, bubble: drawBubbles, table: drawTable }[ST.view](w)) },
    { id: 'people', title: 'Next to human diseases and injuries', controls: () => [pick('Scale', 'scale', [['log', 'Log'], ['linear', 'Linear']])], draw: (w) => {
      const A = (canDo('daly') ? groupBy('animal', 'daly') : []).map((g) => ({ ...g, bold: true, tip: say(g, 'daly') })), P = [{ label: 'People, all causes', v: M.H.v, lo: M.H.lo, hi: M.H.hi, bold: true }, ...M.H.causes.map((c) => ({ label: c.cause.replace('Chronic obstructive pulmonary disease', 'COPD'), v: c.v, lo: c.lo, hi: c.hi }))].map((r) => ({ ...r, color: 'var(--sp-people)', tip: r.label + '\nDALYs a year: ' + num(r.v, 4) + '\n95% range: ' + num(r.lo) + ' to ' + num(r.hi) }));
      return hbars([...A, ...P].sort((a, b) => b.v - a.v), w, { log: ST.scale === 'log', label: 'DALYs a year, animals and human diseases and injuries' }); }, unit: () => 'DALYs a year' },
    { id: 'sim', title: 'How uncertain the totals are', controls: () => [pick('Unit', 'dist', [['daly', 'DALYs a year', !canDo('daly')], ['sads', 'SADs a year']])], draw: drawSim, unit: () => '10,000 simulated totals. The higher the shape, the more simulations landed there. Log scale.' },
    { id: 'tornado', title: 'What each assumption does', draw: drawTornado, unit: () => 'Animals as a share of all human disease and injury, one assumption changed at a time. Click a dot to use it.' },
    { id: 'cross', title: 'Two assumptions at once', controls: () => { const o = Object.entries(AX).map(([k, a]) => [k, a.t]); return [pick('Rows', 'rows', o.map(([k, t]) => [k, t, k === ST.cols])), pick('Columns', 'cols', o.map(([k, t]) => [k, t, k === ST.rows]))]; }, draw: drawCross, unit: () => 'Animals as a share of all human disease and injury. Above 100% (bold), animals weigh more than people; below, people weigh more. Click a cell to use it.' },
    { id: 'heat', title: 'Causes of pain by kind of life', controls: () => [h('button', { type: 'button', class: 'btn dx-mini', onclick: () => { ST.grid = !ST.grid; paintAll(); } }, ST.grid ? 'Top five causes' : 'All causes'), pick('Measure', 'heat', [['sads1', 'SADs per animal', !canDo('sads')], ['days1', 'Days per animal'], ['share', 'Share of the life', !canDo('sads')]])], draw: drawHeat, unit: () => ({ sads1: 'SADs per animal', days1: 'Days in pain per animal', share: 'Share of the SADs of one animal' }[ST.heat]) },
    { id: 'versus', title: 'One life against another', controls: () => { fixPair(); return [pick('\u25cf', 'a', lifeOpts()), pick('\u25cb', 'b', lifeOpts()), pick('Measure', 'heat', [['sads1', 'SADs per animal', !canDo('sads')], ['days1', 'Days per animal'], ['share', 'Share of the life', !canDo('sads')]])]; }, draw: drawVersus, unit: () => ({ sads1: 'SADs per animal', days1: 'Days in pain per animal', share: 'Share of the SADs of one animal' }[ST.heat]) },
    { id: 'mix', title: 'Pain levels in each life', controls: () => [seg('mix', [['w', 'Weighted', !canDo('sads') && 'Needs: ' + lacks(NEED.sads()).join(', ')], ['d', 'Days']], 'Weighted or days')], draw: (w) => { const m = ST.mix === 'w' ? 'sads1' : 'days1';
      return hbars(M.sel.map((l) => { const p = MEASURES.days1.f(l.days, l).map((v, i) => (m === 'sads1' ? v * M.w[i] : v)), t = sum(p); return { label: brief(l), v: t ? 100 : 0, parts: p.map((x) => x / t * 100), tip: l.label + inFile(l) + '\n' + LV.map((n, i) => n + ': ' + pc(p[i] / t * 100)).join('\n') }; }).filter((r) => r.v), w, { stack: true, noval: true, fmt: (v) => Math.round(v) + '%', label: 'Share of each pain level in each life' }); }, unit: () => (ST.mix === 'w' ? 'Share of the pain, once weighted' : 'Share of the days in pain') },
    { id: 'whatif', title: 'What if', controls: () => [...[['hens', 'Try: all caged hens go cage-free'], ['meat', 'Try: all meat chickens go to reformed farms']].map(([k, t]) => h('button', { type: 'button', class: 'btn dx-mini', onclick: () => { ST.wi[k] = 100; paintAll(); } }, t)), h('div', { class: 'dx-slides' }, range('hens', 'Caged hens moved to cage-free'), range('meat', 'Meat chickens moved to reformed farms'), range('chickens', 'Fewer chickens'), range('shrimp', 'Fewer shrimp'))], draw: drawWhatIf, unit: () => 'SADs a year' },
    { id: 'kept', title: 'Versions kept', controls: () => [h('button', { type: 'button', class: 'btn', onclick: keep }, 'Keep the current version')], draw: drawKept, unit: () => 'Animals as a share of all human disease and injury' },
    { id: 'moral', title: 'Moral weight of every animal', controls: () => [pick('Show', 'moral', [['s', 'Chance of sentience'], ['w', 'Welfare range'], ['both', 'Both multiplied']])], draw: drawMoral, unit: () => 'Only chickens and shrimp are counted in the totals. ' + (ST.moral === 'both' ? '\u25cf means multiplied   \u25cb median   line: 5th to 95th percentile, for the six animals of the 2024 book' : ST.moral === 'w' ? '\u25cf mean   \u25cb median   line: 5th to 95th percentile, only for the estimates of 2023 (the 2024 book gives none for this value alone)' : '\u25cf mean   \u25cb median   line: 5th to 95th percentile' + (ST.moral === 's' ? '   \u25c6 AIM\u2019s combined value' : '')) },
    { id: 'pw', title: 'Pain weights', draw: drawPW, unit: () => 'Days of annoying pain in one day at each level, log scale' },
    { id: 'map', title: 'World map: DALYs a year', controls: () => [pick('Show', 'map', [['all', 'Animals and people', !has(NEED.share())], ['chickens', 'Chickens', !has(NEED.share())], ['shrimp', 'Shrimp', !has(NEED.share())], ['people', 'People'], ...(M.rab ? [['rabbits', 'Rabbits (experimental)', !has(NEED.share())]] : []), ['x2', 'Pigs', 1], ['x3', 'Cattle', 1], ['x4', 'Farmed fish', 1]]), ['people', 'shrimp', 'rabbits'].includes(ST.map) ? null : guessBox(), M.rab && (ST.map === 'all' || ST.map === 'rabbits') ? hareBox() : null], draw: drawMap,
      unit: () => ({ all: 'DALYs of people, plus the SADs of chickens and shrimp turned into DALYs. ', chickens: 'SADs of chickens turned into DALYs. ', shrimp: 'SADs of farmed shrimp turned into DALYs, with the same pain per shrimp in every country. ', people: 'DALYs of people, all causes. ', rabbits: 'SADs of rabbits turned into DALYs, for the European Union. ' + (ST.hare && has('own') ? 'The hatched countries borrow the European time in pain, the only one we have. ' : 'Tick \u201cEstimate rabbits outside the EU\u201d to give the European time in pain to the others. ') + 'The numbers are small, so the colors use a finer scale than the other maps. ' }[ST.map]) + (ST.map === 'all' && M.rab ? 'With rabbits, experimental: ' + (ST.hare && has('own') ? 'outside the European Union, they borrow the European time in pain. ' : 'the European Union only. ') : '') + (ST.map === 'people' || ST.map === 'shrimp' || ST.map === 'rabbits' || window.CHOICES.state.mix.hens ? '' : ST.guess && has('own') ? 'Hatched: no figure on how hens are farmed there, so we use the average of the region. ' + (ST.map === 'all' ? 'Dotted: one part is missing, so the total is \u201cat least\u201d. ' : '') + overWorld() : 'A country without its own figure on how hens are farmed stays empty, unless you tick \u201cEstimate missing countries\u201d. ') + 'Each color step is about three times the one before.' },
    { id: 'farm', title: 'How hens are farmed, by country', controls: () => [pick('Show', 'farm', [['top', 'Countries with the most hens'], ...(EXTRA.geo ? EXTRA.geo.regions.map((R) => [R.name, R.name]) : []), ['regions', 'Average of each region']]), ST.farm === 'regions' ? null : guessBox()], draw: drawFarm, unit: () => 'Share of laying hens in each system, latest year' + (ST.farm !== 'regions' && ST.guess && has('own') ? '. * Estimated from the average of the region' : '') },
    { id: 'shrimpfarm', title: 'Types of shrimp farm', controls: () => [pick('Measure', 'sfarm', [['sads1', 'SADs of one shrimp', !canDo('sads')], ['days1', 'Days in pain of one shrimp'], ['n', 'Shrimp a year', !has('official')], ['sads', 'SADs a year', !canDo('sads') || !has('official')]])], draw: drawShrimpFarm,
      unit: () => ({ sads1: 'SADs of one shrimp in its life. ', days1: 'Days in pain of one shrimp in its life, overlapping pains added up. ', n: 'Shrimp a year. ', sads: 'SADs a year. ' }[ST.sfarm]) + 'World averages: we have no figures by country' },
    { id: 'time', title: 'Timeline: hens kept cage-free', draw: drawTime, unit: () => 'Share of laying hens, by country' }
  ];

  function drawBars(w) {
    const m = ST.measure, G = groupBy(ST.split, m), lv = ST.stack === 'levels' && !!MEASURES[m].f, rows = G.slice(0, ST.top).map((g) => ({ ...g, est: g.est, tip: say(g, m), on: ST.split === 'animal' ? () => { ST.split = 'life'; paintAll(); } : null })), miss = M.sel.filter((l) => l.n == null).length, tooFew = M.sel.some((l) => l.est) ? ' left out, because we have no yearly total for them' : ' have no number of animals';
    if (ST.split === 'animal' && rows.length > 1 && !MEASURES[m].one && m !== 'n') { const L = M.sel.filter((l) => l.n != null), g = { label: 'All', color: 'var(--sp-all)', bold: true, v: sum(G.map((x) => x.v)), parts: [0, 1, 2, 3].map((i) => sum(G.map((x) => x.parts[i]))) }; if (MEASURES[m].range && drawn(L)) { const q = band(L), k = MEASURES[m].range(); g.lo = q[0] * k; g.hi = q[1] * k; } rows.unshift({ ...g, tip: say(g, m) }); }
    return h('div', {}, hbars(rows, w, { stack: lv, log: ST.scale === 'log', label: MEASURES[m].t + ' by ' + low(SPLITS[ST.split]) }), lv ? key() : null, h('p', { class: 'dx-unit' }, MEASURES[m].t + (/^sads/.test(m) ? ' (in days of ' + M.unit + ')' : '') + (G.length > ST.top ? '. ' + G.length + ' in all' : '') + (MEASURES[m].range && ST.split === 'life' && rows.some((g) => g.v && [...g.lives][0].farm) ? '. For shrimp, we only have a range for all farms together, not for each type' : '') + (miss && !(MEASURES[m].one && ST.split === 'life') ? '. ' + miss + (miss === 1 ? ' kind of life' : ' kinds of life') + tooFew : '') + (M.rab && !MEASURES[m].one ? '. ' + borrowed() : '')));
  }
  const borrowed = () => { const c = EXTRA.rab.count; return 'Rabbits are experimental: their time in pain was estimated for the European Union, and ' + Math.round((1 - c.eu / c.world) * 100) + '% of them live elsewhere'; };
  const key = () => h('div', { class: 'dx-key' }, ...LV.map((n, i) => h('span', {}, h('i', { style: 'background:' + PI(i) }), n)));

  /* treemap: animals, cut into the chosen split; the area is the value */
  function squarify(items, x, y, w, hh) {
    const out = [], T = sum(items.map((i) => i.v)); if (!T || w <= 0 || hh <= 0) return out; let rest = items.map((i) => ({ i, a: i.v / T * w * hh }));
    while (rest.length) { const side = Math.min(w, hh); let row = [], best = Infinity;
      while (rest.length) { const r = [...row, rest[0]], S = sum(r.map((q) => q.a)), worst = Math.max(...r.map((q) => Math.max(side * side * q.a / (S * S), S * S / (side * side * q.a)))); if (worst > best) break; best = worst; row = r; rest = rest.slice(1); }
      const S = sum(row.map((q) => q.a)), t = S / side; let p = 0; row.forEach((q) => { const l = q.a / t; out.push(w >= hh ? { i: q.i, x, y: y + p, w: t, h: l } : { i: q.i, x: x + p, y, w: l, h: t }); p += l; });
      if (w >= hh) { x += t; w -= t; } else { y += t; hh -= t; } }
    return out;
  }
  function drawTree(w) {
    const m = MEASURES[ST.measure].one || ST.measure === 'n' ? 'sads' : ST.measure, H = Math.max(360, Math.min(560, w * 0.45)), A = groupBy('animal', m); if (!A.length) return none(); const T = sum(A.map((a) => a.v));
    return h('div', {}, svg(w, H, MEASURES[m].t + ', treemap', squarify(A, 0, 0, w, H).map((b) => { const L = M.sel.filter((l) => l.aid === b.i.key), kids = ST.split === 'animal' ? [{ ...b.i }] : groupBy(ST.split, m, L);
      return s('g', {}, squarify(kids, b.x, b.y, b.w, b.h).map((c, j) => { const fill = ST.split === 'level' ? PI(LV.indexOf(c.i.key)) : 'color-mix(in srgb, ' + b.i.color + ' ' + Math.max(52, 100 - j * 7) + '%, var(--panel))';
        return s('g', { class: 'row', tip: b.i.label + (ST.split === 'animal' ? '' : ' \u203a ') + say(c.i, m).replace(ST.split === 'animal' ? b.i.label : /^/, '') + '\n' + pc(c.i.v / T * 100) + ' of the selection' }, s('rect', { x: c.x + 1, y: c.y + 1, width: Math.max(0, c.w - 2), height: Math.max(0, c.h - 2), fill }),
          c.w > 74 && c.h > 40 ? [txt(c.x + 9, c.y + 20, cut(c.i.label, c.w - 16), 'tn'), txt(c.x + 9, c.y + 37, short(c.i.v) + '  ' + pc(c.i.v / T * 100), 'tv')] : null); })); })),
      h('p', { class: 'dx-unit' }, MEASURES[m].t), ST.split === 'level' ? key() : h('div', { class: 'dx-key' }, ...A.map((a) => h('span', {}, h('i', { style: 'background:' + a.color }), a.label))));
  }
  /* bubbles: many animals or much pain each? The dashed lines join points with the same total */
  function drawBubbles(w) {
    const L = M.sel.filter((l) => l.k != null).map((l) => ({ l, n: l.n || l.all, per: sum(MEASURES.sads1.f(l.days, l)) })).filter((x) => x.per > 0); if (!L.length) return none();
    const H = Math.max(380, Math.min(540, w * 0.45)), P = { l: 58, r: 18, t: 16, b: 44 }, N = L.filter((x) => x.n), gut = L.some((x) => !x.n) ? 74 : 0, X = axis(N.length ? N.map((x) => x.n) : [1e9, 1e10], true, P.l + gut + 24, w - P.r - 24), Y = axis(L.map((x) => x.per), true, H - P.b - 16, P.t + 16); if (!X || !Y) return none();
    const tot = N.filter((x) => x.l.n).map((x) => x.per * x.l.n), big = Math.max(...tot, 1), R = (v) => 5 + 34 * Math.sqrt(v / big), iso = [];
    for (let e = 6; e <= 15; e++) { const pts = []; for (let k = 0; k <= 40; k++) { const px = P.l + gut + (w - P.r - P.l - gut) * k / 40, a = X.ticks[0][0], n0 = window.logAxis(N.length ? N.map((q) => q.n) : [1e9, 1e10], 0, 1), dec = Math.log10(n0.hi / n0.lo), n = n0.lo * Math.pow(10, (px - a) / (X.ticks[X.ticks.length - 1][0] - a) * dec), y0 = window.logAxis(L.map((q) => q.per), 0, 1), d2 = Math.log10(y0.hi / y0.lo), yy = Y.ticks[0][0] + (Y.ticks[Y.ticks.length - 1][0] - Y.ticks[0][0]) * Math.log10(Math.pow(10, e) / n / y0.lo) / d2; if (yy > P.t && yy < H - P.b) pts.push([px, yy]); } if (pts.length > 1) iso.push(s('polyline', { points: pts.map((q) => q.map((v) => v.toFixed(1)).join()).join(' '), class: 'iso' }), txt(pts[0][0] + 4, pts[0][1] + (pts[0][1] < P.t + 14 ? 12 : -3), short(Math.pow(10, e)), 'isot')); }
    const used = [], place = (x, y, t) => { const wd = t.length * 6.6; for (const [dx, dy, a] of [[10, 4, 'start'], [-10, 4, 'end'], [0, -10, 'middle'], [0, 18, 'middle']]) { const x0 = a === 'start' ? x + dx : a === 'end' ? x - 10 - wd : x - wd / 2, b = [x0, y + dy - 11, x0 + wd, y + dy + 3]; if (b[0] < P.l || b[2] > w || used.some((u) => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue; used.push(b); return [x + dx, y + dy, a]; } return null; };
    const pts = L.map((x) => ({ ...x, cx: x.n ? X.X(x.n) : P.l + gut / 2, cy: Y.X(x.per), r: x.l.n ? R(x.per * x.l.n) : 5 })).sort((a, b) => b.r - a.r);
    pts.forEach((p) => { if (p.r <= 16) used.push([p.cx - 6, p.cy - 6, p.cx + 6, p.cy + 6]); });   // no name on top of a circle
    return h('div', {}, svg(w, H, 'Number of animals and SADs per animal', gridV(X, P.t, H - P.b), gridH(Y, P.l, w - P.r), iso, gut ? [s('rect', { x: P.l, y: P.t, width: gut - 6, height: H - P.b - P.t, class: 'gut' }), txt(P.l + gut / 2 - 3, H - P.b + 16, 'no count', 'ax', 'middle')] : null,
      pts.map((p) => s('circle', { cx: p.cx, cy: p.cy, r: p.r, fill: p.l.est ? 'var(--panel)' : p.l.color, stroke: p.l.est ? 'var(--dx-est)' : 'var(--panel)', 'stroke-width': p.l.est ? 2 : 1.5, 'fill-opacity': 0.85, tip: p.l.label + inFile(p.l) + '\nSADs per animal: ' + num(p.per, 4) + (p.l.n ? '\nAnimals a year: ' + num(p.l.n, 4) + '\nSADs a year: ' + num(p.per * p.l.n, 4) + (p.l.est ? '\n' + whose(p.l.aid) : '') : (p.n ? '\nAll ' + p.l.animal.toLowerCase() + ' farmed in a year: ' + num(p.n, 4) : '') + '\n' + whose(p.l.aid) + ', no yearly total') })),
      pts.map((p) => { const t = cut(brief(p.l), 220), q = place(p.cx + (p.r > 16 ? 0 : 0), p.r > 16 ? p.cy - p.r + 4 : p.cy, t); return q ? txt(q[0], q[1], t, 'lb s', q[2]) : null; }),
      txt(w - P.r, H - 6, 'Animals a year', 'ax', 'end'), txt(P.l, 10, 'SADs per animal', 'ax')), h('p', { class: 'dx-unit' }, 'Size: SADs a year. Dashed lines: the same total.' + (M.rab ? ' Hollow circles: experimental estimates.' : '') + (L.some((x) => x.l.est && !x.l.n && x.n) ? (M.rab ? ' The small ones, all the same size, have no yearly total.' : ' Hollow circles, all the same size: AIM\u2019s estimates, not in the totals.') + ' Each one is placed at the number of all the animals of its species, because we do not know how many live in each kind of farm.' : '')));
  }
  /* the numbers of the selection; a click on a heading sorts */
  function tableRows() {
    const m = groupBy(ST.split, 'sads'), D = Object.fromEntries(groupBy(ST.split, 'days').map((g) => [g.key, g])), one = Object.fromEntries(groupBy(ST.split, 'sads1').map((g) => [g.key, g])), d1 = Object.fromEntries(groupBy(ST.split, 'days1').map((g) => [g.key, g])), N = Object.fromEntries(groupBy(ST.split, 'n').map((g) => [g.key, g])), T = sum(m.map((g) => g.v)), keys = [...new Set([...m, ...Object.values(d1)].map((g) => g.key))];
    const C = [SPLITS[ST.split], 'SADs a year', '5th percentile', '95th percentile', 'Share', 'DALYs a year', 'Animals a year', 'SADs per animal', ...LV.map((n) => n + ' days per animal')];
    return { C, R: keys.map((k) => { const g = m.find((x) => x.key === k), o = one[k], p = d1[k]; return [(g || o || p).label, g && g.v, g && g.lo, g && g.hi, g && g.v / T * 100, g && g.v * M.toDaly, N[k] && N[k].v, o && o.v, ...[0, 1, 2, 3].map((i) => p && p.parts[i])].map((v) => (v === undefined ? null : v)); }) };
  }
  function drawTable() {
    const { C, R } = tableRows(); if (!R.length) return none(); const q = ST.sort;
    if (q) R.sort((a, b) => { const x = a[q.c], y = b[q.c]; return (typeof x === 'string' ? x.localeCompare(y) : (y == null ? -Infinity : y) - (x == null ? -Infinity : x)) * (q.up ? -1 : 1); });
    const csv = () => [C, ...R].map((r) => r.map((v) => (v == null ? '' : /[",]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v)).join(',')).join('\n');
    const say2 = h('span', { class: 'meta' }), copy = h('button', { type: 'button', class: 'btn', onclick: () => { const t = csv(), ok = () => { say2.textContent = 'Copied'; }; const old = () => { const a = h('textarea', {}); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); ok(); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, old); else old(); } }, 'Copy as CSV');
    return h('div', {}, h('div', { class: 'table-wrap dx-table' }, h('table', {}, h('thead', {}, h('tr', {}, ...C.map((c, i) => h('th', {}, h('button', { type: 'button', onclick: () => { ST.sort = q && q.c === i ? { c: i, up: !q.up } : { c: i, up: false }; paintOne('explore'); } }, c + (q && q.c === i ? (q.up ? ' \u25b4' : ' \u25be') : '')))))),
      h('tbody', {}, ...R.map((r) => h('tr', {}, ...r.map((v, i) => h('td', { class: i ? 'num' : '' }, v == null ? '\u2013' : i === 0 ? v : i === 4 ? pc(v) : short(v, 4)))))))), h('p', { class: 'dx-unit' }, copy, ' ', say2));
  }

  /* one row per animal: how its simulated totals spread */
  function drawSim(w) {
    const k = ST.dist === 'daly' ? M.toDaly : 1, sel = M.sel.filter((l) => l.n != null), ids = [...new Set(sel.map((l) => l.aid))].filter((a) => drawn(sel.filter((l) => l.aid === a))), L = sel.filter((l) => ids.includes(l.aid)); if (!L.length) return none();
    const S = ids.map((a) => { const Ls = L.filter((l) => l.aid === a); return { label: Ls[0].animal, color: Ls[0].color, L: Ls }; }); if (S.length > 1 && L.length === sel.length) S.push({ label: 'All', color: 'var(--sp-all)', L });
    S.forEach((x) => { const t = total(x.L), l = []; let z = 0; for (const v of t) { if (v > 0) l.push(Math.log10(v * k)); else z++; } l.sort((a, b) => a - b); x.l = l; x.z = z / t.length; x.q = band(x.L).map((v) => v * k); x.c = sum(x.L.map((q) => q.n * sum(MEASURES.sads1.f(q.days, q)))) * k; });
    const ok = S.filter((x) => x.l.length); if (!ok.length) return none();
    const lo = Math.min(...ok.map((x) => x.l[Math.floor(x.l.length * 0.01)])), hi = Math.max(...ok.map((x) => x.l[x.l.length - 1])), x0 = 8, x1 = w - 8, X = (v) => x0 + (x1 - x0) * (v - lo) / (hi - lo), NB = 70, rh = 92, H = ok.length * rh + 34, H0 = ST.dist === 'daly' ? Math.log10(M.H.v) : null, ticks = [];
    for (let e = Math.ceil(lo); e <= hi; e++) ticks.push([X(e), short(Math.pow(10, e))]);
    return svg(w, H, 'Spread of the simulated totals', gridV({ ticks }, 0, H - 24), ok.map((x, i) => { const c = new Array(NB).fill(0); x.l.forEach((v) => { const b = Math.floor((v - lo) / (hi - lo) * NB); if (b >= 0) c[Math.min(NB - 1, b)]++; }); const sm = c.map((_, j) => ((c[j - 1] || 0) + 2 * c[j] + (c[j + 1] || 0)) / 4), mx = Math.max(...sm), base = (i + 1) * rh - 4, d = 'M' + x0 + ' ' + base + sm.map((v, j) => 'L' + (x0 + (x1 - x0) * (j + 0.5) / NB).toFixed(1) + ' ' + (base - v / mx * (rh - 30)).toFixed(1)).join('') + 'L' + x1 + ' ' + base + 'Z';
      return s('g', { tip: x.label + '\nMain estimate: ' + num(x.c, 4) + '\n5th to 95th percentile: ' + num(x.q[0]) + ' to ' + num(x.q[1]) + (x.z ? '\nExactly zero in ' + pc(x.z * 100) + ' of the draws' : '') }, s('path', { d, fill: x.color, 'fill-opacity': 0.55 }), s('line', { x1: x0, x2: x1, y1: base, y2: base, class: 'g2' }), s('line', { x1: X(Math.log10(x.c)), x2: X(Math.log10(x.c)), y1: base - rh + 26, y2: base, class: 'mid' }), txt(x0, base - rh + 20, x.label, 'lb b')); }),
      H0 != null && H0 > lo && H0 < hi ? [s('line', { x1: X(H0), x2: X(H0), y1: 0, y2: H - 24, class: 'ppl', tip: 'People, all causes\nDALYs a year: ' + num(M.H.v, 4) }), txt(X(H0) + 5, 11, 'People', 'lb ppt')] : null);
  }
  function drawTornado(w) {
    const now = shareWith(), R = Object.entries(AX).map(([k, a]) => ({ k, t: a.t, o: a.opts().map((o) => ({ ...o, p: shareWith(o) })) })), all = R.flatMap((r) => r.o.map((o) => o.p)).concat(now, 100).filter((v) => v > 0); if (!(now > 0)) return none();
    const x0 = 10, x1 = w - 10, rh = 58, H = R.length * rh + 34, A = axis(all, true, x0, x1, (v) => num(v, 2) + '%');
    return svg(w, H, 'What each assumption does to the result', gridV(A, 4, H - 24), s('line', { x1: A.X(100), x2: A.X(100), y1: 4, y2: H - 24, class: 'ppl', tip: '100%: animals and people weigh the same' }), R.map((r, i) => { const y = i * rh + 40, P = r.o.filter((o) => o.p > 0).sort((a, b) => a.p - b.p), e = P[P.length - 1], f = P[0], X = (o) => A.X(o.p);
      return s('g', {}, txt(x0, y - 20, r.t, 'lb b'), s('line', { x1: X(f), x2: X(e), y1: y, y2: y, class: 'span' }), P.map((o) => s('circle', { cx: X(o), cy: y, r: o.on ? 7 : 5.5, class: 'dot' + (o.on ? ' on' : '') + (o.set ? ' hit' : ' ro'), tip: r.t + ': ' + o.t + '\n' + pc(o.p) + ' of all human disease and injury', on: o.set ? () => window.CHOICES.set(o.set) : null }))); }), s('line', { x1: A.X(now), x2: A.X(now), y1: 4, y2: H - 24, class: 'mid', 'pointer-events': 'none' }));
  }
  function drawCross(w) {
    const R = AX[ST.rows].opts(), C = AX[ST.cols].opts(), narrow = w < 520;
    return h('table', { class: 'dx-cross' }, h('thead', {}, h('tr', {}, h('th', {}), ...C.map((c) => h('th', { class: c.on ? 'on' : '' }, cut(c.t, narrow ? 60 : 110, 12))))), h('tbody', {}, ...R.map((r) => h('tr', {}, h('th', { class: r.on ? 'on' : '' }, r.t), ...C.map((c) => { const p = shareWith(r, c), can = r.set && c.set; return h('td', {}, h(can ? 'button' : 'span', { type: can ? 'button' : null, class: (r.on && c.on ? 'on' : '') + (p > 100 ? ' over' : ''), style: 'background:' + lean(p), 'data-tip': AX[ST.rows].t + ': ' + r.t + '\n' + AX[ST.cols].t + ': ' + c.t + '\n' + pc(p), onclick: can ? () => window.CHOICES.set(Object.assign({}, r.set, c.set)) : null }, p >= 10 ? Math.round(p) + '%' : num(p, 2) + '%')); })))));
  }
  /* for each life: the value of each cause for one animal */
  const cell = (l, d) => { const v = d.map((x, i) => (M.on[i] ? x : 0)), W = (q) => sum(q.map((x, i) => x * M.w[i])); return ST.heat === 'days1' ? sum(v) : ST.heat === 'share' ? W(v) / W(l.days) * 100 : l.k == null ? null : W(v) * l.k; };
  const byCause = (l) => { const m = new Map(); l.sources.forEach((q) => { const v = cell(l, q.days); if (v > 0) m.set(name(q.name), (m.get(name(q.name)) || 0) + v); }); return m; };
  function drawHeat(w) {
    const L = M.sel.map((l) => ({ l, m: byCause(l) })).filter((x) => x.m.size); if (!L.length) return none();
    if (!ST.grid) return h('div', {}, ...[...new Set(L.map((x) => x.l.aid))].map((a) => { const Ls = L.filter((x) => x.l.aid === a), W = Ls.some((x) => x.l.n > 0), N = sum(Ls.map((x) => (W ? x.l.n || 0 : 1))), m = new Map(); Ls.forEach((x) => x.m.forEach((v, k) => m.set(k, (m.get(k) || 0) + v * (W ? x.l.n || 0 : 1) / N)));
      return h('div', {}, h('p', { class: 'dx-unit' }, Ls[0].l.animal + ', average over its kinds of life'), hbars([...m].sort((p, q) => q[1] - p[1]).slice(0, 5).map(([k, v]) => ({ label: k, v, parts: [v], colors: [Ls[0].l.color], tip: k + '\n' + num(v, 4) + (ST.heat === 'share' ? '%' : '') })), w, { stack: true, fmt: (v) => num(v, 2) + (ST.heat === 'share' ? '%' : ''), label: 'Top five causes of pain, ' + Ls[0].l.animal })); }));
    const best = new Map(); L.forEach((x) => x.m.forEach((v, k) => best.set(k, Math.max(best.get(k) || 0, v / Math.max(...x.m.values()))))); const max = Math.max(...L.flatMap((x) => [...x.m.values()]));
    const rows = [...best].sort((a, b) => b[1] - a[1]).slice(0, ST.wide.heat ? 40 : 20).map((x) => x[0]).sort((a, b) => { const f = (k) => L.findIndex((x) => x.m.has(k)); return f(a) - f(b) || best.get(b) - best.get(a); });
    const lw = Math.min(230, w * 0.36), cw = (w - lw - 8 - 62) / L.length, rh = 23, top = 92, H = top + rows.length * rh + 4;
    return svg(w, H, 'Causes of pain in each kind of life', L.map((x, j) => { const X = lw + 8 + (j + 0.5) * cw; return s('g', { tip: x.l.label + inFile(x.l) }, txt(0, 0, cut(brief(x.l), 118, 12), 'ax d', 'start', { transform: 'translate(' + X + ' ' + (top - 7) + ') rotate(-42)' })); }),
      rows.map((k, i) => [txt(lw, top + i * rh + 15.5, cut(k, lw), 'lb s', 'end'), L.map((x, j) => { const v = x.m.get(k), p = v ? 10 + 80 * Math.sqrt(v / max) : 0; return s('g', { tip: v ? k + '\n' + x.l.label + '\n' + num(v, 4) + (ST.heat === 'share' ? '%' : '') : null }, s('rect', { x: lw + 8 + j * cw + 1, y: top + i * rh + 1, width: Math.max(1, cw - 2), height: rh - 2, fill: v ? 'color-mix(in srgb, var(--accent) ' + p.toFixed(0) + '%, var(--panel))' : 'var(--panel-2)' }), v && cw > 44 ? txt(lw + 8 + (j + 0.5) * cw, top + i * rh + 15.5, num(v, 2), 'cv' + (p > 55 ? ' inv' : ''), 'middle') : null); })]));
  }
  function fixPair() { const V = M.lives.filter((l) => !l.gone), there = (id) => V.some((l) => l.id === id); if (!there(ST.a)) ST.a = (V.find((l) => /conventional-cage/.test(l.id)) || V[0]).id; if (!there(ST.b)) ST.b = (V.find((l) => /cage-free/.test(l.id)) || V[1] || V[0]).id; }
  function drawVersus(w) {
    fixPair(); const a = M.lives.find((l) => l.id === ST.a), b = M.lives.find((l) => l.id === ST.b), A = byCause(a), B = byCause(b); if (!A.size && !B.size) return none();
    const val = (m, k) => m.get(k) || 0, keys = [...new Set([...A.keys(), ...B.keys()])].sort((x, y) => Math.abs(val(A, y) - val(B, y)) - Math.abs(val(A, x) - val(B, x))), show = keys.slice(0, ST.wide.versus ? 40 : 6), tA = sum([...A.values()]), tB = sum([...B.values()]), lw = Math.min(220, w * 0.38), x0 = lw + 14, x1 = w - 12, rh = 25, H = show.length * rh + 30, X = axis(show.flatMap((k) => [val(A, k), val(B, k)]), false, x0, x1), u = ST.heat === 'share' ? '%' : ''; if (!X) return none();
    return h('div', {}, ST.heat === 'share' ? null : h('div', { class: 'dx-vs' }, h('span', {}, '\u25cf ', h('b', {}, num(tA, 4))), h('span', {}, '\u25cb ', h('b', {}, num(tB, 4))), h('span', {}, 'Difference ', h('b', {}, (tB > tA ? '+' : tB < tA ? '\u2212' : '') + num(Math.abs(tB - tA), 4) + (tA ? ' (' + (tB > tA ? '+' : '\u2212') + pc(Math.abs(tB / tA - 1) * 100) + ')' : '')))),
      svg(w, H, 'Causes of pain in two lives', gridV(X, 2, H - 24), show.map((k, i) => { const y = i * rh + 14, p = val(A, k), q = val(B, k); return s('g', { class: 'row', tip: k + '\n\u25cf ' + a.label + ': ' + num(p, 4) + u + '\n\u25cb ' + b.label + ': ' + num(q, 4) + u }, s('rect', { x: 0, y: y - rh / 2, width: w, height: rh, fill: 'transparent' }), txt(lw, y + 4, cut(k, lw), 'lb s', 'end'), s('line', { x1: X.X(p), x2: X.X(q), y1: y, y2: y, class: 'span' }), s('circle', { cx: X.X(p), cy: y, r: 5, class: 'pa' }), s('circle', { cx: X.X(q), cy: y, r: 5, class: 'pb' })); })),
      keys.length > 6 ? h('button', { type: 'button', class: 'btn dx-mini', onclick: () => { ST.wide.versus = !ST.wide.versus; paintAll(); } }, ST.wide.versus ? 'Show the six largest differences' : 'Show all causes') : null);
  }
  /* reforms and smaller numbers: the days in pain of each kind of life stay as in the files, only the number of animals changes */
  function drawWhatIf(w) {
    const W = ST.wi, L = M.lives.filter((l) => l.n != null && !l.gone && (!l.est || l.on)), per = (l) => sum(MEASURES.sads1.f(l.days, l)), n = new Map(L.map((l) => [l.id, l.n])), by = (re) => L.filter((l) => re.test(l.id));
    const free = by(/^chickens:.*cage-free/)[0], ref = by(/^chickens:.*reformed/)[0], conv = by(/^chickens:broilers-on-the-farm-conventional$/)[0];
    if (free) by(/^chickens:.*(conventional|furnished)-cage$/).forEach((l) => { const x = l.n * W.hens / 100; n.set(l.id, n.get(l.id) - x); n.set(free.id, n.get(free.id) + x); });
    const REF = ref || reformed(); let extra = 0; if (conv && REF) { const x = conv.n * W.meat / 100; n.set(conv.id, conv.n - x); if (ref) n.set(ref.id, ref.n + x); else extra = x; }
    const A = [...new Set(L.map((l) => l.aid))].map((a) => { const Ls = L.filter((l) => l.aid === a), cutBy = 1 - (W[a] || 0) / 100, now = sum(Ls.map((l) => l.n * per(l))), then = (sum(Ls.map((l) => n.get(l.id) * per(l))) + (a === 'chickens' && extra ? extra * per(REF) : 0)) * cutBy; return { a, label: Ls[0].animal, color: Ls[0].color, now, then }; }), T0 = sum(A.map((x) => x.now)), T1 = sum(A.map((x) => x.then));
    const row = (label, k, t) => ({ label, v: t, parts: A.map((x) => x[k]), colors: A.map((x) => x.color), tip: label + '\n' + A.map((x) => x.label + ': ' + num(x[k], 4)).join('\n') + '\nTotal: ' + num(t, 4) });
    return h('div', {}, hbars([row('Today', 'now', T0), row('What if', 'then', T1)], w, { stack: true, label: 'SADs a year today and after the change' }),
      h('div', { class: 'dx-vs' }, h('span', {}, 'SADs averted a year ', h('b', {}, short(T0 - T1))), h('span', {}, 'Share ', h('b', {}, pc((1 - T1 / T0) * 100))), h('span', {}, 'In DALYs ', h('b', {}, canDo('daly') ? short((T0 - T1) * M.toDaly) : '\u2013'))));
  }
  /* reformed farms are in the pain file but no chickens are counted there yet: their life is built from the same file */
  function reformed() { const P = (window.PAIN_DAYS || []).filter((q) => q.animal === 'Broiler (farm)' && q.scenario === 'Reformed (BCC)'), c = M.lives.find((l) => l.aid === 'chickens'); return P.length && c ? { days: LV.map((n) => (P.find((q) => q.intensity === n) || { days: 0 }).days), k: c.k } : null; }

  function keep() { const T = {}; M.sel.filter((l) => l.n != null).forEach((l) => { T[l.aid] = (T[l.aid] || 0) + l.n * sum(MEASURES.daly.f(l.days, l)); }); const C = window.CHOICES, bits = C.mine().map((k) => { if (k === 'rate') return Math.round(M.rate) + ' SADs per DALY'; if (k === 'levels') return LV.filter((_, i) => M.on[i]).join(' + '); if (k === 'unit') return null; if (k === 'mix') return 'your shares of farms'; const o = AX[k] && AX[k].opts().find((x) => x.on); return AX[k].t + ': ' + (o ? o.t : 'own') + (C.state[k + 'By'] && Object.keys(C.state[k + 'By']).length ? ', own for some species' : ''); }).filter(Boolean), off = M.lives.filter((l) => !l.est && !l.on).length; if (off) bits.push(off + ' kinds of life left out'); if (M.rab) bits.push('with rabbits (experimental)');
    KEPT.push({ name: bits.join(', ') || 'Our defaults', T, H: M.H.v }); paintOne('kept'); }
  function drawKept(w) {
    const D = window.DEFAULT_RESULTS && window.DEFAULT_RESULTS(), now = {}; M.sel.filter((l) => l.n != null).forEach((l) => { now[l.aid] = (now[l.aid] || 0) + l.n * sum(MEASURES.daly.f(l.days, l)); });
    const V = [...(D ? [{ name: 'Our defaults', T: Object.fromEntries(D.species.map((x) => [x.id, x.dalys])) }] : []), ...KEPT.map((k, i) => ({ ...k, i })), { name: 'Current version', T: now }], both = [...window.ANIMALS, ...(M.rab || KEPT.some((k) => k.T.rabbits) ? [{ id: 'rabbits', label: 'Rabbits' }] : [])], ids = both.map((a) => a.id), hue = (a) => (a.id === 'rabbits' ? 'var(--dx-est)' : window.speciesColor(a.label));
    return h('div', {}, hbars(V.map((v) => { const p = ids.map((a) => (v.T[a] || 0) / M.H.v * 100), t = sum(p); return { label: v.name, v: t, parts: p, colors: both.map(hue), bold: v.i == null, tip: v.name + '\n' + both.map((a, j) => a.label + ': ' + pc(p[j])).join('\n') + (v.i != null ? '\nClick to remove' : ''), on: v.i != null ? () => { KEPT.splice(v.i, 1); paintOne('kept'); } : null }; }).filter((r) => r.v > 0), w, { stack: true, fmt: (v) => (v ? pc(v) : '0%'), lines: [{ v: 100, t: '100%: animals and people weigh the same' }], label: 'Versions compared' }));
  }

  const many = (n) => (n === 'Black soldier fly' ? 'Black soldier flies' : n);   // Rethink Priorities' 2024 estimate, which does not say if it means adults or larvae
  function drawMoral(w) {
    if (!EXTRA.moral) return none(); const m = ST.moral, SEL = { Chickens: 'var(--sp-chickens)', Shrimp: 'var(--sp-shrimp)' };
    /* a value chosen for a species (a preset) replaces the file's, without its range */
    const own = (x) => { const id = window.speciesId(x.animal), a = has('own') && window.CHOICES.speciesValue('sent', id), b = has('own') && window.CHOICES.speciesValue('welf', id), one = (v, was) => ({ mean: v.v, who: v.who, was }); return a || b ? { ...x, s: a ? one(a, x.s.mean != null ? x.s.mean : x.aim) : x.s, w: b ? one(b, x.w.mean) : x.w, aim: a ? null : x.aim, wFrom: b ? '' : x.wFrom, who: (a || b).who } : x; };
    const R = EXTRA.moral.map(own).filter((x) => has('est') || !(m === 's' ? x.s.mean == null : m === 'w' ? x.wFrom : x.s.mean == null || x.wFrom)).map((x) => { if (m === 'both') { const sv = x.s.mean != null ? x.s.mean : x.aim; return { n: x.animal, who: x.who, mean: sv != null && x.w.mean != null ? sv * x.w.mean : null, stand: x.s.mean == null || !!x.wFrom, ...(x.who || x.wFrom ? {} : ((b) => (b ? { p5: b.p5, median: b.median, p95: b.p95 } : {}))(window.CALC.book[many(x.animal)])) }; } const q = x[m]; return { n: x.animal, ...q, aim: m === 's' ? x.aim : null, stand: m === 'w' ? !!x.wFrom : false }; }).sort((a, b) => (b.mean != null ? b.mean : b.aim != null ? b.aim : -1) - (a.mean != null ? a.mean : a.aim != null ? a.aim : -1));
    const lw = Math.min(176, w * 0.42), x0 = lw + 12, x1 = w - 14, top = Math.max(1, Math.ceil(Math.max(...R.flatMap((r) => [r.mean || 0, r.p95 || 0])) * 5) / 5), X = (v) => x0 + (x1 - x0) * v / top, rh = 25, H = R.length * rh + 28;
    return svg(w, H, 'Moral weight of every animal', gridV({ ticks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6].filter((v) => v <= top + 1e-9).map((v) => [X(v), String(v)]) }, 0, H - 24), R.map((r, i) => { const y = i * rh + 13, c = SEL[r.n] || 'var(--accent)';
      return s('g', { class: 'row', tip: many(r.n) + (r.mean != null ? '\nMean: ' + window.twoDec(r.mean) : '') + (r.who ? '\nUses ' + r.who + (r.was != null ? ' (our default: ' + window.twoDec(r.was) + ')' : '') : '') + (r.median != null ? '\nMedian: ' + window.twoDec(r.median) + '\n5th to 95th percentile: ' + window.twoDec(r.p5) + ' to ' + window.twoDec(r.p95) : '') + (r.aim != null ? '\nAIM\u2019s combined value: ' + window.twoDec(r.aim) : '') + (r.stand ? '\nUses a stand-in value' : '') + (r.mean == null && r.aim == null ? '\nNo estimate yet' : '') }, s('rect', { x: 0, y: y - rh / 2, width: w, height: rh, fill: 'transparent' }), txt(lw, y + 4, cut(many(r.n), lw), 'lb s', 'end'),
        r.p95 != null ? s('line', { x1: X(r.p5), x2: X(r.p95), y1: y, y2: y, class: 'span', style: 'stroke:' + c + (r.stand ? '; stroke-dasharray: 4 4' : '') }) : null, r.aim != null ? s('path', { d: 'M' + X(r.aim) + ' ' + (y - 5.5) + 'l5.5 5.5l-5.5 5.5l-5.5 -5.5z', fill: 'var(--panel)', stroke: 'var(--text)', 'stroke-width': 1.5 }) : null, r.median != null ? s('circle', { cx: X(r.median), cy: y, r: 4.5, fill: 'var(--panel)', stroke: c, 'stroke-width': 2 }) : null, r.mean != null ? s('circle', { cx: X(r.mean), cy: y, r: 5, fill: r.stand ? 'var(--panel)' : c, stroke: c, 'stroke-width': 2, 'stroke-dasharray': r.stand ? '2.5 2' : null }) : null, r.mean == null && r.aim == null ? txt(x0, y + 4, 'no estimate yet', 'ax') : null); }));
  }
  function drawPW(w) {
    const O = AX.weights.opts().filter((o) => has(NEED.weights(o.v))), H = 300, P = { l: 44, r: Math.min(190, w * 0.36), t: 14, b: 30 }, X = (i) => P.l + 14 + i * (w - P.l - P.r - 20) / 3, Y = axis(O.flatMap((o) => o.w.map((v) => v / o.w[0])), true, H - P.b, P.t), ends = O.map((o) => ({ o, y: Y.X(o.w[3] / o.w[0]) })).sort((a, b) => a.y - b.y); ends.forEach((e, i) => { if (i && e.y < ends[i - 1].y + 16) e.y = ends[i - 1].y + 16; }); const over = ends[ends.length - 1].y - (H - P.b + 4); if (over > 0) for (let i = ends.length - 1, lim = H - P.b + 4; i >= 0; i--) { ends[i].y = Math.min(ends[i].y, lim); lim = ends[i].y - 16; }
    return svg(w, H, 'Pain weights', gridH(Y, P.l, w - P.r), LV.map((n, i) => txt(X(i), H - 8, w < 520 ? n.slice(0, 5) + '.' : n, 'ax', 'middle', { style: 'fill:' + PI(i) })), O.map((o) => { const e = ends.find((q) => q.o === o); return s('g', { class: 'pw hit' + (o.on ? ' on' : ''), tip: o.t + '\n' + LV.map((n, i) => n + ': ' + num(o.w[i] / o.w[0], 4)).join('\n'), on: () => window.CHOICES.set(o.set) }, s('polyline', { points: o.w.map((v, i) => X(i).toFixed(1) + ',' + Y.X(v / o.w[0]).toFixed(1)).join(' ') }), o.w.map((v, i) => s('circle', { cx: X(i), cy: Y.X(v / o.w[0]), r: o.on ? 5 : 3.5 })), txt(X(3) + 12, e.y + 4, cut(o.t, P.r - 8, 12.5), 'lb s')); }));
  }
  /* one tick box for the map and for the farming systems: countries without a figure take the average of their region */
  /* rabbits outside the European Union: a box of its own, never ticked by default, because these countries borrow the European time in pain (step R6.4) */
  const hareBox = () => { const i = h('input', { type: 'checkbox', disabled: has('own') ? null : 'disabled', onchange: (e) => { ST.hare = e.target.checked; paintAll(); } }); i.checked = ST.hare && has('own'); return h('label', { class: 'dx-pick dx-guess' }, i, h('span', {}, 'Estimate rabbits outside the EU')); };
  const guessBox = () => { const i = h('input', { type: 'checkbox', disabled: has('own') ? null : 'disabled', onchange: (e) => { ST.guess = e.target.checked; paintAll(); } }); i.checked = ST.guess && has('own'); return h('label', { class: 'dx-pick dx-guess' }, i, h('span', {}, 'Estimate missing countries')); };
  /* the colors of the map: the same eight steps for every view, so that views can be compared. The colors --ht1 to --ht8 are in css/site.css */
  const CUTS = [3e5, 1e6, 3e6, 1e7, 3e7, 1e8, 3e8], SMALL = [3e3, 1e4, 3e4, 1e5, 3e5, 1e6, 3e6], heat = (v, cuts) => 'var(--ht' + (1 + cuts.filter((c) => v >= c).length) + ')';   // SMALL: rabbits only, whose numbers would all fall in the first step
  function drawMap(w) {
    const S = window.WORLD_SHAPES, B = EXTRA.burden && EXTRA.burden.compute(ST.guess && has('own')); if (!B || !S) return none();
    const H = w * S.h / 1000, codes = Object.keys(S.c), show = ST.map, cuts = show === 'rabbits' ? SMALL : CUTS, R = B.rows, guess = ST.guess && has('own');
    /* rabbits (experimental): countries of the European Union; the others only with the box "Estimate rabbits outside the EU", because they borrow the European time in pain (step R6.4) */
    if (M.rab) { const l = M.lives.find((x) => x.aid === 'rabbits' && x.n), X = EXTRA.rab.sum({ w: M.w, s: l.s, r: { c: l.r, p05: l.r, p50: l.r, p95: l.r } }).per * M.toDaly; Object.keys(R).forEach((c) => { const q = EXTRA.rab.countries[c]; if (q) R[c].rab = { ...q, daly: q.eu || (ST.hare && has('own')) ? q.n * X : null }; }); }
    const hare = (x) => (x.rab && x.rab.daly != null ? x.rab.daly : 0);
    /* a country with a part missing, once the estimates are ticked: we add up what is known, dotted, and say "at least" */
    const whole = (x) => x.daly != null && x.human != null;
    const val = (x) => (show === 'people' ? x.human : show === 'chickens' ? x.daly : show === 'shrimp' ? x.shrimpDaly : show === 'rabbits' ? (x.rab ? x.rab.daly : null) : whole(x) ? x.daly + x.shrimpDaly + x.human + hare(x) : guess && has(NEED.share()) && (x.daly || x.human || x.shrimpDaly) ? (x.daly || 0) + (x.human || 0) + x.shrimpDaly + hare(x) : null);
    const V = {}; codes.forEach((c) => { const x = R[c]; if (x) V[c] = { v: val(x), low: show === 'all' && !whole(x), est: show === 'rabbits' ? !!x.rab && !x.rab.eu && x.rab.daly != null : (show === 'all' || show === 'chickens') && x.sys === 'est' }; });
    const lines = [], est = codes.some((c) => V[c] && V[c].est), low = codes.some((c) => V[c] && V[c].low && V[c].v != null);
    const g = s('g', { transform: 'scale(' + w / 1000 + ')' }, codes.map((c) => { const [n, d] = S.c[c], x = V[c], ok = x && x.v != null; if (ok && x.est) lines.push(s('path', { d, fill: x.v >= cuts[3] ? 'url(#dxmap2)' : 'url(#dxmap)', 'pointer-events': 'none' })); if (ok && x.low) lines.push(s('path', { d, fill: x.v >= cuts[3] ? 'url(#dxdot2)' : 'url(#dxdot)', 'pointer-events': 'none' }));
      return s('path', { d, class: 'land', fill: ok ? heat(x.v, cuts) : 'var(--dx-land)', tip: n, 'data-c': c }); }), lines);
    MAP = Object.fromEntries(codes.map((c) => [c, { name: S.c[c][0], x: R[c], v: V[c] ? V[c].v : null, low: !!V[c] && V[c].low }])); if (tipEl) tipEl.dataset.t = '';   // for mapTip(); emptied so that the box is drawn again with the new numbers
    const defs = s('defs', {}, ['dxmap', 'dxmap2'].map((id) => s('pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('line', { x1: 0, x2: 0, y1: 0, y2: 7, class: id === 'dxmap' ? 'gl' : 'gl on' }))), ['dxdot', 'dxdot2'].map((id) => s('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse' }, s('circle', { cx: 3, cy: 3, r: 1.3, class: id === 'dxdot' ? 'gd' : 'gd on' }))));
    return h('div', {}, svg(w, H, 'World map', defs, g), h('div', { class: 'dx-ramp' }, h('div', { class: 'dx-steps', role: 'img', 'aria-label': 'Colors from under ' + short(cuts[0]) + ' to over ' + short(cuts[cuts.length - 1]) + ' DALYs' }, ...[0, ...cuts].map((v, i) => h('span', {}, h('i', { style: 'background: var(--ht' + (i + 1) + ')' }), h('small', {}, i ? short(v) : '0')))), est ? h('span', {}, h('i', { class: 'nd gs' }), 'Estimated') : null, low ? h('span', {}, h('i', { class: 'nd gd' }), 'At least') : null, h('span', {}, h('i', { class: 'nd' }), 'No data')));
  }
  /* the box shown over a country: a small graph of its DALYs, the same rows in every view (people, then each animal), on one scale from zero. The row of the view chosen is in bold. Hatched: estimated */
  let MAP = {};
  /* the countries added up against the world total of chickens: the two use different averages of how hens are farmed (step C6.3) */
  function overWorld() { const B = EXTRA.burden && EXTRA.burden.compute(true), T = window.CHICKEN_TOTAL; if (!B || !T) return ''; const d = (sum(Object.values(B.rows).map((r) => r.sads || 0)) / T.total - 1) * 100; return Math.abs(d) < 0.05 ? '' : 'Added up, the countries give ' + Math.abs(d).toFixed(1) + '% ' + (d > 0 ? 'more' : 'less') + ' chicken SADs than our world total, because the two use different averages. '; }
  function mapTip(c) {
    const { name: n, x, v, low } = MAP[c], show = ST.map, all = has(NEED.share()), nil = 'no figure';
    const rows = !x ? [] : [{ id: 'people', label: 'People', v: x.human, color: 'var(--sp-people)' }, ...(all ? [{ id: 'chickens', label: 'Chickens', v: x.daly, color: 'var(--sp-chickens)', est: x.sys === 'est' }, { id: 'shrimp', label: 'Shrimp', v: x.shrimpDaly, color: 'var(--sp-shrimp)' }] : []),
      ...(all && M.rab ? [{ id: 'rabbits', label: 'Rabbits', v: x.rab ? x.rab.daly : null, color: 'var(--dx-est)', est: !!x.rab && !x.rab.eu }] : [])], top = Math.max(...rows.map((r) => r.v || 0), 0);
    if (!rows.some((r) => r.v > 0)) return [h('b', {}, n), h('span', { class: 'mt-sum' }, 'No data')];
    return [h('b', {}, n), h('span', { class: 'mt-sum' }, v == null ? (show === 'all' ? 'No total, one part is missing' : 'No figure for this view') : [low ? 'At least ' : '', h('strong', {}, short(v, 3)), ' DALYs a year' + (show === 'all' ? ', people and animals' : '')]),
      h('div', { class: 'mt-rows' }, ...rows.flatMap((r) => { const k = show === r.id ? ' on' : ''; return [h('span', { class: 'mt-l' + k }, r.label), h('span', { class: 'mt-b' }, r.v > 0 ? h('i', { class: r.est ? 'est' : '', style: 'width: max(2px, ' + (r.v / top * 100).toFixed(2) + '%); --c: ' + r.color }) : null), h('span', { class: 'mt-v' + k + (r.v == null ? ' nil' : '') }, r.v == null ? nil : short(r.v, 3))]; })),
      rows.some((r) => r.est && r.v > 0) ? h('span', { class: 'mt-n' }, h('i', {}), 'Estimated') : null].filter(Boolean);
  }
  /* the farming systems of hens: one bar per country, always 100% wide */
  const SYS = [['Cages', 'var(--hen1)'], ['Barn or aviary', 'var(--hen2)'], ['Free range, not organic', 'var(--hen3)'], ['Organic', 'var(--hen4)']];
  function drawFarm(w) {
    const G = EXTRA.geo; if (!G) return none(); const guess = ST.guess && has('own'), one = (label, q, note, hens) => ({ label, v: 100, parts: q, colors: SYS.map((x) => x[1]), tip: label + '\n' + SYS.map((x, i) => x[0] + ': ' + pc(q[i])).join('\n') + '\n' + note + (hens ? '\n' + short(hens, 3) + ' laying hens' : '') });
    const L = ST.farm === 'regions' ? G.regions.map((R) => one(R.name, R.s, 'Average of ' + R.n + ' countries', R.all))
      : Object.keys(G.hens).filter((c) => (G.own[c] || (guess && G.fill[c])) && (ST.farm === 'top' || G.where[c] === ST.farm)).sort((x, y) => G.hens[y].v - G.hens[x].v).slice(0, 20).map((c) => { const o = G.own[c], q = o || G.fill[c]; return one((o ? o.name : q.name) + (o ? '' : ' *'), q.s, o ? 'Figures from ' + o.year : 'Average of ' + q.region, G.hens[c].v); });
    return h('div', {}, hbars(L, w, { stack: true, noval: true, label: 'Farming systems of laying hens by country', fmt: (v) => v + '%' }), h('div', { class: 'dx-key' }, ...SYS.map(([n, col]) => h('span', {}, h('i', { style: 'background:' + col }), n))));
  }
  /* the four types of shrimp farm, and their average */
  function drawShrimpFarm(w) {
    const m = MEASURES[ST.sfarm], all = M.lives.filter((l) => l.aid === 'shrimp'), avg = M.avg.shrimp, F = all.filter((l) => l.farm); if (!F.length || !avg) return none();
    const row = (l, n, o) => { const p = m.f ? m.f(l.days, l).map((v) => v * (m.one ? 1 : n)) : null, g = { label: l.label.replace(/^Shrimp, (.)/, (_, c) => c.toUpperCase()), v: p ? sum(p) : n, parts: p || [0, 0, 0, 0], color: l.color, ...o }; return { ...g, tip: say(g, ST.sfarm) + (l.farm ? '\n' + pc(l.share * 100) + ' of farmed shrimp' : '') }; };
    const rows = F.map((l) => row(l, l.n || 0)); if (m.one) rows.push(row(avg, 0, { bold: true }));
    return h('div', {}, hbars(rows, w, { stack: !!m.f, label: m.t + ' by type of shrimp farm' }), m.f ? key() : null);
  }
  const line = (c) => { const i = ST.lines.indexOf(c); if (i >= 0) ST.lines.splice(i, 1); else { ST.lines.push(c); if (ST.lines.length > 6) ST.lines.shift(); } paintOne('time'); };
  const HUE = ['var(--sp-people)', 'var(--sp-chickens)', 'var(--sp-shrimp)', 'var(--ok)', 'var(--pi4)', 'var(--sp-all)'], hues = {};
  function drawTime(w) {
    if (!EXTRA.cage) return none(); const L = ST.lines.filter((c) => EXTRA.cage[c]); Object.keys(hues).forEach((c) => { if (!L.includes(c)) delete hues[c]; }); L.forEach((c) => { if (hues[c] == null) hues[c] = [0, 1, 2, 3, 4, 5].find((i) => !Object.values(hues).includes(i)); });
    const add = h('label', { class: 'dx-pick' }, h('span', {}, 'Add a country'), h('select', { onchange: (e) => line(e.target.value) }, h('option', { value: '' }, '\u2026'), ...Object.entries(EXTRA.cage).filter(([c]) => !L.includes(c)).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([c, x]) => h('option', { value: c }, x.name))));
    const chips = h('div', { class: 'dx-chips' }, ...L.map((c) => h('button', { type: 'button', title: 'Remove', onclick: () => line(c) }, h('i', { style: 'background:' + HUE[hues[c]] }), EXTRA.cage[c].name, ' \u00d7')), add); if (!L.length) return h('div', {}, chips);
    const P = { l: 40, r: 14, t: 10, b: 28 }, H = 300, all = L.flatMap((c) => EXTRA.cage[c].pts.map((p) => p[0])), y0 = Math.min(...all), y1 = Math.max(...all, y0 + 1), X = (y) => P.l + 8 + (w - P.l - P.r - 16) * (y - y0) / (y1 - y0), Y = (v) => H - P.b - (H - P.b - P.t) * v / 100, step = Math.max(1, Math.ceil((y1 - y0) / (w / 70))), ys = []; for (let y = y1; y >= y0; y -= step) ys.push(y);
    return h('div', {}, svg(w, H, 'Share of hens kept cage-free over time', gridH({ ticks: [0, 25, 50, 75, 100].map((v) => [Y(v), v + '%']) }, P.l, w - P.r), ys.map((y) => txt(X(y), H - 8, String(y), 'ax', 'middle')), L.map((c) => { const p = EXTRA.cage[c].pts, col = HUE[hues[c]]; return s('g', {}, s('polyline', { points: p.map((q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' '), fill: 'none', stroke: col, 'stroke-width': 2.2 }), p.map((q) => s('circle', { cx: X(q[0]), cy: Y(q[1]), r: 4, fill: col, stroke: 'var(--panel)', tip: EXTRA.cage[c].name + ', ' + q[0] + '\n' + pc(q[1]) + ' cage-free' }))); })), chips);
  }

  /* ---------- the page ---------- */
  const cards = {}; let side, strip, tipEl, menu, tabs;
  function stats() {
    const L = M.sel.filter((l) => l.n != null), t = sum(L.map((l) => l.n * sum(MEASURES.sads.f(l.days, l)))), ranged = !!drawn(L), q = L.length && ranged ? band(L) : [0, 0], sh = (x) => x * M.toDaly / M.H.v * 100, W = groupBy('life', 'sads')[0], C = groupBy('source', 'sads')[0];
    const DR = window.DEFAULT_RESULTS && window.DEFAULT_RESULTS(), dd = DR ? sum(DR.species.map((x) => x.dalys)) : 0, BASE = { d: dd, p: dd / M.H.v * 100, s: DR ? sum(DR.species.map((x) => x.total)) : 0 };
    const plain = !window.CHOICES.counts().length && !Object.values(ST.off).some(Boolean) && !ST.early && Object.values(ST.kinds).every(Boolean), now = { s: t, d: t * M.toDaly, p: sh(t) };
    const moved = (k, f) => { if (plain || !(BASE[k] > 0) || !(now[k] >= 0)) return null; if (k === 's' && window.CHOICES.state.weights !== 0) return h('em', {}, 'Pain weights changed, so the unit differs: compare DALYs'); return h('em', {}, f(BASE[k]) === f(now[k]) ? 'Same as with our defaults' : 'Our defaults: ' + f(BASE[k]) + '. Now: ' + f(now[k])); };
    const box = (n, v, d, tip, mv) => h('div', { 'data-tip': tip || null }, h('span', {}, n), h('b', {}, v), h('small', {}, d), mv || null);
    const no = (n, k) => box(n, '\u2013', 'needs ' + lacks(k).join(', ')), S = NEED.sads(), Q = NEED.daly(), Z = NEED.share(), any = L.length > 0 && ranged;
    strip.replaceChildren(has(S) ? box('SADs a year', short(t), any ? short(q[0]) + ' to ' + short(q[1]) : '', 'SADs a year: ' + num(t, 6), moved('s', short)) : no('SADs a year', S),
      has(Q) ? box('DALYs a year', short(t * M.toDaly), any ? short(q[0] * M.toDaly) + ' to ' + short(q[1] * M.toDaly) : '', M.rate.toFixed(M.rate % 1 ? 1 : 0) + ' SADs per DALY', moved('d', short)) : no('DALYs a year', Q),
      has(Z) ? box('Share of human disease and injury', pc(sh(t)), any ? pc(sh(q[0])) + ' to ' + pc(sh(q[1])) : '', 'People, all causes: ' + num(M.H.v, 4) + ' DALYs a year', moved('p', pc)) : no('Share of human disease and injury', Z),
      box('Animals a year', short(heads(L)), L.length + (L.length === 1 ? ' kind' : ' kinds') + ' of life' + (has('official') || !has('research') ? '' : ', the counts need Official statistics'), 'Animals a year: ' + num(heads(L), 6)), box('Largest kind of life', W && has(S) ? W.label : '\u2013', W && has(S) ? pc(W.v / t * 100) : ''), box('Largest cause of pain', C && has(S) ? C.label : '\u2013', C && has(S) ? pc(C.v / t * 100) : ''));
  }
  /* the list of animals: families, then animals, then their kinds of life. Greyed: no data yet */
  function tree() {
    const isOn = (l) => (l.est ? !!ST.est[l.id] : !ST.off[l.id]), set = (l, v) => { if (l.est) ST.est[l.id] = v; else ST.off[l.id] = !v; }, fam = [...new Set(list.map((d) => d.group))];
    return h('div', { class: 'dx-tree' }, ...fam.map((f) => h('div', { class: 'fam' }, h('span', { class: 'fl' }, f), ...list.filter((d) => d.group === f).map((d) => { const L = M.lives.filter((l) => l.aid === d.id && !l.gone), left = !L.length && M.lives.some((l) => l.aid === d.id), n = L.filter(isOn).length, est = L.length && L[0].est, t = window.tierOf(d.id), tier = () => h('small', { class: 'dt', title: window.TIERS[t].blurb }, 'Tier ' + t);
      if (!L.length) return h('div', { class: 'an soon tier' + t, title: left ? (window.EARLY.ids.includes(d.id) && !ST.early ? 'Hidden: its time in pain is experimental. Tick \u201cExperimental animals\u201d to show it' : 'Left out: ' + KIND[d.id === 'rabbits' ? 'report' : 'research'][0]) : 'No data yet' }, h('span', { class: 'soonbox' }), d.label, left ? h('small', {}, window.EARLY.ids.includes(d.id) && !ST.early ? ' hidden' : ' left out') : null, tier());
      const all = h('input', { type: 'checkbox', 'aria-label': d.label, onchange: (e) => { L.forEach((l) => set(l, e.target.checked)); changed(); } }); all.checked = n > 0; all.indeterminate = n > 0 && n < L.length;
      return h('div', { class: 'an tier' + t }, h('div', { class: 'ah', title: est ? 'Experimental: ' + (d.id === 'rabbits' ? 'our own first estimates of time in pain. In the totals while they are ticked' : 'AIM\u2019s estimates of time in pain, not in the totals') : null }, all, h('button', { type: 'button', 'aria-expanded': String(!!ST.open[d.id]), onclick: () => { ST.open[d.id] = !ST.open[d.id]; drawSide(); } }, h('span', {}, d.label, h('small', {}, ' ' + n + '/' + L.length)), tier())),
        ST.open[d.id] ? h('div', { class: 'lv' }, ...L.map((l) => { const i = h('input', { type: 'checkbox', onchange: (e) => { set(l, e.target.checked); changed(); } }); i.checked = isOn(l); return h('label', { title: inFile(l).trim() || null }, i, h('span', {}, l.label)); })) : null); }))));
  }
  let treeBox, kindBox, earlyIn, built = false; const kindIn = {};
  function drawSide() {
    if (!built) { built = true; treeBox = h('div', {}); const C = window.CHOICES;
      const fold = h('button', { type: 'button', class: 'btn dx-fold', 'aria-expanded': 'false', onclick: () => { const on = side.classList.toggle('open'); fold.setAttribute('aria-expanded', String(on)); } }, 'Data, animals and assumptions');
      kindBox = h('div', { class: 'dx-kinds' }, ...Object.entries(KIND).map(([k, [t, ex]]) => { const i = h('input', { type: 'checkbox', 'aria-label': t, onchange: (e) => { const keys = ['view', 'measure', 'dist', 'heat', 'mix', 'map']; ST.was = ST.was || Object.fromEntries(keys.map((q) => [q, ST[q]])); Object.assign(ST, ST.was); ST.kinds[k] = e.target.checked; if (Object.values(ST.kinds).every(Boolean)) ST.was = null; changed(); } }); kindIn[k] = i;  return h('label', {}, i, h('span', {}, h('b', {}, h('span', { class: 'chip kindtag kt-' + k }, t)), h('small', {}, ex))); }));
      /* experimental animals: ticking shows all their kinds of life, and the list below can then turn them off one by one */
      earlyIn = h('input', { type: 'checkbox', 'aria-label': 'Experimental animals', onchange: (e) => { ST.early = e.target.checked; ST.est = {}; if (ST.early) M.lives.forEach((l) => { if (l.est) ST.est[l.id] = true; }); changed(); } });
      const earlyBox = h('div', { class: 'dx-kinds dx-early' }, h('label', {}, earlyIn, h('span', {}, h('b', {}, h('span', { class: 'chip kindtag kt-own' }, 'Experimental animals')), h('small', {}, 'Time in pain of pigs, salmon, rabbits and silkworms. Rabbits then join the totals and the map; the others never do'))), h('a', { href: '#data-experimental', class: 'dx-why' }, 'What this is'));
      side.replaceChildren(fold, h('h3', {}, 'Assumptions'), ...[['weights', 'Pain weights'], ['sent', 'Chance of sentience'], ['welf', 'Welfare range'], ['rate', 'SADs per DALY'], ['levels', 'Pain levels counted'], ['unit', 'Unit of SADs']].map(([k, t]) => C.control(h, k, t)), ...[['species', 'Values for each species'], ['mix', 'How animals are kept']].map(([k, t]) => h('details', { class: 'dx-more' }, h('summary', {}, t), C.control(h, k))), h('h3', {}, 'Animals'), treeBox, h('h3', {}, 'Kinds of data'), h('p', { class: 'meta' }, 'Some of the data is very uncertain. Untick what you would rather leave out. ', h('a', { href: '#data', class: 'dx-why' }, 'Why we show it')), kindBox, earlyBox, h('button', { type: 'button', class: 'btn', onclick: () => { Object.assign(ST, JSON.parse(JSON.stringify(DEF))); C.reset(); changed(); } }, 'Reset everything')); }
    Object.keys(kindIn).forEach((k) => { kindIn[k].checked = ST.kinds[k]; }); earlyIn.checked = ST.early; treeBox.replaceChildren(tree());
  }
  function paintOne(id) {
    const c = CARDS.find((x) => x.id === id), k = cards[id]; if (!M || !k || ST.hide[id] || shut(id)) return;
    const w = Math.floor(k.body.clientWidth); if (!w) return;
    const busy = id === 'whatif' && k.head.contains(document.activeElement);
    if (!busy) { const f = document.activeElement && k.head.contains(document.activeElement) ? [...k.head.querySelectorAll('select, button')].indexOf(document.activeElement) : -1; k.head.replaceChildren(...((c.controls && c.controls()) || []).filter(Boolean)); if (f >= 0) { const e = k.head.querySelectorAll('select, button')[f]; if (e) e.focus({ preventScroll: true }); } }
    k.body.replaceChildren(...[c.draw(w), c.unit ? h('p', { class: 'dx-unit' }, c.unit()) : null].filter(Boolean)); k.w = w; pack(k.el);
  }
  /* the graphs have different heights: each takes as many thin rows of the grid as it needs, so no holes are left */
  const pack = (e) => { e.style.gridRowEnd = 'auto'; const x = e.firstChild.offsetHeight + e.children[1].offsetHeight + e.children[2].offsetHeight + 28 + (parseFloat(getComputedStyle(e.children[1]).marginTop) + parseFloat(getComputedStyle(e.children[1]).marginBottom)); e.style.gridRowEnd = 'span ' + Math.ceil((x + 16) / 4); };
  function paintAll() {
    if (!root || root.closest('[hidden]')) return; if (!model()) { strip.textContent = '\u2026'; return; }
    settle(); stats(); drawSide(); drawMenu(); CARDS.forEach((c) => { cards[c.id].el.hidden = !inTab(c.id) || !!ST.hide[c.id] || shut(c.id); cards[c.id].el.classList.toggle('wide', !!c.full || !!ST.wide[c.id]); }); CARDS.forEach((c) => paintOne(c.id));
  }
  let due = false;
  function changed() { stale = true; BAND = new Map(); if (!due) { due = true; requestAnimationFrame(() => { due = false; paintAll(); }); } }
  /* the graphs come one family at a time (tabs above them), so that the page is not all open at once; "All" shows every graph.
     A graph left out of every family gets an "Other" tab, so none can get lost */
  const FAMILIES = [['totals', 'Totals', ['explore', 'people', 'sim', 'map']], ['lives', 'One life', ['heat', 'versus', 'mix']], ['farms', 'Farming', ['whatif', 'farm', 'shrimpfarm', 'time']], ['judge', 'Judgements', ['tornado', 'cross', 'kept', 'moral', 'pw']]];
  const families = () => { const rest = CARDS.map((c) => c.id).filter((id) => !FAMILIES.some((f) => f[2].includes(id))); return rest.length ? [...FAMILIES, ['other', 'Other', rest]] : FAMILIES; };
  let tab = 'totals';
  const inTab = (id) => tab === 'all' || families().some((f) => f[0] === tab && f[2].includes(id));
  function drawMenu() {
    const button = (c) => h('button', { type: 'button', 'aria-pressed': String(!ST.hide[c.id] && !shut(c.id)), disabled: shut(c.id) ? 'disabled' : null, title: shut(c.id) ? 'Needs: ' + lacks(cardNeeds(c.id)).join(', ') : null, onclick: () => { ST.hide[c.id] = !ST.hide[c.id]; paintAll(); } }, c.title);
    const chips = (ids) => CARDS.filter((c) => ids.includes(c.id)).map(button);
    tabs.replaceChildren(...[...families(), ['all', 'All']].map(([k, name]) => h('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: () => { tab = k; paintAll(); const on = tabs.querySelector('[aria-pressed="true"]'); if (on) on.focus({ preventScroll: true }); } }, name)));
    const none = CARDS.some((c) => inTab(c.id) && !ST.hide[c.id] && !shut(c.id)) ? null : h('p', { class: 'dx-none' }, CARDS.some((c) => inTab(c.id) && !shut(c.id)) ? 'No graph shown here. Click a name above to show one.' : 'These graphs need kinds of data that are not ticked.');
    if (tab !== 'all') { const f = families().find((x) => x[0] === tab); menu.replaceChildren(...[h('div', { class: 'dx-chips' }, ...chips(f[2])), none].filter(Boolean)); return; }
    /* with every graph listed, on narrow screens the families are folded behind one button (css/site.css), like the lists of this page and of the Data tab */
    const fold = h('button', { type: 'button', class: 'btn dx-graphs', 'aria-expanded': String(menu.classList.contains('open')), onclick: () => { fold.setAttribute('aria-expanded', String(menu.classList.toggle('open'))); } }, 'Choose graphs \u25BE');
    menu.replaceChildren(...[fold, ...families().map(([, name, ids]) => h('div', { class: 'dx-fam', role: 'group', 'aria-label': name }, h('span', {}, name), h('div', {}, ...chips(ids)))), none].filter(Boolean));
  }
  /* a link straight to one graph (#dashboard-map) opens its tab */
  window.dashboardShow = (id) => { const f = families().find((x) => x[2].includes(id)); if (!f) return; tab = f[0]; ST.hide[id] = false; paintAll(); };

  window.drawDashboard = function (S, el, animals) {
    h = S.h; load = S.load; root = el; list = animals;
    side = h('aside', { class: 'dx-side' }); strip = h('div', { class: 'dx-strip' }); menu = h('div', { class: 'dx-menu', role: 'group', 'aria-label': 'Graphs shown' }); tabs = h('div', { class: 'dx-tabs', role: 'group', 'aria-label': 'Families of graphs' }); tipEl = h('div', { class: 'dx-tip', hidden: 'hidden' });
    const grid = h('div', { class: 'dx-grid' }, ...CARDS.map((c) => { const head = h('div', { class: 'dx-ctl' }), body = h('div', { class: 'dx-body' }), big = c.full ? null : h('button', { type: 'button', class: 'dx-big', 'aria-label': 'Larger or smaller: ' + c.title, title: 'Larger or smaller', onclick: () => { ST.wide[c.id] = !ST.wide[c.id]; cards[c.id].el.classList.toggle('wide', ST.wide[c.id]); CARDS.forEach((q) => { if (cards[q.id].body.clientWidth !== cards[q.id].w) paintOne(q.id); }); paintOne(c.id); } }, '\u2922');
      const e = h('section', { class: 'dx-card', id: 'dx-' + c.id }, h('div', { class: 'dx-t' }, h('h3', {}, c.title), big), head, body); cards[c.id] = { el: e, head, body }; return e; }));
    const fit = new ResizeObserver((L) => L.forEach((x) => { const e = x.target.parentElement; if (!e.hidden && e.offsetHeight) requestAnimationFrame(() => pack(e)); })); CARDS.forEach((c) => fit.observe(cards[c.id].body));
    root.replaceChildren(h('h2', { class: 'dx-sr' }, 'Dashboard'), side, h('div', { class: 'dx-main' }, strip, tabs, menu, grid), tipEl);
    /* the box that follows the mouse with the exact numbers; on a touch screen, a tap shows it */
    const tip = (e) => { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t || !root.contains(t)) { tipEl.hidden = true; return; } const c = t.dataset.c; tipEl.classList.toggle('mt', !!c); if (c) { if (tipEl.dataset.t !== 'map ' + c) { tipEl.dataset.t = 'map ' + c; tipEl.replaceChildren(...mapTip(c)); } } else if (tipEl.dataset.t !== t.dataset.tip) { tipEl.dataset.t = t.dataset.tip; const [a, ...r] = t.dataset.tip.split('\n'); tipEl.replaceChildren(h('b', {}, a), ...r.map((x) => h('span', {}, x))); } tipEl.hidden = false; const b = tipEl.getBoundingClientRect(); tipEl.style.left = Math.max(6, Math.min(window.innerWidth - b.width - 8, e.clientX + 14)) + 'px'; tipEl.style.top = (e.clientY + 18 + b.height > window.innerHeight ? e.clientY - b.height - 12 : e.clientY + 18) + 'px'; };
    root.addEventListener('pointermove', tip); window.addEventListener('scroll', () => { tipEl.hidden = true; }, { passive: true }); root.addEventListener('pointerdown', tip); root.addEventListener('pointerleave', () => { tipEl.hidden = true; });
    let last = 0; new ResizeObserver(() => { const w = grid.clientWidth; if (w && w !== last) { last = w; requestAnimationFrame(() => { if (!root.closest('[hidden]') && M) CARDS.forEach((c) => paintOne(c.id)); }); } }).observe(grid);
    ['assumptions-changed', 'choices-changed'].forEach((n) => document.addEventListener(n, changed)); document.addEventListener('page-shown', () => paintAll()); start(); changed();
  };
})();
