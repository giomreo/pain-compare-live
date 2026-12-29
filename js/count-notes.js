/* The number of animals farmed in a year, for the animals that are not in the totals yet: stage 2 of their pages (js/species-timeline.js) and a column of the Data overview (js/app.js).
   window.countStage(a, id, h, load) gives the boxes of the stage. window.countOf(id, load) gives { lo, used, hi } in animals a year (lo and hi are missing for a single number).
   Chickens and shrimp have their own timelines (js/raw-chickens.js, js/raw-shrimp.js).
   TO ADD AN ANIMAL: its file in RAW_FILES below, one entry of NOTES, its count and countKind in window.EVIDENCE and its grade in window.CONFIDENCE (js/content.js). Every number is read from a file of the Data tab. */
(function () {
  const LAND = 'data/fao/fao-world-2024-mammals.csv', WATER = 'data/fao/fao-farmed-fish-crabs-octopus.csv', COCOONS = 'data/fao/fao-silkworm-cocoons-2024.csv', WEIGHTS = 'data/counts/fish-mean-weights.csv', CRABW = 'data/counts/crab-mean-weights.csv', TYPED = 'data/counts/published-counts.csv';
  const QCL = { source: 'FAO, FAOSTAT domain "Crops and livestock products" (QCL)', url: 'https://bulks-faostat.fao.org/production/Production_Crops_Livestock_E_All_Data_(Normalized).zip', page: 'https://www.fao.org/faostat/en/#data/QCL' };
  const MOOD = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10936281/', CRABPAGE = 'https://fishcount.org.uk/estimates/farmedcrustaceans/data02/fishcount_global_farmed_crustacean_estimate.php?selyear=2022&selcountry=*+All+countries+*',
    SILK = 'https://forum.effectivealtruism.org/posts/mZEuNcwTZxLnXrZR6/silk-production-global-scale-and-animal-welfare-issues', FLIES = 'https://rethinkpriorities.org/research-area/welfare-considerations-for-farmed-black-soldier-flies-hermetia-illucens/',
    FORECAST = 'https://rethinkpriorities.org/research-area/forecasting-farmed-animal-numbers-in-2033/', SISAL = 'https://forum.effectivealtruism.org/posts/fZkeMsH2YETGfyDrL/hiding-in-plain-sight-mexico-s-octopus-farm-research-facade',
    PESCANOVA = 'https://www.foodingredientsfirst.com/news/nueva-pescanova-abandons-octopus-farm.html';

  window.RAW_FILES.push(
    { path: LAND, set: '', kind: 'official', status: 'extract', name: 'Pigs, cattle, sheep and rabbits in the world, 2024 (FAOSTAT)',
      what: 'The world rows of FAO\u2019s large file, unchanged: animals slaughtered in 2024 and animals alive at one time, for pigs, cattle, sheep, and rabbits with hares.',
      use: 'the number of pigs (step P2.1), cattle (CA2.1), sheep (SH2.1) and rabbits (R2.1).', ...QCL,
      notes: ['The unit is in the file: \u201cAn\u201d means animals, \u201c1000 An\u201d means thousands of animals.', 'FAO adds up what countries report, and estimates the others. We added up the country rows of the large file: countries\u2019 own figures cover 84% of the pigs slaughtered, 59% of the cattle, 27% of the sheep and 7% of the rabbits.', 'Buffalo are not counted with cattle.', 'Downloaded on 23 December 2026. Fingerprint (SHA-256): 0b784a0c2c174aba59e51800b57496a39059264c4aace50d27ad3da54b0a2263.'] },
    { path: WATER, set: '', kind: 'official', status: 'extract', name: 'Tonnes of farmed fish, crabs and octopuses, by species and country',
      what: 'How many tonnes each country farmed in 2024: Atlantic and coho salmon, rainbow trout, eight kinds of carp, and crabs. For octopuses, every row since 2016. Farming only: nothing caught by fishing.',
      use: 'the number of salmon (step SA2.1), trout (RT2.1), carp (CP2.1) and crabs (CR2.1), and the check for octopuses (O2.1).',
      source: 'FAO, Global Aquaculture Production, release 2026.1.0', page: 'https://www.fao.org/fishery/en/collection/aquaculture', url: 'https://www.fao.org/fishery/static/Data/Aquaculture_2026.1.0.zip',
      notes: ['Rows cut out of FAO\u2019s large file, unchanged. We only added the names of the countries and species in front, from FAO\u2019s own lists. FAO has no name for two of the groups, so we wrote \u201cCrucian carps (Carassius)\u201d and \u201cMud crabs NEI\u201d.', 'Values are in tonnes of live weight.', 'In the last column, A is a country\u2019s own figure, I was filled in by FAO, and Q means that the value exists but is kept confidential.', 'Downloaded on 23 December 2026. Fingerprint (SHA-256): ef7ed3a33a8d8e8e45a20455573d17bc7837a7455f51ff4ce65905e110478295.'] },
    { path: WEIGHTS, set: '', kind: 'peer', status: 'typed', name: 'What one farmed fish weighs at slaughter',
      what: 'For ten kinds of farmed fish, the lowest and highest mean weight at slaughter, in grams. Next to them, the number of fish the study found for 2019, in millions.',
      use: 'turning FAO\u2019s tonnes into numbers of salmon (step SA2.1), trout (RT2.1) and carp (CP2.1).',
      source: 'Mood et al. (2023), Estimating global numbers of farmed fishes killed for food annually from 1990 to 2019, Animal Welfare', page: MOOD,
      notes: ['Copied from Table 3 of the study.', 'We checked the method: the same division, with FAO\u2019s tonnes for 2019, gives the study\u2019s own numbers for all ten, within 5%.', 'The weights were collected from many documents, for the years up to 2019. If fish are now killed heavier or lighter, our numbers for 2024 are off by as much.'] },
    { path: CRABW, set: '', kind: 'research', status: 'typed', name: 'What one farmed crab weighs at slaughter',
      what: 'For seven kinds of farmed crab, the lowest and highest mean weight, in grams, and whether it was measured on this crab or on a relative. Next to them, Fishcount\u2019s own numbers of crabs for 2022, in millions.',
      use: 'turning FAO\u2019s tonnes into a number of crabs (step CR2.1).',
      source: 'Fishcount, Estimated farmed crustacean numbers, 2020 to 2022 (Mood and Brooke, 2024)', page: CRABPAGE,
      notes: ['Copied from Fishcount\u2019s table for 2022, all countries. The last row is its total for crabs.', 'The method was published, but the weights were not checked by a scientific journal. They come from various web sources.', 'We checked the method: the same division, with the tonnes of 2022, gives Fishcount\u2019s own numbers.', 'Collected on 25 December 2026.'] },
    { path: TYPED, set: '', kind: 'research', status: 'typed', name: 'Published counts of silkworms and black soldier fly larvae',
      what: 'The numbers we found in reports, with their lowest and highest value, their year and their page. Two rows about Chinese silk come from a government figure in the press.',
      use: 'the number of silkworms (step SW2.1) and black soldier fly larvae (BF2.1), and the checks beside them.',
      source: 'Rethink Priorities; Ministry of Commerce of China. Each row names its own source', page: 'https://rethinkpriorities.org/research-area/forecasting-farmed-animal-numbers-in-2033/',
      notes: ['No official body counts these animals, so these are estimates by specialists.', 'We found the 200 to 300 billion black soldier flies in a 2022 report that quotes a 2020 one. We have not checked the calculation behind it.', 'Collected on 25 December 2026.'] },
    { path: COCOONS, set: '', kind: 'official', status: 'extract', name: 'Tonnes of silkworm cocoons, 2024 (FAOSTAT)',
      what: 'Four rows of FAO\u2019s large file, unchanged: the tonnes of cocoons made in 2024 in the world, mainland China, India and Uzbekistan.',
      use: 'checking the number of silkworms (stage 2). It is not used in the calculation.', ...QCL,
      notes: ['FAO estimated the values for the world, China and India itself (flag E).', 'Its value for China, 147,000 tonnes, is about five times lower than the figure of China\u2019s Ministry of Commerce, 744,000 tonnes.', 'Downloaded on 23 December 2026. Fingerprint (SHA-256): b62fc341f2e59b80b2ac690f909be1e828525a80bb037ff79968d9ba164e6446.'] });

  /* ---------- numbers ---------- */
  const up = (s) => s[0].toUpperCase() + s.slice(1);
  const fmt = (x) => { const [d, w] = x >= 1e12 ? [1e12, ' trillion'] : x >= 1e9 ? [1e9, ' billion'] : x >= 1e6 ? [1e6, ' million'] : [1, '']; return Number((x / d).toPrecision(3)).toLocaleString('en') + w; };
  const tonnes = (x) => (x >= 1e6 ? (x / 1e6).toFixed(2) + ' million tonnes' : Math.round(x).toLocaleString('en') + ' tonnes'), grams = (x) => Math.round(x).toLocaleString('en') + ' g';
  const range = (r) => (r.lo == null ? fmt(r.used) : fmt(r.lo) + ' to ' + fmt(r.hi));
  const col = (t, c) => t[0].indexOf(c), mid = (lo, hi) => ({ lo, hi, used: (lo + hi) / 2 });
  const CRABS = ['ERS', 'YAR', 'MUD', 'CRS', 'CRA', 'YLW', 'YUX'], CARP = ['FCG', 'SVC', 'BIC', 'FCP', 'CTT', 'LRH', 'CMG', 'WDX'];
  const read = (load) => Promise.all([LAND, WATER, WEIGHTS, TYPED, COCOONS, CRABW].map(load)).then(([land, water, weights, typed, cocoons, crabw]) => {
    const fao = (t) => (item, element) => { const r = t.slice(1).find((x) => x[col(t, 'Item')].startsWith(item) && x[col(t, 'Element')].startsWith(element)); return parseFloat(r[col(t, 'Value')]) * (r[col(t, 'Unit')] === '1000 An' ? 1000 : 1); };
    const iS = col(water, 'SPECIES.ALPHA_3_CODE'), iY = col(water, 'PERIOD'), iV = col(water, 'VALUE');
    const t = (codes, y) => water.slice(1).reduce((s, r) => s + (codes.includes(r[iS]) && r[iY] === String(y) ? parseFloat(r[iV]) : 0), 0);
    const g = (code) => { const r = weights.concat(crabw).find((x) => x[1] === code); return [parseFloat(r[2]), parseFloat(r[3])]; };
    const study = (code) => { const r = weights.find((x) => x[1] === code); return mid(parseFloat(r[4]) * 1e6, parseFloat(r[5]) * 1e6); };
    const fish = (codes, weightOf) => mid(codes.reduce((s, c) => s + t([c], 2024) * 1e6 / g(weightOf || c)[1], 0), codes.reduce((s, c) => s + t([c], 2024) * 1e6 / g(weightOf || c)[0], 0));   // tonnes x 1,000,000 = grams
    const pub = (what) => { const r = typed.find((x) => x[1] === what); return { lo: parseFloat(r[2]), mid: parseFloat(r[3]), hi: parseFloat(r[4]) }; };
    const area = (name) => parseFloat(cocoons.find((x) => x[col(cocoons, 'Area')] === name)[col(cocoons, 'Value')]);
    return { land: fao(land), t, g, study, fish, pub, area, crabs22: mid(parseFloat(crabw.find((x) => x[0] === 'All true crabs')[6]) * 1e6, parseFloat(crabw.find((x) => x[0] === 'All true crabs')[7]) * 1e6) };
  });

  /* ---------- the texts: calc = the number we use, others = [what, number or range] to compare it with ---------- */
  const KILLED = 'Producing Animals', ALIVE = 'Stocks';
  const mammal = (id, item, name, o) => ({ year: '2024', files: [[LAND]], calc: (D) => ({ used: D.land(item, KILLED) }),
    step: (D, r) => ({ id, title: 'Take FAO\u2019s world count', did: 'We take the number of ' + name + ' slaughtered in the world in 2024. ' + (o.also || ''), calc: [[up(name) + ' in a year', 'FAO, world, 2024', fmt(r.used)]],
      why: 'FAO is the most official source, and 2024 is its latest year. Slaughter counts each animal once, even when several live one after the other in the same place during a year.', limits: ['Animals that die on the farm are not counted, and neither are those that die before slaughter age. The real number is higher.', ...(o.limits || [])] }), ...o });
  const fishNote = (id, name, codes, o) => ({ year: '2024', files: [[WATER], [WEIGHTS]], calc: (D) => D.fish(codes),
    step: (D, r) => ({ id, title: 'Turn tonnes into fish', did: 'FAO counts farmed fish in tonnes, never one by one. We divide its tonnes by what one fish weighs at slaughter: the heaviest weight gives the lowest number, and the lightest gives the highest. We use the middle of the two.' + (o.more || ''),
      calc: o.lines(D, r), why: 'Mood et al. (2023) used the same method in a scientific journal, for numbers up to 2019. We only replaced the tonnes with those of 2024.',
      check: 'With FAO\u2019s tonnes for 2019, the same division gives the numbers of the study, within 5%.', limits: ['Fish that die before slaughter are not counted, and many do. The real number is higher.', ...(o.limits || [])] }), ...o });
  const oneFish = (code, name) => (D, r) => [['Tonnes in 2024', 'FAO, all countries', tonnes(D.t([code], 2024))], ['Lowest number', 'tonnes \u00f7 ' + grams(D.g(code)[1]), fmt(r.lo)], ['Highest number', 'tonnes \u00f7 ' + grams(D.g(code)[0]), fmt(r.hi)], [name, 'middle of the two', fmt(r.used)]];

  const NOTES = {
    pigs: mammal('P2.1', 'Meat of pig', 'pigs', {
      verdict: ['Solid. ', 'Countries\u2019 own figures cover 84% of the pigs, China included. FAO estimated the rest.'],
      others: (D) => [['Pigs alive at one time, FAO, 2024', { used: D.land('Swine', ALIVE) }]],
      points: ['More pigs are killed in a year than are alive at one time, because a pig raised for meat usually lives for about half a year.', 'Piglets that die before weaning are missing, and they may add a noticeable share.'] }),
    cattle: mammal('CA2.1', 'Meat of cattle', 'cattle', {
      also: 'Calves, meat cattle and dairy cows are counted together.', limits: ['Many cattle live for several years. Later, a pain that lasts all year may need the number of cattle alive instead.'],
      verdict: ['Solid. ', 'Countries\u2019 own figures cover 59% of the cattle. FAO estimated the rest, including China.'],
      others: (D) => [['Cattle alive at one time, FAO, 2024', { used: D.land('Cattle', ALIVE) }]],
      points: ['Five times more cattle are alive than are killed in a year. So the choice between the two matters a lot here, and it depends on how the time in pain will be measured: per life or per year.', 'Buffalo are a different species and are left out.'] }),
    sheep: mammal('SH2.1', 'Meat of sheep', 'sheep', {
      also: 'Lambs are included.', limits: ['Sheep kept for wool or milk live for several years, so a count of slaughter does not show how many are alive.'],
      verdict: ['Good, but mostly estimated. ', 'Countries\u2019 own figures cover only 27% of the sheep. FAO estimated the rest, including China and India, the two largest.'],
      others: (D) => [['Sheep alive at one time, FAO, 2024', { used: D.land('Sheep', ALIVE) }]],
      points: ['Twice as many sheep are alive as are killed in a year.', 'Some sheep are killed outside slaughterhouses, for example at home, where counting is harder.'] }),
    rabbits: mammal('R2.1', 'Meat of rabbits', 'rabbits', {
      also: 'FAO counts hares with them.', limits: ['Hares are in the number. We could not separate them.'],
      verdict: ['The order of size is probably right, but not much more. ', 'Countries\u2019 own figures cover only 7% of the rabbits of 2024, or 11% with the latest year of each country. FAO estimated the rest, including half of the world\u2019s rabbits in China.'],
      others: (D) => [['Rabbits alive at one time, FAO, 2024', { used: D.land('Rabbits', ALIVE) }]],
      points: ['FAO places a fifth of the world\u2019s rabbits in North Korea, a value it filled in itself. We cannot check it.', 'Many rabbits are raised in backyards, which few countries count.'] }),
    salmon: fishNote('SA2.1', 'salmon', ['SAL'], { lines: oneFish('SAL', 'Salmon in a year'), more: ' We count Atlantic salmon, which make up most farmed salmon.',
      limits: ['Coho and other farmed salmon are left out, because we have no published weight for them.', 'The small fish put in salmon cages to eat lice are left out too.'],
      verdict: ['Good. ', 'The tonnes are official and the weights come from a scientific journal. The highest number is only a third above the lowest, because the published weights of salmon are close to each other.'],
      others: (D) => [['With coho salmon, if they weighed as much as Atlantic salmon', D.fish(['SAL', 'COH'], 'SAL')], ['Mood et al., for 2019', D.study('SAL')]],
      points: ['The weights are those of 2019 or before.', 'Coho salmon are usually smaller, so the row that adds them may be too low.'] }),
    'rainbow-trout': fishNote('RT2.1', 'rainbow trout', ['TRR'], { lines: oneFish('TRR', 'Rainbow trout in a year'),
      verdict: ['Good, but with a wide range. ', 'The tonnes are official and the weights come from a scientific journal. Some trout are sold at the size of a plate and others grow to several kilos, so the mean weight is hard to know.'],
      others: (D) => [['Mood et al., for 2019', D.study('TRR')]],
      points: ['The numbers grew because FAO reports about a third more tonnes in 2024 than in 2019.', 'Brown trout and other trout are left out. They are less than 2% of the tonnes.'] }),
    carp: fishNote('CP2.1', 'carp', CARP, { more: ' We do it for eight kinds of carp, then add them up.',
      lines: (D, r) => [...[['Grass carp', 'FCG'], ['Silver carp', 'SVC'], ['Bighead carp', 'BIC'], ['Common carp', 'FCP'], ['Catla', 'CTT'], ['Roho', 'LRH'], ['Mrigal', 'CMG'], ['Crucian carps', 'WDX']].map(([n, c]) => [n, tonnes(D.t([c], 2024)) + ' \u00f7 ' + grams(D.g(c)[1]) + ' or ' + grams(D.g(c)[0]), range(D.fish([c]))]), ['All carp in a year', 'middle of ' + range(r), fmt(r.used)]],
      limits: ['Black carp and a group of unnamed carp are left out, because we have no published weight for them. They would add about 1.6 million tonnes, or 5%.'],
      verdict: ['Good tonnes, uncertain weights. ', 'The highest number is more than twice the lowest. Crucian carps explain most of it: they are the smallest, and their weight is the least certain.'],
      others: (D) => [['Common carp only', D.fish(['FCP'])], ['Without crucian carps', D.fish(CARP.filter((c) => c !== 'WDX'))]],
      points: ['\u201cCarp\u201d can mean one species or a whole family. We take the family, because these fish are farmed in similar ways, often in the same ponds.', 'More than half of the tonnes come from China, whose figures FAO has corrected in the past.'] }),
    crab: { year: '2024', files: [[WATER], [CRABW]], calc: (D) => D.fish(CRABS),
      step: (D, r) => ({ id: 'CR2.1', title: 'Turn tonnes into crabs', did: 'FAO counts farmed crabs in tonnes. We divide the tonnes by what one crab weighs, for seven kinds of crab, then add them up. The heaviest weights give the lowest number and the lightest give the highest. We use the middle of the two.',
        calc: [...[['Chinese mitten crab', 'ERS'], ['Green mud crab', 'YAR'], ['Portunus swimcrabs', 'CRS'], ['Indo-Pacific swamp crab', 'MUD'], ['Orange mud crab', 'YLW'], ['Marine crabs, not named', 'CRA'], ['Mud crabs, not named', 'YUX']].map(([n, c]) => [n, tonnes(D.t([c], 2024)) + ' \u00f7 ' + grams(D.g(c)[1]) + ' or ' + grams(D.g(c)[0]), range(D.fish([c]))]), ['All crabs in a year', 'middle of ' + range(r), fmt(r.used)]],
        why: 'Fishcount used the same method up to 2022. We only replaced the tonnes with those of 2024.', check: 'With the tonnes of 2022, the same division gives Fishcount\u2019s own numbers.',
        limits: ['Crabs that die before slaughter are not counted. The real number is higher.'] }),
      verdict: ['Good tonnes, uncertain weights. ', 'The highest number is three times the lowest. The weights were published with their method, but not checked by a scientific journal.'],
      others: (D) => [['Fishcount, for 2022', D.crabs22], ['Chinese mitten crab only', D.fish(['ERS'])]],
      points: ['Chinese mitten crabs make up two thirds of the tonnes, and their weight was measured on this species. The weights of several others come from relatives.', 'Mud crabs weigh anything from 50 g to 750 g at slaughter, which widens the range.'] },
    silkworm: { year: '2017', files: [[TYPED], [COCOONS]], calc: (D) => { const p = D.pub('silkworms killed or dead of disease in a year'); return mid(p.lo, p.hi); },
      step: (D, r) => ({ id: 'SW2.1', title: 'Take Rethink Priorities\u2019 count', did: 'Rethink Priorities estimated how many silkworms are killed for silk or die of disease in a year, for 2017. We take the middle of its range.', calc: [['Silkworms in a year', 'middle of ' + range(r), fmt(r.used)]],
        why: 'It is the only detailed count we found. We did not bring it up to 2024, because the sources disagree on how much silk is made today.', limits: ['The number is for 2017, and may be too high or too low today.'] }),
      verdict: ['The size is plausible, the exact number is not known. ', 'FAO and the Chinese government disagree by a factor of five on the cocoons made in China, the main producer.'],
      others: (D) => { const w = D.pub('weight of one fresh cocoon'), n = (t) => mid(t * 1e6 / w.hi, t * 1e6 / w.lo), cn = D.pub('cocoons produced in China, average of a year').mid, sh = D.pub('share of the world\'s cocoons made in China').mid / 100;
        return [['From FAO\u2019s cocoons, 2024: ' + tonnes(D.area('World')) + ' \u00f7 1.5 to 2.5 g', n(D.area('World'))], ['From China\u2019s own figure: ' + tonnes(cn) + ', ' + sh * 100 + '% of the world', n(cn / sh)]]; },
      points: (link) => [['The two other rows leave out worms that die of disease (61 to 170 billion in the 2017 count) and may leave out damaged cocoons.'], ['So the figure of the Chinese government fits the 2017 count quite well, while FAO\u2019s would make it two or three times smaller.'], ['The 2017 count comes from ', link(SILK, 'Rowe (2021), Rethink Priorities'), '.']] },
    'black-soldier-fly': { year: 'about 2020', files: [[TYPED]], calc: (D) => { const p = D.pub('black soldier flies farmed in a year'); return mid(p.lo, p.hi); },
      step: (D, r) => ({ id: 'BF2.1', title: 'Take Rethink Priorities\u2019 count', did: 'Rethink Priorities gives 200 to 300 billion black soldier flies farmed in a year. Almost all are killed as larvae. We take the middle.', calc: [['Larvae in a year', 'middle of ' + range(r), fmt(r.used)]],
        why: 'It is the only number we found for black soldier flies alone. The more recent one adds mealworms.', limits: ['The number dates from about 2020, and insect farming has been changing fast since then.'] }),
      verdict: ['A rough estimate. ', 'No official body counts farmed insects, and companies rarely say how much they produce. The real number could be several times lower or higher.'],
      others: (D) => { const p = D.pub('black soldier fly larvae and mealworms killed in a year'); return [['With mealworms, for 2022, 90% interval', { lo: p.lo, used: p.mid, hi: p.hi }]]; },
      points: (link) => [['The 200 to 300 billion are in ', link(FLIES, 'Barrett et al. (2022), Rethink Priorities'), ', which took them from an earlier report.'], ['A more recent report expects a strong growth by 2033, but its range is so wide that it does not help us choose (', link(FORECAST, 'Moulange and Shah, 2025'), ').']] },
    octopus: { year: '2024', files: [[WATER]], calc: () => ({ used: 0 }), show: 'About 0',
      step: (D) => ({ id: 'O2.1', title: 'Check that none are farmed', did: 'FAO lists farmed octopuses in one country only, Spain, and the amounts are tiny. We count zero.', calc: [['Farmed octopuses, highest year since 2016', 'FAO, Spain, 2017', D.t(['OCZ'], 2017).toFixed(2) + ' tonnes'], ['Octopuses in a year', 'no commercial farm found', 'about 0']],
        why: 'Octopuses on sale today are caught in the sea, and this tool only counts farmed animals.', limits: ['FAO keeps the Spanish values for 2023 and 2024 confidential. They are written as 0 in the file, but they may be small amounts.'] }),
      verdict: ['Zero is close to the truth for now. ', 'We found no commercial farm, but small projects exist and may be missing from the statistics.'],
      others: () => [],
      points: (link) => [['In Mexico, a research farm in Sisal sells some octopuses: about 388 after each production cycle, according to ', link(SISAL, 'a 2023 article'), '.'], ['A Spanish company planned a farm of about one million octopuses a year. It gave up in 2026, according to ', link(PESCANOVA, 'the trade press'), '.'], ['If a large farm opens, this number must change.']] }
  };

  /* ---------- on the page ---------- */
  const shown = (N, r) => N.show || fmt(r.used);
  const HENS = 'data/fao/fao-world-2024-chickens.csv';
  const TOTALS = {   // the two animals of the totals, for the overview only
    chickens: (load) => load(HENS).then((t) => { const v = (e) => { const r = t.find((x) => x[col(t, 'Element')] === e); return parseFloat(r[col(t, 'Value')]) * 1000; }; return { text: fmt(v('Producing Animals/Slaughtered')) + ' for meat, ' + fmt(v('Laying')) + ' laying hens' }; }),   // FAO's unit is 1000 An
    shrimp: (load) => Promise.resolve(window.SHRIMP.start(load)).then(() => ({ text: fmt(window.SHRIMP.data.N) }))
  };
  window.countOf = (id, load) => (TOTALS[id] ? TOTALS[id](load) : NOTES[id] ? read(load).then((D) => { const N = NOTES[id], r = N.calc(D); return { ...r, year: N.year, text: shown(N, r), range: r.lo == null ? '' : range(r) }; }) : Promise.resolve(null));
  window.countStage = (a, id, h, load) => {
    const N = NOTES[id], E = window.EVIDENCE[id], link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener', class: 'xl' }, t);
    const files = N.files.length > 1 ? [a.lanes(...N.files.map((l) => l.map((p) => a.fileCard(window.fileFor(p, id))))), a.conn2()] : [a.fileCard(window.fileFor(N.files[0][0], id)), a.conn()];
    const slot = h('div', { class: 'pbox step' }, h('p', { class: 'meta' }, 'Loading\u2026')), solid = h('div', { class: 'pbox none solidbox' }), result = h('div', { class: 'pbox final' });
    const table = (head, rows) => h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))), h('tbody', {}, ...rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c)))))));
    read(load).then((D) => {
      const r = N.calc(D), others = N.others(D), points = typeof N.points === 'function' ? N.points(link) : N.points.map((t) => [t]);
      slot.replaceWith(a.stepBox(N.step(D, r)));
      solid.replaceChildren(window.solidHead('How solid is this number?', id, 'count'), h('p', {}, h('b', {}, N.verdict[0]), N.verdict[1]),
        others.length ? table(['Other numbers to compare', 'Middle', 'Lowest to highest'], [['Our number (used here)', r], ...others].map(([n, x]) => [n, fmt(x.used == null ? (x.lo + x.hi) / 2 : x.used), x.lo == null ? '\u2013' : range(x)])) : '',
        h('p', {}, h('b', {}, 'Good to know')), h('ul', {}, ...points.map((p) => h('li', {}, ...p))));
      result.replaceChildren(h('b', {}, 'Result: animals farmed in a year'), h('p', { class: 'bignum' }, shown(N, r)),
        h('p', {}, (r.lo == null ? '' : 'Range: ' + range(r) + '. ') + 'Year of the data: ' + N.year + '.'), h('p', { class: 'meta' }, 'Shown rounded; the calculation keeps every digit. ' + (id === 'rabbits' ? 'Used in the experimental total of stage 6.' : 'Not used in a total yet.')));
    }).catch((e) => { console.error(e); slot.replaceChildren(h('p', { class: 'warn' }, 'The files could not be loaded.')); });
    return [...files, slot, a.conn(), result, a.conn(), solid];
  };
})();
