/* =====================================================================
   AGREE TO DISAGREE (#agree): the six questions behind the result, one question at a time. For each: what is asked, the reasons to go one way or the other,
   and every possible answer with the result it would give (the other answers staying as they are). The result stays in view beside the questions.
   The choices are the ones of the whole tool (js/choices.js): what is changed here is changed everywhere, except on The big picture.
   A new animal is picked up from window.ANIMALS.
   ===================================================================== */
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], fmt = (x, s) => window.showNum(x, s);
  const QUESTIONS = [
    { key: 'weights', title: 'How much worse is severe pain than mild pain?',
      text: 'Would you trade one day of excruciating pain for a week of annoying pain? For a year? Your answer decides how much the few worst moments count against the many milder days. Our own choice is the average of seven studies.',
      up: 'People who have known extreme pain may say that no amount of discomfort compares. In a survey of animal advocates, one excruciating day outweighs millions of annoying ones.',
      down: 'Severity is hard to measure and time is not. You may prefer to trust the days, or to not weigh pain at all, as the Welfare Footprint Institute does and as AIM now does for its main results.',
      upT: 'Why you might weigh severe pain more', downT: 'Why you might weigh it less', also: ['levels', 'unit'], more: ['explainers-pain-weights', 'Where these weights come from'] },
    { key: 'cap', title: 'Can an animal have more pain than time?',
      text: 'When an animal has two pains at once, we count both, as our two main sources do. A hen in a conventional cage ends up with about 11,150 hours of pain for about 5,600 waking hours, and an average shrimp with 196 days of pain in a 115-day life. You can instead stop at the time lived. When the time runs out, the mildest pain goes first: this rule is ours, not from a source.',
      up: 'Two pains at once may well be worse than one. A rabbit with no space that also cannot rest suffers both.',
      down: 'A day has only so many hours. When pains overlap, adding them may count the same moments twice.',
      upT: 'Why you might add pains up', downT: 'Why you might stop at the time lived', more: ['data-chickens', 'Where the days of pain come from'] },
    { key: 'sent', title: 'How likely is each animal to feel anything?',
      text: 'Pain only counts if there is someone there to feel it. This is a chance from 0 (certainly not) to 1 (certainly).',
      up: 'Animals that nurse a wound, or give something up to avoid harm, behave as if it hurts. When in doubt, some would rather assume that it does.',
      down: 'A reaction to damage is not proof of a feeling: a reflex can look the same. For shrimp, there also seem to be fewer studies than for birds.',
      upT: 'Why you might go higher', downT: 'Why you might go lower', more: ['explainers-moral-weight', 'What the estimates rest on'] },
    { key: 'welf', title: 'If it feels, how strongly?',
      text: 'The welfare range compares the span between an animal\u2019s best and worst moments with a human\u2019s. At 0.5, its worst moments would be about half as intense as ours.',
      up: 'Pain is an alarm, and an alarm may be just as loud in a simple mind. An animal also cannot tell itself that the pain will pass.',
      down: 'A smaller nervous system may hold a narrower range of feelings. People also suffer from memory, fear of what comes next, and meaning.',
      upT: 'Why you might go higher', downT: 'Why you might go lower', more: ['explainers-moral-weight', 'What the estimates rest on'] },
    { key: 'rate', title: 'How many SADs make one DALY?',
      text: 'This is the bridge between animals and people: how many days of disabling pain in an animal, once adjusted for what it can feel, weigh as much as one healthy year lost by a person? We found no published answer. Ours comes from the same seven studies as our pain weights, and we treat it as a placeholder. If you choose the pain weights of the Dutch health survey, this answer switches to the rate of that survey, so that both come from one source.',
      up: 'A DALY can be a year of life lost, with all that a person would have done with it. You may feel that many days of pain are needed to match that.',
      down: 'In some studies, people rate very severe states as worse than death. If a day of disabling pain costs more than one healthy day, fewer days are needed.',
      upT: 'Why you might ask for more SADs', downT: 'Why you might ask for fewer', more: ['explainers-compared', 'Why 496 is our default'] },
    { key: 'mix', title: 'How are the animals kept?',
      text: 'The same animal suffers more or less depending on the farm. We estimate how many live in each system, and some of these shares are weak. Move them if you know better, or to see what a change would do. The number of animals stays the same.',
      up: 'Cage-free shares come from official figures for some countries, and from one world estimate for the others. We count furnished cages in the EU only.',
      down: 'We found no world figure for meat chickens on reformed farms, so we count none. How chickens are stunned is published for the EU, the US and the UK only; the rest is our guess.',
      upT: 'Laying hens: what we know', downT: 'Meat chickens: what we do not know', more: ['data-chickens', 'How we estimated the shares'] }
  ];

  /* go to one question (#agree-sent), once the page is built. The pain levels and the unit are inside the first question. */
  window.askAgree = function (key) {
    const inside = key === 'levels' || key === 'unit'; let tries = 0;
    const go = () => { const q = document.getElementById('q-' + (inside ? 'weights' : key)); if (!q) { if (tries++ < 60) setTimeout(go, 100); return; } const d = inside && q.querySelector('details'); if (d) d.open = true; (d || q).scrollIntoView({ block: 'start' }); };
    setTimeout(go, 0);
  };
  window.drawAgree = function (S, root) {
    const { h } = S, C = window.CHOICES, ST = C.state, AN = window.ANIMALS;
    /* the share of human disease and injury for one set of answers: main estimate only, the same formula as everywhere else */
    const share = (o) => {
      const H = C.human(), raw = o.w || window.ASSUMPTIONS.painWeightOptions[ST.weights].w; if (!H) return null;
      let t = 0;
      AN.forEach((a) => { const T = a.T(), k = T.sentience * T.welfareRange, by = (key, f, now) => { const v = ST[key + 'By'][a.id]; return v != null ? v : f ? f(a) : now; }, s = by('sent', o.s, T.sentience), r = by('welf', o.r, T.welfareRange); const d = o.cap == null || o.cap === ST.cap ? (k ? T.byLevel[3].central.map((c) => c / k) : []) : a.lives(false, o.cap).reduce((x, L) => x.map((v, l) => v + L.n * L.days[l]), [0, 0, 0, 0]); d.forEach((v, l) => { if (ST.levels[l]) t += v * raw[l] / raw[2] * s * r; }); });
      return t / (o.rate || C.rate()) / H.v * 100;
    };
    const vals = (f) => window.listNames(AN.map((a) => window.twoDec(f(a)) + ' for ' + a.label.toLowerCase()));
    const own = (key) => (a) => ST[key + 'Own'];
    const OPTIONS = {
      weights: () => window.ASSUMPTIONS.painWeightOptions.map((o, i) => ({ v: i, name: C.bare(o.name), is: o.own && ST.weights !== i ? 'You type the four numbers' : o.w.map((x) => fmt(x / o.w[0], 3)).join(' : ') + (o.rp ? ' (DALYs borrow our rate)' : ''), pct: o.own && ST.weights !== i ? null : share({ w: o.w, rate: C.rateWith(i) }) })),
      cap: () => [[false, 'Pains add up', null], [true, 'Never more than the time lived', true]].map(([v, name]) => ({ v, name, is: v ? 'The mildest pain goes first' : 'Every pain counts', pct: share({ cap: v }) })),
      sent: () => [(a) => a.values().sentience.mean, (a) => a.values().sentience.median, (a) => a.values().aim, own('sent')].map((f, i) => [...C.NAMES.sent[i], f]).map(([v, name, f]) => line('sent', v, name, f, { s: f })),
      welf: () => [(a) => a.values().welfareRange.mean, own('welf')].map((f, i) => [...C.NAMES.welf[i], f]).map(([v, name, f]) => line('welf', v, name, f, { r: f })),
      rate: () => [...C.RATES.map((x) => { const eq = x.value == null, T = AN.totals(), v = eq ? T.total * T.fd / C.human().v : x.value; return { v: x.id, name: C.bare(x.label), is: C.shown(v) + ' SADs', pct: share({ rate: v }) }; }),
        { v: 'custom', name: 'My own rate', is: ST.rate === 'custom' ? C.shown(ST.rateOwn) + ' SADs' : 'You type the number', pct: ST.rate === 'custom' ? share({ rate: ST.rateOwn }) : null }]
    };
    function line(key, v, name, f, o) { const off = v === 'own' && ST[key] !== 'own'; return { v, name, is: off ? 'You type the number' : v === 'own' ? window.twoDec(ST[key + 'Own']) + ' for all' : vals(f), pct: off ? null : share(o) }; }
    const choose = (key, v) => C.set(key === 'rate' ? (v === 'custom' ? { rate: 'custom', rateOwn: C.rate() } : { rate: v }) : v === 'own' && ST[key + 'Own'] == null ? { [key]: v, [key + 'Own']: AN[0].T()[key === 'sent' ? 'sentience' : 'welfareRange'] } : { [key]: v });
    const isOwn = (key) => (key === 'weights' ? window.ASSUMPTIONS.painWeightOptions[ST.weights].own : ST[key] === (key === 'rate' ? 'custom' : 'own'));

    const paints = [];
    const question = (q, i) => {
      if (!OPTIONS[q.key]) return frame(q, i, h('div', { class: 'ownbox' }, C.control(h, q.key)));
      const list = h('div', { class: 'opts', role: 'radiogroup', 'aria-label': q.title }), mineBox = h('div', { class: 'ownbox' }, C.control(h, q.key)); let sig = '';
      paints.push(() => {
        const O = OPTIONS[q.key]();
        if (sig !== String(O.length)) { sig = String(O.length); list.replaceChildren(...O.map((o) => h('label', { class: 'optrow' }, h('input', { type: 'radio', name: 'q-' + q.key, onchange: () => choose(q.key, o.v) }), h('span', { class: 'on' }), h('span', { class: 'ois' }), h('span', { class: 'opc' })))); }
        O.forEach((o, k) => { const e = list.children[k], on = String(ST[q.key]) === String(o.v); e.classList.toggle('sel', on); e.querySelector('input').checked = on;
          const put = (c, ...t) => { const n = e.querySelector(c), key = t.map((x) => (x && x.textContent) || x).join('|'); if (n.dataset.t !== key) { n.dataset.t = key; n.replaceChildren(...t); } };
          put('.on', o.name, ...(k === 0 ? [h('small', {}, ' (our default)')] : [])); put('.ois', o.is); put('.opc', o.pct == null ? '' : fmt(o.pct, 3) + '%'); });
        mineBox.hidden = !isOwn(q.key);
      });
      const FIELD = { sent: 'sentience', welf: 'welfareRange' }[q.key];
      const spSum = h('summary', {}); if (FIELD) paints.push(() => { const on = AN.filter((x) => ST[q.key + 'By'][x.id] != null).map((x) => x.label.toLowerCase()), t = 'Set a value for each species' + (on.length ? ' (yours in use for ' + window.listNames(on) + ')' : ''); if (spSum.textContent !== t) spSum.textContent = t; });
      return frame(q, i, h('div', { class: 'opthead', 'aria-hidden': 'true' }, h('span', {}, 'Your answer'), h('span', {}, 'What it means'), h('span', {}, 'Animals, next to all human disease and injury')), list, mineBox,
        q.also ? h('details', { class: 'more' }, h('summary', {}, 'Two finer choices: which pain counts, and the unit'), C.control(h, 'levels', 'Which levels of pain count?'), C.control(h, 'unit', 'Unit of the total')) : null,
        FIELD ? h('details', { class: 'more' }, spSum, h('p', { class: 'meta' }, 'From 0 to 1. A value typed here wins over the answer above, for that species only, and has no range.'), C.perSpecies(h, q.key, FIELD)) : null);
    };
    const frame = (q, i, ...kids) => h('section', { class: 'q', id: 'q-' + q.key }, h('h3', {}, h('span', { class: 'stagenum' }, String(i + 1)), q.title), h('p', {}, q.text),
        h('div', { class: 'sides' }, h('div', {}, h('b', {}, q.upT), h('p', {}, q.up)), h('div', {}, h('b', {}, q.downT), h('p', {}, q.down))),
        ...kids, h('p', { class: 'meta' }, h('a', { href: '#' + q.more[0], class: 'xl' }, q.more[1])));
    const res = h('div', {}), given = h('div', { class: 'given' }), back = h('button', { class: 'btn', type: 'button', onclick: () => C.reset() }, 'Back to the defaults');
    const body = h('div', {}, h('p', { class: 'meta' }, 'Working out the totals from the raw files\u2026'));
    let built = false;
    root.replaceChildren(h('h2', {}, 'Agree to disagree'),
      h('p', { class: 'lead' }, 'Two people can read the same files and reach opposite conclusions. What divides them is likely to be one of six questions. Answer them your way and watch the result move.'), body);
    const paint = () => {
      const T = AN.totals(), H = C.human(), r = C.rate(); if (!T || !H || !r || !window.ASSUMPTIONS.painWeightOptions) return;
      if (!built) { built = true; body.replaceWith(h('div', { class: 'agrid' }, h('div', {}, window.presetSection(h, S.load), given, ...QUESTIONS.map(question)), h('aside', { class: 'dpanel ares' }, res, back, h('p', { class: 'meta' }, 'Your answers apply to ', h('a', { href: '#results-life-chickens', class: 'xl' }, 'Inside one average life'), ', the Dashboard and the Data tab too. The big picture keeps our defaults.')))); 
        given.replaceChildren(h('h3', {}, 'What you cannot change here'), h('p', {}, 'How many animals there are, and how long each kind of life is in pain, come from the files, and they are estimates too: they could be wrong. You can check them step by step, but there is no other value to choose from yet.'),
          h('ul', { class: 'sfacts' }, ...AN.map((a) => h('li', {}, h('b', {}, a.label + ': '), a.count() + ' a year, with time in pain estimated by ' + a.pain + '. ', h('a', { href: a.page, class: 'xl' }, 'See the steps'))))); }
      paints.forEach((f) => f());
      const d = (x) => x * T.fd / r, pc = (x) => fmt(d(x) / H.v * 100, 3) + '%', D = window.DEFAULT_RESULTS && window.DEFAULT_RESULTS(), def = D ? D.combined.dalys / D.humans.dalys * 100 : null, n = C.mine().length, P = C.presetNow();
      back.hidden = !n;
      res.replaceChildren(h('h3', {}, P && !P.changed ? 'Where this view leads' : n ? 'Where your answers lead' : 'Where our answers lead'), h('p', { class: 'ares-n' }, pc(T.total)), h('p', {}, 'of all human disease and injury: the suffering of ' + T.names + ', from ' + pc(T.p5) + ' to ' + pc(T.p95) + ' in the simulation.' + (n && def ? ' With our defaults it is ' + fmt(def, 3) + '%.' : '')),
        h('div', { class: 'totchart norange' }, window.barRows(h, [{ label: 'People, all causes', v: H.v, lo: H.lo, hi: H.hi, color: 'var(--sp-people)', bold: true }, ...T.rows.map((x) => ({ label: x.label, v: d(x.total), lo: d(x.p5), hi: d(x.p95), color: window.speciesColor(x.label) }))], { scale: 'linear', range: ' ', words: true, aria: 'Animals and people, in DALYs a year', axis: 'DALYs a year' })));
    };
    /* hidden pages wait until they are opened */
    let due = true; const run = () => { if (due && !root.closest('[hidden]')) { due = false; paint(); } }, later = () => { due = true; run(); };
    ['assumptions-changed', 'choices-changed'].forEach((n) => document.addEventListener(n, later)); document.addEventListener('ourstory-ready', later); document.addEventListener('page-shown', run); run();
  };
})();
