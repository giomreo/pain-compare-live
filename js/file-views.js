/* The page of an animal shows only what concerns this animal. When a file covers several animals, window.fileFor(path, id) gives the file box of one page:
   its own name, "What", "Used for" and notes, and only the rows of this animal (keep) in the table. When a value is borrowed, the rows of the animal it comes from are kept too.
   The files themselves stay whole, and Moral weights shows them whole.
   TO ADD AN ANIMAL: one entry of PAGES, and its rows in KEEP. */
(function () {
  const AIM = { LAND: 'data/aim/mammal-bird-sentience-inputs.csv', FISH: 'data/aim/fish-sentience-inputs.csv' };
  const RPS = 'data/rp/probability-of-sentience-2023.csv', RPS24 = 'data/rp/probability-of-sentience-2024.csv', BOOK = 'data/rp/welfare-range-2024.csv', RPW = 'data/rp/welfare-range-2023.csv', MORAL = 'data/rp/moral-weight-2024.csv', SYSTEMS = 'data/systems/farming-systems.csv';
  const FAO = 'data/fao/fao-world-2024-mammals.csv', WATER = 'data/fao/fao-farmed-fish-crabs-octopus.csv', FISHW = 'data/counts/fish-mean-weights.csv', TYPED = 'data/counts/published-counts.csv';
  /* name: the animal in a sentence. n: the letters of its steps */
  const PAGES = { chickens: { name: 'chickens', n: 'C' }, shrimp: { name: 'shrimp', n: 'S' }, pigs: { name: 'pigs', n: 'P' }, cattle: { name: 'cattle', n: 'CA' }, sheep: { name: 'sheep', n: 'SH' }, rabbits: { name: 'rabbits', n: 'R' }, salmon: { name: 'salmon', n: 'SA' },
    'rainbow-trout': { name: 'rainbow trout', n: 'RT' }, carp: { name: 'carp', n: 'CP' }, crab: { name: 'crabs', n: 'CR' }, silkworm: { name: 'silkworms', n: 'SW' }, 'black-soldier-fly': { name: 'black soldier fly larvae', n: 'BF' }, octopus: { name: 'octopuses', n: 'O' } };
  const up = (s) => s[0].toUpperCase() + s.slice(1), words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const REST = 'These are the rows we need here, unchanged. The full table covers other animals too.';

  /* ---------- AIM's lists of chances of sentience ---------- */
  const SENT = { sheep: ['Cattle', 'Pigs', 'Chimpanzees'], rabbits: ['Cattle', 'Pigs', 'Chimpanzees', 'Chickens'], salmon: ['Rainbow trout', 'Carp', 'Salmon'], 'rainbow-trout': ['Rainbow trout'] };
  const SENT_N = { 'rainbow-trout': 2 };
  const sentWhat = (id) => (id === 'sheep' ? 'The 8 chances of sentience that AIM gives to large mammals, the group it uses for sheep. One row for each source: cattle, pigs and chimpanzees.'
    : id === 'rabbits' ? 'The 12 chances of sentience behind AIM\u2019s value for rodents, which we use for rabbits. One row for each source: 8 for large mammals and 4 for chickens. None is about rabbits or rodents.'
      : id === 'salmon' ? 'The 5 chances of sentience that AIM gives to fish, the group it uses for salmon. One row for each source.'
        : 'The ' + words[SENT_N[id]] + ' chances of sentience that AIM lists for ' + PAGES[id].name + ', one row for each source.');
  const sentUse = (id) => 'the chance of sentience of ' + PAGES[id].name + ' (step ' + PAGES[id].n + '4.1).';

  /* ---------- Rethink Priorities, 2023 ---------- */
  const RP_S = { pigs: ['Pigs'], cattle: ['Cows'], chickens: ['Chickens'], salmon: ['Salmon'], carp: ['Carp'], crab: ['Crabs'], silkworm: ['Silkworms'], octopus: ['Octopuses'], 'black-soldier-fly': ['Silkworms', 'Black soldier flies'] };
  const USED_S = { cattle: 1, crab: 1, silkworm: 1, 'black-soldier-fly': 1 };   // the others only compare their value with it
  const BOOK_W = { pigs: ['Pigs'], cattle: ['Pigs'], sheep: ['Pigs'], rabbits: ['Pigs'], chickens: ['Chickens'], shrimp: ['Shrimp'], carp: ['Carp'], octopus: ['Octopuses'], 'black-soldier-fly': ['Black soldier fly'] };
  const RP_W = { pigs: ['Pigs'], cattle: ['Pigs'], sheep: ['Pigs'], rabbits: ['Pigs'], chickens: ['Chickens'], shrimp: ['Shrimp'], carp: ['Carp'], octopus: ['Octopuses'], salmon: ['Salmon'], 'rainbow-trout': ['Salmon'], crab: ['Crabs'], silkworm: ['Silkworms'], 'black-soldier-fly': ['Silkworms', 'Black soldier flies'] };
  const FROM = { cattle: 'pigs', sheep: 'pigs', rabbits: 'pigs', 'rainbow-trout': 'salmon', 'black-soldier-fly': 'silkworms' };   // where a borrowed welfare range comes from
  const about = (id) => (FROM[id] ? FROM[id] + ', the animal we borrow from for ' + PAGES[id].name : PAGES[id].name);
  const bsf = (f, id) => (id === 'black-soldier-fly' ? f.notes.filter((x) => /black soldier flies/.test(x)) : []);

  /* ---------- numbers of animals ---------- */
  const FAO_ITEM = { pigs: /pig/i, cattle: /cattle/i, sheep: /sheep/i, rabbits: /rabbit/i }, FAO_SHARE = { pigs: '84% of the pigs', cattle: '59% of the cattle', sheep: '27% of the sheep', rabbits: '7% of the rabbits' };
  const CODES = { salmon: ['SAL', 'COH'], 'rainbow-trout': ['TRR'], carp: ['FCG', 'SVC', 'BIC', 'FCP', 'CTT', 'LRH', 'CMG', 'WDX'], crab: ['ERS', 'YAR', 'MUD', 'CRS', 'CRA', 'YLW', 'YUX'], octopus: ['OCZ'] };
  const TONNES = { salmon: 'Atlantic and coho salmon', 'rainbow-trout': 'rainbow trout', carp: 'eight kinds of carp', crab: 'seven kinds of crab' };
  const GROUP = { carp: '\u201cCrucian carps (Carassius)\u201d', crab: '\u201cMud crabs NEI\u201d' };

  const by = (c, list) => (r) => list.includes(r[c]);
  const BOOK_S = { pigs: ['Pigs'], chickens: ['Chickens'], shrimp: ['Shrimp'], carp: ['Carp'], octopus: ['Octopuses'], 'black-soldier-fly': ['Black soldier fly'] };
  const VIEWS = {
    [RPS24]: (f, id) => ({ name: 'Chance of sentience of ' + (id === 'black-soldier-fly' ? 'black soldier flies' : PAGES[id].name) + ' (Rethink Priorities, 2024)', keep: by(0, BOOK_S[id]), what: 'The mean, median, and 5th and 95th percentiles of the 2024 book.',
      use: (id === 'black-soldier-fly' ? 'a point of comparison for the chance of sentience' : 'the chance of sentience of ' + PAGES[id].name) + ' (stage 4).', notes: [f.notes[0], f.notes[1], REST] }),
    [SYSTEMS]: (f, id) => { const N = window.SYSTEM_VIEWS[id]; return N ? { name: 'How ' + PAGES[id].name + ' are farmed', keep: by(0, N.rows), what: 'The figures we found on the kinds of farm where ' + PAGES[id].name + ' are raised. Each row gives what is counted, the region, the year, the source and the page.',
      use: 'the share of each kind of farm (step ' + PAGES[id].n + '3.1), and the comparison below it.', source: N.source, page: N.page, notes: f.notes } : {}; },
    [MORAL]: (f, id) => ({ name: 'Welfare range times chance of sentience of ' + PAGES[id].name + ' (Rethink Priorities, 2024)', keep: by(0, [up(PAGES[id].name)]), what: 'How strongly ' + PAGES[id].name + ' can feel compared with a human, already multiplied by the chance that they feel anything: the mean, and five percentiles from the 5th to the 95th.',
      use: 'the range of the total (step ' + (id === 'chickens' ? 'C6.2' : 'S6.1') + '). The main total does not use it.', notes: [f.notes[0], f.notes[1], REST] }),
    [RPS]: (f, id) => ({ name: 'Chance of sentience of ' + (id === 'black-soldier-fly' ? 'silkworms and black soldier flies' : PAGES[id].name) + ' (Rethink Priorities, 2023)', keep: by(0, RP_S[id]), what: 'The mean, median, and 5th and 95th percentiles given by a model. The last two columns show the value the model started from, and the animal it was borrowed from when nobody had judged this species before.',
      use: (USED_S[id] ? 'the chance of sentience of ' : 'checking and comparing the chance of sentience of ') + PAGES[id].name + ' (stage 4).',
      notes: ['Typed from the document on 23 December 2026. It is the technical note behind the estimates put online in 2023.', f.notes[1], ...bsf(f, id), REST] }),
    [BOOK]: (f, id) => ({ name: 'Welfare range of ' + (id === 'black-soldier-fly' ? 'black soldier flies' : FROM[id] || PAGES[id].name) + ' (Rethink Priorities, 2024)', keep: by(0, BOOK_W[id]), what: 'How strongly ' + (id === 'black-soldier-fly' ? 'black soldier flies' : about(id)) + (FROM[id] && id !== 'black-soldier-fly' ? ',' : '') + ' can feel compared with a human (human = 1): the mean worked out from Rethink Priorities\u2019 2024 book.',
      use: id === 'black-soldier-fly' ? 'a point of comparison for the welfare range (stage 5).' : 'the welfare range of ' + PAGES[id].name + ' (stage 5).', notes: [f.notes[0], f.notes[1], REST] }),
    [RPW]: (f, id) => ({ name: 'Welfare range of ' + (id === 'black-soldier-fly' ? 'silkworms and black soldier flies' : FROM[id] || PAGES[id].name) + ' (Rethink Priorities, 2023)', keep: by(0, RP_W[id]), what: 'The mean, the median, and the 5th and 95th percentiles, assuming that the animal is sentient. First with all the models, then without those that count brain cells. The last three columns say how many of about 90 traits were found, judged absent, or not known.',
      use: (BOOK_W[id] && id !== 'black-soldier-fly' ? 'a point of comparison for the welfare range of ' : 'the welfare range of ') + PAGES[id].name + ' (stage 5).', notes: ['Typed from the sheet on 23 December 2026, with the decimals it shows. It is the table behind the estimates put online in 2023.', f.notes[1], f.notes[2], ...bsf(f, id), REST] }),
    [FAO]: (f, id) => ({ name: up(PAGES[id].name) + ' in the world, 2024 (FAOSTAT)', keep: (r, head) => FAO_ITEM[id].test(r[head.indexOf('Item')]), what: 'The world rows of FAO\u2019s large file, unchanged: ' + PAGES[id].name + (id === 'rabbits' ? ' and hares' : '') + ' slaughtered in 2024, and alive at one time.',
      use: 'the number of ' + PAGES[id].name + ' (step ' + PAGES[id].n + '2.1).', notes: [f.notes[0], 'FAO adds up what countries report, and estimates the others. We added up the country rows of the large file: countries\u2019 own figures cover ' + FAO_SHARE[id] + ' slaughtered.', ...(id === 'cattle' ? ['Buffalo are not included.'] : []), f.notes[3]] }),
    [WATER]: (f, id) => ({ name: id === 'octopus' ? 'Tonnes of farmed octopuses' : 'Tonnes of farmed ' + PAGES[id].name + ', by ' + (id === 'rainbow-trout' ? 'country' : 'species and country'), keep: by(4, CODES[id]),
      what: id === 'octopus' ? 'Every row about farmed octopuses since 2016, in tonnes. Farming only: nothing caught by fishing.' : 'How many tonnes of ' + TONNES[id] + ' each country farmed in 2024. Farming only: nothing caught by fishing.',
      use: (id === 'octopus' ? 'checking whether octopuses are farmed' : 'the number of ' + PAGES[id].name) + ' (step ' + PAGES[id].n + '2.1).',
      notes: ['Rows cut out of FAO\u2019s large file, unchanged. We only added the names of the countries and species in front, from FAO\u2019s own lists.' + (GROUP[id] ? ' FAO has no name for one of the groups, so we wrote ' + GROUP[id] + '.' : ''), f.notes[1], f.notes[2], f.notes[3]] }),
    [FISHW]: (f, id) => ({ name: 'What one farmed ' + PAGES[id].name + ' weighs at slaughter', keep: by(1, CODES[id]), what: 'The lowest and highest mean weight at slaughter, in grams' + (id === 'carp' ? ', for eight kinds of carp' : '') + '. Next to them, the number of fish the study found for 2019, in millions.',
      use: 'turning FAO\u2019s tonnes into a number of ' + PAGES[id].name + ' (step ' + PAGES[id].n + '2.1).', notes: [f.notes[0], 'We checked the method: the same division, with FAO\u2019s tonnes for 2019, gives the study\u2019s own numbers within 5%.', f.notes[2]] }),
    [TYPED]: (f, id) => (id === 'silkworm' ? { name: 'Published counts of silkworms', keep: by(0, ['Silkworms']), what: 'The numbers we found in reports, with their lowest and highest value, their year and their page. Two rows about Chinese silk come from a government figure in the press.', use: 'the number of silkworms (step SW2.1), and the checks beside it.', source: 'Rethink Priorities; Ministry of Commerce of China. Each row names its own source', page: 'https://forum.effectivealtruism.org/posts/mZEuNcwTZxLnXrZR6/silk-production-global-scale-and-animal-welfare-issues',
      notes: ['No official body counts silkworms, so the count is an estimate by specialists.', f.notes[2]] }
      : { name: 'Published counts of black soldier fly larvae', keep: by(0, ['Black soldier fly larvae']), what: 'The two numbers we found in reports, with their lowest and highest value, their year and their page.', use: 'the number of black soldier fly larvae (step BF2.1), and the check beside it.', source: 'Rethink Priorities. Each row names its own report',
        notes: ['No official body counts farmed insects, so these are estimates by specialists.', f.notes[1], f.notes[2]] })
  };
  Object.values(AIM).forEach((p) => { VIEWS[p] = (f, id) => ({ name: 'AIM\u2019s estimates for ' + ({ sheep: 'large mammals', rabbits: 'large mammals and birds', salmon: 'fish' }[id] || PAGES[id].name), keep: by(0, SENT[id]), what: sentWhat(id), use: sentUse(id),
    notes: ['What these estimates rest on: reports, a technical document and a book. The column \u201csource\u201d names one for each row.', 'Typed from the sheet on 23 December 2026, with the decimals and the source names it shows. The rows named \u201cstaff 2019 (Peter Hurford)\u201d match Rethink Priorities\u2019 2023 model, so the name is probably a slip.', REST] }); });

  window.fileFor = (path, id) => { const f = window.RAW_FILES.find((x) => x.path === path), view = VIEWS[path]; return view && PAGES[id] ? { ...f, ...view(f, id) } : f; };
  /* which files a page needs in stages 4 and 5: only those with a row about it */
  window.hasRows = (path, id) => !!({ [RPS]: RP_S, [BOOK]: BOOK_W, [RPW]: RP_W }[path] || { [id]: 1 })[id];
})();
