/* =====================================================================
   THE YEARLY TOTAL OF RABBITS (stage 6 of their page, the Dashboard and its map). Experimental: it only enters a total on the Dashboard, and only if "Experimental animals" is ticked.
   Rabbits a year (FAO, world) x days in pain (js/rabbit-time.js, averaged over the housing of commercial farms of the European Union) x weight of each pain level x welfare range x chance of sentience.
   The time in pain only describes the European Union. For every other country we borrow it, and the page and the map say so.
   window.RABBITS.total(load) gives { M, mix, count: { world, eu }, countries, moral, sum, now }:
     mix        [{ name, share }] in the order of M.systems (conventional cages, enriched cages, elevated pens, floor pens)
     countries  { country code: { name, n, year, from: 'fao' or 'commission', guess, small, eu } }, rabbits slaughtered in a year. For the map only, no total uses it
     sum({ w, r: { c, p05, p50, p95 }, s })   the total for these assumptions: lives (one per kind of housing, with 10,000 draws), per rabbit, and the range
     now()      the assumptions in use on the site, in the shape that sum() takes; null while they are loading
   Nothing is rounded before it is shown.
   ===================================================================== */
(function () {
  'use strict';
  const F = { world: 'data/fao/fao-world-2024-mammals.csv', country: 'data/fao/fao-rabbits-by-country.csv', eu: 'data/systems/eu-rabbits-by-country-2016.csv', systems: 'data/systems/farming-systems.csv', sent: 'data/aim/sentience-estimates-by-animal.csv', welf: 'data/own/welfare-range-by-animal.csv' };
  const REPORT = 'https://www.asic-wrsa.it/documenti/ReportUECommercialRabbitFarming.pdf', EFSA = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7008839/';
  /* the kinds of housing of the European Commission, in the order of EFSA's four (step R6.1). It has no figure for floor pens */
  const MATCH = ['Conventional cages', 'Enriched cages', 'Park pens', null];
  const sum = (a) => a.reduce((x, y) => x + y, 0), rows = (t) => t.slice(1).map((r) => Object.fromEntries(t[0].map((k, i) => [k, r[i]])));

  window.RAW_FILES.push(
    { path: F.country, set: '', kind: 'official', status: 'extract', name: 'Rabbits slaughtered by country, 2024 or latest year (FAOSTAT)',
      what: 'One row for each of 58 countries, plus the world and the European Union, cut out of FAO\u2019s large file, unchanged: the number of rabbits and hares slaughtered in a year, in thousands.',
      use: 'the part of the European Union in the total (step R6.2) and the world map (step R6.4).',
      source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL',
      notes: ['We kept item 1141, element 5321, and the latest year since 2015. For 14 countries, all in the European Union, that year is before 2024. The year is in each row.', '42 of the 58 values are estimated or filled in by FAO (flags E and I in the file).', 'FAO\u2019s row "China" adds up mainland China, Hong Kong, Macao and Taiwan. It is left out here so that nothing is counted twice.', 'Added up, the countries give 614 million rabbits. FAO\u2019s own world figure is 604 million.', 'Downloaded on 26 December 2026. Fingerprint (SHA-256): d4e242324083fb1e01d715153a7aff2ae29aa51f9986d5107175ed3004458d48.'] },
    { path: F.eu, set: '', kind: 'official', status: 'typed', name: 'Rabbits in each country of the European Union, 2016',
      what: 'One row for each of the 28 countries of that year: rabbits slaughtered in approved slaughterhouses, and rabbits from backyard farms or sold directly.',
      use: 'the world map, for the countries that have no recent figure of their own at FAO (step R6.4).',
      source: 'European Commission (2017), "Commercial rabbit farming in the European Union"', page: REPORT,
      notes: ['Typed on 26 December 2026 from Annex II, p. 16. Added up, the two columns give the totals printed under the table: 119,075,086 and 61,000,000.', 'The first column comes from the authorities of each country, with a margin of about 5%. The Commission estimated Ireland and Luxembourg itself (note 17).', 'The second column is much rougher: it was worked out from how much rabbit meat people eat (note 18). We only show it, no calculation uses it.'] });
  const file = (p) => window.RAW_FILES.find((f) => f.path === p);

  /* 10,000 rounds, always the same: a = the doubt of EFSA's experts, b = how much a rabbit can feel */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const DRAWS = 10000, U = (() => { const r = rng(20261226), a = new Float64Array(DRAWS), b = new Float64Array(DRAWS); for (let i = 0; i < DRAWS; i++) { a[i] = r(); b[i] = r(); } return { a, b }; })();
  const between = (u, lo, mid, hi) => Math.max(0, u < 0.5 ? mid - (0.5 - u) / 0.45 * (mid - lo) : mid + (u - 0.5) / 0.45 * (hi - mid));   // straight lines between the low end, the middle and the high end, continued at both ends

  let ONCE = null;
  const total = (load) => ONCE || (ONCE = Promise.all([window.RABBITS.model(load), window.henSystems(load), ...Object.values(F).map(load)]).then(([M, G, ...t]) => {
    const [world, country, eu, systems, sent, welf] = t.map(rows), num = (x) => (x === '' || x == null ? null : parseFloat(x));
    const mix = M.systems.map((s, i) => ({ name: s.name, share: MATCH[i] ? num(systems.find((r) => r.animal === 'Rabbits' && r.system === MATCH[i]).value) / 100 : 0 }));
    const N = num(world.find((r) => /rabbits/.test(r.Item) && /^Producing/.test(r.Element)).Value) * 1000, EU = num(country.find((r) => r.Area === 'European Union (27)').Value) * 1000;
    /* step R6.4: a country of the European Union takes its own latest figure at FAO (flag A), else the one it gave to the European Commission for 2016. Any other country takes FAO's */
    const countries = {};
    country.filter((r) => !/^(World|European Union)/.test(r.Area)).forEach((r) => { const c = G.code(r.Area), inEU = window.EU27.includes(c); if (inEU && r.Flag !== 'A') return; countries[c] = { name: r.Area.replace(/ \(.*\)$/, '').replace(', mainland', ''), n: num(r.Value) * 1000, year: r.Year, from: 'fao', guess: r.Flag !== 'A', eu: inEU }; });
    eu.forEach((r) => { const c = G.code(r.country); if (window.EU27.includes(c) && !countries[c]) countries[c] = { name: r.country, n: num(r.approved_slaughterhouses), year: r.year, from: 'commission', guess: false, small: num(r.backyard_farms_direct_and_local_sales), eu: true }; });
    const S = sent.find((r) => r.animal === 'Rabbits'), W = welf.find((r) => r.animal === 'Rabbits'), moral = { s: num(S.aim_combined), w: { mean: num(W.mean) } };
    const pct = window.CALC.pct;
    function sumUp({ w, r, s }) {
      const feel = Float64Array.from(U.b, (u) => (window.CALC.free(r) ? Math.min(1, window.CALC.bookDraw('Pigs', u) * r.c / window.CALC.book.Pigs.mean) : r.c) * s), all = new Float64Array(DRAWS), byLevel = [0, 0, 0];
      const lives = M.systems.map((x, i) => { const n = N * mix[i].share, pain = sum(x.days.map((d, l) => d * w[l])), per = pain * r.c * s, draws = n ? Float64Array.from(U.a, (u, j) => n * pain * between(u, x.lo / x.v, 1, x.hi / x.v) * feel[j]) : null;
        if (n) { draws.forEach((v, j) => { all[j] += v; }); x.days.forEach((d, l) => { byLevel[l] += n * d * w[l] * r.c * s; }); } return { name: x.name, share: mix[i].share, n, pain, per, total: n * per, draws }; });
      const T = sum(lives.map((x) => x.total)); return { lives, byLevel, total: T, per: T / N, pain: sum(lives.map((x) => x.share * x.pain)), draws: all, p5: pct(all, 0.05), p50: pct(all, 0.5), p95: pct(all, 0.95) };
    }
    function now() {
      const T = window.CHICKEN_TOTAL, C = window.CHOICES && window.CHOICES.state, rate = window.CHOICES && window.CHOICES.rate(); if (!T || !C || !rate) return null;
      const own = C.welfBy.rabbits != null ? C.welfBy.rabbits : C.welf === 'own' ? C.welfOwn : null, r = own != null ? { c: own, p05: own, p50: own, p95: own } : { c: moral.w[C.welf] };
      return { w: T.weights, r, s: C.sentBy.rabbits != null ? C.sentBy.rabbits : C.sent === 'own' ? C.sentOwn : moral.s, unit: T.unit.toLowerCase().replace('-pain days', ' pain'), fd: /^Disabling/i.test(T.unit) ? 1 : 1 / T.weightsUsed[2], rate };
    }
    return { M, G, mix, count: { world: N, eu: EU }, countries, moral, small: num(systems.find((r) => r.animal === 'Rabbits' && r.system === 'Backyard farms').value) * 1e6, sum: sumUp, now };
  }));

  /* ---------- stage 6 of the page ---------- */
  function totalStage(a, ctx) {
    const { h, load, fileCard } = ctx, link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t), big = (x) => window.wordNum(x, 3), pc = (x) => (Math.abs(x) >= 0.0995 ? Math.round(x * 100) : Number((x * 100).toFixed(1))) + '%';
    const table = (head, body, cls) => h('div', { class: 'table-wrap' }, h('table', { class: cls || '' }, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))), h('tbody', {}, ...body))), td = (c, k) => h('td', k ? { class: k } : {}, typeof c === 'string' ? h('span', {}, c) : c);
    const s1 = h('div', {}, h('div', { class: 'pbox step' }, h('p', { class: 'meta' }, 'Loading\u2026'))), s2 = h('div', {}), s3 = h('div', {}), s4 = h('div', {}), result = h('div', { class: 'pbox final' }), own = h('div', { class: 'pbox none' });
    let seen = false;
    const paint = (D) => {
      if (s1.isConnected) seen = true; else if (seen) return false;   // the page was redrawn: stop listening
      const A = D.now(); if (!A) return true;
      const R = D.sum(A), M = D.M, part = D.count.eu / D.count.world, dis = (x) => (x * A.fd).toFixed(1), sadsWord = 'SADs (days of ' + A.unit + ')', n3 = (x) => window.showNum(x, 3);
      s1.replaceChildren(a.stepBox({ id: 'R6.1', title: 'Average the kinds of housing', did: ['We take the days in pain of stage 1 for each kind of housing, and average them with the shares of commercial farms in the European Union.', 'The shares come from the European Commission\u2019s report, p. 9, the list of production systems: 85% conventional cages, 9% enriched cages, 6% park pens.'],
        calc: [['Average rabbit, converted to disabling pain', R.lives.filter((x) => x.n).map((x) => pc(x.share) + ' \u00d7 ' + dis(x.pain)).join(' + '), dis(R.pain) + ' days']],
        why: h('span', {}, 'The two reports use different names for the last kind. EFSA settles it, in section 3.3.5.2: \u201c', link(EFSA + '#:~:text=elevated%20pens%2C%20commonly%20called%20parks', 'elevated pens, commonly called parks'), '\u201d. So we give park pens the days of elevated pens.'),
        limits: ['The shares are for 2016. There may be fewer bare cages today.', 'The report gives no share for floor pens, so none are counted here.', 'It does not say how backyard rabbits are housed. See our choices below.'] }));
      s2.replaceChildren(a.stepBox({ id: 'R6.2', title: 'Multiply everything', did: ['We multiply the pain of the average rabbit by the welfare range (stage 5), the chance of sentience (stage 4) and the number of rabbits (stage 2).', 'We start with the European Union, which the time in pain describes. For the world, we use the same value everywhere, because it is the only one we have.'],
        calc: [['One rabbit', n3(R.pain) + ' days of ' + A.unit + ' \u00d7 ' + window.twoDec(A.r.c) + ' \u00d7 ' + window.twoDec(A.s), n3(R.per) + ' SADs'], ['European Union', big(D.count.eu) + ' rabbits (FAO, row \u201cEuropean Union (27)\u201d, 2024) \u00d7 ' + n3(R.per), big(R.total * part) + ' SADs'], ['World, with the European values', big(D.count.world) + ' rabbits \u00d7 ' + n3(R.per), big(R.total) + ' SADs']],
        why: 'It is the same formula as for chickens and shrimp.',
        limits: ['Rabbits that die before slaughter are not counted, and neither are mothers, transport and slaughter.'] }));
      s3.replaceChildren(a.stepBox({ id: 'R6.3', title: 'Work out the uncertainty', did: ['We redo the calculation 10,000 times, each time with two random numbers.', 'The first moves the time in pain inside the margin of EFSA\u2019s experts (step R1.4), in the same direction for every kind of housing.', 'The second moves how much a rabbit can feel. Rabbits borrow the welfare range of pigs, and the book only gives its range multiplied by the chance of sentience of pigs: ' + window.CALC.book.Pigs.p5 + ' to ' + window.CALC.book.Pigs.p95 + ', with a mean of ' + window.twoDec(window.CALC.book.Pigs.mean) + ' (table 8.6, p. 233). We scale it to the values used for rabbits.'],
        why: ['Experts who are too severe about cages are probably also too severe about pens, so the kinds of housing move together. This is our own judgement. It makes the range a little wider.', 'We found no link between the two doubts, so they move separately.'],
        limits: ['The range is for the European Union. A range for the world would also need the doubt about farms elsewhere, which we can\u2019t measure.', 'It leaves out the doubt about the number of rabbits and about the chance of sentience, which has no published range for rabbits.'] }));
      const line = (n, x, more) => h('tr', { class: more || '' }, td(h('b', {}, n)), td(big(x * D.count.world) , 'num'), td(big(x * R.total), 'num'), td(pc(x), 'num'));
      /* the same total, split between the pain levels (they add up to it). No range per level: EFSA's margin is for the sum of all problems */
      const LV = ['Annoying', 'Hurtful', 'Disabling'], ld = LV.map((_, l) => sum(M.systems.map((x, i) => D.mix[i].share * x.days[l])));
      const levelTable = table(['Pain level', 'Days in pain per rabbit', 'Weight', 'SADs', 'Share'], [...LV.map((n, l) => h('tr', {}, td(h('b', {}, n)), td(n3(ld[l]), 'num'), td('\u00d7 ' + n3(A.w[l]), 'num'), td(big(R.byLevel[l] * part), 'num'), td(pc(R.byLevel[l] / R.total), 'num'))),
        h('tr', {}, td(h('b', {}, 'Excruciating')), td('none counted', 'num'), td('\u00d7 ' + n3(A.w[3]), 'num'), td('0', 'num'), td('0%', 'num')), h('tr', { class: 'total' }, td(h('b', {}, 'All pain levels')), td('', 'num'), td('', 'num'), td(big(R.total * part), 'num'), td('100%', 'num'))], 'rabbitres rabbitlv');
      const levelBars = h('div', { class: 'totchart' }, window.barRows(h, [{ label: 'Total', v: R.total * part, lo: R.p5 * part, hi: R.p95 * part, color: 'var(--tot)', bold: true, total: true }, ...LV.map((n, l) => ({ label: n, v: R.byLevel[l] * part, color: 'var(--pi' + (l + 1) + ')', more: pc(R.byLevel[l] / R.total), tip: n + ' pain: ' + big(R.byLevel[l] * part) + ' SADs a year' }))].filter((r) => r.v > 0),
        { scale: 'log', words: true, aria: 'SADs of rabbits in the European Union a year and the part of each pain level, log axis', axis: 'SADs a year (in days of ' + A.unit + '), log scale' }),
        h('p', { class: 'meta' }, 'The levels add up to the total. Each gridline is ten times the one before. The levels have no range of their own, because EFSA only gives a margin for all problems together. No excruciating pain is counted: no expert scored a problem above 9 out of 10, and deaths and slaughter are left out.'));
      result.replaceChildren(h('div', { class: 'phead' }, h('b', {}, 'Result: SADs of rabbits a year'), h('span', { class: 'pnote' }, 'only on the Dashboard, if ticked')),
        h('p', { class: 'bignum' }, big(R.total * part) + ' SADs in the European Union'), h('p', {}, '5th to 95th percentile: ' + big(R.p5 * part) + ' to ' + big(R.p95 * part) + ' SADs.'),
        h('p', {}, h('b', {}, 'World, with borrowed values: ' + big(R.total) + ' SADs.'), ' This assumes that rabbits in China, North Korea, Egypt and elsewhere live like those of commercial farms in the European Union. We don\u2019t know if they do, and ' + pc(1 - part) + ' of this total rests on it.'),
        table(['Where', 'Rabbits', 'SADs', 'Share'], [line('European Union', part), line('Other countries, with borrowed European values', 1 - part), line('World', 1, 'total')], 'rabbitres rabbittot'),
        h('h4', {}, 'By pain level, in the European Union'), levelTable, levelBars,
        h('p', { class: 'meta' }, 'One SAD is one day of ' + A.unit + ' as a human would feel it. The numbers follow the choices made in Agree to disagree.'));
      /* our own choices, and the total if we choose otherwise */
      const V = M.systems.map((x) => x.v), avg = sum(V.map((v, i) => v * D.mix[i].share)), only = (i) => V[i] / avg - 1, longer = (end) => sum(M.systems.map((x, i) => (x.kits.v + x.growing.v * (end - M.wean) / (M.end - M.wean)) * D.mix[i].share)) / avg - 1, alt = (x) => big(R.total * (1 + x)) + ' SADs (' + (x >= 0 ? '+' : '\u2212') + pc(Math.abs(x)) + ')';
      const C = [['Outside the European Union, rabbits get the European values', 'We found no other estimate of their time in pain, and no world data on their housing.', 'Many rabbits live on small farms in China, North Korea and Africa. Their lives could be better or worse.', 'If every rabbit lived in a conventional cage: ' + alt(only(0)) + '. In an elevated pen: ' + alt(only(2))],
        ['Backyard rabbits of the European Union are not added', 'FAO\u2019s numbers look like those of slaughterhouses only. For 2016, it has 48.5 million rabbits in Spain, the same as the Commission\u2019s count of approved slaughterhouses (Annex II, p. 16), which leaves 16 million backyard rabbits out.', 'The Commission counted 61 million of them in 2016 (p. 3). We don\u2019t know how they live.', 'If we add them, with the same pain: ' + alt(D.small / D.count.world)],
        ['Park pens are EFSA\u2019s elevated pens', 'EFSA uses both names for the same housing (section 3.3.5.2).', 'It would hardly matter: they hold 6% of the rabbits.', 'With the days of floor pens: ' + alt((V[3] - V[2]) * D.mix[2].share / avg)],
        ['Every rabbit is slaughtered at ' + M.end + ' days', 'It is the average of four European countries (step R1.1).', 'Rabbits fed on grass or leftovers probably grow more slowly, so they may live longer. The 90 days are only a test, not a figure from a source.', 'At 90 days: ' + alt(longer(90))],
        ['We keep FAO\u2019s world count as it is', 'It is the only one we found.', 'FAO estimated North Korea itself, at a fifth of the world\u2019s rabbits. Hares are in the count too.', 'Without North Korea: ' + alt(-D.countries.PRK.n / D.count.world)]];
      own.replaceChildren(h('b', {}, 'Where we had to choose ourselves'), h('p', {}, 'These choices are our own judgement. The last column shows the yearly world total if we chose otherwise. With our choices, it is ' + big(R.total) + ' SADs.'),
        table(['Our choice', 'Why', 'What else it could be', 'The world total then'], C.map((c) => h('tr', {}, h('td', {}, h('b', {}, c[0])), ...c.slice(1).map((x) => td(x)))), 'rabbitown'));
      /* the countries, for the map */
      const L = Object.values(D.countries).filter((x) => x.n > 0).sort((x, y) => y.eu - x.eu || y.n - x.n), E = L.filter((x) => x.eu), e = sum(E.map((x) => x.n));
      const all = h('div', { hidden: true }, table(['Country', 'Where', 'Rabbits a year', 'Year', 'Source', 'SADs a year'], L.map((x) => h('tr', {}, td(x.name), td(x.eu ? 'European Union' : 'Elsewhere, European values'), td(Math.round(x.n).toLocaleString('en'), 'num'), td(x.year, 'num'), td(x.from === 'fao' ? 'FAO' + (x.guess ? ', estimated by FAO' : '') : 'European Commission, Annex II'), td(window.wordNum(x.n * R.per, 3), 'num')))));
      s4.replaceChildren(a.stepBox({ id: 'R6.4', title: 'Share the total between countries', did: ['For the world map of the Dashboard, we multiply the rabbits of each country by the SADs of one rabbit (step R6.2).', 'A country of the European Union takes its own latest figure at FAO. If it has none, we take the one it gave to the European Commission for 2016: rabbits in approved slaughterhouses, Annex II, p. 16.', 'Other countries only show if you tick \u201cEstimate rabbits outside the EU\u201d. They take FAO\u2019s number of rabbits, and the European time in pain.'],
        why: 'For five countries of the European Union, FAO only has its own estimate, and none since 2017. It gives 12.8 million rabbits for Czechia, where the country itself reported 0.7 million in slaughterhouses. We trust the country\u2019s figure more.',
        check: 'Added up, the countries of the European Union give ' + big(e) + ' rabbits. FAO\u2019s own row says ' + big(D.count.eu) + '.',
        limits: ['The years go from 2016 to 2024. Rabbit farming has shrunk since 2016, so the older figures are probably too high.', 'Austria, Denmark, Estonia, Finland, Ireland and Slovakia had no rabbits in approved slaughterhouses in 2016. They show as zero, although they have backyard rabbits.'],
        extra: h('div', { class: 'brow' }, h('span', { class: 'blabel' }, 'Table'), h('div', { class: 'bval' }, h('button', { class: 'btn', type: 'button', 'aria-haspopup': 'dialog', onclick: () => window.openTable({ title: 'Rabbits and SADs by country', note: 'For the world map only. The total uses FAO\u2019s world figure.', body: all }) }, 'View every country'), all)) }));
      const fill = (n) => { const e = document.getElementById('rabbit-end-note'); if (!e) { if (n < 50) setTimeout(() => fill(n + 1), 100); return; } e.textContent = big(R.total * part) + ' SADs a year in the European Union with the current choices (5th to 95th percentile: ' + big(R.p5 * part) + ' to ' + big(R.p95 * part) + '). For the world, it would be ' + big(R.total) + ', but ' + pc(1 - part) + ' of that borrows the European values. It is experimental, and only joins the totals of the Dashboard if you tick \u201cExperimental animals\u201d.'; }; fill(0);
      return true;
    };
    total(load).then((D) => { const on = () => { if (!paint(D)) document.removeEventListener('choices-changed', on); }; document.addEventListener('choices-changed', on); on(); let n = 0; const wait = () => { if (!D.now() && n++ < 80) setTimeout(wait, 250); else on(); }; wait(); }).catch((e) => { console.error(e); s1.replaceChildren(h('p', { class: 'warn' }, 'The files could not be loaded.')); });
    return [h('div', { class: 'aimside rabbitside' },
      h('div', { class: 'aimhead' }, window.EARLY.chip(h), h('b', {}, 'A first yearly total'), h('span', { class: 'aimwip' }, 'Off by default on the Dashboard')),
      h('p', { class: 'earlynote' }, h('b', {}, 'This total is ours, and still experimental.'), ' It rests on the time in pain of stage 1, which only describes the European Union. It is not in The big picture. On the ', h('a', { href: '#dashboard', class: 'xl' }, 'Dashboard'), ', it joins the totals only if you tick \u201cExperimental animals\u201d.'),
      s1, a.conn(), s2, a.conn(), s3, a.conn(), result, a.conn(), window.solidBox(h, 'rabbits', 'total', 'rabbits'), own, a.conn(), a.lanes([fileCard(file(F.country))], [fileCard(file(F.eu))]), a.conn2(), s4)];
  }
  Object.assign(window.RABBITS, { total, totalStage });
})();
