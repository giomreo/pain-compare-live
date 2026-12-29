/* =====================================================================
   TIME IN PAIN OF RABBITS, our own estimate (still experimental; its yearly total is in js/rabbit-total.js, and only enters the totals of the Dashboard if the reader ticks a box).
   The first animal of js/early-estimates.js whose estimates replace those of AIM. Everything is computed here from four files:
     data/efsa/rabbits-shares-and-time.csv     how many rabbits have a problem, and how much of the time (EFSA 2020, tables 12 and 13)
     data/efsa/rabbits-severity-scores.csv     how bad 11 experts think it is, from 0 to 10 (table 10)
     data/efsa/rabbits-other-figures.csv       ages at weaning and slaughter, and the middle and margin of EFSA's score (tables 4, 16, 18)
     data/own/rabbits-pain-levels.csv          the pain levels, our judgement, with the reason of each one (made from the scores: levels() below)
   window.RABBITS.model(load) gives the numbers (also used by the Dashboard), window.RABBITS.stage(a, ctx) the boxes of stage 1,
   window.RABBITS.compare(ctx) the comparison with AIM's estimates, for the page #data-experimental.
   ===================================================================== */
(function () {
  'use strict';
  const F = { share: 'data/efsa/rabbits-shares-and-time.csv', score: 'data/efsa/rabbits-severity-scores.csv', other: 'data/efsa/rabbits-other-figures.csv', level: 'data/own/rabbits-pain-levels.csv', weights: 'data/aim/pain-level-weights.csv' };
  const EFSA = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7008839/', TABLE = (n) => EFSA + '#efs25944-tbl-00' + n, WFI = 'https://welfarefootprint.org/pain-intensities/';
  const SYSTEMS = [['Conventional cages', 'conventional_cages_pct', 'Rabbit, conventional cage'], ['Enriched cages', 'enriched_cages_pct', 'Rabbit, enriched cage'], ['Elevated pens', 'elevated_pens_pct', 'Rabbit, elevated pen'], ['Floor pens', 'floor_pens_pct', 'Rabbit, floor pen']];
  /* plain names; the name in EFSA's tables stays in the files and in the table of all values */
  const PLAIN = { 'Prolonged hunger': 'Hunger', 'Prolonged thirst': 'Thirst', 'Resting problem': 'Cannot rest well', 'Heat stress': 'Heat', 'Cold stress': 'Cold', 'Restriction of movement': 'Cannot move freely', Pododermatitis: 'Sores under the feet', 'Locomotory disorders': 'Trouble walking', 'Skin lesions and wounds': 'Wounds', 'Skin disorders': 'Skin disease', 'Respiratory disorders': 'Breathing disease', 'Gastroenteric disorders': 'Gut disease', 'Occurrence of abnormal behaviours': 'Abnormal behaviour', 'Inability to express positive social interactions': 'Cannot socialise', 'Inability to express gnawing behaviour': 'Cannot gnaw', 'Neonatal disorders': 'Weakness at birth' };
  const sum = (a) => a.reduce((x, y) => x + y, 0), one = (x) => x.toFixed(1), CUT = [3, 6];
  const rows = (t) => t.slice(1).map((r) => Object.fromEntries(t[0].map((k, i) => [k, r[i]])));

  /* from three scores to three pain levels: half of the weight between the lowest and the median, half between the median and the highest, cut at 3 and 6 */
  const under = (x, lo, mid, hi) => (x <= lo ? 0 : x > hi ? 1 : x <= mid ? 0.5 * (x - lo) / (mid - lo) : 0.5 + (hi > mid ? 0.5 * (x - mid) / (hi - mid) : 0.5));
  const levels = (lo, mid, hi) => { const a = under(CUT[0], lo, mid, hi), b = under(CUT[1], lo, mid, hi); return [a, b - a, 1 - b]; };

  let MODEL = null;
  const model = (load) => MODEL || (MODEL = Promise.all([F.share, F.score, F.other, F.level, F.weights].map(load)).then((t) => {
    const [S, C, O, L] = t.slice(0, 4).map(rows), W0 = t[4][1].slice(1, 5).map(Number), W = W0.map((x) => x / W0[2]);
    const pick = (what, who) => parseFloat(O.find((r) => r.what === what && r.for === who).value), ages = O.filter((r) => r.what === 'Age at slaughter').map((r) => [r.for, +r.value]);
    const wean = (pick('Age at weaning', 'lowest') + pick('Age at weaning', 'highest')) / 2, end = sum(ages.map((x) => x[1])) / ages.length;
    const same = (a, b) => a.stage === b.stage && a.problem === b.problem;
    const items = S.map((r) => { const c = C.find((x) => same(x, r)), l = L.find((x) => same(x, r)), kit = /^Kits/.test(r.stage), lv = levels(+c.lowest, +c.median, +c.highest);
      if ([l.annoying, l.hurtful, l.disabling].some((x, i) => Math.abs(x - lv[i]) > 1e-9)) console.error('Rabbits: the file of pain levels does not match the scores', r.problem);
      const share = SYSTEMS.map((s) => r[s[1]] / 100), time = r.time_affected_pct / 100, stay = kit ? wean : end - wean;
      return { kit, name: r.problem, plain: PLAIN[r.problem] || r.problem, share, time, where: r.where_in_the_report, score: [+c.lowest, +c.median, +c.highest], scoreAt: c.where_in_the_report, lv, why: l.why_it_makes_sense, move: l.what_could_make_it_higher_or_lower, days: share.map((s) => lv.map((x) => s * time * stay * x)) }; });
    const worth = (d) => sum(d.map((x, i) => x * W[i]));
    const systems = SYSTEMS.map(([name, , life], i) => {
      const part = (kit) => { const I = items.filter((x) => x.kit === kit), raw = sum(I.map((x) => worth(x.days[i]))), mid = sum(I.map((x) => x.share[i] * x.time * x.score[1])), k = 'Overall score, ' + (kit ? 'kits' : 'growing'), med = pick(k + ', median', name);
        /* step R1.4: EFSA's simulated middle instead of the product of the middle values. The same factor for every problem and pain level: our judgement */
        I.forEach((x) => { x.days[i] = x.days[i].map((d) => d * med / mid); }); return { raw, v: raw * med / mid, mid, med, lo: raw * pick(k + ', P05', name) / mid, hi: raw * pick(k + ', P95', name) / mid }; }, a = part(false), b = part(true);
      return { name, life, days: [0, 1, 2].map((l) => sum(items.map((x) => x.days[i][l]))), v: a.v + b.v, lo: a.lo + b.lo, hi: a.hi + b.hi, growing: a, kits: b }; });
    /* one line per problem, both stages together */
    const problems = [...new Set(items.map((x) => x.name))].map((n) => { const I = items.filter((x) => x.name === n); return { name: n, plain: I[0].plain, days: SYSTEMS.map((_, i) => [0, 1, 2].map((l) => sum(I.map((x) => x.days[i][l])))) }; });
    return { items, systems, problems, worth, wean, end, ages, W };
  }));

  /* ---------- the files ---------- */
  const efsa = { set: '', kind: 'report', status: 'typed', source: 'EFSA (European Food Safety Authority), 2020, "Health and welfare of rabbits farmed in different production systems", EFSA Journal 18(1):5944' };
  window.RAW_FILES.push(
    { ...efsa, path: F.share, name: 'Rabbits: how many have each problem, and for how long (EFSA)', page: TABLE(13),
      what: 'For each problem: the share of rabbits that have it at least once, in four kinds of housing, and the share of the time it lasts for them. One part for young rabbits with their mother, one for rabbits after weaning.',
      use: 'the days in each problem (step R1.1).',
      notes: ['Typed on 26 December 2026 from tables 12 and 13. Each row names its table and its row. All values were compared with the full report on 29 December 2026: no difference.', 'These are the middle answers of a survey of 88 experts, not measurements on farms. EFSA asks readers to give them neither too much nor too little weight (section 2.1.4).', 'The survey only covers the European Union.', 'EFSA also gives organic and outdoor farms. We left them out, because we found no serious share of rabbits living there.'] },
    { ...efsa, path: F.other, name: 'Rabbits: ages, and the middle and margin of EFSA\u2019s score', page: TABLE('04'),
      what: 'The age at weaning, the age at slaughter in four countries, and the middle, low and high end of EFSA\u2019s own overall score for each kind of housing.',
      use: 'the length of a rabbit\u2019s life (step R1.1), and the middle and range of the result (step R1.4).',
      notes: ['Typed on 26 December 2026 from tables 4, 16 and 18, and from section 3.3.4.2 for weaning. The middle scores were added on 29 December 2026.', 'Where a country gives a range, we took its middle. For Italy, we took the standard rabbit.'] },
    { ...efsa, path: F.score, name: 'Rabbits: how bad each problem is, scored by experts (EFSA)', page: TABLE(10),
      what: 'The lowest, middle and highest score that 11 experts gave to each problem, from 0 (no suffering) to 10 (the worst they can imagine).',
      use: 'the pain levels (step R1.2).',
      notes: ['Typed on 26 December 2026 from table 10. Each row names its row and its columns.', 'The experts kept 10 for several problems at once, so no single problem gets more than 9 (section 3.5.1).', 'Heat and cold share one score in the report, \u201cThermal stress\u201d.'] },
    { path: F.level, set: '', kind: 'own', status: 'derived', name: 'Rabbits: pain levels, and the reason for each', page: EFSA,
      what: 'For each problem, how much of the time is annoying, hurtful or disabling. Each row says why it makes sense to us, and what could make it higher or lower.',
      use: 'the days at each pain level (step R1.3).', from: 'The scores of EFSA\u2019s experts, with a rule of our own.', made: 'We turned the scores into pain levels (step R1.2), then checked each row against what the problem means for a rabbit.',
      notes: ['All the levels are our own judgement. No study links EFSA\u2019s scores to these pain levels.', 'The reasons were written with Claude, the AI that helps to make this tool. No rabbit expert has checked them yet.'] });
  const file = (p) => window.RAW_FILES.find((f) => f.path === p);

  /* ---------- our own choices: [what, why, what else it could be, conventional cage and floor pen if we choose otherwise] ---------- */
  const CHOICES = [
    ['Half of the caged rabbits lack space (50.8%), not all of them', 'It is the only published figure, and it goes with the time affected in the same table. But it may be too low. EFSA counts a rabbit as affected when it has no room for three hops in a row. One hop can reach 70 cm (section 3.6.13), and the longest usual cage is 102 cm (table 7).', 'Counting every caged rabbit. In favour of less: young rabbits hop shorter, and some manage three hops even in cages (section 3.6.13).', '26.0', '13.5'],
    ['Scores below 3 are annoying, 3 to 6 hurtful, 6 to 9 disabling', 'The scores go from 0 to 9, and we have three levels to fill. Three equal parts is the simplest rule, and it favours no result.', 'Cutting at 4 and 7, or at 2 and 5.', '15.6 or 25.4', '10.7 or 16.0'],
    ['Each score is spread from the lowest to the highest expert', 'It keeps the disagreement between experts instead of hiding it. EFSA does something similar for its own totals (section 2.1.4).', 'One expert with an extreme view can move a problem to another level.', 'Not tested', 'Not tested'],
    ['No excruciating pain', 'No expert gave a single problem more than 9 out of 10, and we have no figure on how many rabbits go through something worse.', 'Deaths from disease, and slaughter, could include some. One day of it would count for about three days of disabling pain.', 'Not known', 'Not known'],
    ['Slaughter at 71.75 days', 'It is the average of the four countries in EFSA\u2019s table. A study of 12 Italian farms found about the same: 69 to 71 days.', 'Light rabbits are slaughtered at 63 days, heavy ones at 85.', '17.0 or 25.7', '11.8 or 16.1'],
    ['The whole life counts, from birth', 'EFSA has one table for young rabbits with their mother and one for after weaning. A rabbit lives through both.', 'Counting only the time after weaning. Very young rabbits may feel less, but nobody knows.', '15.5', '7.7'],
    ['EFSA\u2019s own middle, shared equally between the problems', 'EFSA simulated its score 10,000 times and published the middle. It does not say which problems push it up, so each problem and each pain level gets the same factor (step R1.4).', 'Multiplying the middle values ourselves, without this step.', '16.3', '10.8'],
    ['Lack of sunlight is left out', 'We found no figure on it for rabbits. Not being able to stand upright is already part of the lack of movement, since EFSA names low cages as one of its causes (section 3.7.1).', 'A serious source on either would add days.', 'Not known', 'Not known'],
    ['Problems are added up, even at the same time', 'We do the same for chickens and shrimp, and so does EFSA in its score (section 3.5.3).', 'A rabbit without space also rests badly, so some suffering may count twice.', 'Not tested', 'Not tested']
  ];
  /* from AIM's total to ours, one change at a time */
  const PATH = [['AIM\u2019s total', '59.4', '10.7', 'With AIM\u2019s own days, and our default pain weights.'], ['Count the lack of movement once', '44.5', '8.8', 'AIM had three rows for it. We also take out the lack of sunlight.'], ['Use EFSA\u2019s shares of rabbits', '21.8', '8.8', 'For four big problems, AIM counted all caged rabbits. EFSA says 15 to 60%.'], ['Use EFSA\u2019s time affected', '26.6', '8.8', 'Only the lack of movement changes, from 35% to 51% of the time.'], ['Count 39 days after weaning, not 80', '13.1', '4.3', 'EFSA\u2019s table only covers weaning to slaughter.'], ['Use the experts\u2019 severity scores', '11.9', '6.3', 'AIM\u2019s pain levels were mostly copied from chickens, or had no known source.'], ['Add abnormal behaviour', '12.0', '6.7', 'A row of EFSA\u2019s table that AIM left out.'], ['Add the first 32.5 days of life', '16.3', '10.8', 'From EFSA\u2019s table for young rabbits.'], ['Take EFSA\u2019s own middle', '20.5', '13.5', 'EFSA simulated its score. Its middle is higher than the one we get by multiplying middle values.']];

  const parts = (h) => ({
    table: (head, body, cls) => h('div', { class: 'table-wrap' }, h('table', { class: cls || '' }, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))), h('tbody', {}, ...body))),
    row: (cells, cls) => h('tr', cls ? { class: cls } : {}, cells.map((c, i) => h('td', { class: i && /^[\d.,\u2013 ]+$/.test(c.textContent || c) ? 'num' : '' }, typeof c === 'string' ? h('span', {}, c) : c)))
  });
  /* the comparison with AIM's estimates, and AIM's own files: on the page #data-experimental only (js/early-estimates.js). The page of rabbits stands on its own and does not mention them */
  function compare({ h, fileCard }) {
    const { table, row } = parts(h);
    return h('details', { class: 'set rabbitside' }, h('summary', {}, h('b', {}, 'Rabbits: from AIM\u2019s estimates to ours'), h('span', { class: 'sum' }, 'What each change does to the total, and AIM\u2019s own files.')),
      h('p', {}, 'We started from AIM\u2019s working sheet on rabbits. Total per rabbit, converted to disabling pain, one change at a time:'),
      table(['Step', 'Conventional cage', 'Floor pen', 'What we did'], PATH.map((r, i) => row(r, i === PATH.length - 1 ? 'total' : '')), 'rabbitres'),
      h('p', { class: 'meta' }, 'AIM\u2019s sheet has one kind of cage and one kind of pen, with the figures of EFSA\u2019s conventional cages and floor pens. It is still in the ', h('a', { href: '#botec', class: 'xl' }, 'intervention estimate (BOTEC)'), ', unchanged.'), window.RAW_FILES.filter((f) => f.set === 'aim-rabbits').map(fileCard));
  }

  function stage(a, ctx) {
    const { h, load, fileCard } = ctx, { table, row } = parts(h), link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t), pct = (x) => (x * 100).toFixed(1).replace(/\.0$/, '') + '%';
    const s1 = h('div', { class: 'pbox step' }, h('p', { class: 'meta' }, 'Loading\u2026')), s2 = h('div', { class: 'pbox step' }), s3 = h('div', { class: 'pbox step' }), result = h('div', { class: 'pbox final' });
    model(load).then((M) => {
      const mv = M.items.find((x) => !x.kit && x.name === 'Restriction of movement'), stay = M.end - M.wean, d = mv.share[0] * mv.time * stay, C = M.systems[0], lab = (x) => pct(x);
      s1.replaceWith(a.stepBox({ id: 'R1.1', title: 'Count the days in each problem', did: ['We multiply the share of rabbits that have a problem, the share of the time it lasts, and the number of days in that part of life.', 'A rabbit lives ' + M.end + ' days: ' + M.wean + ' with its mother, then ' + stay + ' until slaughter.'],
        calc: [['Age at slaughter', '(' + M.ages.map((x) => x[1]).join(' + ') + ') \u00f7 ' + M.ages.length, M.end + ' days'], ['Age at weaning', '(30 + 35) \u00f7 2', M.wean + ' days'], ['Cannot move freely, conventional cage, after weaning', pct(mv.share[0]) + ' \u00d7 ' + pct(mv.time) + ' \u00d7 ' + stay + ' days', d.toFixed(2) + ' days']],
        why: 'EFSA gives a separate table for each part of life, and says that the time affected is a share of that part.', limits: ['The shares and times are the opinion of experts. Nobody has measured them on enough farms.', 'The ages describe the European Union. In China, where about half of the world\u2019s rabbits are, they may live longer.'] }));
      s2.replaceWith(a.stepBox({ id: 'R1.2', title: 'Turn the experts\u2019 scores into pain levels', did: ['We cut the scale of the scores into three equal parts: below 3 is annoying, 3 to 6 hurtful, 6 to 9 disabling.', 'We spread each problem between its lowest and highest score, half on each side of the middle one. When experts disagree, the problem covers several levels.'],
        calc: [['Cannot move freely, scores ' + mv.score.join(', '), 'share of the scores below 3, from 3 to 6, above 6', mv.lv.map(lab).join(', ')]],
        why: ['The scores are about rabbits, and come from 11 experts who judged the same problems.', h('span', {}, 'The three parts fit the ', link(WFI, 'definitions of the pain levels'), ', but only broadly.')],
        limits: ['This rule is our own judgement, and no study supports it.', 'It never gives excruciating pain, because no single problem got more than 9 out of 10.'] }));
      s3.replaceWith(h('div', {}, a.stepBox({ id: 'R1.3', title: 'Add up the days', did: 'We split the days of each problem between the pain levels, then add up all problems, separately for each part of life.',
        calc: [['Conventional cage, after weaning', 'all problems, converted to disabling pain', one(C.growing.raw) + ' days'], ['Conventional cage, with the mother', 'all problems, converted to disabling pain', one(C.kits.raw) + ' days']],
        why: 'EFSA adds up problems in the same way. These days are converted with our default pain weights.' }), a.conn(),
        a.stepBox({ id: 'R1.4', title: 'Take EFSA\u2019s own middle and range', did: ['EFSA gives each kind of housing an overall score: share \u00d7 time \u00d7 severity, added up over all problems. It simulated this score 10,000 times and published the middle, the low end and the high end.', 'If we multiply its middle values ourselves, we get a lower score than the middle of its simulation: ' + C.growing.mid.toFixed(2) + ' instead of ' + C.growing.med + ' for a conventional cage after weaning. So we raise our days by the same ratio.'],
        calc: [['Middle', one(C.growing.raw) + ' \u00d7 ' + C.growing.med + ' \u00f7 ' + C.growing.mid.toFixed(2) + ' + ' + one(C.kits.raw) + ' \u00d7 ' + C.kits.med + ' \u00f7 ' + C.kits.mid.toFixed(2), one(C.v) + ' days'], ['Low end', one(C.growing.raw) + ' \u00d7 2.1 \u00f7 ' + C.growing.mid.toFixed(2) + ' + ' + one(C.kits.raw) + ' \u00d7 0.5 \u00f7 ' + C.kits.mid.toFixed(2), one(C.lo) + ' days'], ['High end', one(C.growing.raw) + ' \u00d7 5.9 \u00f7 ' + C.growing.mid.toFixed(2) + ' + ' + one(C.kits.raw) + ' \u00d7 2.4 \u00f7 ' + C.kits.mid.toFixed(2), one(C.hi) + ' days']],
        why: h('span', {}, 'EFSA\u2019s simulation includes the doubt of its experts about shares, times and severity. The scores are in the row \u201cMedian score\u201d of ', link(TABLE(18), 'table 18'), ' (after weaning) and ', link(TABLE(16), 'table 16'), ' (with the mother).'),
        limits: ['EFSA does not say which problems raise its middle. We give every problem and every pain level the same factor: this is our own judgement.', 'The range leaves out the doubt about our own choices, listed below.', 'EFSA\u2019s score was not made for days in pain. We use its middle and its margin as a guide.'] })));
      /* every value on one page, with its place in the report and its reason */
      const all = h('div', { hidden: true }, table(['Part of life', 'Problem', 'Conventional cages', 'Enriched cages', 'Elevated pens', 'Floor pens', 'Time affected', 'Where in EFSA (2020)', 'Annoying, hurtful, disabling', 'Why these levels', 'What could change them'],
        M.items.map((x) => h('tr', {}, [x.kit ? 'With the mother' : 'After weaning', x.plain, ...x.share.map(pct), pct(x.time), h('span', {}, link(TABLE(x.kit ? 12 : 13), 'Table ' + (x.kit ? 12 : 13)), ', row \u201c' + x.name + '\u201d. Scores (' + x.score.join(', ') + '): ', link(TABLE(10), 'table 10'), ', row \u201c' + (x.scoreAt.match(/row "([^"]+)"/) || [])[1] + '\u201d'), x.lv.map((v) => Math.round(v * 100) + '%').join(', '), x.why, x.move].map((c) => h('td', {}, c)))), 'rabbitall'));
      const open = h('button', { class: 'btn', type: 'button', 'aria-haspopup': 'dialog', onclick: () => window.openTable({ title: 'Rabbits: every value and its reason', note: 'Shares and times are copied from EFSA (2020). The pain levels are our own judgement, made from the scores of its experts: lowest, middle, highest.', body: all }) }, 'View every value and its reason');
      const P = M.problems.map((p) => ({ ...p, v: p.days.map(M.worth) })).sort((x, y) => y.v[0] - x.v[0]);
      result.replaceChildren(h('div', { class: 'phead' }, h('b', {}, 'Result: days in pain over the life of a rabbit'), h('span', { class: 'pnote' }, 'European Union')),
        table(['Kind of housing', 'Annoying', 'Hurtful', 'Disabling', 'Converted to disabling pain', 'Range'], M.systems.map((s) => row([h('b', {}, s.name), ...s.days.map(one), h('b', {}, one(s.v)), one(s.lo) + ' \u2013 ' + one(s.hi)])), 'rabbitres'),
        h('p', { class: 'meta' }, 'A life lasts ' + M.end + ' days. Different problems at the same time are added up, so a day can count more than once. The ranges overlap: the order of the four is likely for elevated pens, much less sure for the others.'),
        h('p', {}, h('b', {}, 'What weighs the most'), ' (days converted to disabling pain)'),
        table(['Problem', ...SYSTEMS.map((s) => s[0])], P.map((p) => h('tr', {}, h('td', { title: 'In EFSA\u2019s tables: ' + p.name }, p.plain), ...p.v.map((v) => h('td', { class: 'num' }, v.toFixed(2))))), 'rabbitres'),
        open, all);
    }).catch((e) => { console.error(e); s1.replaceChildren(h('p', { class: 'warn' }, 'The files could not be loaded.')); });
    const own = h('div', { class: 'pbox none' }, h('b', {}, 'Where we had to choose ourselves'), h('p', {}, 'These choices are our own judgement. The last two columns show the total, converted to disabling pain, if we chose otherwise. With our choices, it is 20.5 for a conventional cage and 13.5 for a floor pen.'),
      table(['Our choice', 'Why', 'What else it could be', 'Conventional cage', 'Floor pen'], CHOICES.map((c) => h('tr', {}, h('td', {}, h('b', {}, c[0])), ...c.slice(1).map((x) => h('td', {}, h('span', {}, x))))), 'rabbitown'));
    return [h('div', { class: 'aimside rabbitside' },
      h('div', { class: 'aimhead' }, window.EARLY.chip(h), h('b', {}, 'Our own estimate, from a survey by EFSA'), h('span', { class: 'aimwip' }, 'Not in the main totals')),
      h('p', { class: 'earlynote' }, h('b', {}, 'These estimates are ours, and still experimental.'), ' How many rabbits have each problem, and for how long, comes from ', link(EFSA, 'a 2020 report'), ' by EFSA, the food safety authority of the European Union. How strong the pain is remains our own judgement, based on the scores of its experts. ', h('a', { href: '#data-experimental', class: 'xl' }, 'About our experimental estimates')),
      a.lanes([fileCard(file(F.share))], [fileCard(file(F.other))]), a.conn2(), s1, a.conn(), fileCard(file(F.score)), a.conn(), s2, a.conn(), fileCard(file(F.level)), a.conn(), s3, a.conn(), result, a.conn(), window.solidBox(h, 'rabbits', 'time', 'rabbits'), own)];
  }
  window.RABBITS = { model, stage, compare, levels };
})();
