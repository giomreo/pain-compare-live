/* The chance of sentience of every animal of the Data tab: the files with the estimates, the step, and how solid the value is.
   window.SPECIES_FEEL[id](api, h, load) gives the boxes shown before the table of values in stage 4 (js/species-timeline.js). The welfare ranges are in js/welfare-notes.js.
   Chickens and shrimp have their own step (C4.1, S4.1): they take only the files (window.sentienceFiles) and the box (window.sentienceBox).
   TO ADD AN ANIMAL: one entry of NOTES. Every number is read from a file of the Data tab. */
(function () {
  const LAND = 'data/aim/mammal-bird-sentience-inputs.csv', FISH = 'data/aim/fish-sentience-inputs.csv', RP24 = 'data/rp/probability-of-sentience-2024.csv', RP = 'data/rp/probability-of-sentience-2023.csv', SHARED = 'data/aim/sentience-estimates-by-animal.csv';
  const gm = (v) => Math.exp(v.reduce((a, x) => a + Math.log(x), 0) / v.length), n2 = (v) => v.toFixed(2);

  const DECLARATION = 'https://groups.google.com/g/AR-News/c/Krjq7iwGX-8', RP_DOC = 'https://docs.google.com/document/d/1xUvMKRkEOJQcc6V7VJqcLLGAJ2SsdZno0jTIUb61D8k/edit';

  const SURVEY = 'https://news.emory.edu/features/2024/11/snapshot-scientific-thought-emotions-animals', BIRCH = 'https://www.lse.ac.uk/News/News-Assets/PDFs/2021/Sentience-in-Cephalopod-Molluscs-and-Decapod-Crustaceans-Final-Report-November-2021.pdf';

  /* the two usual steps: the mean of the 2024 book, or AIM's combined value when the animal is not in it */
  const BOOK = (id, name, val) => ({ id, title: 'Take the estimate of the 2024 book', did: 'We take the mean of Rethink Priorities\u2019 2024 book (chapter 8, table 8.1, p. 224), our default source.',
    calc: [['Chance of sentience', 'mean of the 2024 book', val]], why: 'It is the most recent source, and it comes with a range.', limits: 'All the estimates here come from one organisation.' });
  const COMBINED = (id, name, n, val, limits) => ({ id, title: 'Combine the estimates, as AIM does', did: 'We use AIM\u2019s combined value: the geometric mean of the ' + n + ' estimates for ' + name + ' in its sheet, an average less swayed by one very high value.',
    calc: [['Chance of sentience', 'geometric mean of the ' + n + ' estimates', val]], why: 'This animal is not in Rethink Priorities\u2019 2024 book, our default source. Our rule is then to take AIM\u2019s combined value.',
    check: 'We worked it out again from the ' + n + ' estimates and found the same value.', limits });

  /* evidence that holds for a whole group */
  const fish = (link) => [
    ['The New York Declaration on Animal Consciousness (2024) sees \u201cat least a realistic possibility\u201d of conscious experience in all vertebrates, fishes included (', link(DECLARATION, 'text'), ').'],
    ['In a survey of 100 researchers of animal behaviour, 53% said that most or all fish have emotions (', link(SURVEY, 'Emory University, 2024'), '). This is a share of researchers, not a chance of sentience.']];
  const crust = (link) => [
    ['The New York Declaration on Animal Consciousness (2024) sees \u201cat least a realistic possibility\u201d of conscious experience in decapod crustaceans (', link(DECLARATION, 'text'), ').']];
  /* evidence that holds for every mammal */
  const mammals = (link) => [
    ['Scientists broadly agree about mammals. The New York Declaration on Animal Consciousness (2024) speaks of \u201cstrong scientific support\u201d for conscious experience in mammals (', link(DECLARATION, 'text'), '), and the Cambridge Declaration (2012) says that all mammals have the brain structures it needs (', link('https://www.ocf.berkeley.edu/%7Ejfkihlstrom/ConsciousnessWeb/PDFs/CambridgeDeclarationOnConsciousness.pdf', 'text'), ').'],
    ['In a survey of 100 researchers of animal behaviour, 89% said that most or all mammals other than primates have emotions (', link(SURVEY, 'Emory University, 2024'), '). This is a share of researchers, not a chance of sentience.']];

  /* row: the name in the shared file. files: the files shown first, one or two; the estimates are read from the first one. step: the step box. verdict, others, proof, odd: the texts of the box "How solid is it?"; v = the values read from the files */
  const NOTES = {
    rabbits: {
      row: 'Rabbits', files: [LAND],
      step: { id: 'R4.1', title: 'Borrow AIM\u2019s value for rodents', did: 'We found no published chance of sentience for rabbits. AIM\u2019s sheet has a value for rodents, their closest relatives in it, so we use that one. AIM had no estimate for rodents either: it took the geometric mean of all its estimates for large mammals and birds.',
        calc: [['Chance of sentience', 'geometric mean of the 12 estimates', '0.8461']],
        why: 'When Rethink Priorities did not study an animal, our rule is to use AIM\u2019s combined value.',
        check: 'We worked it out again from the 12 estimates and found 0.8468. The small gap comes from rounding: the sheet shows two decimals only. With the third decimal of the estimates for pigs (0.925) and chickens (0.876), read in Rethink Priorities\u2019 own document of 2023, we get 0.8461.',
        limits: 'The 12 estimates come from only two organisations, and several share the same author or method. No range is given, so the uncertainty of this value is not known.' },
      verdict: (v) => ['That rabbits can feel is well supported. The exact number is not. ', 'None of the 12 estimates is about a rabbit, or even a rodent, and a third of them are about chickens. We think ' + n2(v.used) + ' is reasonable, and maybe a little low.'],
      others: (v) => [['AIM\u2019s value for rodents (used here)', v.used], ['Only the mammals of the list', gm(v.of('mammal'))], ['The lowest single estimate', Math.min(...v.of('bird'))]],
      proof: (link) => [...mammals(link), ['Rabbits show pain on their face. When their ears were tattooed, a scale of facial changes went up, but not when a numbing cream was used first (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC3436883/', 'Keating et al., 2012'), ', 8 rabbits). It shows a reaction to pain, which is strong evidence but not proof of feeling.']], },
    sheep: {
      row: 'Sheep', files: [LAND],
      step: { id: 'SH4.1', title: 'Use AIM\u2019s value for large mammals', did: 'We found no published chance of sentience for sheep. AIM\u2019s sheet has none either, and gives sheep the value of the whole group of large mammals: the geometric mean of its 8 estimates for cattle, pigs and chimpanzees. We use that value.',
        calc: [['Chance of sentience', 'geometric mean of the 8 estimates for mammals', '0.8656']],
        why: 'When Rethink Priorities did not study an animal, our rule is to use AIM\u2019s combined value.',
        check: 'We worked it out again from the 8 estimates and found 0.8662. The small gap comes from rounding: the sheet shows two decimals only. With the third decimal of the second estimate for pigs (0.925), read in Rethink Priorities\u2019 own document of 2023, we get 0.8656.',
        limits: 'The 8 estimates come from only two organisations, and several share the same author or method. No range is given, so the uncertainty of this value is not known.' },
      verdict: (v) => ['That sheep can feel is well supported. The exact number is not. ', 'None of the 8 estimates is about sheep, but half of them are about cattle, which are close relatives, and all are about mammals. We think ' + n2(v.used) + ' is reasonable, and maybe a little low.'],
      others: (v) => [['AIM\u2019s value for large mammals (used here)', v.used], ['The highest single estimate', Math.max(...v.of('mammal'))], ['The lowest single estimate', Math.min(...v.of('mammal'))]],
      proof: (link) => [
        ...mammals(link),
        ['Sheep show pain on their face. A scale of facial changes was higher in sheep with footrot or an infected udder, and went down once they were treated (', link('https://www.repository.cam.ac.uk/handle/1810/253261', 'McLennan et al., 2016'), ', 90 sick sheep and 50 healthy ones).'],
        ['Bad experiences seem to change their mood. After nine weeks of stressful events, lambs were slower to approach a bucket when they could not tell if it held food, as if they expected the worst (', link('https://rune.une.edu.au/web/handle/1959.11/15930', 'Destrez et al., 2013'), ', 48 lambs). The evidence is mixed: in another study, 30 ewes that had been through stress were slightly more optimistic than the others before shearing, and no different after it (', link('https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6353200/', 'PMC6353200'), ').'],
        ['Both show reactions that fit with feeling, which is strong evidence but not proof.']], },
    salmon: {
      row: 'Salmon', files: [FISH, RP],
      step: { id: 'SA4.1', title: 'Use AIM\u2019s value for fish', did: 'AIM\u2019s sheet gives salmon the value of its whole group of fish: the geometric mean of the 5 estimates for rainbow trout, carp and salmon. We use that value.',
        calc: [['Chance of sentience', 'geometric mean of the 5 estimates', '0.5698']],
        why: 'When an animal is not in Rethink Priorities\u2019 2024 book, our rule is to use AIM\u2019s combined value.',
        check: 'We worked it out again from the 5 estimates and found 0.5688. The small gap comes from rounding: the sheet shows two decimals only. With the third decimal of the estimates for carp (0.453) and salmon (0.451), read in Rethink Priorities\u2019 own document of 2023, we get 0.5698.',
        limits: 'Only one of the 5 estimates is about salmon. AIM gives no range for this value.' },
      verdict: (v) => ['That salmon can feel is likely, but not certain. ', 'The estimates for fish go from 0.45 to 0.70, and Rethink Priorities\u2019 own range for salmon is very wide: ' + n2(v.rp('Salmon', 'p5')) + ' to ' + n2(v.rp('Salmon', 'p95')) + '. We think ' + n2(v.used) + ' is a reasonable middle, and nothing more precise than that.'],
      others: (v) => [['AIM\u2019s value for fish (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate for salmon itself', v.rp('Salmon', 'mean')], ['The low end of its range', v.rp('Salmon', 'p5')], ['The high end of its range', v.rp('Salmon', 'p95')]],
      heading: 'What we know about salmon',
      proof: (link) => [
        ['The New York Declaration on Animal Consciousness (2024) sees \u201cat least a realistic possibility\u201d of conscious experience in all vertebrates, fishes included (', link(DECLARATION, 'text'), ').'],
        ['Salmon moved suddenly to water above about 28 °C swam faster, shook their heads and bumped into the tank within seconds (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7386744', 'Nilsson et al., 2019'), ', 82 fish). The authors see a reaction to harm or to pain, and say that watching the fish cannot tell which.']],
      odd: (v) => ['Why not use the estimate made for salmon? ', 'It exists, ' + n2(v.rp('Salmon', 'mean')) + ', and it is one of the 5. But it may be too low, for two reasons found in the ', ['document behind it'], ': the earlier judgements it builds on did not include fish, so it starts from the value of an animal without a backbone, and it counts every ability not yet studied as absent. The other fish help to balance this.'] },
    pigs: {
      row: 'Pigs', files: [RP24, RP], step: BOOK('P4.1', 'pigs', '0.96'),
      verdict: (v) => ['That pigs can feel is well supported. ', 'The range of the book goes from ' + n2(v.book('Pigs', 'p5')) + ' to ' + n2(v.book('Pigs', 'p95')) + ', and both estimates for pigs are above 0.90. They come from the same organisation, though.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['Rethink Priorities\u2019 2023 estimate', v.rp('Pigs', 'mean')], ['The book\u2019s median', v.book('Pigs', 'median')], ['The low end of the book\u2019s range', v.book('Pigs', 'p5')]],
      proof: (link) => [...mammals(link),
        ['Pain relief changes how piglets react to castration. With a local anaesthetic, they cried out less loudly and struggled less (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC3123560', 'Hansson et al., 2011'), ', 557 piglets).'],
        ['Their faces change too: a scale of facial changes was higher in the hours after castration, and back to normal after 7 hours (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC5394162', 'Viscardi et al., 2017'), ', 19 piglets).']], },
    cattle: {
      row: 'Cattle', files: [RP], step: { id: 'CA4.1', title: 'Take Rethink Priorities\u2019 estimate of 2023', did: 'The values we have from Rethink Priorities\u2019 2024 book do not include cattle. We take the mean that its model gave for cows in 2023.',
        calc: [['Chance of sentience', 'mean of the 2023 estimate for cows', '0.91']], why: 'The estimate was made for this animal, with a published method and a range.', limits: 'All the estimates here come from one organisation and one model.' },
      verdict: (v) => ['That cattle can feel is well supported. The exact number is not. ', 'Its range goes from ' + n2(v.rp('Cows', 'p5')) + ' to ' + n2(v.rp('Cows', 'p95')) + '. Given the evidence below, we think ' + n2(v.used) + ' is reasonable.'],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.rp('Cows', 'median')], ['The low end of its range', v.rp('Cows', 'p5')], ['The high end of its range', v.rp('Cows', 'p95')]],
      proof: (link) => [...mammals(link),
        ['Pain seems to change the mood of calves. After their horn buds were burnt off, they reacted to unclear signals as if they expected the worst, for at least 22 hours (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC3851165', 'Neave et al., 2013'), ', 17 calves).']] },
    chickens: {
      row: 'Chickens', files: [RP24, RP],
      where: 'We take the mean of Rethink Priorities\u2019 2024 book (chapter 8, table 8.1, p. 224), 0.87: it is the most recent source, and it comes with a range.',
      verdict: (v) => ['That chickens can feel is well supported. ', 'The estimate of 2023 is almost the same, and the range of the book goes from ' + n2(v.book('Chickens', 'p5')) + ' to ' + n2(v.book('Chickens', 'p95')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (our default)', v.used], ['Its median', v.book('Chickens', 'median')], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Chickens', 'mean')], ['The low end of the book\u2019s range', v.book('Chickens', 'p5')]],
      heading: 'What we know about chickens',
      proof: (link) => [
        ['The New York Declaration on Animal Consciousness (2024) speaks of \u201cstrong scientific support\u201d for conscious experience in birds (', link(DECLARATION, 'text'), ').'],
        ['In a survey of 100 researchers of animal behaviour, 78% said that most or all birds have emotions (', link(SURVEY, 'Emory University, 2024'), '). This is a share of researchers, not a chance of sentience.'],
        ['Lame meat chickens ate more of the food that contained a painkiller than healthy ones did, and the lamer they were, the more they took (', link('https://stafforini.com/works/danbury-2000-self-selection-of/', 'Danbury et al., 2000'), '). It suggests that lameness hurts, and that they seek relief.']],
      odd: () => ['Where to change it. ', 'The chicken total uses this value. You can pick another one in Agree to disagree.'] },
    'rainbow-trout': {
      row: 'Rainbow trout', files: [FISH], step: COMBINED('RT4.1', 'rainbow trout', 2, '0.6481', 'The 2 estimates come from the same report of 2017. No range is given.'),
      verdict: (v) => ['That trout can feel is likely, but the number rests on one report. ', 'Its two estimates, 0.60 and 0.70, answer two slightly different questions. We think ' + n2(v.used) + ' is reasonable.'],
      others: (v) => [['AIM\u2019s combined value (used here)', v.used], ['The lower of its two estimates', Math.min(...v.est('Rainbow trout'))], ['The higher of the two', Math.max(...v.est('Rainbow trout'))]],
      heading: 'What we know about trout',
      proof: (link) => [...fish(link),
        ['Pain in trout has been studied a lot. After an acid was injected into their lips, they rocked, rubbed their lips and took much longer to eat again. Morphine reduced the rocking and rubbing (', link('https://core.ac.uk/download/480649266.pdf', 'Sneddon, 2003'), ', 25 fish).']], },
    carp: {
      row: 'Carp', files: [RP24, RP], step: BOOK('CP4.1', 'carp', '0.70'),
      verdict: (v) => ['That carp can feel is likely, but the sources disagree on how likely. ', 'The range of the 2024 book goes from ' + n2(v.book('Carp', 'p5')) + ' to ' + n2(v.book('Carp', 'p95')) + ', while the estimate of the same organisation in 2023 was only ' + n2(v.rp('Carp', 'mean')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['The book\u2019s median', v.book('Carp', 'median')], ['Rethink Priorities\u2019 2023 estimate', v.rp('Carp', 'mean')], ['The low end of the book\u2019s range', v.book('Carp', 'p5')]],
      heading: 'What we know about carp',
      proof: (link) => [...fish(link),
        ['The signs of pain in carp are not always visible. After an acid injection in the lips, 2 of 5 carp rocked or rubbed their lips, and their breathing and swimming did not change clearly (', link('https://core.ac.uk/download/480648909.pdf', 'Reilly et al., 2008'), ', 16 carp). With so few fish, this does not show that they feel little.']],
      odd: () => ['Why 2023 was lower. ', 'The earlier ', ['model'], ' started from the value of an animal without a backbone, because no earlier judgement covered fish, and it counted every ability not yet studied as absent.'] },
    shrimp: {
      row: 'Shrimp', files: [RP24],
      where: 'We take the mean of Rethink Priorities\u2019 2024 book (chapter 8, table 8.1, p. 224), 0.40: it is the most recent source, and it comes with a range.',
      verdict: (v) => ['We do not know whether shrimp can feel, and the number says so. ', 'The range of the book goes from ' + n2(v.book('Shrimp', 'p5')) + ' to ' + n2(v.book('Shrimp', 'p95')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (our default)', v.used], ['Its median', v.book('Shrimp', 'median')], ['The low end of its range', v.book('Shrimp', 'p5')], ['The high end of its range', v.book('Shrimp', 'p95')]],
      heading: 'What we know about shrimp',
      proof: (link) => [...crust(link),
        ['Farmed shrimp themselves are little studied. The review made for the UK government found strong evidence for 1 of its 8 criteria, that they have the nerves that detect harm, and says that these shrimp \u201chave barely been studied\u201d (', link(BIRCH, 'Birch et al., 2021'), '). It adds that missing evidence does not mean that they cannot feel, and recommends that all decapods, shrimp included, be treated as sentient animals in the law.']],
      odd: () => ['Why it matters. ', 'The shrimp total uses this value, and moves in proportion to it. You can pick another one in Agree to disagree.'] },
    crab: {
      row: 'Crabs', name: 'crabs', files: [RP], step: { id: 'CR4.1', title: 'Take Rethink Priorities\u2019 estimate of 2023', did: 'The values we have from Rethink Priorities\u2019 2024 book do not include crabs. We take the mean that its model gave for them in 2023.',
        calc: [['Chance of sentience', 'mean of the 2023 estimate', '0.426']],
        why: 'The estimate was made for crabs, with a published method and a range. It also fits a large review made for the UK government (Birch et al., 2021), which found strong evidence that crabs can feel.',
        limits: ['The review gives no number, so it cannot confirm 0.43 exactly.', 'The estimate comes from one model, with a very wide range (0.08 to 0.85).'] },
      verdict: (v) => ['That crabs can feel is likely, but the number is uncertain. ', 'Its range goes from ' + n2(v.rp('Crabs', 'p5')) + ' to ' + n2(v.rp('Crabs', 'p95')) + '. Given the evidence below, we think ' + n2(v.used) + ' is reasonable, and maybe still a little low.'],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.rp('Crabs', 'median')], ['The low end of the range', v.rp('Crabs', 'p5')], ['The high end of the range', v.rp('Crabs', 'p95')]],
      heading: 'What we know about crabs',
      proof: (link) => [...crust(link),
        ['The review made for the UK government speaks of \u201cstrong evidence of sentience in true crabs\u201d: they clearly meet 5 of its 8 criteria (', link(BIRCH, 'Birch et al., 2021'), ').'],
        ['Shore crabs learned to avoid a shelter where they got electric shocks (', link('https://cob.silverchair.com/jeb/article/216/3/353/11942/Shock-avoidance-by-discrimination-learning-in-the', 'Magee and Elwood, 2013'), ', 90 crabs). In a second study with another set-up they did not learn which shelter to avoid, but left it more and more often (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC4958278', 'Magee and Elwood, 2016'), ', 80 crabs).']], },
    silkworm: {
      row: 'Silkworms', name: 'silkworms', files: [RP],
      step: { id: 'SW4.1', title: 'Take Rethink Priorities\u2019 estimate of 2023', did: 'The values we have from Rethink Priorities\u2019 2024 book do not include silkworms. We take the mean that its model gave for them in 2023.',
        calc: [['Chance of sentience', 'mean of the 2023 estimate', '0.082']], why: 'It is the only estimate we found for silkworms.', limits: 'One estimate only, from a model that starts from the value for earthworms.' },
      verdict: (v) => ['We do not know whether silkworms can feel, and the number says little more than that. ', 'Its range goes from ' + v.rp('Silkworms', 'p5') + ' to ' + n2(v.rp('Silkworms', 'p95')) + '. We think ' + n2(v.used) + ' may be too low, but we found no better number.'],
      others: (v) => [['Rethink Priorities\u2019 2023 estimate, mean (used here)', v.used], ['Its median', v.rp('Silkworms', 'median')], ['The high end of its range', v.rp('Silkworms', 'p95')]],
      heading: 'What we know about silkworms',
      proof: (link) => [
        ['Silkworms are the larvae of a moth. A review of 2022 finds \u201csubstantial evidence for pain\u201d in moth and butterfly larvae at their last stage: they meet 3 to 4 of its 8 criteria (', link('https://researchonline.lse.ac.uk/id/eprint/117533', 'Gibbons et al., 2022'), '). It also says that young insects are much less studied than adults.'],
        ['The New York Declaration on Animal Consciousness (2024) sees \u201cat least a realistic possibility\u201d of conscious experience in insects (', link(DECLARATION, 'text'), '). It does not speak of larvae.'],
        ['We found no study of pain in silkworms themselves, though we may have missed one.']],
      odd: () => ['Why the value may be too low. ', 'The earlier judgements behind it did not include silkworms, so the ', ['model'], ' starts from the value for earthworms. It also counts every ability not yet studied as absent, and larvae are little studied.'] },
    octopus: {
      row: 'Octopuses', name: 'octopuses', files: [RP24, RP], step: BOOK('O4.1', 'octopuses', '0.75'),
      verdict: (v) => ['That octopuses can feel is well supported. ', 'The estimates of 2024 and 2023 agree. The range of the book goes from ' + n2(v.book('Octopuses', 'p5')) + ' to ' + n2(v.book('Octopuses', 'p95')) + '.'],
      others: (v) => [['Rethink Priorities\u2019 2024 book, mean (used here)', v.used], ['Its median', v.book('Octopuses', 'median')], ['Rethink Priorities\u2019 2023 estimate, mean', v.rp('Octopuses', 'mean')], ['The low end of the book\u2019s range', v.book('Octopuses', 'p5')]],
      proof: (link) => [
        ['The review made for the UK government speaks of \u201cvery strong evidence of sentience in octopods\u201d: they clearly meet 7 of its 8 criteria (', link(BIRCH, 'Birch et al., 2021'), ').'],
        ['After an injection of acid, octopuses avoided the place where they had felt it, even if they liked it before. They then preferred the place where they had received a numbing drug (', link('https://pmc.ncbi.nlm.nih.gov/articles/PMC7941037', 'Crook, 2021'), ', 8 octopuses with acid, 7 without). This suggests more than a reflex.'],
        ['In a survey of 100 researchers of animal behaviour, 72% said that most or all octopuses, squid and cuttlefish have emotions (', link(SURVEY, 'Emory University, 2024'), '). This is a share of researchers, not a chance of sentience.']],
      odd: () => ['One limit to know. ', 'Both estimates come from the same organisation, so they agree more easily than independent ones would.'] },
    'black-soldier-fly': {
      row: 'Black soldier fly larvae', name: 'larvae', files: [RP, RP24],
      step: { id: 'BF4.1', title: 'Borrow the value for silkworms', did: 'Farmed black soldier flies are killed as larvae, and we found no published chance of sentience for these larvae. We use the value for silkworms, which are the larvae of a moth.',
        calc: [['Chance of sentience', 'mean of the 2023 estimate for silkworms', '0.082']],
        why: 'Rethink Priorities has a value for black soldier flies, but larvae have far fewer brain cells than adults. The lead researcher of Rethink Priorities\u2019 project also suggested using the silkworm estimates for these larvae.',
        limits: 'It rests on one single estimate, about another species.' },
      verdict: (v) => ['We do not know whether these larvae can feel, and the number says little more than that. ', 'Rethink Priorities\u2019 range for silkworms goes from ' + v.rp('Silkworms', 'p5') + ' to ' + n2(v.rp('Silkworms', 'p95')) + '. We think ' + n2(v.used) + ' may be too low, but we found no better number.'],
      others: (v) => [['Rethink Priorities\u2019 value for silkworms (used here)', v.used], ['The high end of its range for silkworms', v.rp('Silkworms', 'p95')], ['Rethink Priorities\u2019 2023 estimate for black soldier flies', v.rp('Black soldier flies', 'mean')], ['Rethink Priorities\u2019 2024 book, for black soldier flies', v.bsf]],
      heading: 'What we know about larvae',
      proof: (link) => [
        ['For a higher value: a review of 2022 finds \u201csubstantial evidence for pain\u201d in some young insects, flies included. They meet 3 to 4 of its 8 criteria, and adult flies meet 6 (', link('https://researchonline.lse.ac.uk/id/eprint/117533', 'Gibbons et al., 2022'), '). It also says that young insects are much less studied.'],
        ['For a lower value: a larva has about 20,000 brain cells in its last stage, and the adult fly 330,000 (', link('https://forum.effectivealtruism.org/posts/E7xdBbxqPNLjhrnz6/if-adult-insects-matter-how-much-do-juveniles-matter', 'Fischer and Sandall, 2023'), '). Most of the difference is for sight, and the authors warn that this does not give a chance of sentience.'],
        ['For this borrowing: asked if its fly values are mostly about adults, the lead researcher of Rethink Priorities\u2019 project answered that the silkworm estimates are probably fine for these larvae (', link('https://forum.effectivealtruism.org/posts/Qk3hd6PrFManj8K6o/rethink-priorities-welfare-range-estimates', 'comments under the 2023 estimates'), ').'],
        ['The New York Declaration on Animal Consciousness (2024) sees \u201cat least a realistic possibility\u201d of conscious experience in insects (', link(DECLARATION, 'text'), '). It does not speak of larvae.']],
      odd: (v) => ['Why the value may be too low. ', 'The earlier judgements behind it did not include silkworms, so the ', ['model'], ' starts from the value for earthworms. It also counts every ability not yet studied as absent, and larvae are little studied.'] }
  };

  /* fills a box "How solid is it?", the same for the chance of sentience and the welfare range (js/welfare-notes.js): N = the texts, v = the values, col = the name of the value, name = the animal, id and part = where its grade is (window.CONFIDENCE) */
  window.solidBody = (box, h, N, v, col, name, id, part) => {
    const link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener', class: 'xl' }, t), lead = ([b, ...t]) => h('p', {}, h('b', {}, b), ...t.map((x) => (Array.isArray(x) ? link(RP_DOC, x[0]) : x)));   // [text] in a list = a link to Rethink Priorities' document
    const eff = (x) => { if (x / v.used >= 2) return '\u00d7' + (x / v.used).toFixed(1); const d = Math.round((x / v.used - 1) * 100); return d === 0 ? 'none' : (d > 0 ? '+' : '\u2212') + Math.abs(d) + '%'; };
    box.replaceChildren(window.solidHead('How solid is ' + n2(v.used) + '?', id, part), N.where ? h('p', {}, N.where) : '', lead(N.verdict(v)),
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Other choices we could make', col, 'Effect on the SADs of ' + name].map((c) => h('th', {}, c)))), h('tbody', {}, ...N.others(v).map(([n, x]) => h('tr', {}, h('td', {}, n), h('td', {}, n2(x)), h('td', {}, eff(x))))))),
      h('p', {}, h('b', {}, N.heading || 'What supports a high value')), h('ul', {}, ...N.proof(link, v).map((x) => h('li', {}, ...x))), N.odd ? lead(N.odd(v)) : '');
  };

  /* the box "How solid is it?" of an animal */
  window.sentienceBox = (id, h, load) => {
    const N = NOTES[id], name = N.name || id.replace(/-/g, ' ');
    const box = h('div', { class: 'pbox none solidbox' }, h('p', { class: 'meta' }, 'Loading\u2026'));
    Promise.all([load(N.files[0]), load(SHARED), load(RP)]).then(([t, s, p]) => {
      const rows = t.slice(1).filter((r) => r.length >= 4), at = (n, c) => parseFloat(s.find((r) => r[0] === n)[s[0].indexOf(c)]);
      const aim = (n) => at(n, 'aim_combined'), book = (n, c) => at(n, 'rp_book_2024_' + c), mean = book(N.row, 'mean'), own = Number.isNaN(mean) ? at(N.row, 'rp_2023_mean') : mean;
      const v = { used: Number.isNaN(own) ? aim(N.row) : own, aim, book, bsf: book('Black soldier fly', 'mean'),
        rp: (n, c) => parseFloat(p.find((r) => r[0] === n)[p[0].indexOf(c)]), of: (g) => rows.filter((r) => r[1] === g).map((r) => parseFloat(r[3])), est: (n) => rows.filter((r) => r[0] === n).map((r) => parseFloat(r[3])) };
      window.solidBody(box, h, N, v, 'Chance of sentience', name, id, 'sentience');
    }).catch(() => box.replaceChildren(h('p', { class: 'warn' }, 'The files could not be loaded.')));
    return box;
  };
  /* its files, one or two side by side, with the arrows below; a = { fileCard, conn, conn2, lanes } */
  window.sentienceFiles = (id, a) => {
    const cards = NOTES[id].files.map((f) => a.fileCard(window.fileFor(f, id)));
    return cards.length > 1 ? [a.lanes(...cards.map((c) => [c])), a.conn2()] : [cards[0], a.conn()];
  };
  window.SPECIES_FEEL = Object.fromEntries(Object.entries(NOTES).filter(([, N]) => N.step).map(([id, N]) => [id, (a, h, load) =>
    [...window.sentienceFiles(id, a), a.stepBox(N.step), a.conn()]]));
})();
