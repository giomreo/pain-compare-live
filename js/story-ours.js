/* =====================================================================
   RESULTS > THE BIG PICTURE, and the end of the Story page. Draws js/our-story-content.js.
   1. The opening animation above it lives in js/intro-sky.js.
   2. The article: numbered sections that fade in as you scroll, an animated formula, and findings computed LIVE at our default assumptions
      (never from the choices made in Agree to disagree or the Dashboard).
   To add an animal: add it to defaultResults() below (same shape) and mark it built in our-story-content.js.
   ===================================================================== */
(function () {
  'use strict';
  const fmt = (x, sig) => { if (x === 0) return '0'; const a = Math.abs(x); if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(sig - 1).split('e'); return m + 'e' + String(Number(e)); } return Number(x.toPrecision(sig)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false }); };
  const big = (x) => { const a = Math.abs(x); if (a >= 1e12) return window.wordNum(x, 3); if (a >= 1e9) return Number((x / 1e9).toPrecision(3)) + ' billion'; if (a >= 1e6) return Number((x / 1e6).toPrecision(3)) + ' million'; return Math.round(x).toLocaleString('en'); };
  const pct = (x) => (x >= 10 ? Math.round(x) : Number(x.toPrecision(2))) + '%';
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LVN = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];

  /* ---------- results at OUR DEFAULTS (first weights option, annoying-pain days; Rethink Priorities book means; first SADs-per-DALY row) ---------- */
  let HUM = null, CONV = null, loading = false;
  function loadStatic(load) {
    if (loading) return; loading = true;
    Promise.all([load('data/own/sads-per-daly-conversion.csv'), load('data/ihme/gbd-2023-global-dalys.csv'), window.lifeLengths(load).catch(() => null)]).then(([c, g]) => {
      const [ch, ...cb] = c, ci = (n) => ch.indexOf(n); CONV = parseFloat(cb[0][ci('sads_per_daly')]);
      const [gh, ...gb] = g, gi = (n) => gh.indexOf(n), a = gb.find((r) => r[gi('cause')] === 'All causes');
      HUM = { dalys: parseFloat(a[gi('dalys')]), lo: parseFloat(a[gi('dalys_lower_95')]), hi: parseFloat(a[gi('dalys_upper_95')]), causes: gb.filter((r) => r !== a).map((r) => ({ cause: r[gi('cause')], v: +r[gi('dalys')], lo: +r[gi('dalys_lower_95')], hi: +r[gi('dalys_upper_95')] })) };
      document.dispatchEvent(new Event('ourstory-ready'));
    }).catch(() => { loading = false; });
  }
  let CACHE = null;   // the defaults never change while the page is open, so the calculation runs once
  function defaultResults() {
    if (CACHE) return CACHE;
    const A = window.ASSUMPTIONS || {}, opts = A.painWeightOptions, PV = window.CHICKEN_PICK_VALUES;
    if (!opts || !PV || !PV.sentience || !PV.welfareRange || !window.CHICKEN_COUNTS || !window.PAIN_DAYS || !HUM || !CONV || !window.SHRIMP || !window.SHRIMP.ready || !window.ANIMALS.every((a) => a.T())) return null;
    const raw = opts[0].w, w = raw.map((x) => x / raw[0]), fd = 1 / w[2];   // annoying-pain days; fd converts to disabling-pain days for DALYs
    const rp = (v) => ({ chickens: v.mean, p05: v.p05, p50: v.median, p95: v.p95 });
    const p = { w, sA: rp(PV.sentience.rp), rA: rp(PV.welfareRange.rp), C: window.CHICKEN_COUNTS_DEFAULT || window.CHICKEN_COUNTS, PD: window.PAIN_DAYS };
    if (!window.CALC.ready(p)) return null;
    const R = window.CALC.compute(p), r = R.r, s = R.s;
    const levels = [0, 1, 2, 3].map((l) => R.rows.reduce((t, x) => t + x.n * x.d[l] * r * s, 0));
    const chickens = { id: 'chickens', label: 'Chickens', total: R.total, p5: R.sim.p5, p95: R.sim.p95, dalys: R.total * fd / CONV, dp5: R.sim.p5 * fd / CONV, dp95: R.sim.p95 * fd / CONV, levels, rows: R.rows, draws: R.tot, one: R.tot, lev: R.lev[R.lev.length - 1] };
    /* shrimp: same defaults (first weights option, Rethink Priorities book means), RP's days in pain, and the number of shrimp of step S2.2 */
    const SH = window.SHRIMP, sv = SH.PV, one = (x) => ({ c: x.mean, p05: x.p05, p50: x.median, p95: x.p95 });
    const RS = SH.compute({ wEff: w, sA: one(sv.sentience), rA: one(sv.welfareRange) });
    const shrimp = { id: 'shrimp', label: 'Shrimp', total: RS.total, p5: RS.sim.p5, p95: RS.sim.p95, dalys: RS.total * fd / CONV, dp5: RS.sim.p5 * fd / CONV, dp95: RS.sim.p95 * fd / CONV, levels: RS.central, rows: [{ g: 'Penaeid shrimp', s: 'all farming systems', total: RS.total }], draws: RS.tot, one: RS.one, lev: RS.lev };
    /* the animals added up draw by draw, so the range is the range of the sum */
    const sum = new Float64Array(R.tot.length); for (let i = 0; i < sum.length; i++) sum[i] = R.tot[i] + RS.tot[i];
    const cp5 = window.CALC.pct(sum, 0.05), cp95 = window.CALC.pct(sum, 0.95), ct = R.total + RS.total;
    const combined = { total: ct, p5: cp5, p95: cp95, dalys: ct * fd / CONV, dp5: cp5 * fd / CONV, dp95: cp95 * fd / CONV, dp50: window.CALC.pct(sum, 0.5) * fd / CONV, draws: sum };
    /* one average life: the total shared between the animals (an entry for slaughter brings pain, not extra animals); s and r: chance of sentience and welfare range */
    [[chickens, r, s], [shrimp, RS.r, RS.s]].forEach(([x, wr, se]) => { const a = window.ANIMALS.find((y) => y.id === x.id), L = a.lives(true).filter((l) => !l.part); x.a = a; x.rs = wr * se; x.n = L.reduce((t, l) => t + l.n, 0); x.per = x.total / x.n; x.life = window.ANIMALS.lifeDays(a, true); x.year = x.life ? x.per / x.life * 365 : null; x.welfare = wr; x.sentience = se; });
    /* hens and meat chickens apart: what one goes through in its life, and per year lived (finding C) */
    const kind = (g, l) => { const X = R.rows.filter((x) => g.test(x.g)), n = X.filter((x) => !/slaughter/i.test(x.g)).reduce((t, x) => t + x.n, 0), per = X.reduce((t, x) => t + x.total, 0) / n, days = chickens.a.life({ group: l, name: '', short: '' }); return { per, year: days ? per / days * 365 : null }; };
    chickens.kinds = chickens.year ? { hen: kind(/^Laying/, 'hens'), meat: kind(/^Broilers/, 'meat') } : null;
    /* the confidence of a finding: in how many of 100 simulations it holds. test(i) says whether it holds in simulation i. DALYs of one draw: draw x k */
    const DN = sum.length, often = (test) => { let t = 0; for (let i = 0; i < DN; i++) if (test(i)) t++; const r = Math.round(t / DN * 100); return r === 100 && t < DN ? 'more than 99 of 100' : r === 0 && t ? 'fewer than 1 of 100' : r + ' of 100'; };
    return (CACHE = { fd, k: fd / CONV, sims: DN, often, species: [chickens, shrimp], combined, humans: HUM, conv: CONV, weights: w, fmt, pct, big });
  }

  window.DEFAULT_RESULTS = defaultResults; window.DEFAULT_START = loadStatic;   // Agree to disagree shows our defaults next to the person's answers

  /* ---------- figures ---------- */
  function figure(h, f) {
    const wrap = h('figure', { class: 'os-fig os-reveal' });
    if (f.type === 'bars') {
      const max = Math.max(...f.rows.map((r) => r.hi || r.v)) * 1.05;
      wrap.append(...f.rows.map((r) => h('div', { class: 'os-bar' }, h('span', { class: 'os-bl' }, r.label),
        h('span', { class: 'os-bt' }, h('i', { class: 'os-bf', style: '--w:' + (r.v / max * 100) + '%; background:' + r.color }),
          r.lo != null ? h('i', { class: 'os-wh', style: 'left:' + (r.lo / max * 100) + '%; width:' + ((r.hi - r.lo) / max * 100) + '%' }) : null),
        h('span', { class: 'os-bv' }, big(r.v)))));
      wrap.append(h('figcaption', {}, f.unit + '. Thin lines: 5th to 95th percentile of the simulation for animals, 95% range for people.'));
    } else if (f.type === 'stack') {
      wrap.append(...f.rows.map((r) => h('div', { class: 'os-bar' }, h('span', { class: 'os-bl' }, r.label),
        h('span', { class: 'os-bt os-stack' }, ...r.parts.map((p, i) => h('i', { class: 'os-bf', style: '--w:' + p + '%; background: var(--pi' + (i + 1) + ')', title: LVN[i] + ': ' + pct(p) })))
        , h('span', { class: 'os-bv' }, ''))));
      wrap.append(h('div', { class: 'os-key' }, ...LVN.map((n, i) => h('span', {}, h('i', { style: 'background: var(--pi' + (i + 1) + ')' }), n))), h('figcaption', {}, 'Share of the total at each pain level, before and after weighting by severity.'));
    } else if (f.type === 'rank') {   // shares of a whole: the grey track is 100%
      wrap.append(...f.rows.map((r) => h('div', { class: 'os-bar' }, h('span', { class: 'os-bl' }, r.label),
        h('span', { class: 'os-bt' }, h('i', { class: 'os-bf', style: '--w:' + r.share + '%; background: var(--accent)' })), h('span', { class: 'os-bv' }, pct(r.share)))));
      wrap.append(h('figcaption', {}, f.caption || 'Share of the total ' + f.unit + ': the three largest groups.'));
    } else if (f.type === 'charts') {   // one or two bar charts of the tool (js/chart.js)
      wrap.append(...f.charts.map((c) => h('div', { class: 'totchart' + (c.wide ? ' wide' : ' norange') }, c.title ? h('h4', {}, c.title) : null, window.barRows(h, c.rows, Object.assign({ range: c.wide ? 'Range' : ' ', words: true }, c)))));
      if (f.caption) wrap.append(h('figcaption', {}, f.caption));
    }
    return wrap;
  }

  /* one line for each thing a finding claims: in how many simulations it holds, with a thin bar and a mark at the middle */
  const holds = (window.holdLines = function (h, c, list) {
    return h('div', { class: 'holds' }, ...list.map((x) => { const said = c.often(x.p); let n = 0; for (let i = 0; i < c.sims; i++) if (x.p(i)) n++;
      return h('p', {}, h('span', {}, 'Holds in ', h('b', {}, said), ' simulations: ' + x.t), h('span', { class: 'hl', 'aria-hidden': 'true' }, h('i', { style: 'width:' + (n / c.sims * 100).toFixed(1) + '%' }), h('s', {}))); }));
  });

  /* ---------- the article ---------- */
  function article(h, root, getCtx) {
    const O = window.OUR_STORY;
    const secs = O.sections.map((s, i) => {
      const num = String(i + 1).padStart(2, '0'), id = 'os-' + s.id;
      const body = s.blocks.map((b) => {
        if (b.type === 'lead') return h('p', { class: 'os-lead os-reveal' }, b.text);
        if (b.type === 'p') return h('p', { class: 'os-reveal' }, b.text, ...(b.link ? [' ', h('a', { href: '#' + b.link.to, class: 'xl' }, b.link.t), '.'] : []));
        if (b.type === 'list') return h('ul', { class: 'os-list os-reveal' }, ...b.items.map((x) => h('li', {}, x)));
        if (b.type === 'byline') return h('p', { class: 'os-byline os-reveal' }, b.text, ' Last updated ' + ((window.PROJECT_LOG && window.PROJECT_LOG.updated) || '') + '.');
        if (b.type === 'h4') return h('h4', { class: 'os-h4 os-reveal' }, b.text);
        if (b.type === 'credits') return h('dl', { class: 'os-credits os-reveal' }, ...b.items.flatMap((x) => [h('dt', {}, x.who), h('dd', {}, x.what)]));
        if (b.type === 'next') return h('ul', { class: 'os-list os-reveal' }, ...b.items.map((x) => h('li', {}, x)));
        if (b.type === 'ways') return h('div', { class: 'ways' }, ...b.items.map((x) => h('a', { href: '#' + x.to }, h('b', {}, x.t), h('span', {}, x.d))));
        if (b.type === 'principles') return h('div', { class: 'os-cards' }, ...b.items.map((x, k) => h('div', { class: 'os-card os-reveal', style: 'transition-delay:' + k * 90 + 'ms' }, h('b', {}, x.t), h('span', {}, x.d))));
        if (b.type === 'formula') { const T = [['Animals', 'how many a year, for each way of raising them'], ['Days in pain', 'per animal, at each of four levels'], ['Pain weight', 'how much worse one level is than another'], ['Welfare range', 'how strongly they can feel, next to a human'], ['Sentience', 'the chance that they feel anything']];
          /* each term travels with the sign after it, so a line never starts or ends with a loose sign */
          return h('div', { class: 'os-formula' }, ...T.map((t, k) => h('div', { class: 'os-unit' }, h('div', { class: 'os-term os-reveal', style: 'transition-delay:' + k * 140 + 'ms' }, h('b', {}, t[0]), h('span', {}, t[1])),
            h('span', { class: 'os-op os-reveal', style: 'transition-delay:' + (k * 140 + 70) + 'ms' }, k === T.length - 1 ? '=' : '\u00d7'))),
            h('div', { class: 'os-unit' }, h('div', { class: 'os-term res os-reveal', style: 'transition-delay:850ms' }, h('b', {}, 'SADs'), h('span', {}, 'suffering-adjusted days a year')))); }
        if (b.type === 'species') return h('div', { class: 'os-species os-reveal' }, ...window.SPECIES.map((sp) => h('span', { class: window.ANIMALS.some((a) => a.id === sp.id) ? 'built' : '' }, sp.label)), h('p', { class: 'os-note' }, 'Filled: counted so far. Outlined: planned.'));
        if (b.type === 'live') return h('div', { class: 'os-live', 'data-live': b.id });   // drawn from the numbers once they are ready (window.OUR_STORY.live)
        if (b.type === 'findings') { const box = h('div', { class: 'os-findings' }); box.id = 'os-findings'; return box; }
        return null;
      });
      const secEl = h('section', { class: 'os-sec', id }, h('div', { class: 'os-num os-reveal' }, num), h('h3', { class: 'os-reveal' }, s.title), ...body);
      return secEl;
    });
    const intro = h('header', { class: 'os-head' }, h('h2', {}, 'How does the suffering of farmed animals compare with human disease and injury?'),
      h('p', { class: 'os-dek' }, 'We count the days farmed animals spend in pain and set them next to the years of healthy life that people lose to disease and injury. It is work in progress, and every assumption is there for you to question.'));
    const foot = h('p', { class: 'os-foot os-reveal' }, 'Who made this tool, whose work it builds on and how it has changed: see ', h('a', { href: '#log', class: 'xl' }, 'Credits'), '.');
    const wrap = h('article', { class: 'os-article' }, intro, ...secs, foot);
    return { wrap, paintFindings() {
      const box = wrap.querySelector('#os-findings'); if (!box) return; const c = getCtx();
      const hero = document.getElementById('bandhero'); if (c && hero && !hero.firstChild) hero.replaceChildren(window.STARS.hero(h, c));
      if (!c) { box.replaceChildren(h('p', { class: 'os-note' }, 'Working out the findings from the raw files\u2026')); return; }
      box.replaceChildren(...O.findings.map((f, i) => { const r = f(c); return h('div', { class: 'os-find os-reveal' }, h('div', { class: 'os-fnum' }, String.fromCharCode(65 + i)), h('div', {}, h('p', { class: 'os-flead' }, r.lead), r.sure ? h('p', { class: 'os-sure' }, h('b', {}, 'Confidence'), ' ', r.sure) : null, h('p', {}, r.body), r.holds ? holds(h, c, r.holds) : null, figure(h, r.figure))); }));
      wrap.querySelectorAll('[data-live]').forEach((e) => e.replaceChildren(...O.live[e.dataset.live](c, h)));
      observe(wrap);
    } };
  }
  let IO = null;
  function observe(root) {
    if (!IO) IO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); IO.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.os-reveal:not(.in):not([data-o])').forEach((e) => { e.setAttribute('data-o', '1'); if (reduced()) e.classList.add('in'); else IO.observe(e); });
  }

  /* the opening of the Story page: the night-sky animation (js/intro-sky.js). After it, one link leads to The big picture (Results). A browser that cannot draw the animation shows only that link. */
  window.drawStoryOpening = function (S, root) {
    const intro = window.drawIntroSky && window.drawIntroSky(S.h);
    const { h } = S;
    /* after the night sky: six questions a visitor may have, each leading to the right place (suggestion 29). The answers are read from the calculation */
    const doors = h('div', { class: 'ways' }), box = h('div', { class: 'start' }, h('h2', {}, 'What do you want to find out?'), doors);
    const fill = () => { const D = defaultResults(), [a, b] = D ? D.species : [];
      const Q = [['results-big', 'Is animal suffering bigger than human disease?', D ? 'With our method, farmed ' + window.listNames(D.species.map((s) => s.label.toLowerCase())) + ' come to ' + D.pct(D.combined.dalys / D.humans.dalys * 100) + ' of it.' : 'The main result, with its range.'],
        ['results-life-chickens', 'Which animals suffer the most?', D ? 'All together, ' + (b.total > a.total ? b : a).label.toLowerCase() + '. One by one, ' + (b.per > a.per ? b : a).label.toLowerCase() + '.' : 'Animal by animal.'],
        ['results-life-chickens', 'What is that like for one animal?', 'See the average chicken, and where its pain comes from.'],
        ['agree', 'What if I see it differently?', 'Answer the questions your way and watch the result move.'],
        ['explainers-follow', 'Can I check your numbers?', 'Open any step of the headline, down to the lines of the original files.'],
        ['log', 'Can I cite or reuse this?', 'Copy the citation, share your assumptions or take the data.']];
      doors.replaceChildren(...Q.map(([to, t, d]) => h('a', { href: '#' + to }, h('b', {}, t), h('span', {}, d))));
      return !!D; };
    fill(); const wait = () => { if (doors.isConnected && !fill()) setTimeout(wait, 600); }; setTimeout(wait, 600);
    root.replaceChildren(...(intro ? [intro.el] : []), box);
    root.classList.add('os-root');
  };
  window.drawStoryOurs = function (S, root) {
    const { h, load } = S;
    loadStatic(load);
    let painted = false;
    const art = article(h, root, defaultResults);
    root.replaceChildren(art.wrap);
    root.classList.add('os-root');
    observe(art.wrap); art.paintFindings();
    const refresh = () => { if (!document.body.contains(art.wrap)) { document.removeEventListener('assumptions-changed', refresh); document.removeEventListener('ourstory-ready', refresh); return; } if (!painted && defaultResults()) { painted = true; art.paintFindings(); } };
    document.addEventListener('assumptions-changed', refresh); document.addEventListener('ourstory-ready', refresh);
  };
})();
