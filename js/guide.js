/* GUIDED "AGREE TO DISAGREE" (try-out): one graph, one question at a time in three short chapters, then the full tab. The numbers come from js/guide-sim.js. */
(function () {
  'use strict';
  const full = window.drawAgree, G = window.GUIDE_SIM, KEYS = ['sentS', 'sentC', 'welfS', 'welfC', 'weights', 'rate', 'levels', 'cap', 'hens', 'farm', 'stun'];
  const CHAPTERS = [['What animals feel', ['sentS', 'sentC', 'welfS', 'welfC']], ['How pain counts', ['weights', 'rate', 'levels', 'cap']], ['How chickens live and die', ['hens', 'farm', 'stun']]];
  /* question, one line under it, short label for the table */
  const Q = {
    sentS: ['Can a shrimp feel pain at all?', 'Pain only counts if someone is there to feel it.', 'Shrimp can feel'],
    sentC: ['And a chicken?', 'Same question, for a bird.', 'Chickens can feel'],
    welfS: ['How strongly does a shrimp feel?', 'Its best and worst moments, next to a person\u2019s.', 'Shrimp feel how strongly'],
    welfC: ['How strongly does a chicken feel?', 'Its best and worst moments, next to a person\u2019s.', 'Chickens feel how strongly'],
    weights: ['How much worse is the worst pain?', 'One day of excruciating pain is worth how many days of annoying pain?', 'Worst pain'],
    rate: ['One day of disabling pain costs how much healthy life?', 'The bridge between animal pain and human disease.', 'Healthy days'],
    levels: ['Which pains count?', 'Some would leave the mildest ones out.', 'Pains counted'],
    cap: ['Two pains at once: do both count?', 'A hen can hurt from two causes in the same hour.', 'Pains at once'],
    hens: ['How are laying hens kept?', 'The number of hens stays the same.', 'Hen housing'],
    farm: ['How are meat chickens raised?', 'The number of chickens stays the same.', 'Meat chicken farms'],
    stun: ['How are meat chickens stunned?', 'A short moment, so it moves little.', 'Stunning']
  };
  const OWN = {
    sentS: ['sent', ['Chance, from 0 to 1'], [0.5]], sentC: ['sent', ['Chance, from 0 to 1'], [0.8]], welfS: ['welf', ['Welfare range, 0 to 1'], [0.2]], welfC: ['welf', ['Welfare range, 0 to 1'], [0.5]],
    weights: ['weights', ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], [1, 3, 10, 31]], rate: ['rate', ['Healthy days lost'], [1]],
    hens: ['mix', ['Cage-free %', 'Bare cages %', 'Furnished cages %'], [40, 50, 10]], farm: ['mix', ['Conventional %', 'Better farms %'], [80, 20]],
    stun: ['mix', ['Water bath %', 'Stun-kill %', 'Low damage %', 'Gas, good %', 'Gas, bad %'], [0, 40, 30, 30, 0]]
  };
  const ROWS = [['chickens', 'Chickens', 'var(--sp-chickens)'], ['shrimp', 'Shrimp', 'var(--sp-shrimp)'], ['both', 'Both together', 'var(--sp-all)'], ['rabbits', 'Rabbits (experimental, not added)', 'var(--muted)']];
  /* one axis for everything: a slot for "nothing", then a log scale in multiples of all human disease and injury */
  const LO = -4, HI = 3, Z = 6, X = (v) => (v < 1e-4 ? Z / 2 : Z + (100 - Z) * Math.min(1, (Math.log10(v) - LO) / (HI - LO)));
  const TICKS = [[0, 'none'], [1e-3, '1/1,000'], [1e-2, '1/100'], [0.1, '1/10'], [1, 'people'], [10, '10\u00d7'], [100, '100\u00d7'], [1000, '1,000\u00d7']];
  const times = (v) => (v < 1e-4 ? 'nothing' : v >= 10 ? Math.round(v).toLocaleString('en') + '\u00d7' : v >= 1 ? v.toFixed(1) + '\u00d7' : Number((v * 100).toPrecision(2)) + '%');
  const NB = 60, bins = (d) => { const a = new Array(NB + 1).fill(0); d.forEach((v) => { if (v < 1e-4) a[0]++; else a[1 + Math.min(NB - 1, Math.floor((Math.log10(v) - LO) / (HI - LO) * NB))]++; }); return a; };

  window.drawAgree = function (S, root) {
    const { h } = S, C = window.CHOICES, ans = {}; let step = 0, pick = null, hover = null, mode = 'guide', fullBox = null, ready = false, lastMix = '';
    const graph = h('div', { class: 'gd-graph' }), ask = h('div', { class: 'gd-ask' }), after = h('div', {}), holds = h('div', { class: 'gd-holds' }), foot = h('div', { class: 'gd-foot' }), table = h('div', {});
    root.replaceChildren(h('h2', {}, 'Agree to disagree'), h('p', { class: 'lead' }, 'How much do farmed animals suffer, next to people? Make the judgements one at a time and watch.'), h('div', { class: 'gd' }, graph, ask, foot, holds, after));

    /* ---------- the graph: built once, then only moved, so that changes glide ---------- */
    const P = {};
    const build = () => {
      const grid = () => TICKS.map(([v]) => h('i', { class: 'gd-grid' + (v === 1 ? ' one' : ''), style: 'left:' + X(v) + '%' }));
      const marks = () => ({ line: h('i', { class: 'gd-line' }), bar: h('i', { class: 'gd-bar' }), dot: h('i', { class: 'gd-dot' }), gbar: h('i', { class: 'gd-bar ghost' }), gdot: h('i', { class: 'gd-dot ghost' }) });
      P.big = h('b', { class: 'gd-big' }); P.what = h('span', { class: 'gd-what' }); P.runs = h('p', { class: 'gd-runs' });
      P.rows = {};
      const rows = ROWS.map(([id, name, color]) => { const m = marks(), val = h('span', {}), next = h('small', {}); P.rows[id] = Object.assign(m, { val, next });
        return h('div', { class: 'gd-row gd-' + id, style: '--c:' + color }, h('span', { class: 'gd-name' }, name), h('span', { class: 'gd-track' }, ...grid(), m.line, m.bar, m.gbar, m.dot, m.gdot), h('span', { class: 'gd-val' }, val, next)); });
      const cols = (cls) => Array.from({ length: NB + 1 }, (_, i) => h('i', { class: cls, style: 'left:' + (i ? Z + (100 - Z) * (i - 1) / NB : 0) + '%;width:' + (i ? (100 - Z) / NB : Z) + '%' }));
      P.cols = cols('gd-col'); P.gcols = cols('gd-col ghost'); P.nothing = h('span', { class: 'gd-val' });
      const people = h('div', { class: 'gd-row gd-people' }, h('span', { class: 'gd-name' }, 'People, all disease and injury'), h('span', { class: 'gd-track' }, ...grid(), h('i', { class: 'gd-dot', style: 'left:' + X(1) + '%;--c:var(--sp-people)' })), h('span', { class: 'gd-val' }, '1\u00d7'));
      graph.replaceChildren(h('div', { class: 'gd-head', 'aria-live': 'polite' }, P.big, P.what), P.runs,
        h('div', { class: 'gd-row gd-dens' }, h('span', { class: 'gd-name' }, '10,000 simulations, both together'), h('span', { class: 'gd-track', role: 'img', 'aria-label': 'Where the 10,000 simulations of chickens and shrimp together land' }, ...grid(), ...P.cols, ...P.gcols), P.nothing),
        people, ...rows.slice(0, 3),
        h('div', { class: 'gd-row gd-axis' }, h('span', {}), h('span', { class: 'gd-track' }, ...TICKS.map(([v, t]) => h('span', { class: 'gd-tick' + (v === 1 ? ' one' : '') + (v === 1e-2 || v === 100 || v === 1000 ? ' minor' : ''), style: 'left:' + X(v) + '%' }, t))), h('span', {})),
        rows[3]);
      foot.replaceChildren(h('details', { class: 'more' }, h('summary', {}, 'View the graph as a table'), table),
        h('details', { class: 'more' }, h('summary', {}, 'How to read this graph'),
          h('p', {}, 'The hills show where the simulations land: the taller, the more of them. Thick bar: 90 of 100 simulations. Thin line: up to 99 of 100. Dot: the middle simulation, or the main estimate once every question is answered. Each step to the right is ten times more. The dashed marks show the answer you are trying.'),
          h('p', {}, h('b', {}, 'For a question you have not answered, each simulation picks one of the offered answers at random, all equally likely. '), 'That rule is our own judgement, not a finding, and answers marked \u201cWhat if\u201d are imagined changes, so they are left out until you pick one. A different list of answers would give a different starting range. The time animals spend in pain and their numbers also vary from one simulation to the next.'),
          h('p', {}, 'No yearly total yet, so not on the graph: pigs, cattle, sheep, salmon, trout, carp, crabs, silkworms, black soldier fly larvae, octopuses. Their suffering would add to this.')));
    };
    const asTable = (sum, mid) => h('table', {}, h('thead', {}, h('tr', {}, ...['As a multiple of all human disease and injury', 'Low (5 of 100 below)', 'Middle, or main estimate', 'High (5 of 100 above)'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, ...ROWS.map(([id, name]) => h('tr', {}, h('th', { scope: 'row' }, name), h('td', {}, times(sum[id].p5)), h('td', {}, times(mid ? mid[id] : sum[id].p50)), h('td', {}, times(sum[id].p95))))));

    /* the answers in use once the reader is in the full tab: read from the shared choices */
    const fromChoices = () => {
      const ST = C.state, A = window.ASSUMPTIONS, val = { C: window.ANIMALS[0], S: window.ANIMALS[1] }, out = {};
      const one = (v) => ({ c: v, chickens: v, p05: v, p50: v, p95: v });
      ['C', 'S'].forEach((x) => [['sent', 'sentience', 's', 'rp-mean'], ['welf', 'welfareRange', 'r', 'mean']].forEach(([k, field, prop, def]) => {
        const id = val[x].id, typed = ST[k + 'By'][id] != null || ST[k] !== def;
        out[k + x] = typed ? { [prop]: one(val[x].T()[field]) } : G.options(k + x, {})[0];
      }));
      const w = A.painWeightOptions[ST.weights].w, known = G.options('weights', {}).find((o) => o.index === ST.weights);
      return Object.assign(out, { rabW: ST.welf === 'own' ? ST.welfOwn : null, rabS: ST.sent === 'own' ? ST.sentOwn : null, weights: { w: w.map((x) => x / w[2]), survey: !!(known && known.survey) }, rate: { k: C.rate() }, levels: { lv: ST.levels.map(Number) }, cap: { cap: !!ST.cap },
        hens: { shares: ST.mix.hens || null }, farm: { shares: ST.mix.farm || null }, stun: { shares: ST.mix.stun || null } });
    };

    /* ---------- WHAT HOLDS: which findings stay true whatever is answered. Main estimate only, for every combination of the offered answers ---------- */
    const FINDINGS = [
      ['Chickens or shrimp suffer at all', (c, s) => c + s > 1e-9],
      ['Chickens suffer more than shrimp', (c, s) => c > s],
      ['Together: more than a tenth of all people\u2019s', (c, s) => c + s > 0.1],
      ['Together: more than all people', (c, s) => c + s > 1],
      ['Chickens alone: more than all people', (c) => c > 1],
      ['Shrimp alone: more than all people', (c, s) => s > 1]];
    /* the healthy-days answer must come from the same source as the pain weights, so it may have to change with them */
    const paired = (a, key, o) => { const n = Object.assign({}, a, { [key]: o }); if (key === 'weights' && !!a.weights.survey !== !!o.survey) { const R = G.options('rate', n); n.rate = R.find((x) => x.def) || R[0]; } return n; };
    let EVERY = null;
    const every = () => {
      if (EVERY) return EVERY;
      const n = FINDINGS.map(() => 0), some = FINDINGS.map(() => true), tests = FINDINGS.map((f) => f[1]);
      const total = G.all((c, s) => { for (let i = 0; i < tests.length; i++) { if (tests[i](c, s)) n[i]++; else if (c + s > 0) some[i] = false; } });
      return (EVERY = { n, some, total });
    };
    function whatHolds(now, D) {
      const E = every(), mine = G.central(now);
      const sims = (test) => { let k = 0; for (let i = 0; i < D.chickens.length; i++) if (test(D.chickens[i], D.shrimp[i])) k++; const p = 100 * k / D.chickens.length; return p > 0 && p < 1 ? 'under 1' : p < 100 && p > 99 ? 'over 99' : String(Math.round(p)); };
      const rows = FINDINGS.map(([name, test], i) => {
        const yes = test(mine.chickens, mine.shrimp), n = E.n[i], always = n === E.total;
        const flips = KEYS.map((k) => { const names = G.options(k, now).filter((o) => { const m = G.central(paired(now, k, o)); return test(m.chickens, m.shrimp) !== yes; }).map((o) => '\u201c' + o.name + '\u201d'); return names.length ? h('li', {}, h('b', {}, Q[k][2] + ': '), names.join(' or ')) : null; }).filter(Boolean);
        const often = always ? 'Every answer' : E.some[i] ? 'Every answer where someone can feel' : n ? Math.max(1, Math.min(99, Math.round(100 * n / E.total))) + ' of 100 combinations' : 'Never';
        return h('tr', {}, h('th', { scope: 'row' }, name), h('td', { class: 'gd-sim' }, h('span', { class: yes ? 'yes' : '' }, 'Holds in ' + sims(test) + ' of 100 simulations'), h('span', { class: 'gd-thin', 'aria-hidden': 'true' }, h('i', { style: 'width:' + (parseFloat(sims(test).replace(/\D/g, '')) || 0) + '%' })), h('small', {}, 'Main estimate: ' + (yes ? 'true' : 'not true'))), h('td', { 'data-l': 'Over all answers' }, often),
          h('td', { 'data-l': 'One change flips it' }, flips.length ? h('details', {}, h('summary', {}, flips.length === 1 ? '1 question' : flips.length + ' questions'), h('ul', {}, ...flips)) : 'No single answer'));
      });
      const open = [...holds.querySelectorAll('details')].map((d) => d.open);
      holds.replaceChildren(h('h3', {}, 'What holds'), h('p', { class: 'meta' }, E.total.toLocaleString('en') + ' combinations of the offered answers, each counted once: that column is not a probability. The main estimate uses published averages, which a few very high values pull up, so it can be true where most simulations are not.'),
        h('table', {}, h('thead', {}, h('tr', {}, ...['Finding', 'With your answers', 'Over all answers', 'One change flips it'].map((t) => h('th', { scope: 'col' }, t)))), h('tbody', {}, ...rows)));
      holds.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    }

    /* ---------- moving the graph ---------- */
    const put = (el, left, width) => { el.style.left = left + '%'; if (width != null) el.style.width = width + '%'; };
    function paint() {
      if (!ready) return;
      const now = mode === 'full' ? fromChoices() : ans, D = G.run(now), mid = G.central(now), key = KEYS[step];
      const tryOne = mode === 'guide' ? hover || pick : null;
      const trial = tryOne ? Object.assign({}, ans, { [key]: tryOne }, key === 'weights' ? { rate: undefined } : {}) : null;
      const pre = trial && G.run(trial), preMid = trial && G.central(trial);
      const sum = {}, psum = {}; ROWS.forEach(([id]) => { sum[id] = G.sum(D[id]); if (pre) psum[id] = G.sum(pre[id]); });
      const words = (s, m) => (m != null ? times(m) : s.p5 === s.p95 ? times(s.p5) : times(s.p5) + ' to ' + times(s.p95));
      ROWS.forEach(([id]) => {
        const r = P.rows[id], s = sum[id], m = mid ? mid[id] : s.p50;
        put(r.line, X(s.p95), X(s.p99) - X(s.p95)); put(r.bar, X(s.p5), Math.max(0.6, X(s.p95) - X(s.p5))); put(r.dot, X(m));
        r.gbar.style.opacity = r.gdot.style.opacity = pre ? 1 : 0;
        const g = pre ? psum[id] : s, gm = pre ? (preMid ? preMid[id] : g.p50) : m;
        put(r.gbar, X(g.p5), Math.max(0.6, X(g.p95) - X(g.p5))); put(r.gdot, X(gm));
        r.val.textContent = words(s, mid && mid[id]); r.next.textContent = pre ? '\u2192 ' + words(psum[id], preMid && preMid[id]) : '';
      });
      const a = bins(D.both), b = pre ? bins(pre.both) : null, top = Math.max(1, ...a.slice(1), ...(b ? b.slice(1) : []));
      const tall = (c) => Math.min(100, 100 * c / top) + '%';
      P.cols.forEach((el, i) => { el.style.height = tall(a[i]); }); P.gcols.forEach((el, i) => { el.style.height = b ? tall(b[i]) : '0%'; });
      P.nothing.textContent = a[0] ? Math.round(a[0] / 100) + '% nothing' : '';
      const s = pre ? psum.both : sum.both, m = pre ? preMid && preMid.both : mid && mid.both, none = m != null ? m < 1e-4 : s.p95 < 1e-4;
      P.big.textContent = none ? 'Nothing' : m != null ? times(m) : times(s.p5) + ' to ' + times(s.p95);
      P.what.textContent = (tryOne ? 'if you choose this: ' : '') + (none ? 'no suffering to count' : 'chickens and shrimp, ' + (m != null && m >= 1 ? 'as much as all human disease and injury' : 'of all human disease and injury'));
      P.runs.textContent = 'More than people in ' + Math.round(s.more * 100) + ' of 100 simulations.' + (mode === 'guide' && KEYS.some((k) => !ans[k]) ? ' Unanswered questions: each simulation picks an offered answer at random (our own rule).' : '');
      const nowLine = ask.querySelector('.gd-now'); if (nowLine) nowLine.textContent = tryOne ? 'With this answer: ' + words(psum.both, preMid && preMid.both) : '';
      table.replaceChildren(asTable(pre ? psum : sum, pre ? preMid : mid));
      if (mode === 'full') whatHolds(now, D); else holds.replaceChildren();
    }

    /* ---------- the questions ---------- */
    const chapterOf = (key) => CHAPTERS.findIndex((c) => c[1].includes(key));
    const nav = () => h('div', { class: 'gd-nav' }, ...CHAPTERS.map(([name, keys], i) => h('button', { type: 'button', class: 'gd-chap' + (i === chapterOf(KEYS[step]) ? ' on' : ''), onclick: () => go(KEYS.indexOf(keys.find((k) => !ans[k]) || keys[0])) },
      h('span', {}, name), h('span', { class: 'gd-pips', 'aria-label': keys.filter((k) => ans[k]).length + ' of ' + keys.length + ' answered' }, ...keys.map((k) => h('i', { class: (ans[k] ? 'done' : '') + (k === KEYS[step] ? ' here' : '') }))))));
    function question() {
      if (mode === 'full') { ask.replaceChildren(h('button', { type: 'button', class: 'btn', onclick: restart }, 'Start the questions again')); return; }
      const key = KEYS[step], list = G.options(key, ans), [title, text] = Q[key], last = KEYS.every((k) => k === key || ans[k]);
      const confirm = h('button', { type: 'button', class: 'btn', onclick: next }, last ? 'Confirm and see my result' : 'Confirm');
      const own = OWN[key] ? ownBox(key) : h('div', {});
      const card = (o, input, name, sub, tag) => h('label', { class: 'gd-opt', 'data-id': o, }, input, h('span', { class: 'on' }, name), h('span', { class: 'ois' }, sub), tag ? h('span', { class: 'gd-def' }, 'our answer') : null);
      const cards = list.map((o) => {
        const input = h('input', { type: 'radio', name: 'gd-q', checked: pick && pick.id === o.id ? 'checked' : null, onchange: () => { pick = o; own.hidden = true; mark(); }, onfocus: () => { hover = o; paint(); }, onkeydown: (e) => { if (e.key === 'Enter') { pick = o; next(); } } });
        const el = card(o.id, input, o.name, o.sub, o.def);
        el.addEventListener('mouseenter', () => { hover = o; paint(); }); el.addEventListener('mouseleave', () => { hover = null; paint(); });
        return el;
      });
      if (OWN[key]) cards.push(card('own', h('input', { type: 'radio', name: 'gd-q', checked: pick && pick.id === 'own' ? 'checked' : null, onchange: () => { own.hidden = false; own.read(); mark(); } }), 'My own number', 'Type it below.'));
      function mark() { ask.querySelectorAll('.gd-opt').forEach((e) => e.classList.toggle('sel', !!pick && e.dataset.id === pick.id)); confirm.disabled = !pick; hover = null; paint(); }
      own.hidden = !(pick && pick.id === 'own');
      own.on = (o) => { pick = o; mark(); };
      ask.replaceChildren(nav(), h('h3', {}, title), h('p', { class: 'gd-sub' }, text),
        h('div', { class: 'gd-cards', role: 'radiogroup', 'aria-label': title }, ...cards), own, h('p', { class: 'gd-now' }),
        h('div', { class: 'gd-btns' }, step ? h('button', { type: 'button', class: 'linkbtn', onclick: () => go(step - 1) }, 'Back') : null, confirm, h('button', { type: 'button', class: 'linkbtn', onclick: finish }, 'See my result now, with our answers for the rest')),
        h('p', { class: 'meta' }, 'Point at an answer, or tap it, to try it. Nothing is kept until you confirm.'));
      mark();
    }
    function ownBox(key) {
      const [kind, labels, start] = OWN[key], box = h('div', { class: 'gd-own' });
      const inputs = labels.map((l, i) => h('input', { type: 'number', class: 'filter', min: '0', step: 'any', value: String(start[i]), 'aria-label': l, oninput: () => box.read() }));
      box.append(...labels.map((l, i) => h('label', {}, l + ' ', inputs[i])), kind === 'weights' ? h('span', { class: 'meta' }, 'How many days of annoying pain is one day at each level worth?') : '', kind === 'mix' ? h('span', { class: 'meta' }, 'Shares are scaled to add up to 100%.') : '');
      box.read = () => {
        const v = inputs.map((x) => parseFloat(x.value)), unit = kind === 'sent' || kind === 'welf';
        const ok = v.every((x) => isFinite(x) && x >= 0 && (!unit || x <= 1)) && (kind === 'mix' ? v.some((x) => x > 0) : unit || v.every((x) => x > 0));
        pick = null; box.on && box.on(ok ? G.own[kind](kind === 'weights' || kind === 'mix' ? v : v[0]) : null);
      };
      return box;
    }
    const top = () => graph.parentNode.scrollIntoView({ block: 'start' });
    function go(i) { step = i; pick = ans[KEYS[step]] || null; hover = null; question(); paint(); }
    function next() {
      if (!pick) return; const key = KEYS[step]; ans[key] = pick;
      if (key === 'weights' && ans.rate && ans.rate.id !== 'own' && !G.options('rate', ans).includes(ans.rate)) delete ans.rate;
      const after1 = KEYS.findIndex((k, i) => i > step && !ans[k]), any = after1 >= 0 ? after1 : KEYS.findIndex((k) => !ans[k]);
      if (any < 0) return finish();
      go(any); ask.querySelector('input').focus({ preventScroll: true }); top();
    }
    function restart() { C.reset(); KEYS.forEach((k) => delete ans[k]); mode = 'guide'; after.hidden = true; graph.parentNode.classList.remove('open'); go(0); window.scrollTo(0, 0); }
    const showFull = () => {
      mode = 'full'; pick = hover = null; graph.parentNode.classList.add('open'); after.hidden = false;
      if (!fullBox) { fullBox = h('div', { class: 'gd-full' }); after.replaceChildren(h('h3', {}, 'Change any answer'), h('p', { class: 'meta' }, 'Everything is open now. The graph above follows what you change.'), fullBox); full(S, fullBox); }
      if (ready) { question(); paint(); }
    };
    const untouched = () => mode === 'guide' && !KEYS.some((k) => ans[k]);
    /* a link to one question (#agree-sent) opens the full list first */
    if (!window.askAgree.guided) { const ask0 = window.askAgree; window.askAgree = (key) => { showFull(); ask0(key); }; window.askAgree.guided = true; }
    /* unanswered questions take our answer (the healthy days must match the pain weights) */
    function finish() {
      const a = Object.assign({}, ans);
      KEYS.forEach((k) => { if (!a[k]) { const L = G.options(k, a); a[k] = L.find((o) => o.def) || L[0]; } });
      G.apply(a); showFull(); window.scrollTo(0, 0);
    }

    let due = false;
    const later = () => { if (ready && untouched() && C.mine().length) return showFull(); if (mode !== 'full' || due) return; due = true; setTimeout(() => { due = false; if (!root.closest('[hidden]')) paint(); }, 60); };
    ['choices-changed', 'assumptions-changed'].forEach((n) => document.addEventListener(n, later));
    ask.append(h('p', { class: 'meta' }, 'Working out the totals from the raw files\u2026'));
    window.CHOICES.start(S.load);
    G.start(S.load).catch(() => null).then(function wait() {
      if (!window.ANIMALS.totals() || !C.human() || !C.rate() || !G.options('sentS', {})) return void setTimeout(wait, 200);
      ready = true; build(); if (mode === 'full' || C.mine().length) showFull(); else { question(); paint(); }
    });
  };
})();
