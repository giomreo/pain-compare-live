/* The welfare range of every animal of the Data tab: the files, the step, and how solid the value is. The twin of js/species-notes.js, which holds the chance of sentience.
   window.welfareFiles(a, id), window.welfareStep(id) and window.welfareBox(id, h, load) fill stage 5 of every page.
   Chickens and shrimp have their own box of values (C5.1, S5.1).
   TO ADD AN ANIMAL: one row in data/own/welfare-range-by-animal.csv, and one entry of NOTES. Every number is read from a file of the Data tab. */
(function () {
  const BOOK = 'data/rp/welfare-range-2024.csv', RP = 'data/rp/welfare-range-2023.csv', USED = 'data/own/welfare-range-by-animal.csv';
  const POST = 'https://forum.effectivealtruism.org/posts/Qk3hd6PrFManj8K6o/rethink-priorities-welfare-range-estimates', TRAITS = 'https://docs.google.com/spreadsheets/d/1HWM9JMSVsOFlyBuapqplm796inYNFkknrtTWtKNSMbU/edit';
  const n2 = (v) => v.toFixed(2);
  /* the only range the 2024 book prints: welfare range and chance of sentience multiplied */
  const both = (v) => 'The book gives a range only once it is multiplied by the chance of sentience: from ' + v.both.p5 + ' to ' + v.both.p95 + ', with a mean of ' + window.twoDec(v.both.mean) + ' (table 8.6, p. 233). ';

  /* the three kinds of step: the 2024 book, the online estimates of 2023, or a borrowed value */
  const STEP_BOOK = (id, name, val) => ({ id, title: 'Take the estimate of the 2024 book', did: 'Rethink Priorities studied ' + name + '. We take the mean worked out from its 2024 book (chapter 8, tables 8.1 and 8.6, pp. 224 and 233), our default source.',
    calc: [['Welfare range', 'mean of the 2024 book', val]], why: 'It is the most recent estimate, and it was made for this animal.', limits: 'It comes from one organisation.' });
  const STEP_2023 = (id, name, val, limits) => ({ id, title: 'Take Rethink Priorities\u2019 estimate of 2023', did: 'The values we have from the 2024 book do not include ' + name + '. But Rethink Priorities did study them, and put its estimate online in 2023. We take the mean of that one.',
    calc: [['Welfare range', 'mean of the 2023 estimates', val]], why: 'An estimate made for the animal itself seems better to us than one borrowed from another animal.', limits });
  const BORROW = (id, title, did, from, val, why, limits) => ({ id, title, did, calc: [['Welfare range', 'the mean for ' + from, val]], why, limits });

  /* what holds for several animals. link(address, text); v = the values read from the files */
  const traits = (row, name) => (link, v) => ['Rethink Priorities looked for about 90 traits, such as learning from harm or signs of anxiety. For ' + name + ', it found ' + v.rp(row, 'traits_found') + ', and could not say for ' + v.rp(row, 'traits_unknown') + ' (', link(TRAITS, 'its table'), ', our count).'];
  /* how sure the team says it is (its own chances, 0.65, 0.7 and 0.6 in the 2023 text). who: the animal of the page if it was studied, or the one it borrows from */
  const VERTEBRATES = (link, who) => ['How sure is Rethink Priorities? It studied four animals with a backbone, including ' + who + '. If they can feel, it sees about a 65% chance that the welfare ranges of all four are between a tenth of a human\u2019s and ten times a human\u2019s. It also sees about a 70% chance that none of the four is more than twice as high as another (', link(POST, 'Rethink Priorities, 2023'), ').'];
  const INVERTEBRATES = (link, who) => ['How sure is Rethink Priorities? Less so for animals without a backbone, because so little is known about them. It studied several of them, including ' + who + '. If they can feel, it sees about a 60% chance that their welfare ranges are at most a hundred times smaller or larger than those of the animals with a backbone it studied (', link(POST, 'Rethink Priorities, 2023'), ').'];
  const MISSING = (link) => ['Missing research counts against an animal: a trait that nobody has studied is not added to its score (', link('https://docs.google.com/document/d/1xUvMKRkEOJQcc6V7VJqcLLGAJ2SsdZno0jTIUb61D8k/edit', 'technical note'), '). So the value of a little-studied animal may be too low.'];
  const ABOVE = 'Some of its models allow an animal to feel more strongly than a human, which is why the range can go above 1.';
  const FISCHER = (link) => ['Asked if its fly values are mostly about adults, the lead researcher of the project answered that the silkworm estimates are probably fine for these larvae (', link(POST, 'comments under the 2023 estimates'), ').'];

  /* row: the name in the file of values in use. where: chickens and shrimp, which have no step here. verdict, others, proof, odd: the texts of the box "How solid is it?" */
  const NOTES = {
    pigs: { row: 'Pigs', step: STEP_BOOK('P5.1', 'pigs', '0.4583'),
      verdict: (v) => ['The estimate was made for pigs, but it is very uncertain. ', both(v) + 'Almost anything is possible.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Pigs', 'mean')], ['The same as a human', 1]],
      proof: (link, v) => [traits('Pigs', 'pigs')(link, v), VERTEBRATES(link, 'pigs')], },
    cattle: { row: 'Cattle', step: BORROW('CA5.1', 'Borrow the value for pigs', 'We found no published welfare range for cattle: Rethink Priorities did not study them. We use the value for pigs, their closest relatives with an estimate.', 'pigs', '0.4583', 'Pigs are the only mammals that Rethink Priorities studied, and they belong to the same order as cattle, the hoofed animals with an even number of toes.', 'A close relative is not the same animal. The range is the one of pigs too, so the true uncertainty for cattle is wider.'),
      verdict: (v) => ['A reasonable stand-in, for an uncertain value. ', 'Cattle and pigs are both large farmed mammals of the same order. We know of no reason to expect a very different value, but nobody has checked.'],
      others: (v) => [['Rethink Priorities\u2019 value for pigs, 2024 (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate for pigs', v.rp('Pigs', 'mean')], ['The same as a human', 1]],
      heading: 'What supports this stand-in', proof: (link) => [VERTEBRATES(link, 'pigs, whose value we borrow, but not cattle')],
      odd: () => ['What would improve it. ', 'The same review of traits, done for cattle. Pain and mood have been studied a lot in cattle, so the material may well exist.'] },
    sheep: { row: 'Sheep', step: BORROW('SH5.1', 'Borrow the value for pigs', 'We found no published welfare range for sheep: Rethink Priorities did not study them. We use the value for pigs, their closest relatives with an estimate.', 'pigs', '0.4583', 'Pigs are the only mammals that Rethink Priorities studied, and they belong to the same order as sheep, the hoofed animals with an even number of toes.', 'A close relative is not the same animal. The range is the one of pigs too, so the true uncertainty for sheep is wider.'),
      verdict: () => ['A reasonable stand-in, for an uncertain value. ', 'Sheep and pigs are both hoofed mammals of the same order. We know of no reason to expect a very different value, but nobody has checked.'],
      others: (v) => [['Rethink Priorities\u2019 value for pigs, 2024 (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate for pigs', v.rp('Pigs', 'mean')], ['The same as a human', 1]],
      heading: 'What supports this stand-in', proof: (link) => [VERTEBRATES(link, 'pigs, whose value we borrow, but not sheep'), ['Sheep show some of the traits that the review looks for: their face changes with pain, and their mood seems to change after bad experiences. The studies are in the stage above.']],
      odd: () => ['Not the same source as the stage above. ', 'For the chance of sentience, sheep take AIM\u2019s average for large mammals. No such average exists for the welfare range, because pigs are the only mammal with a value.'] },
    rabbits: { row: 'Rabbits', step: BORROW('R5.1', 'Borrow the value for pigs', 'We found no published welfare range for rabbits: Rethink Priorities did not study them. We use the value for pigs, the only mammals with an estimate.', 'pigs', '0.4583', 'Pigs are the only mammals that Rethink Priorities studied, so every other choice is further away.', 'Rabbits and pigs belong to different orders and live very different lives.'),
      verdict: () => ['A usable stand-in, but a loose one. ', 'Rabbits and pigs are both mammals, and little more. We keep it because we found no closer animal with an estimate.'],
      others: (v) => [['Rethink Priorities\u2019 value for pigs, 2024 (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate for pigs', v.rp('Pigs', 'mean')], ['The same as a human', 1]],
      heading: 'What supports this stand-in', proof: (link) => [VERTEBRATES(link, 'pigs, whose value we borrow, but not rabbits')],
      odd: () => ['What it changes. ', 'With this value, we can work out a first yearly total for rabbits (stage 6). It is experimental, and only joins the totals of the Dashboard if you tick a box.'] },
    chickens: { row: 'Chickens', where: 'We take the mean worked out from Rethink Priorities\u2019 2024 book (chapter 8, tables 8.1 and 8.6, pp. 224 and 233), 0.46: it is the most recent estimate, and it was made for chickens.',
      verdict: (v) => ['The estimate was made for chickens, but it is very uncertain. ', both(v) + 'Almost anything is possible.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (our default)', v.used], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Chickens', 'mean')]],
      proof: (link, v) => [traits('Chickens', 'chickens')(link, v), VERTEBRATES(link, 'chickens')],
      odd: () => ['Why it matters. ', 'The chicken total uses this value, and moves in proportion to it. You can pick another one in Agree to disagree.'] },
    octopus: { row: 'Octopuses', name: 'octopuses', step: STEP_BOOK('O5.1', 'octopuses', '0.36'),
      verdict: (v) => ['The estimate was made for octopuses, but it is very uncertain. ', both(v)],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Octopuses', 'mean')]],
      proof: (link, v) => [traits('Octopuses', 'octopuses')(link, v), INVERTEBRATES(link, 'octopuses')],
      odd: () => ['One limit to know. ', 'An octopus is built very differently from us, with most of its nerve cells in its arms. Traits chosen with other animals in mind may miss part of what it feels.'] },
    carp: { row: 'Carp', step: STEP_BOOK('CP5.1', 'carp', '0.3429'),
      verdict: (v) => ['The estimate was made for carp, but it is very uncertain. ', both(v) + 'The value of 2023 was close: ' + n2(v.rp('Carp', 'mean')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Carp', 'mean')]],
      proof: (link, v) => [traits('Carp', 'carp')(link, v), ['The team suspects that the low scores of fish are \u201clargely due to a lack of research\u201d (', link(POST, 'Rethink Priorities, 2023'), ').']],
      odd: () => ['One limit to know. ', 'Part of the evidence for carp comes from its relatives, zebrafish and goldfish, which are used a lot in laboratories.'] },
    salmon: { row: 'Salmon', step: STEP_2023('SA5.1', 'salmon', '0.300', 'It is an estimate of 2023. The 2024 book has none for salmon.'),
      verdict: (v) => ['The estimate was made for salmon, but it is very uncertain, and maybe a little low. ', 'Its range goes from ' + n2(v.used5) + ' to ' + n2(v.used95) + '. ' + ABOVE],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.median], ['The same estimate, without the models that count brain cells', v.rp('Salmon', 'mean_without_neurons')], ['The high end of the range', v.used95]],
      proof: (link, v) => [traits('Salmon', 'salmon')(link, v), MISSING(link), ['The team itself suspects that the lower scores of fish are \u201clargely due to a lack of research\u201d (', link(POST, 'Rethink Priorities, 2023'), ').']],
      odd: (v) => ['Why it may be low. ', 'More than half of the traits have not been studied in salmon, and only ' + v.rp('Salmon', 'traits_judged_absent') + ' was judged absent. New studies could raise the value.'] },
    'rainbow-trout': { row: 'Rainbow trout', step: BORROW('RT5.1', 'Borrow the value for salmon', 'We found no published welfare range for rainbow trout: Rethink Priorities did not study them. We use its 2023 value for salmon.', 'salmon', '0.300', 'Trout and salmon belong to the same family.', 'A close relative is not the same animal. And the value for salmon may be a little low, because few of its traits have been studied.'),
      verdict: () => ['A close stand-in, for an uncertain value. ', 'Trout and salmon are close relatives and are farmed in similar ways. The weak point is the value for salmon itself.'],
      others: (v) => [['Rethink Priorities\u2019 value for salmon, 2023 (used here)', v.used], ['Its median', v.median], ['The same estimate, without the models that count brain cells', v.rp('Salmon', 'mean_without_neurons')], ['The high end of the range for salmon', v.used95]],
      heading: 'What supports this stand-in', proof: (link, v) => [traits('Salmon', 'salmon')(link, v), VERTEBRATES(link, 'salmon, whose value we borrow, but not rainbow trout'), ['Pain has been studied a lot in trout (see the stage above). So the same review done for trout might give a higher value.']], },
    shrimp: { row: 'Shrimp', where: 'We take the mean worked out from Rethink Priorities\u2019 2024 book (chapter 8, tables 8.1 and 8.6, pp. 224 and 233), 0.20: it is the most recent estimate, and it was made for shrimp.',
      verdict: (v) => ['Very little is known, and the number says so. ', both(v) + 'The estimate of the same organisation in 2023 had a mean twice as high, ' + n2(v.rp('Shrimp', 'mean')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (our default)', v.used], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Shrimp', 'mean')], ['The median of the 2023 estimate', v.rp('Shrimp', 'median')]],
      heading: 'What we know about shrimp', proof: (link, v) => [traits('Shrimp', 'shrimp')(link, v), INVERTEBRATES(link, 'shrimp'), MISSING(link)],
      odd: () => ['Why it matters. ', 'The shrimp total uses this value, and moves in proportion to it. You can pick another one in Agree to disagree.'] },
    crab: { row: 'Crabs', name: 'crabs', step: STEP_2023('CR5.1', 'crabs', '0.219', 'The mean is pulled up by a few models with very high values: the median is only 0.13.'),
      verdict: (v) => ['The estimate was made for crabs, but very little is known. ', 'Its range goes from ' + n2(v.used5) + ' to ' + n2(v.used95) + '. ' + ABOVE],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.median], ['The same estimate, without the models that count brain cells', v.rp('Crabs', 'mean_without_neurons')], ['The high end of the range', v.used95]],
      heading: 'What we know about crabs', proof: (link, v) => [traits('Crabs', 'crabs')(link, v), INVERTEBRATES(link, 'crabs'), MISSING(link)], },
    silkworm: { row: 'Silkworms', name: 'silkworms', step: STEP_2023('SW5.1', 'silkworms', '0.217', 'The mean is pulled up by a few models with very high values: the median is only 0.07.'),
      verdict: (v) => ['The estimate was made for silkworms, but it is close to a guess. ', 'Its range goes from ' + n2(v.used5) + ' to ' + n2(v.used95) + ', and its mean is three times its median. ' + ABOVE],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.median], ['The same estimate, without the models that count brain cells', v.rp('Silkworms', 'mean_without_neurons')], ['The high end of the range', v.used95]],
      heading: 'What we know about silkworms', proof: (link, v) => [traits('Silkworms', 'silkworms')(link, v), INVERTEBRATES(link, 'silkworms'), MISSING(link)],
      odd: (v) => ['Mean or median? ', 'We take the mean, which is the rule of the tool. For silkworms this choice matters a lot: the median would divide their SADs by three. You can type another value in Agree to disagree.'] },
    'black-soldier-fly': { row: 'Black soldier fly larvae', name: 'larvae', step: BORROW('BF5.1', 'Borrow the value for silkworms', 'Farmed black soldier flies are killed as larvae. We found no published welfare range for these larvae. We use the value for silkworms, which are the larvae of a moth.', 'silkworms', '0.217', 'Silkworms are the only larvae that Rethink Priorities studied, and we already use them for the chance of sentience of this animal. The value for adult black soldier flies, 0.21, is almost the same.', 'Flies and moths are distant insects, and the value for silkworms is itself close to a guess.'),
      verdict: () => ['A weak stand-in. ', 'We were close to leaving these larvae without a value. We kept one because two paths lead to nearly the same number: another larva (silkworms) and the same species as an adult.'],
      others: (v) => [['Rethink Priorities\u2019 value for silkworms, 2023 (used here)', v.used], ['Its median', v.median], ['Rethink Priorities\u2019 2024 book, for black soldier flies', v.of('Black soldier fly')], ['Rethink Priorities\u2019 2023 estimate for black soldier flies', v.rp('Black soldier flies', 'mean')], ['The high end of the range for silkworms', v.used95]],
      heading: 'What we know about larvae', proof: (link, v) => [FISCHER(link), traits('Black soldier flies', 'black soldier flies')(link, v), INVERTEBRATES(link, 'silkworms, whose value we borrow, but not the larvae of black soldier flies')],
      odd: () => ['One limit to know. ', 'A larva has far fewer brain cells than an adult fly (see the stage above). If the number of brain cells matters a lot, this value is too high.'] }
  };

  window.welfareStep = (id) => NOTES[id].step;
  /* the two files, side by side, with the arrows below, or one when the other has no row about this animal: the values of the 2024 book, and the online estimates of 2023 */
  window.welfareFiles = (a, id) => { const c = [BOOK, RP].filter((p) => !id || window.hasRows(p, id)).map((p) => a.fileCard(window.fileFor(p, id))); return c.length > 1 ? [a.lanes(...c.map((x) => [x])), a.conn2()] : [c[0], a.conn()]; };
  window.welfareBox = (id, h, load) => {
    const N = NOTES[id], name = N.name || id.replace(/-/g, ' '), box = h('div', { class: 'pbox none solidbox' }, h('p', { class: 'meta' }, 'Loading\u2026'));
    Promise.all([load(USED), load(RP), window.CALC.loadBook(load)]).then(([u, p, K]) => {
      const get = (t) => (n, c) => parseFloat(t.find((r) => r[0] === n)[t[0].indexOf(c)]), own = get(u);
      const v = { used: own(N.row, 'mean'), used5: own(N.row, 'p5'), median: own(N.row, 'median'), used95: own(N.row, 'p95'), of: (n) => own(n, 'mean'), rp: get(p), both: K[N.row] };
      window.solidBody(box, h, N, v, 'Welfare range', name, id, 'welfare');
    }).catch((e) => { console.error(e); box.replaceChildren(h('p', { class: 'warn' }, 'The files could not be loaded.')); });
    return box;
  };
})();
