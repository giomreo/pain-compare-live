/* =====================================================================
   OUR STORY: THE WORDS. Edit this file to change the page; js/story-ours.js only draws what is described here.
   - introSky:  the opening animation (js/intro-sky.js): one entry per screen of text.
   - sections:  the article, in order. Block types: 'lead' (bold lead-in), 'p' (paragraph), 'principles' (cards), 'formula' (animated terms),
                'species' (strip of animals: built or coming), 'findings' (the findings below), 'live' (a part made from the numbers, see live below), 'list' (bullets), 'ways' (links to other pages).
   - SPECIES:   the animals of the tool. Set built: true when an animal has its Data tab; it is then drawn as done in the strip.
   - findings:  each finding is a function of ctx (the results at our DEFAULT assumptions, see defaultResults() in story-ours.js).
                ctx.species = [{ id, label, total, p5, p95, dalys, dp5, dp95, levels, rows }] (one per built animal, SADs in annoying-pain days),
                ctx.humans = { dalys, lo, hi, causes }, ctx.conv = SADs per DALY, ctx.fmt / ctx.pct / ctx.big = number helpers.
                Each returns { lead, body, figure } and either holds: [{ p: (draw) => true or false, t }] (drawn as a confidence line: in how many simulations out of 100 it holds) or sure: a sentence where figure is { type: 'bars' | 'stack' | 'rank' | 'charts', ... } (see story-ours.js).
                A finding that loops over ctx.species picks up new animals by itself once they are added to defaultResults().
   Numbers are never typed here: they come from the Data tab (raw files) through ctx.
   ===================================================================== */
window.OUR_STORY = {
  introAuto: true,       // the night sky plays by itself when the page opens (scrolling, clicking or pressing a key stops it); false: it waits for Auto-play
  /* the night sky opening (js/intro-sky.js). The order of the screens is fixed, because each picture turns into the next; the words are free.
     hold: extra seconds in Auto-play (a screen lasts about 9 s by default). note: small line at the bottom left, instead of "Illustration, not data" */
  introSky: [
    { scene: 'star', hold: 0, text: 'Picture every life as a star.', sub: 'This one is a hen.' },
    { scene: 'galaxies', hold: 3, text: 'Every year, we farm more animals than there are stars in our galaxy.', sub: 'Here, each kind has a galaxy of its own.',
      note: 'Illustration. Milky Way: 100 to 400 billion stars (NASA). Farmed each year: about 79 billion chickens (FAO, 2024) and an estimated 775 billion shrimp (2024, from Rethink Priorities and FAO).' },
    { scene: 'pain', hold: 1, text: 'Many of these lives hold pain.', sub: 'Mild or severe, brief or lasting, and mostly unseen.' },
    { scene: 'levels', hold: 2, text: 'An ache is not agony.', sub: 'So we follow pain at four levels, and count the time spent in each.' },
    { scene: 'people', hold: 2, text: 'For people, the world already keeps count.', sub: 'Public health adds up the years of healthy life lost to disease and injury, in DALYs.' },
    { scene: 'weigh', text: 'What if we could weigh both together?', sub: 'This tool tries, in the open, one assumption at a time.', brand: true }
  ],
  /* the kinds of animals in the opening (colours of their dots) */
  introSpecies: [
    { label: 'Chickens', color: '#f2c14e' }, { label: 'Pigs', color: '#f28b82' }, { label: 'Cows', color: '#a3d977' },
    { label: 'Fish', color: '#6ec6ff' }, { label: 'Shrimp', color: '#ff9e6b' }, { label: 'Insects', color: '#c3a6ff' }
  ],

  sections: [
    { id: 'minute', title: 'In one minute', blocks: [{ type: 'live', id: 'minute' }, { type: 'live', id: 'now' }] },
    { id: 'found', title: 'What we find so far', blocks: [
      { type: 'lead', text: 'Four findings, with our method and default assumptions, for the animals counted so far.' },
      { type: 'p', text: 'To say how sure each one is, we redo the calculation 10,000 times, with values drawn from the range of each uncertain number, and count how often the finding holds. The pain weights, the number of chickens and the number of SADs per DALY stay fixed in these simulations.', link: { to: 'agree', t: 'If you disagree with a value, change it and watch the result move' } },
      { type: 'findings' }
    ] },
    { id: 'unsure', title: 'What could change the answer', blocks: [
      { type: 'lead', text: 'A few assumptions carry most of the weight.' },
      { type: 'live', id: 'swing' },
      { type: 'live', id: 'crowding' },
      { type: 'p', text: 'DALYs also count years lost to early death. SADs count pain only: an animal\u2019s death adds nothing by itself, and neither do good days.' },
      { type: 'h4', text: 'What you would have to believe' },
      { type: 'live', id: 'believe' },
      { type: 'h4', text: 'What is not counted yet' },
      { type: 'live', id: 'missing' }
    ] },
    { id: 'next', title: 'What would you like to do next?', blocks: [
      { type: 'ways', items: [
        { to: 'explainers-sads', t: 'Understand the calculation', d: 'What a SAD is and how each ingredient enters it.' },
        { to: 'agree', t: 'Use your own values', d: 'Answer the questions your way and watch the result move.' },
        { to: 'results-life-chickens', t: 'Look at one animal', d: 'What the average chicken, shrimp and person go through.' },
        { to: 'dashboard', t: 'Explore the graphs', d: 'Compare animals, countries, causes of pain and kinds of life.' },
        { to: 'explainers-objections', t: 'Read the objections', d: 'What could be wrong with all this, and what we can answer.' },
        { to: 'data', t: 'Check a number', d: 'Every file and every step, from the source to the result.' }
      ] }
    ] }
  ],

  /* parts of the article made from the numbers (block type 'live'): each gets ctx and the element helper, and returns a list of elements */
  live: {
    /* "Right now": animals a year x days at a level in one life / 365 = the average number at that level at any moment. No moral weight, pain weight or sentience is used.
       Always at our defaults (pains add up), so the sentence about counting twice stays true whatever the reader chooses elsewhere. Range: 10,000 draws of days in pain and of the number of shrimp */
    now: (c, h) => { const SH = window.SHRIMP; if (!SH || !SH.ready) return [];
      const PD = window.PAIN_DAYS, rows = window.CALC.systems(window.CHICKEN_COUNTS_DEFAULT || window.CHICKEN_COUNTS);
      const box = (l, name) => { const chick = window.ANIMALS[0].lives(true).reduce((t, x) => t + x.n * x.days[l], 0) / 365, shr = window.ANIMALS[1].lives(true).reduce((t, x) => t + x.n * x.days[l], 0) / 365;
        const lv = window.CALC.LV[l], D = SH.data.days[lv].draws, nd = SH.data.count.draws, sim = new Float64Array(D.length);
        const cd = rows.map((x) => ({ n: x.n, q: PD.find((z) => z.animal === x.animal && z.scenario === x.scen && z.intensity === lv) }));
        for (let i = 0; i < sim.length; i++) { let t = SH.data.N * nd[i % nd.length] * D[i]; cd.forEach((x) => { if (x.q) t += x.n * (x.q.draws ? x.q.draws[i] : x.q.days); }); sim[i] = t / 365; }
        return h('div', { class: 'now' + l }, h('b', {}, c.big(chick + shr)), h('span', {}, 'in ' + name + ' pain, at any moment'),
          h('small', {}, 'chickens ' + c.big(chick) + ', shrimp ' + c.big(shr) + '. 90 of 100 simulations: ' + c.big(window.CALC.pct(sim, 0.05)) + ' to ' + c.big(window.CALC.pct(sim, 0.95)) + '.')); };
      return [h('div', { class: 'rightnow' }, h('h4', {}, 'Right now, on farms'), h('div', {}, box(2, 'disabling'), box(3, 'excruciating')),
        h('p', { class: 'os-note' }, 'Farmed chickens and shrimp, on average over the year: animals a year, times the days each spends at that level, divided by 365. Two limits. It takes it that these animals can feel. An animal in two pains at once is counted twice, so the figures lean high.'))]; },
    /* the answers first, in five plain questions */
    minute: (c, h) => { const names = window.listNames(c.species.map((x) => x.label.toLowerCase())), over = c.often((i) => c.combined.draws[i] * c.k > c.humans.dalys), row = (q, ...a) => h('div', {}, h('dt', {}, q), h('dd', {}, ...a));
      return [h('dl', { class: 'jmin' },
        row('What do we count?', 'Pain. We take the time each animal spends in pain, weigh it by how bad the pain is, and adjust it for how likely the animal is to feel and how strongly. The unit is the SAD, or suffering-adjusted day.'),
        row('What do we compare it with?', 'Human disease and injury, counted in DALYs: the years of healthy life people lose. We count ' + c.conv + ' SADs as one DALY.'),
        row('What do we find?', 'With our method, farmed ' + names + ' come to ' + c.pct(c.combined.dalys / c.humans.dalys * 100) + ' of the human total.'),
        row('How sure are we?', window.holdLines(h, c, [{ p: (i) => c.combined.draws[i] * c.k > c.humans.dalys, t: 'animals above people' }]), 'The pain weights and the SADs per DALY are choices held fixed there: ', h('a', { href: '#os-unsure', class: 'xl', onclick: (e) => { e.preventDefault(); document.getElementById('os-unsure').scrollIntoView(); } }, 'see what each one changes'), '.'),
        row('What does this not tell you?', 'How much a person or an animal is worth, or where help does the most good: a large burden can be hard to reduce, and a small one easy. It counts pain only, without early death or good moments.'))]; },
    /* the headline without the crowding of shrimp, the single estimate that weighs the most and that its authors doubt */
    swing: (c, h) => (window.SHRIMP && window.SHRIMP.ready ? window.drawSwing(c, h) : []),
    crowding: (c, h) => { const s = c.species.find((x) => x.id === 'shrimp'); if (!s || !window.SHRIMP || !window.SHRIMP.ready) return []; const k = window.SHRIMP.shareOf(window.SHRIMP.CROWDING, c.weights), all = c.combined.dalys / c.humans.dalys * 100, less = all - k * s.dalys / c.humans.dalys * 100;
      return [h('p', {}, h('b', {}, 'One estimate weighs more than any other: how crowded shrimp are. '), 'Crowding makes ' + c.pct(k * 100) + ' of the shrimp total. Its authors, Rethink Priorities, warn that it could be \u201cfar too high\u201d, because they compare farms with wild shrimp, which only two studies have counted. Without any pain from crowding, the headline would be ' + c.pct(less) + ' instead of ' + c.pct(all) + '. ', h('a', { href: '#data-shrimp', class: 'xl' }, 'See the shrimp data'))]; },
    chain: (c, h) => [h('div', { class: 'table-wrap chain' }, h('table', {}, h('thead', {}, h('tr', {}, ['', 'Animals a year', '\u00d7\u00a0Days in pain', '\u00d7\u00a0Pain weights', '\u00d7\u00a0Welfare range', '\u00d7\u00a0Sentience', '=\u00a0SADs a year'].map((t) => h('th', {}, t)))),
        h('tbody', {}, ...c.species.map((s) => h('tr', {}, h('td', {}, h('a', { href: s.a.page, class: 'xl' }, s.label)), h('td', {}, c.big(s.n)), h('td', {}, h('a', { href: '#results-life-' + s.id, class: 'xl' }, 'See the average life')), h('td', {}, c.weights.map((x) => c.fmt(x, 3)).join(' : ')), h('td', {}, window.twoDec(s.welfare)), h('td', {}, window.twoDec(s.sentience)), h('td', {}, c.big(s.total))))))),
      h('p', { class: 'os-note' }, 'SADs here are counted in days of annoying pain. To reach DALYs, we turn them into days of disabling pain (divided by ' + c.fmt(c.weights[2], 3) + '), then divide by ' + c.conv + '.')],
    believe: (c, h) => { const even = c.conv * c.combined.dalys / c.humans.dalys, n = (x) => String(Math.round(x)); return [h('div', { class: 'cmprow' },
      h('div', { class: 'cmpbox' }, h('b', {}, 'For animals to weigh less than people'), h('p', {}, 'That one healthy year of a person matches more than ' + n(even) + ' days of disabling pain in an animal, adjusted for what it can feel. We use ' + n(c.conv) + '.')),
      h('div', { class: 'cmpbox' }, h('b', {}, 'For animals to weigh more than people'), h('p', {}, 'That it takes fewer. Double the rate and the animals\u2019 share is halved. ', h('a', { href: '#agree-rate', class: 'xl' }, 'Try your own rate'))))]; },
    missing: (c, h) => [h('p', {}, 'Every animal except ' + window.listNames(c.species.map((s) => s.label.toLowerCase())) + ', and parts of their lives. ' + c.species.map((s) => s.a.missing).join(' '))]
  },

  findings: [
    /* A. the share of human disease and injury */
    (c) => {
      const tot = c.species.reduce((t, s) => t + s.dalys, 0), share = tot / c.humans.dalys * 100;
      const lo = (c.combined ? c.combined.dp5 : c.species.reduce((t, s) => t + s.dp5, 0)) / c.humans.dalys * 100, hi = (c.combined ? c.combined.dp95 : c.species.reduce((t, s) => t + s.dp95, 0)) / c.humans.dalys * 100;
      const names = window.listNames(c.species.map((s) => s.label.toLowerCase()));
      return {
        lead: 'Farmed ' + names + ' carry a burden of suffering equal to about ' + c.pct(share) + ' of all human disease and injury.',
        holds: [{ p: (j) => c.combined.draws[j] * c.k > c.humans.dalys, t: 'animals above people' }],
        body: 'That is ' + c.big(tot) + ' DALYs a year, next to ' + c.big(c.humans.dalys) + ' for all human disease and injury combined. A few very large outcomes pull the main estimate up: half of the simulations give less than ' + c.pct(c.combined.dp50 / c.humans.dalys * 100) + ', and 90 of 100 fall between ' + c.pct(lo) + ' and ' + c.pct(hi) + '.',
        figure: { type: 'bars', unit: 'DALYs a year (animals: converted from SADs)',
          rows: [...c.species.map((s) => ({ label: s.label, v: s.dalys, lo: s.dp5, hi: s.dp95, color: window.speciesColor(s.label) })), { label: 'People, all causes', v: c.humans.dalys, lo: c.humans.lo, hi: c.humans.hi, color: 'var(--sp-people)' }] }
      };
    },
    /* B. next to single diseases */
    (c) => {
      const top = c.humans.causes[0], above = c.species.filter((s) => s.dalys > top.v), low = top.cause.toLowerCase();
      return {
        lead: above.length === c.species.length ? window.listNames(c.species.map((s, i) => (i ? s.label.toLowerCase() : s.label))) + ' each weigh more than any single human disease or kind of injury.' : above.length ? window.listNames(above.map((s, i) => (i ? s.label.toLowerCase() : s.label))) + ' weigh more than any single human disease or kind of injury.' : 'No animal counted so far weighs more than ' + low + '.',
        holds: c.species.map((s) => ({ p: (j) => s.draws[j] * c.k > top.v, t: s.label.toLowerCase() + ' above ' + low })),
        body: 'The largest cause for people, ' + low + ', comes to ' + c.big(top.v) + ' DALYs a year. ' + window.listNames(c.species.map((s, i) => (i ? s.label.toLowerCase() : s.label) + ' come to ' + c.big(s.dalys))) + '. One disease is much narrower than the whole life of an animal, so read this for its scale, not as a ranking.',
        figure: { type: 'charts', caption: 'The ten largest causes of human disease and injury in the world (Global Burden of Disease 2023), with animals in the same list. The ten causes do not add up to the total.', charts: [{ wide: true, scale: 'log', dots: true, aria: 'The ten largest causes of human disease and injury and farmed animals, in DALYs a year', axis: 'DALYs a year, log scale: each gridline is ten times the one before',
          rows: [...c.humans.causes.map((x) => ({ label: x.cause.replace('Chronic obstructive pulmonary disease', 'Chronic lung disease (COPD)'), v: x.v, lo: x.lo, hi: x.hi, color: 'var(--sp-people)' })), ...c.species.map((s) => ({ label: s.label, v: s.dalys, lo: s.dp5, hi: s.dp95, bold: true, color: window.speciesColor(s.label) }))].sort((x, y) => y.v - x.v) }] }
      };
    },
    /* C. all of them against one of them */
    (c) => {
      const tot = c.combined.total, first = c.species.slice().sort((x, y) => y.total - x.total)[0], worst = c.species.slice().sort((x, y) => y.per - x.per)[0];
            const bar = (k) => c.species.map((s) => ({ label: s.label, v: s[k], color: window.speciesColor(s.label) }));
      return {
        lead: first === worst ? first.label + ' carry the most, together and one by one.' : 'Together, ' + first.label.toLowerCase() + ' suffer the most. One by one, ' + worst.label.toLowerCase() + ' do.',
        holds: [{ p: (j) => c.species.every((s) => s === first || s.draws[j] < first.draws[j]), t: first.label.toLowerCase() + ' ahead, all together' }, { p: (j) => c.species.every((s) => s === worst || s.one[j] / s.n < worst.one[j] / worst.n), t: worst.label.toLowerCase() + ' ahead, one by one' }],
        body: 'About ' + c.species.slice().sort((x, y) => y.n - x.n).map((s, i) => (i ? 'against ' : '') + c.big(s.n) + ' ' + s.label.toLowerCase() + (i ? '' : ' are farmed a year,')).join(' ') + '. ' + c.species.map((s, i) => (i ? 'the average ' + s.a.one + ' ' : 'The average ' + s.a.one + ' goes through ') + c.fmt(s.per, 3) + (i ? '' : ' SADs in its life')).join(', ') + '.',
        figure: { type: 'charts', charts: [{ title: 'All of them, in a year', scale: 'linear', aria: 'SADs a year, by animal', axis: 'SADs a year', rows: bar('total') }, { title: 'One of them, in its life', scale: 'linear', aria: 'SADs in one average life, by animal', axis: 'SADs in one average life', rows: bar('per') }] }
      };
    },
    /* D. what hurts one animal the most */
    (c) => {
      const w = c.weights, W = (d) => d.reduce((t, v, i) => t + v * w[i], 0);
      const rows = window.ANIMALS.flatMap((a) => { const L = a.lives(true).filter((l) => !l.part), groups = [...new Set(L.map((l) => l.group))];
        return groups.map((g) => { const l = L.filter((x) => x.group === g).sort((x, y) => y.n - x.n)[0], top = l.sources.slice().sort((x, y) => W(y.days) - W(x.days))[0]; return { who: l.who, short: l.short, what: window.plainSource(top.name), share: W(top.days) / W(l.days) * 100 }; }); });
      /* slaughter as a share of all the pain of one average animal, with each set of weights we offer. Chickens: the entries for slaughter (l.part), meat chickens only, since the slaughter of hens is not in the data. Shrimp: harvest and slaughter. */
      const sets = window.ASSUMPTIONS.painWeightOptions.filter((o) => !o.own), KILL = /^(Harvest|Ice-slurry slaughter)$/;
      const kill = window.ANIMALS.map((a) => { const L = a.lives(true).filter((l) => !/^Laying/.test(l.group));
        const part = (f) => { let k = 0, t = 0; L.forEach((l) => l.sources.forEach((q) => { const v = f(q.days) * l.n; t += v; if (l.part || KILL.test(q.name)) k += v; })); return k / t * 100; };
        return { a, by: sets.map((o) => part((d) => d.reduce((t, v, i) => t + v * o.w[i], 0))), extreme: part((d) => d[3]) }; });
      const meat = kill.find((x) => x.a.id === 'chickens'), who = (x) => (x.a.id === 'chickens' ? 'meat chicken' : x.a.one), num = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
      return {
        lead: 'Everyday conditions hurt far more than slaughter does.',
        sure: 'This holds with all ' + (num[sets.length] || sets.length) + ' sets of pain weights we offer. Slaughter makes ' + window.listNames(kill.map((x) => c.pct(x.by[0]) + ' of the pain of an average ' + who(x))) + ' with our default weights, and at most ' + window.listNames(kill.map((x) => c.pct(Math.max(...x.by)))) + ' with the set that counts extreme pain the most.',
        body: 'In each case the largest source of pain lasts for days or weeks, while slaughter is usually over in seconds or minutes. ' + (meat ? 'Even the most extreme pain of meat chickens comes mostly from the farm: ' + c.pct(100 - meat.extreme) + ' of it, from a deadly heart and lung failure. ' : '') + 'The slaughter of laying hens is not in the data, so this says nothing about it. For shrimp, harvest is counted with slaughter.',
        figure: { type: 'rank', caption: 'The largest source of pain in one life, as a share of all its pain, for the most common way each animal is kept. Then slaughter, for the average animal.', rows: [...rows.map((r) => ({ label: r.short + ': ' + r.what.toLowerCase(), v: r.share, share: r.share })), ...kill.map((x) => ({ label: 'Average ' + who(x) + ': slaughter', v: x.by[0], share: x.by[0] }))] }
      };
    }
  ]
};
/* names in a sentence: "chickens", "chickens and shrimp", "chickens, shrimp and pigs" */
window.listNames = (a) => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
