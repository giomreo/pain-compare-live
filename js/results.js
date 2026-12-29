/* =====================================================================
   RESULTS > INSIDE ONE AVERAGE LIFE (#results-life-chickens, #results-life-shrimp, #results-life-people)
   What the average animal of each kind goes through, all farming systems together, and what hurts it most; then the average person, with what takes healthy years away.
   The other page of Results, The big picture, is drawn by js/story-ours.js.
   The numbers come from the Data tab and follow the choices in use (js/choices.js). Nothing is rounded before it is shown.
   A new animal appears here once it is in window.ANIMALS (js/choices.js).
   ===================================================================== */
window.bigNum = (x) => { const u = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']].find(([n]) => Math.abs(x) >= n); return u ? Number((x / u[0]).toPrecision(3)) + ' ' + u[1] : Math.round(x).toLocaleString('en'); };
(function () {
  'use strict';
  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], fmt = (x, s) => window.showNum(x, s);
  /* a length of time in words: 13 days, 4.2 hours, 3 minutes, 12 seconds */
  const time = (d) => { const u = [[1, 'day'], [1 / 24, 'hour'], [1 / 1440, 'minute'], [0, 'second']].find(([k]) => d >= k), x = u[0] ? d / u[0] : d * 86400, v = x >= 100 ? Math.round(x) : Number(x.toPrecision(2)); return v + ' ' + u[1] + (v === 1 ? '' : 's'); };
  const pc = (x) => (x > 0 && x < 1 ? 'less than 1' : String(Math.round(x))) + '%';
  const sec = (h, title, ...kids) => h('section', { class: 'dsec' }, h('h3', {}, title), ...kids);
  const markKey = (h) => h('p', { class: 'markkey' }, h('mark', {}, 'Marked'), ' numbers rest on a judgement that you can change in ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.');
  /* draws the page now and again each time a number or a choice changes; hidden pages wait until they are opened */
  function live(root, paint) {
    let due = true; const run = () => { if (!due || root.closest('[hidden]')) return; due = false; paint(); };
    const later = () => { due = true; run(); };
    ['assumptions-changed', 'choices-changed', 'page-shown'].forEach((n) => document.addEventListener(n, n === 'page-shown' ? run : later)); run();
  }
  const waiting = (h) => h('p', { class: 'meta' }, 'Working out the totals from the raw files\u2026');

  /* ---------- the average animal ---------- */
  /* plain names for the sources of pain whose name in the file is short or technical; the name in the file is kept in the tooltip */
  const PLAIN = { Dustbathing: 'Cannot dustbathe', Perching: 'Cannot perch', 'Foraging and Exploration': 'Cannot forage', 'Nest building': 'Cannot build a nest', 'Roosting at Elevated Area': 'Cannot roost high up', 'Movement Restriction': 'Cannot move freely',
    'Fatal canibalistic attack': 'Fatal pecking attack', 'Heat Stress': 'Heat', 'Heat Stress (Fatal)': 'Heat, when it kills', 'Sudden Death': 'Sudden death', 'Biosecurity failures (disease)': 'Disease', 'High un-ionized ammonia': 'Too much ammonia in the water', 'Low dissolved oxygen': 'Too little oxygen in the water', 'High stocking density': 'Crowding', 'High temperature': 'Water too warm', 'Low temperature': 'Water too cold', 'Low salinity': 'Too little salt in the water', 'Non-optimal pH': 'Water too acid or alkaline', 'Lack of substrate': 'No sand or mud to dig in' };
  const plain = window.plainSource = (s) => PLAIN[s] || (/ \(depopulation and transport\)$/.test(s) ? s.replace(/^(.*) \(dep.*$/, (_, x) => ({ 'Heat Stress': 'Heat', 'Heat Stress (Fatal)': 'Fatal heat' }[x] || x) + ' when caught and transported') : null) || s.replace(/^Gait Score (\d)(.*)$/, 'Lameness, score $1$2');
  const inWords = (n) => n.replace(/^Cannot /, 'not being able to ').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());   // the same name inside a sentence
  const UNITS = [[5, 'five days'], [1, 'one day'], [1 / 4, 'six hours'], [1 / 24, 'one hour'], [1 / 144, 'ten minutes'], [1 / 1440, 'one minute'], [1 / 8640, 'ten seconds'], [1 / 86400, 'one second']];
  window.LIFE = { animal: 'chickens' };
  window.drawResultsLife = function (S, root) {
    const { h } = S, L = window.LIFE, out = h('div', { class: 'dmainc' }), pick = h('div', { class: 'lifepick' }), mark = (t) => h('mark', {}, t); let open = false;
    root.replaceChildren(h('h2', {}, 'What does one average life look like?'),
      h('p', { class: 'lead' }, 'Totals hide the individual. Here is what one average animal goes through and what hurts it most, with the average person beside them.'),
      pick, window.CHOICES.used(h, ['weights', 'sent', 'welf', 'levels', 'rate', 'mix']), out);
    /* one average life of each kind on one scale: healthy days lost. People: life expectancy minus healthy life expectancy. Animals: SADs in one life, turned into DALYs with the rate in use */
    const together = (T, H, r) => sec(h, 'One life beside another', h('p', {}, 'The same lives in one unit: the days of healthy life each of them loses. For animals, we turn the SADs of one life into DALYs, then into days.'),
      h('div', { class: 'totchart norange' }, window.barRows(h, [...T.rows.map((x) => { const v = window.ANIMALS.average(x.a).per * T.fd / r * 365; return { label: 'The average ' + x.a.one, v, bold: x.id === L.animal, color: window.speciesColor(x.label), tip: fmt(v, 4) + ' healthy days lost in one life' }; }),
        { label: 'The average person', v: H.life.lost * 365, bold: L.animal === 'people', color: 'var(--sp-people)', tip: fmt(H.life.lost * 365, 4) + ' healthy days lost in one life' }], { scale: 'log', dots: true, range: ' ', words: true, aria: 'Healthy days lost in one average life', axis: 'Healthy days lost in one life, log scale: each gridline is ten times the one before' })),
      h('p', { class: 'meta' }, 'Lives differ in length: a person lives for ' + Math.round(H.life.life.v) + ' years on average, most farmed chickens for a few weeks. A longer life leaves more time to lose. Dying early is not counted on either side. The animal values depend on the ', h('a', { href: '#explainers-compared', class: 'xl' }, 'number of SADs per DALY'), '; the human one does not.'));
    /* ---------- the average person ---------- */
    const NAMES = { Falls: 'Injuries from falls', 'Age-related and other hearing loss': 'Hearing loss', 'Other musculoskeletal disorders': 'Other muscle, bone and joint disorders', 'Dietary iron deficiency': 'Iron deficiency' };
    const span = (y) => (y >= 1 ? Number(y.toPrecision(2)) + ' years' : Math.round(y * 12) + ' months');
    const person = (T, H, r) => {
      const P = H.life, yr = (x) => x.toFixed(1), top = P.causes[0], name = (c) => NAMES[c.cause] || c.cause, good = Math.round(P.healthy.v), all = Math.round(P.life.v);
      out.replaceChildren(
        h('p', { class: 'answer' }, 'The average person loses about ' + yr(P.lost) + ' years of healthy life to illness and injury, out of a life of ' + yr(P.life.v) + ' years.'),
        h('p', { class: 'answer2' }, 'This is a child born in the world of 2023, if nothing changed afterwards. No single cause dominates: the largest, ' + name(top).toLowerCase() + ', makes up ' + pc(top.share) + '.'),
        h('dl', { class: 'facts' }, ...[[yr(P.life.v) + ' years', 'life expectancy at birth'], [yr(P.healthy.v) + ' years', 'in full health'], [yr(P.lost) + ' years', 'of healthy life lost to illness'], [pc(P.lost / P.life.v * 100), 'of the whole life']].map(([v, t]) => h('div', {}, h('dt', {}, v), h('dd', {}, t)))),
        sec(h, 'A life in years', h('div', { class: 'hens' }, h('div', { class: 'dots', 'aria-hidden': 'true' }, ...Array.from({ length: all }, (_, i) => h('i', { style: 'background: ' + (i < good ? 'var(--line)' : 'var(--sp-people)') }))),
          h('div', { class: 'henval' }, h('span', {}, h('i', { style: 'background: var(--line)' }), 'In full health: ' + yr(P.healthy.v) + ' years'), h('span', {}, h('i', { style: 'background: var(--sp-people)' }), 'Lost to illness and injury: ' + yr(P.lost) + ' years')),
          h('p', { class: 'meta' }, 'One dot is one year. The lost years are not all at the end of life, and nobody is fully ill for ' + Math.round(P.lost) + ' years: a mild condition carried for a long time adds up to the same as a severe one over a short time. The 95% range for the healthy years is ' + yr(P.healthy.lo) + ' to ' + yr(P.healthy.hi) + '.'))),
        sec(h, 'What takes healthy years away', h('p', {}, 'The ten largest causes, by their share of all the healthy time lost to illness and injury in the world. Under each name, about how much of the average life that represents.'),
          h('div', { class: 'srclist' }, ...P.causes.map((c) => h('div', { class: 'srcrow', title: 'In the file: ' + c.cause }, h('b', {}, name(c)), h('span', { class: 'srcv' }, pc(c.share)), h('span', { class: 'srcbar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + (c.share / top.share * 100).toFixed(3) + '%; background: var(--sp-people)' })), h('span', { class: 'srct' }, 'about ' + span(c.years) + ' of healthy life')))),
          h('p', { class: 'meta' }, 'These are not only pains. Public health counts every loss of health, such as depression or hearing loss, while SADs count pain alone. There is no published count, as far as we know, of the time people spend at each of the four pain levels, so this page cannot show one.')),
        together(T, H, r),
        h('p', { class: 'meta' }, 'Figures: Global Burden of Disease 2023. Every file and step: ', h('a', { href: '#data-humans', class: 'xl' }, 'Human disease and injury in the Data tab'), '.'));
    };
    const paint = () => {
      const T = window.ANIMALS.totals(), H = window.CHOICES.human(), r = window.CHOICES.rate(); if (!T || !H || !r || !(window.PAIN_SOURCES || []).length) { out.replaceChildren(waiting(h)); return; }
      const X = T.rows.find((x) => x.id === L.animal) || T.rows[0], life = window.ANIMALS.average(X.a), F = X.a.farms && X.a.farms();
      pick.replaceChildren(h('div', { class: 'lifeanimals', role: 'group', 'aria-label': 'Animal' }, ...T.rows.map((x) => h('a', { href: '#results-life-' + x.id, class: 'btn' + (x.id === X.id && L.animal !== 'people' ? '' : ' ghost'), 'aria-current': x.id === X.id && L.animal !== 'people' ? 'true' : null }, 'The average ' + x.a.one)), h('a', { href: '#results-life-people', class: 'btn' + (L.animal === 'people' ? '' : ' ghost'), 'aria-current': L.animal === 'people' ? 'true' : null }, 'The average person')));
      if (L.animal === 'people') { person(T, H, r); return; }
      const w = X.a.T().weights, W = (d) => d.reduce((t, v, i) => t + v * w[i], 0), tot = W(life.days), src = life.sources.map((s) => ({ ...s, w: W(s.days) })).filter((s) => s.w > 0).sort((a, b) => b.w - a.w), top = src[0];
      const inPain = life.days.reduce((a, b) => a + b, 0), U = UNITS.find(([u]) => inPain / u >= 24) || UNITS[UNITS.length - 1];
      const said = (d) => window.listNames(d.map((v, i) => (v > 0 ? time(v) + ' ' + LV[i].toLowerCase() : null)).filter(Boolean).reverse());
      const rows = (open ? src : src.slice(0, 8)).map((s) => h('div', { class: 'srcrow', title: 'In the file: ' + s.files }, h('b', {}, s.name), h('span', { class: 'srcv' }, pc(s.w / tot * 100)),
        h('span', { class: 'srcbar', 'aria-hidden': 'true' }, ...s.days.map((v, i) => (v * w[i] > 0 ? h('i', { style: 'width:' + (v * w[i] / top.w * 100).toFixed(3) + '%; background: var(--pi' + (i + 1) + ')' }) : null))), h('span', { class: 'srct' }, said(s.days))));
      out.replaceChildren(...[
        top ? h('p', { class: 'answer' }, 'For the average ' + X.a.one + ', the heaviest burden is ' + inWords(top.name) + ': ', mark(pc(top.w / tot * 100)), ' of the pain, once its severity is counted.') : null,
        h('p', { class: 'answer2' }, life.mix.length > 1 ? 'This average covers every ' + X.a.one + ' counted in a year, in every kind of farm: ' + window.listNames(life.mix.map((m) => pc(m.share * 100) + ' ' + m.name)) + '. No single animal lives exactly this life.' : F ? 'This average covers every kind of farm. By the estimates of ' + X.a.pain + ', ' + window.listNames(F.slice().sort((p, q) => q.share - p.share).map((f) => pc(f.share * 100) + ' live on ' + f.id.toLowerCase() + ' farms').map((t, i) => (i ? t.replace(' live on', ' on').replace(' farms', '') : t))) + '. No single animal lives exactly this life.' : 'This average covers every kind of farm. No single animal lives exactly this life.'), markKey(h),
        h('dl', { class: 'facts' }, ...[[window.bigNum(life.n), X.label.toLowerCase() + ' counted in a year'], [time(inPain), 'in pain, adding up every source'], [fmt(life.per, 3), 'SADs each'], [pc(X.total / T.total * 100), 'of all the SADs counted']].map(([v, t]) => h('div', {}, h('dt', {}, v), h('dd', {}, t)))),
        sec(h, 'Time in pain', h('div', { class: 'hens' }, h('div', { class: 'dots', 'aria-hidden': 'true' }, ...life.days.flatMap((v, l) => Array.from({ length: Math.round(v / U[0]) }, () => h('i', { style: 'background: var(--pi' + (l + 1) + ')' })))),
          h('div', { class: 'henval' }, ...life.days.map((v, l) => h('span', {}, h('i', { style: 'background: var(--pi' + (l + 1) + ')' }), LV[l] + ': ' + (v > 0 ? time(v) : 'none')))),
          h('p', { class: 'meta' }, 'One dot is ' + U[1] + ' at that level, so a level with less than half of that shows no dot. Two pains felt at the same time are both counted, so the times can overlap and exceed the length of the life.' + (F && F.lifeDays ? ' Here they add up to ' + Math.round(inPain) + ' days, for a life of ' + Math.round(F.lifeDays) + ' days on average.' : '')))),
        sec(h, 'What hurts the most', h('p', {}, 'Each source of pain, ranked by time and severity together, with the pain weights in use. Under each name, the time an average animal spends at each level.'), h('div', { class: 'srclist' }, ...rows),
          src.length > 8 ? h('button', { class: 'btn ghost', type: 'button', onclick: () => { open = !open; paint(); } }, open ? 'Show the first eight' : 'Show all ' + src.length) : null,
          h('p', { class: 'meta' }, 'An average animal carries the average of everyone\u2019s pain: a condition that is terrible but rare gives it only a little time. The names are ours; hover a line to see the one used in the file. Time in pain: estimates of ' + X.a.pain + '.')),
        together(T, H, r),
        h('p', { class: 'meta' }, ...(F ? ['The Dashboard compares ', h('a', { href: '#' + X.a.farmCard, class: 'xl' }, X.a.farmText), '.'] : ['To compare kinds of farm, use the ', h('a', { href: '#dashboard', class: 'xl' }, 'Dashboard'), '.']), ' Every file and step: ', h('a', { href: X.a.page, class: 'xl' }, X.label + ' in the Data tab'), '.')].filter(Boolean));
    };
    live(root, paint); root.repaint = () => { open = false; paint(); };
  };
})();
