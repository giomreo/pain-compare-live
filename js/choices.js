/* =====================================================================
   CHOICES: the one set of assumptions of the whole tool, and the controls that change them.
   Agree to disagree is where they are changed; the Dashboard has a quick copy of the same controls. Results and Data only show the values in use (C.used), with a link.
   The big picture is the exception: it always shows our defaults.
   window.CHOICES.state   what is chosen now (starts at our defaults)
   window.CHOICES.set(..)  changes it and passes it on to the calculations (js/raw-calc.js for chickens, js/shrimp-calc.js for shrimp)
   window.CHOICES.reset()  back to our defaults
   window.CHOICES.control(h, key)  a control for one choice; every copy of it on the site stays in step
   window.ANIMALS          the animals counted in the total. TO ADD AN ANIMAL: add one entry; the results, the panel and Agree to disagree pick it up.
   Nothing here is a data file: options and defaults are read from the files of the Data tab.
   ===================================================================== */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], say = (n) => document.dispatchEvent(new Event(n));
  const big = (x) => window.bigNum(x);

  /* ---------- the animals ----------
     count: animals a year, in words. pain: whose estimates of time in pain. T, SIM, draws: the total with the choices in use.
     lives(): the kinds of life counted, each with the days in pain of one average animal and what causes them. */
  const sources = (list) => { const m = new Map(); list.forEach((x) => { if (!m.has(x.source)) m.set(x.source, { name: x.source, days: [0, 0, 0, 0] }); m.get(x.source).days[LV.indexOf(x.level)] += x.days; }); return [...m.values()]; };
  const WHO = {   // how a sentence names one animal of each kind of life
    'Laying hens|Conventional cage': 'a hen in a conventional cage', 'Laying hens|Furnished cage': 'a hen in a furnished cage', 'Laying hens|Cage-free': 'a cage-free hen',
    'Broilers on the farm|Conventional': 'a meat chicken on a conventional farm', 'Broilers on the farm|Reformed (BCC)': 'a meat chicken on a reformed farm'
  };
  const SHORT = { 'Laying hens|Conventional cage': 'Hen, conventional cage', 'Laying hens|Furnished cage': 'Hen, furnished cage', 'Laying hens|Cage-free': 'Hen, cage-free', 'Broilers on the farm|Conventional': 'Meat chicken, conventional farm', 'Broilers on the farm|Reformed (BCC)': 'Meat chicken, reformed farm',
    /* the ways of stunning: WFI's names are technical. What each one does to the birds: data/stunning/wfi-stunning-scenarios.csv */
    'Broilers at slaughter (stunning)|Electrical Waterbath: proper': 'Slaughter, electric bath, ideal settings', 'Broilers at slaughter (stunning)|Electrical Waterbath: stun-kill': 'Slaughter, electric bath, strong current',
    'Broilers at slaughter (stunning)|Electrical Waterbath: low carcass damage': 'Slaughter, electric bath, weak current', 'Broilers at slaughter (stunning)|Multi-stage CO2: proper': 'Slaughter, gas', 'Broilers at slaughter (stunning)|Multi-stage CO2: poor': 'Slaughter, gas, badly run' };
  const GROUP = { 'Laying hens': 'Laying hens, whole life', 'Broilers on the farm': 'Meat chickens, on the farm', 'Broilers at slaughter (stunning)': 'Meat chickens, at slaughter' };
  /* how long each animal lives, in days: only for the SADs per year lived (step C6.4), no total uses it. Hens: the middle of WFI's range; shrimp: RP's average */
  let LIFE = null, asked = null;
  window.lifeLengths = (load) => (asked = asked || load('data/wfi/chicken-life-lengths.csv').then((t) => { const g = (n) => { const r = t.find((x) => x[0] === n); return (parseFloat(r[1]) + parseFloat(r[2])) / 2; }; LIFE = { hens: g('Laying hens'), meat: g('Meat chickens'), reformed: g('Meat chickens (reformed farm)') }; return LIFE; }));
  /* days and their causes, held to the time lived when the reader asks for it: each cause loses the same part of a level as the level as a whole */
  const capped = (on, time, days, list) => { if (!on || !(time < Infinity)) return { days, sources: list }; const d = window.CALC.capDays(days, time);
    return { days: d, sources: list.map((s) => ({ ...s, days: s.days.map((v, i) => (days[i] ? v * d[i] / days[i] : 0)) })) }; };
  window.ANIMALS = [
    { id: 'chickens', label: 'Chickens', one: 'chicken', page: '#data-chickens', pain: 'the Welfare Footprint Institute',
      T: () => window.CHICKEN_TOTAL, SIM: () => window.CHICKEN_TOTAL_SIM, draws: () => window.CHICKEN_TOT_DRAWS,
      values: () => { const V = window.CHICKEN_PICK_VALUES; return { sentience: V.sentience.rp, aim: V.sentience.aim, welfareRange: V.welfareRange.rp }; },
      count: () => { const C = window.CHICKEN_COUNTS; return big(C.hensCageFree + C.hensConventional + C.hensFurnished) + ' hens and ' + big(C.meatChickens) + ' meat chickens'; },
      missing: 'For chickens: the killing of male chicks, hatcheries, the rearing of young hens, breeding males, the other harms of breeding hens, the transport of meat chickens and the slaughter of hens.',
      life: (l) => LIFE && (/hens/i.test(l.group) ? LIFE.hens : /reform|BCC/i.test(l.name + l.short) ? LIFE.reformed : LIFE.meat),
      lives: (def, cap) => { const on = cap != null ? cap : !def && ST.cap; const C = (def && window.CHICKEN_COUNTS_DEFAULT) || window.CHICKEN_COUNTS, P = window.PAIN_DAYS || [], src = window.PAIN_SOURCES || [], T = window.CHICKEN_TOTAL;
        return window.CALC.systems(C).filter((x) => x.n > 0).map((x) => { const k = x.g + '|' + x.s, r = T.rows.find((y) => y.group === x.g && y.system === x.s), kill = /slaughter/.test(x.g);
          return { id: k.toLowerCase().replace(/[^a-z0-9]+/g, '-'), group: GROUP[x.g] || x.g, name: x.s, short: SHORT[k] || x.s, who: WHO[k] || 'a meat chicken at slaughter (' + x.s + ')', part: kill, n: x.n, per: r.perChicken, total: r.total,
            ...capped(on, window.CALC.timeOf(x.animal, x.scen), LV.map((l) => (P.find((q) => q.animal === x.animal && q.scenario === x.scen && q.intensity === l) || { days: 0 }).days), sources(src.filter((q) => q.animal === x.animal && q.scenario === x.scen))) }; }); } },
    { id: 'shrimp', label: 'Shrimp', one: 'farmed shrimp', page: '#data-shrimp', pain: 'Rethink Priorities',
      T: () => window.SHRIMP_TOTAL, SIM: () => window.SHRIMP_TOTAL_SIM, draws: () => window.SHRIMP_TOT_DRAWS,
      values: () => { const V = window.SHRIMP.PV; return { sentience: V.sentience, aim: V.sentience.aim, welfareRange: V.welfareRange }; },
      count: () => big(window.SHRIMP.data.N) + ' farmed shrimp',
      missing: 'For shrimp: freshwater prawns, hatcheries and larvae.',
      /* the types of farm, for comparison: they are not added up in the total, which uses RP's average of the four */
      farms: () => (window.SHRIMP.data && window.SHRIMP.data.systems) || null, farmCard: 'dashboard-shrimpfarm', farmText: 'the four types of shrimp farm',
      life: () => window.SHRIMP.data && window.SHRIMP.data.systems && window.SHRIMP.data.systems.lifeDays,
      lives: (def, cap) => { const T = window.SHRIMP_TOTAL, D = window.SHRIMP.data;
        return [{ id: 'farmed-shrimp', group: 'Penaeid shrimp', name: 'Average of all farming systems', short: 'Shrimp, average farm', who: 'an average farmed shrimp', n: T.shrimp, per: T.total / T.shrimp, total: T.total, ...capped(cap != null ? cap : !def && ST.cap, D.systems && D.systems.lifeDays, LV.map((l) => D.days[l].mean), sources(D.threats)) }]; } }
  ];
  /* the average life of one animal of this kind: the pain of everyone counted in a year, in every farming system and at slaughter, divided by the number of animals.
     A slaughter entry (part) brings its pain but no extra animal: these animals are already counted on the farm. So average SADs x number of animals = the total of the animal. */
  window.ANIMALS.average = function (a) {
    const L = a.lives(), whole = L.filter((l) => !l.part), n = whole.reduce((t, l) => t + l.n, 0), days = [0, 0, 0, 0], src = new Map(), mix = new Map();
    L.forEach((l) => { l.days.forEach((d, i) => { days[i] += d * l.n / n; });
      l.sources.forEach((s) => { const k = window.plainSource(s.name); if (!src.has(k)) src.set(k, { name: k, files: new Set(), days: [0, 0, 0, 0] }); const S = src.get(k); S.files.add(s.name); s.days.forEach((d, i) => { S.days[i] += d * l.n / n; }); }); });
    whole.forEach((l) => { const g = l.group.split(',')[0].toLowerCase(); mix.set(g, (mix.get(g) || 0) + l.n / n); });
    const total = L.reduce((t, l) => t + l.total, 0);
    return { n, days, sources: [...src.values()].map((s) => ({ ...s, files: [...s.files].join(', ') })), total, per: total / n, mix: [...mix].map(([name, share]) => ({ name, share })).sort((x, y) => y.share - x.share) };
  };
  /* average length of a life in days, each animal counted once; null when it is not known */
  window.ANIMALS.lifeDays = function (a, def) { const L = a.lives(def).filter((l) => !l.part), n = L.reduce((t, l) => t + l.n, 0); if (!a.life || L.some((l) => !a.life(l))) return null; return L.reduce((t, l) => t + a.life(l) * l.n, 0) / n; };
  /* every animal, and all of them together: added up draw by draw, so the range is the range of the sum. null until every animal is ready */
  window.ANIMALS.totals = function () {
    const A = window.ANIMALS; if (!A.every((a) => a.T() && a.SIM() && a.draws())) return null;
    const rows = A.map((a) => ({ a, id: a.id, label: a.label, total: a.T().total, p5: a.SIM().p5, p95: a.SIM().p95 })), n = A[0].draws().length, sum = new Float64Array(n);
    A.forEach((a) => { const d = a.draws(); for (let i = 0; i < n; i++) sum[i] += d[i]; });
    const T = A[0].T();   // the unit and the weights are the same for every animal
    return { rows, total: rows.reduce((t, x) => t + x.total, 0), p5: window.CALC.pct(sum, 0.05), p95: window.CALC.pct(sum, 0.95), unit: T.unit, w: T.weightsUsed, names: window.listNames(rows.map((x) => x.label.toLowerCase())),
      fd: /^Disabling/i.test(T.unit) ? 1 : 1 / T.weightsUsed[2] };   // fd: from the unit in use to disabling-pain days, the unit of the rate
  };

  /* ---------- the choices ---------- */
  const DEF = { weights: 0, unit: 0, cap: false, levels: [true, true, true, true], sent: 'rp-mean', sentOwn: null, welf: 'mean', welfOwn: null, rate: null, rateOwn: null, preset: null };
  /* sentBy, welfBy: a value typed for one species ({ shrimp: 0.2 }), which wins over the answer given for every animal. mix: how the animals are kept, one list of shares per group of sliders (absent = our estimate) */
  const fresh = () => ({ levels: DEF.levels.slice(), sentBy: {}, welfBy: {}, mix: {} });
  const ST = Object.assign({}, DEF, fresh());
  const RATES = [], CONV = (window.DALY_CONV = { value: null, preset: null });
  let HUMAN = null;
  /* the rate follows the pain weights, so that both come from the same source: the Dutch survey's weights go with the Dutch survey's rate, every other set with the rate of the seven studies. A rate picked by hand (365, break-even, own) stays */
  const AUTO = ['studies', 'survey'];
  /* Rethink Priorities' files give pain weights but no link to healthy days: say so wherever a DALY result uses them */
  window.RP_NOTE = 'With Rethink Priorities\u2019 pain weights, the SADs are consistent, but the comparison in DALYs borrows our rate: their files give no link to healthy days.';
  const rateFor = (i) => { const o = A().painWeightOptions, id = o && o[i] && /^EQ-5D/.test(o[i].name) ? 'survey' : 'studies'; return RATES.find((x) => x.id === id) || RATES[0] || null; };
  const matched = (i) => { const r = rateFor(i); return r ? r.id : null; };
  window.OVERRIDES = { weights: null, unit: null, sentience: null, welfareRange: null, levels: ST.levels.slice(), mode: 'weighted' };
  const A = () => (window.ASSUMPTIONS = window.ASSUMPTIONS || {});

  /* the person's own value for one species, or null: read by js/raw-calc.js, js/shrimp-calc.js and js/raw-picks.js. key = 'sentience' or 'welfareRange' */
  window.ownValue = (key, id) => { const o = window.OVERRIDES, v = o.by && o.by[key][id]; return v != null ? v : o[key]; };
  /* how the animals are kept: groups of shares that add up to 100%, given by the page of the animal (js/raw-chickens.js) with our estimate and a function that applies the shares */
  const MIX = []; let mixes = 0;
  const applyMix = () => MIX.forEach((g) => { const v = ST.mix[g.id] || g.rows.map((r) => r.share); g.apply(g.rows.map((r, i) => ({ name: r.name, share: v[i], n: g.total * v[i] }))); });

  /* several calculations listen to 'assumptions-changed'. While a choice is being passed on, the event is held back, then sent once. */
  let quiet = false;
  document.addEventListener('assumptions-changed', (e) => { if (quiet) e.stopImmediatePropagation(); }, true);
  function pass() {
    const a = A(), ov = window.OVERRIDES; if (!window.setPainWeights || !window.setChickenPick) return;
    quiet = true;
    try {
      ov.levels = ST.levels.slice(); ov.cap = ST.cap; window.setPainWeights({ weights: ST.weights, unit: ST.unit });
      applyMix(); ov.by = { sentience: Object.assign({}, ST.sentBy), welfareRange: Object.assign({}, ST.welfBy) };
      ov.sentience = ST.sent === 'own' ? ST.sentOwn : null; ov.welfareRange = ST.welf === 'own' ? ST.welfOwn : null;
      if (ST.sent !== 'own') window.setChickenPick('sentience', ST.sent === 'aim' ? { source: 1 } : { source: 0, stat: ST.sent === 'rp-mean' ? 0 : 1 });
      if (ST.welf !== 'own') window.setChickenPick('welfareRange', { stat: ST.welf === 'mean' ? 0 : 1 });
    } finally { quiet = false; }
    say('assumptions-changed'); rate(); say('choices-changed');
  }
  /* SADs per DALY in use. "Make them equal" follows the total */
  function rate() {
    const p = RATES.find((x) => x.id === ST.rate), T = window.ANIMALS.totals();
    CONV.preset = ST.rate; CONV.value = ST.rate === 'custom' ? ST.rateOwn : p && p.value != null ? p.value : T && HUMAN ? T.total * T.fd / HUMAN.v : null;
    return CONV.value;
  }
  const mine = () => ['weights', 'unit', 'levels', 'cap', 'sent', 'welf', 'rate', 'mix'].filter((k) => (k === 'mix' ? !!Object.keys(ST.mix).length : (k === 'sent' || k === 'welf') && Object.keys(ST[k + 'By']).length ? true : k === 'levels' ? !ST.levels.every(Boolean) : k === 'rate' ? RATES.length && ST.rate !== matched(ST.weights) : ST[k] !== DEF[k]));
  /* a preset (js/presets.js) = our defaults plus what one person would change. SNAP: the choices as the preset left them, to see whether the reader changed something since */
  let SNAP = ''; const snap = () => JSON.stringify(Object.assign({}, ST, { preset: 0, own: ST.weights != null && A().painWeightOptions && A().painWeightOptions[ST.weights].own ? A().ownWeights : 0 }));
  /* sentBy and welfBy may hold species that are not in the totals yet: these do not change any result */
  const inTotals = (k) => (k !== 'sent' && k !== 'welf') || ST[k] !== DEF[k] || Object.keys(ST[k + 'By']).some((id) => window.ANIMALS.some((a) => a.id === id));
  const C = (window.CHOICES = {
    load(id) { const p = window.PRESETS.find((x) => x.id === id); if (!p) return; Object.assign(ST, DEF, fresh(), { rate: null }, p.set(), { preset: id }); if (ST.rate == null) ST.rate = matched(ST.weights); SNAP = snap(); pass(); },
    presetNow() { const p = ST.preset && window.PRESETS.find((x) => x.id === ST.preset); return p ? { id: p.id, name: p.name, changed: snap() !== SNAP } : null; },
    counts: () => mine().filter(inTotals),
    /* the value chosen for one species, whether it is in the totals or not, or null. who: whose value it is */
    speciesValue(key, id) { const v = ST[key + 'By'][id], p = v != null && C.presetNow(); return v == null ? null : { v, who: p && (p.set = window.PRESETS.find((x) => x.id === p.id).set()[key + 'By']) && p.set[id] === v ? 'the preset \u201c' + p.name + '\u201d' : 'your value' }; },
    state: ST, rate, mine, RATES, MIX,
    addMix(list) { list.forEach((g) => { const i = MIX.findIndex((x) => x.id === g.id); if (i < 0) MIX.push(g); else MIX[i] = g; }); mixes++; applyMix(); if (!window.CHICKEN_COUNTS_DEFAULT) window.CHICKEN_COUNTS_DEFAULT = Object.assign({}, window.CHICKEN_COUNTS); say('assumptions-changed'); say('choices-changed'); }, human: () => HUMAN,
    /* the rate that goes with a set of weights, or null when the reader picked a rate that does not follow */
    rateWith: (i) => { const r = AUTO.includes(ST.rate) && i !== ST.weights && rateFor(i); return r ? r.value : null; },
    set(o) { const follow = 'weights' in o && !('rate' in o) && o.weights !== ST.weights && AUTO.includes(ST.rate); Object.assign(ST, o); if (follow) ST.rate = matched(ST.weights); pass(); },
    reset() { const a = A(); if (a.ownWeights && a.painWeightOptions) a.ownWeights.splice(0, 4, ...a.painWeightOptions[0].w); Object.assign(ST, DEF, fresh(), { rate: RATES.length ? RATES[0].id : null }); pass(); },
    /* the rates (Data tab, Moral weights: the first row is the default) and the human figures (Data tab, Human disease and injury) */
    start(load) {
      if (C.started) return C.started;
      return (C.started = Promise.all([load('data/own/sads-per-daly-conversion.csv'), load('data/ihme/gbd-2023-global-dalys.csv'), load('data/ihme/gbd-2023-global-life-expectancy.csv'), load('data/ihme/gbd-2023-global-ylds.csv')]).then(([c, g, le, yl]) => {
        const ci = (n) => c[0].indexOf(n), gi = (n) => g[0].indexOf(n);
        c.slice(1).forEach((r) => RATES.push({ id: r[ci('option_id')], label: r[ci('option')], value: r[ci('sads_per_daly')] === '' ? null : parseFloat(r[ci('sads_per_daly')]), why: r[ci('what_it_is')] }));
        const all = g.slice(1).map((r) => ({ cause: r[gi('cause')], v: +r[gi('dalys')], lo: +r[gi('dalys_lower_95')], hi: +r[gi('dalys_upper_95')] }));
        HUMAN = Object.assign({}, all.find((x) => x.cause === 'All causes'), { causes: all.filter((x) => x.cause !== 'All causes') });
        /* the average human life (Data tab, Human disease and injury, steps H1.1 and H1.2): healthy years lost to illness = life expectancy - healthy life expectancy, then shared out between causes */
        const years = (name) => { const r = le.find((x) => x[0].startsWith(name)); return { v: +r[le[0].indexOf('years')], lo: +r[le[0].indexOf('years_lower_95')], hi: +r[le[0].indexOf('years_upper_95')] }; }, yi = (n) => yl[0].indexOf(n);
        const life = years('Life expectancy'), healthy = years('Healthy'), lost = life.v - healthy.v;
        HUMAN.life = { life, healthy, lost, causes: yl.slice(1).filter((r) => r[yi('cause')] !== 'All causes').map((r) => ({ cause: r[yi('cause')], share: +r[yi('share_of_all_causes_percent')], years: lost * +r[yi('share_of_all_causes_percent')] / 100 })) };
        ST.rate = RATES[0].id; rate(); say('choices-changed');
      }));
    }
  });
  const shown = (C.shown = (v) => String(v >= 10 ? Math.round(v) : Number(v.toPrecision(2))));   // a rate: whole number, no decimal point to be mistaken for a thousands mark

  /* ---------- the controls ---------- */
  const opt = (h, list, v) => list.map((o) => h('option', { value: String(o.v), selected: String(o.v) === String(v) ? 'selected' : null }, o.t));
  const num = (h, label, get, set, min, max, step) => { const i = h('input', { type: 'number', class: 'filter', min: String(min), max: max == null ? null : String(max), step: step || 'any', 'aria-label': label,
    oninput: (e) => { const v = parseFloat(e.target.value); if (isFinite(v) && v > min && (max == null || v <= max)) set(v); }, onblur: () => sync() }); const sync = () => { if (document.activeElement !== i) i.value = String(get()); }; return { el: h('label', { class: 'switchlab' }, label + ' ', i), sync }; };
  const each = (T, f) => window.listNames(T.rows.map((x) => window.twoDec(f(x.a.T())) + ' for ' + x.label.toLowerCase()));
  /* the names of the options, the same everywhere. The pain weights have theirs in js/raw-weights.js, the rates in data/own/sads-per-daly-conversion.csv */
  C.NAMES = {
    sent: [['rp-mean', 'Rethink Priorities, mean'], ['rp-median', 'Rethink Priorities, median'], ['aim', 'AIM\u2019s combined value'], ['own', 'My own value, for every animal']],
    welf: [['mean', 'Rethink Priorities, mean'], ['own', 'My own value, for every animal']]
  };
  C.bare = (t) => t.replace(/ \(our default\)$/, '');   // the name without the mark of the default
  const KINDS = {
    weights(h) {
      const sel = h('select', { class: 'switch', 'aria-label': 'Pain weights', onchange: (e) => C.set({ weights: +e.target.value }) }), own = LV.map((n, i) => num(h, n, () => A().ownWeights[i], (v) => { A().ownWeights[i] = v; C.set({}); }, 0));
      const box = h('div', { class: 'ownw' }, h('span', { class: 'meta' }, 'Your weights: how many days of annoying pain is one day at each level worth?'), ...own.map((x) => x.el));
      return { kids: [sel, box], sync() { const o = A().painWeightOptions; if (!o) return ''; if (sel.options.length !== o.length) sel.replaceChildren(...opt(h, o.map((x, i) => ({ v: i, t: x.name })), ST.weights)); sel.value = String(ST.weights); box.hidden = !o[ST.weights].own; own.forEach((x) => x.sync());
        const T = window.ANIMALS.totals(); return T ? 'One day at each level counts as ' + T.w.map((x) => window.showNum(x, 3)).join(' / ') + '.' : ''; } };
    },
    unit(h) {
      const sel = h('select', { class: 'switch', 'aria-label': 'Unit of the total', onchange: (e) => C.set({ unit: +e.target.value }) }, ...opt(h, [{ v: 0, t: 'Annoying-pain days (our default)' }, { v: 1, t: 'Disabling-pain days' }], ST.unit));
      return { kids: [sel], sync() { sel.value = String(ST.unit); return 'It changes the size of the total, not the comparison with people.'; } };
    },
    cap(h) {
      const sel = h('select', { class: 'switch', 'aria-label': 'Pains at once', onchange: (e) => C.set({ cap: e.target.value === 'true' }) }, ...opt(h, [{ v: false, t: 'Pains add up (our default)' }, { v: true, t: 'Never more than the time lived' }], ST.cap));
      return { kids: [sel], sync() { sel.value = String(ST.cap); return ST.cap ? 'When the time runs out, the mildest pain goes first (our own rule).' : 'Two pains at the same time are both counted.'; } };
    },
    levels(h) {
      const b = LV.map((n, i) => h('button', { type: 'button', class: 'lvtog', style: '--c: var(--pi' + (i + 1) + ')', onclick: () => { const l = ST.levels.slice(); l[i] = !l[i]; if (l.some(Boolean)) C.set({ levels: l }); } }, n));
      return { kids: [h('div', { class: 'lvrow' }, ...b)], sync() { b.forEach((x, i) => x.setAttribute('aria-pressed', String(ST.levels[i]))); return ST.levels.every(Boolean) ? 'All four count (our default).' : 'Counted: ' + LV.filter((_, i) => ST.levels[i]).join(', ').toLowerCase() + '.'; } };
    },
    sent(h) { return share(h, 'sent', 'Chance of sentience', 'sentience', C.NAMES.sent.map(([v, t]) => ({ v, t: t + (v === DEF.sent ? ' (our default)' : '') }))); },
    welf(h) { return share(h, 'welf', 'Welfare range', 'welfareRange', C.NAMES.welf.map(([v, t]) => ({ v, t: t + (v === DEF.welf ? ' (our default)' : '') }))); },
    /* sliders whose shares always add up to 100%: moving one rescales the others in proportion; a locked one stays put */
    mix(h) {
      const box = h('div', { class: 'mixbox' }), syncs = []; let n = 0;
      const group = (g) => {
        const lock = g.rows.map(() => false), now = () => (ST.mix[g.id] || g.rows.map((r) => r.share)).slice();
        const put = (v) => { const m = Object.assign({}, ST.mix); if (v.every((x, i) => Math.abs(x - g.rows[i].share) < 1e-9)) delete m[g.id]; else m[g.id] = v; C.set({ mix: m }); };
        const move = (i, x) => {
          const v = now(), held = v.reduce((a, b, j) => (j !== i && lock[j] ? a + b : a), 0), free = v.map((_, j) => j !== i && !lock[j]), room = 1 - held, k = free.filter(Boolean).length, sum = v.reduce((a, b, j) => (free[j] ? a + b : a), 0);
          x = k ? Math.min(room, Math.max(0, x)) : room; v.forEach((y, j) => { if (free[j]) v[j] = sum > 0 ? y / sum * (room - x) : (room - x) / k; }); v[i] = x; put(v);
        };
        const L = g.rows.map((r, i) => { const s = h('input', { type: 'range', min: '0', max: '100', step: '0.1', class: 'slider', 'aria-label': r.name, oninput: (e) => move(i, parseFloat(e.target.value) / 100) }), p = h('span', { class: 'pct' }), c = h('span', { class: 'cnt' });
          const b = h('button', { class: 'lockbtn', type: 'button', 'aria-label': 'Lock ' + r.name, onclick: () => { lock[i] = !lock[i]; sync(); } }); return { s, p, c, b, el: h('div', { class: 'sl' }, b, h('span', { class: 'nm' }, r.name), s, p, c) }; });
        const back = h('button', { type: 'button', class: 'linkbtn', onclick: () => { lock.fill(false); put(g.rows.map((r) => r.share)); } }, 'Back to our estimate');
        const sync = () => { const v = now(); back.hidden = !ST.mix[g.id]; L.forEach((l, i) => { if (document.activeElement !== l.s || Math.abs(l.s.value / 100 - v[i]) > 0.002) l.s.value = String(Math.round(v[i] * 1000) / 10); l.s.disabled = lock[i]; l.p.textContent = window.showNum(v[i] * 100, 3) + '%'; l.c.textContent = big(g.total * v[i]);
          l.b.textContent = lock[i] ? '\u{1F512}' : '\u{1F513}'; l.b.setAttribute('aria-pressed', String(lock[i])); l.b.title = lock[i] ? 'Locked: this share stays put when you move the others. Click to unlock.' : 'Click to lock this share.'; }); };
        syncs.push(sync); const el = h('div', { class: 'slgroup' }, h('div', { class: 'switchrow' }, h('b', {}, g.title), back), ...L.map((l) => l.el));
        return g.minor ? h('details', { class: 'more' }, h('summary', {}, g.minor), el) : el;
      };
      return { kids: [box], sync() { if (n !== mixes) { n = mixes; syncs.length = 0; box.replaceChildren(...MIX.map(group)); } syncs.forEach((f) => f()); return ''; } };
    },
    /* one value per species */
    species(h) {
      const box = h('div', {}), syncs = []; let done = false;
      const part = (key, field, label) => h('div', { class: 'spgroup' }, h('b', {}, label), ...window.ANIMALS.map((a) => C.oneSpecies(h, key, field, a, syncs)));
      return { kids: [box], sync() { if (!window.ANIMALS.totals()) return ''; if (!done) { done = true; box.replaceChildren(part('sent', 'sentience', 'Chance of sentience'), part('welf', 'welfareRange', 'Welfare range')); } syncs.forEach((f) => f()); return ''; } };
    },
    rate(h) {
      const sel = h('select', { class: 'switch', 'aria-label': 'SADs per DALY: preset', onchange: (e) => C.set(e.target.value === 'custom' ? { rate: 'custom', rateOwn: CONV.value } : { rate: e.target.value }) });
      const n = num(h, 'SADs per DALY', () => (CONV.value ? shown(CONV.value) : ''), (v) => C.set({ rate: 'custom', rateOwn: v }), 0);
      const r = h('input', { type: 'range', min: '0', max: '1000', step: '1', class: 'slider', 'aria-label': 'SADs per DALY (each step along the slider multiplies)', oninput: () => C.set({ rate: 'custom', rateOwn: Math.pow(10, +r.value / 250) }) });
      return { kids: [sel, r, n.el], sync() { if (!RATES.length) return ''; if (!sel.options.length) sel.replaceChildren(...opt(h, [...RATES.map((x) => ({ v: x.id, t: x.label })), { v: 'custom', t: 'My own rate' }], ST.rate)); sel.value = ST.rate; n.sync();
        if (CONV.value && document.activeElement !== r) r.value = String(Math.round(250 * Math.log10(Math.min(10000, Math.max(1, CONV.value))))); return CONV.value ? shown(CONV.value) + ' days of disabling pain, adjusted for what the animal can feel, count as one healthy year lost by a person.' + ((T) => (T && T.fd < 1 ? ' With these pain weights, that is ' + Math.round(CONV.value / T.fd).toLocaleString('en') + ' days of annoying pain, the unit of our totals.' : ''))(window.ANIMALS.totals()) + ((A().painWeightOptions[ST.weights] || {}).rp && ST.rate === matched(ST.weights) ? ' ' + window.RP_NOTE : !AUTO.includes(ST.rate) ? '' : ST.rate === matched(ST.weights) ? ' It follows the pain weights.' : ' Careful: your pain weights and this rate come from different sources.') : ''; } };
    }
  };
  function share(h, key, label, field, list) {
    const sel = h('select', { class: 'switch', 'aria-label': label, onchange: (e) => { const v = e.target.value, o = { [key]: v }; if (v === 'own' && ST[key + 'Own'] == null) o[key + 'Own'] = window.ANIMALS[0].T()[field]; C.set(o); } }, ...opt(h, list, ST[key]));
    const n = num(h, 'From 0 to 1', () => ST[key + 'Own'] == null ? '' : ST[key + 'Own'], (v) => C.set({ [key + 'Own']: v }), 0, 1, '0.01');
    return { kids: [sel, n.el], sync() { sel.value = ST[key]; n.el.hidden = ST[key] !== 'own'; n.sync(); const T = window.ANIMALS.totals(); if (!T) return ''; const by = Object.keys(ST[key + 'By']).length; return 'In use: ' + each(T, (t) => t[field]) + (by ? ', with your own value for ' + ownNames(key) : '') + '.' + (ST[key] === 'own' ? ' Your value has no range.' : ''); } };
  }
  C.control = function (h, key, label) {
    const c = KINDS[key](h), use = h('span', { class: 'inuse' }), el = h('div', { class: 'dctl' }, label ? h('span', { class: 'ak' }, label) : null, ...c.kids, use);
    const sync = () => { const t = c.sync(); if (use.textContent !== t) use.textContent = t; };
    document.addEventListener('choices-changed', sync); document.addEventListener('assumptions-changed', sync); sync();
    return el;
  };
  const ownNames = (key) => window.listNames(window.ANIMALS.filter((a) => ST[key + 'By'][a.id] != null).map((a) => a.label.toLowerCase()));
  /* one line: a species, its value in use, and the way back to the answer given for every animal */
  C.oneSpecies = function (h, key, field, a, syncs) {
    const put = (v) => { const o = Object.assign({}, ST[key + 'By']); if (v == null) delete o[a.id]; else o[a.id] = v; C.set({ [key + 'By']: o }); }, V = a.values()[field], ok = (v) => isFinite(v) && v >= 0 && v <= 1;
    const i = h('input', { type: 'number', class: 'filter', min: '0', max: '1', step: '0.01', 'aria-label': a.label + ', from 0 to 1', oninput: () => { const v = parseFloat(i.value); if (ok(v)) put(v); }, onblur: () => sync(true) });
    const back = h('button', { type: 'button', class: 'linkbtn', 'aria-label': 'Take back the value for ' + a.label.toLowerCase(), onclick: () => put(null) }, 'Take it back');
    const sync = (force) => { const t = a.T(); if (t && (force === true || document.activeElement !== i)) i.value = String(Number(t[field].toPrecision(4))); const mineToo = ST[key + 'By'][a.id] != null; back.hidden = !mineToo; el.classList.toggle('mine', mineToo); };
    const el = h('div', { class: 'sprow' }, h('span', { class: 'spn' }, a.label), i, h('small', {}, 'Rethink Priorities: ' + window.twoDec(V.mean) + (key === 'welf' ? ((b) => (b ? '. Multiplied by the chance of sentience: ' + window.twoDec(b.mean) + ' (' + b.p5 + ' to ' + b.p95 + ')' : ''))(window.CALC.book[a.label]) : ' (' + window.twoDec(V.p05) + ' to ' + window.twoDec(V.p95) + ')')), back);
    syncs.push(sync); return el;
  };
  C.perSpecies = function (h, key, field) {
    const box = h('div', { class: 'spgroup' }), syncs = [], all = () => { if (!window.ANIMALS.totals()) return; if (!box.firstChild) box.replaceChildren(...window.ANIMALS.map((a) => C.oneSpecies(h, key, field, a, syncs))); syncs.forEach((f) => f()); };
    document.addEventListener('choices-changed', all); document.addEventListener('assumptions-changed', all); all(); return box;
  };

  /* keep an element up to date until it leaves the page */
  const follow = (el, fn) => { let seen = false; const on = () => { if (el.isConnected) seen = true; else if (seen) { ['choices-changed', 'assumptions-changed'].forEach((n) => document.removeEventListener(n, on)); return; } fn(); }; ['choices-changed', 'assumptions-changed'].forEach((n) => document.addEventListener(n, on)); fn(); return el; };
  /* the values in use, to read only: one entry per choice, each a link to its question in Agree to disagree. Yours are marked. */
  const USED = {
    weights: ['Pain weights', () => { const o = A().painWeightOptions; return o ? C.bare(o[ST.weights].name) : ''; }],
    sent: ['Chance of sentience', (T) => each(T, (t) => t.sentience)], welf: ['Welfare range', (T) => each(T, (t) => t.welfareRange)],
    rate: ['SADs per DALY', () => { const r = rate(); return r ? shown(r) : ''; }], cap: ['Pains at once', () => (ST.cap ? 'Never more than the time lived' : 'Pains add up')], levels: ['Pain levels counted', () => (ST.levels.every(Boolean) ? 'All four' : LV.filter((_, i) => ST.levels[i]).join(', '))],
    unit: ['Unit', () => (ST.unit ? 'Disabling-pain days' : 'Annoying-pain days')], mix: ['How animals are kept', () => (Object.keys(ST.mix).length ? 'Your shares' : 'Our estimate')]
  };
  C.used = function (h, keys) {
    const E = keys.map((k) => { const v = h('b', {}), a = h('a', { href: '#agree-' + k, class: 'usedv' }, h('span', { class: 'uk' }, USED[k][0]), v, h('span', { class: 'uc' }, 'Change')); return { k, v, a }; }), t = h('p', { class: 'usedt' });
    const sync = () => { const T = window.ANIMALS.totals(); if (!T) return; const M = C.counts(), n = keys.filter((k) => M.includes(k)).length, P = C.presetNow(); t.textContent = n ? 'Values used on this page, ' + n + ' of them ' + (P && !P.changed ? 'from ' + P.name + '\u2019s preset' : 'yours') : 'Values used on this page, all our defaults'; E.forEach((e) => { const x = USED[e.k][1](T); if (e.v.textContent !== x) e.v.textContent = x; e.a.classList.toggle('mine', M.includes(e.k)); }); };
    return follow(h('div', { class: 'used' }, t, h('div', { class: 'usedl' }, ...E.map((e) => e.a))), sync);
  };
  /* the shares in use beside our estimate, to read only (Data tab) */
  C.mixTable = function (h, ids) {
    const tb = h('tbody', {}), G = () => MIX.filter((g) => ids.includes(g.id)), pc = (x) => window.showNum(x * 100, 3) + '%';
    const sync = () => tb.replaceChildren(...G().flatMap((g) => { const v = ST.mix[g.id] || g.rows.map((r) => r.share); return [h('tr', { class: 'grouprow' }, h('td', { colspan: '4' }, h('b', {}, g.title))), ...g.rows.map((r, i) => h('tr', {}, h('td', {}, r.name), h('td', { class: 'num' }, pc(r.share)), h('td', { class: 'num' }, pc(v[i])), h('td', { class: 'num' }, Math.round(g.total * v[i]).toLocaleString('en'))))]; }));
    return follow(h('div', { class: 'pbox final mixbox' }, h('div', { class: 'phead' }, h('b', {}, 'Result: animals in each system'), h('span', { class: 'pnote' }, 'used in stage 6')), h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['', 'Our estimate', 'In use', 'Animals a year'].map((x) => h('th', {}, x)))), tb)), h('p', { class: 'meta' }, 'To try other shares, go to ', h('a', { href: '#agree-mix', class: 'xl' }, 'How are the animals kept?'), ' in Agree to disagree.')), sync);
  };
})();
