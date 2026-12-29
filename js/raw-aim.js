/* AIM's public SAD sheets (one Google Sheet per animal), kept in the Data tab as EXPERIMENTAL raw files.
   Each sheet is stored as four CSV files (the tabs Results, Scenarios, Issues, Intensity estimates), values only, empty rows and columns dropped. */
(function () {
  const TABS = [
    { key: 'results', tab: 'Results - gross per type of pain', title: 'Days in pain per source of pain', what: 'The days in pain per animal, for each source of pain (AIM says "issue"), pain level and scenario. They are not yet adjusted for sentience or welfare range.' },
    { key: 'scenarios', tab: 'Scenarios', title: 'Scenarios', what: 'The ways of raising the animal that AIM compares, with the death rate, the days until slaughter, and AIM\u2019s notes.' },
    { key: 'issues', tab: 'Issues', title: 'Sources of pain (issues)', what: 'For each source of pain: how long it lasts, how many animals it affects, how often it happens, and why AIM thinks so.' },
    { key: 'intensity', tab: 'Intensity estimates', title: 'Intensity estimates', what: 'For each source of pain: how likely it is to reach each pain level, according to each person who made an estimate.' }
  ];
  const SP = {
    pigs: { emoji: '\u{1F437}', label: 'Pigs', sheet: 'SADs_Pigs', id: '1UzWBeMI0wFWa_-i1d1tJSKny9qZ_Q_NEsXqSb8I_xlI', modified: '14 Dec 2026',
      scen: 'EU piglets (usual, and with mutilations banned), EU sows (usual, and crate-free).',
      about: { days: 'Mostly AIM’s reading of EU reports (European Parliament, EFSA) and scientific papers. In about a quarter of the rows, the share of animals affected is marked “Old WFP” data, unpublished: probably the Welfare Footprint Project, the earlier name of the Welfare Footprint Institute (WFI).',
        levels: 'About half are copied from AIM’s sheets on chickens (mostly values of the Welfare Footprint Institute); the one for crowding is partly taken from shrimp. One AIM staff member set the others. None has a source.',
        conf: 'low', why: 'It covers whole lives, and many shares of animals affected come from official reports. But no pain level has a source, crowding alone is about 30% of the pain of a piglet and rests on no measurement, and it describes the EU, not the world.' },
      wfi: 'Partly (some shares of animals affected, per the notes in the file)' },
    salmon: { emoji: '\u{1F41F}', label: 'Salmon', sheet: 'SADs_Salmon', id: '1yXdbtxhF_8I_qtpV55jlNzuzAp7UmuwSAPqOHFHEk5g', modified: '18 Dec 2026',
      scen: 'Scottish farmed salmon in sea cages (usual, and with sea lice skirts).',
      about: { days: 'AIM’s reading of scientific papers and web pages, mostly on Scotland and Norway. Some gaps are filled with values from other animals, or from fish farms in India.',
        levels: 'About two thirds are copied from AIM’s sheets on chickens and shrimp. One AIM staff member set the others. None has a source.',
        conf: 'low', why: 'Crowding and not being able to migrate make up about 80% of the total. For both, AIM assumed that every salmon is affected and for how long. The figures on diseases and sea lice are better supported, but count for little. It leaves out the time in hatcheries.' },
      wfi: 'No' },
    rabbits: { emoji: '\u{1F430}', label: 'Rabbits', sheet: 'SADs_Rabbits', id: '1T1rRXjRZf6jXkU6UPL3plGG3yWWbkFElMFTKE07UEKk', modified: '9 Dec 2026',
      scen: 'Caged rabbits and cage-free rabbits (pens).',
      about: { days: 'Mostly a “Table 13” that gives how long each problem lasts and how many rabbits it affects. The file does not name the report: probably the 2020 one by EFSA, the EU’s food safety agency, which asked experts for their judgement. AIM assumed the rest, for example that every caged rabbit is affected by the lack of space.',
        levels: 'About three quarters are the same as in AIM’s sheets on chickens, so they are very likely copied. Nobody is named for the others. None has a source.',
        conf: 'low', why: 'The days in pain rest on a good expert survey, but AIM assumed that the biggest problems affect every caged rabbit, where the survey gives much lower shares. The pain levels have no source, and they decide much of the result. It describes rabbits in the EU.' },
      wfi: 'No' },
    silkworm: { emoji: '\u{1F41B}', label: 'Silkworms', sheet: 'SADs_Silkworm', id: '1gGwdvEIotSqx9v8BV3HDYzgpc4LcHi34TqsJY_lf3LE', modified: '24 Sep 2026',
      scen: 'Farmed silkworm larvae (one scenario).',
      about: { days: 'Indian studies for diseases and uzi flies, often from death rates. For most of the rest, the file says that there are no data and borrows from other animals.',
        levels: 'One AIM staff member set most of them. The others are copied from AIM’s sheets on other animals. None has a source.',
        conf: 'very low', why: 'Hunger and thirst are 44% of the total and rest on an assumption. Very little is known about what silkworms can feel, and nothing here covers China, the largest producer.' },
      wfi: 'No' },
    layers: { emoji: '\u{1F414}', label: 'Layers (hens)', sheet: 'SADs_Layers', id: '1dea_JGniLA81RwUR1SewyTr0M1WKLp4JzgGpSLb2s_E', modified: '9 Dec 2026',
      scen: 'Battery caged hens, furnished (enriched) cage hens and cage-free (aviary) hens.',
      about: { days: 'Mostly the Welfare Footprint Institute (WFI), from its Pain-Track pages. AIM added early deaths, beak trimming and the lack of sunlight.',
        levels: 'WFI for 84 to 93% of the pain of a hen, depending on the farming system. AIM added the rest.',
        conf: 'fairly high', why: 'WFI documents its method and its sources, and covers most of a hen’s adult life in three farming systems. The pain levels are still expert judgement. For our totals we use WFI’s own files, not this sheet.' },
      wfi: 'Yes, for most sources of pain' },
    broilers: { emoji: '\u{1F425}', label: 'Broilers', sheet: 'SADs_Broilers', id: '1PV5eBREsU6RzxepIrikkfEtOy7gVmnRbjM7zdTSOf1Q', modified: '4 Dec 2026',
      scen: 'Fast-growing breed, slow-growing breed, Better Chicken Commitment compliant, and two slaughter-stunning methods (electric waterbath, controlled atmosphere with CO2).',
      about: { days: 'Mostly the Welfare Footprint Institute (WFI), from its Pain-Track pages. AIM added crowding, the lack of sunlight and early deaths.',
        levels: 'WFI for 51 to 59% of the pain of a chicken on the farm, depending on the breed and system. AIM added the rest, mostly crowding.',
        conf: 'medium', why: 'The WFI part is well documented. But crowding, about a third of the pain of a fast-growing chicken, is AIM’s own addition: all chickens, during all waking hours. For our totals we use WFI’s own files, without it.' },
      wfi: 'Yes, for most sources of pain' },
    shrimp: { emoji: '\u{1F990}', label: 'Shrimp', sheet: 'SADs_Shrimp', id: '1GaoWLu04bB5MZHqnVLnGCqhLl1uGRe96LV808FNJf0Q', modified: '18 Dec 2026',
      scen: 'Farmed shrimp in extensive, semi-intensive, intensive and super-intensive farms, and four slaughter scenarios (ice slurry, and electrocution in three versions, per second).',
      about: { days: 'Rethink Priorities’ shrimp pain project, for four types of farm.',
        levels: 'All from Rethink Priorities.',
        conf: 'medium', why: 'It covers a whole life on the farm, with studies behind many of the durations. But the pain levels are mostly the authors’ judgement, and little is known about what shrimp feel. For our totals we use Rethink Priorities’ own values, not this sheet.' },
      wfi: 'No' }
  };
  window.AIM_SPECIES = SP;

  /* where the ORIGINAL data of each file come from, shown on every file box (WFI = Welfare Footprint Institute, RP = Rethink Priorities, within AIM = AIM's own work) */
  const AIM_ = 'Within AIM';
  const ORIGIN = {
    pigs: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices, with sources it cites (CIWF, a pig health journal).',
      issues: AIM_ + ': AIM\u2019s reading of EU reports. For many shares of animals affected the file says "Old WFP modelling", which probably means the Welfare Footprint Institute (WFI) under its earlier name, so those come partly from WFI.',
      intensity: AIM_ + ': about half copied from AIM\u2019s sheets on chickens (mostly the Welfare Footprint Institute\u2019s values); the rest set by one AIM staff member.' },
    salmon: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices, with sources it cites (for example The Humane League).',
      issues: AIM_ + ': AIM\u2019s reading of scientific papers and web pages. Where data were missing, AIM borrowed a duration from another animal. No WFI source found.',
      intensity: AIM_ + ': about two thirds copied from AIM\u2019s sheets on chickens and shrimp; the rest set by one AIM staff member.' },
    rabbits: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices.',
      issues: AIM_ + ': mostly read from a "Table 13", probably of the EFSA report on rabbits (2020); the rest assumed by AIM. No WFI source found.',
      intensity: AIM_ + ': about three quarters very likely copied from AIM\u2019s sheets on chickens; no estimator is named for the rest.' },
    silkworm: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices.',
      issues: AIM_ + ': AIM\u2019s reading of Indian studies for diseases and uzi flies; mostly assumptions or values from other animals for the rest. No WFI source found.',
      intensity: AIM_ + ': mostly set by one AIM staff member; a few copied from AIM\u2019s sheets on other animals.' },
    layers: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices, with sources it cites (the Welfare Footprint Institute, CIWF).',
      issues: 'Mostly the Welfare Footprint Institute (Pain-Track hen pages, linked in the file) as read by AIM; some reasoning by AIM.',
      intensity: 'Mostly estimates of the Welfare Footprint Institute (570 of 600 rows); the rest by an AIM staff member.' },
    broilers: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices, with sources it cites.',
      issues: 'Mostly the Welfare Footprint Institute (Pain-Track broiler pages, linked in the file) as read by AIM; some reasoning by AIM.',
      intensity: 'Mostly estimates of the Welfare Footprint Institute (836 of 872 rows); the rest by an AIM staff member.' },
    shrimp: {
      results: AIM_ + ': computed by AIM from its own Issues and Intensity tabs.',
      scenarios: AIM_ + ': AIM\u2019s scenario choices.',
      issues: 'Rethink Priorities\u2019 shrimp pain project (links to its website in the file), re-laid out by AIM.',
      intensity: 'Estimates of Rethink Priorities (all 336 rows).' }
  };

  /* animals whose time in pain is marked as experimental (js/early-estimates.js): their files carry the red tag; the other sheets stay Estimates */
  const kindOf = (k) => (window.EARLY.ids.includes(k) ? 'own' : 'est');
  /* register the files and the sets */
  window.RAW_SETS = window.RAW_SETS || {};
  Object.keys(SP).forEach((k) => {
    const s = SP[k], url = 'https://docs.google.com/spreadsheets/d/' + s.id + '/edit';
    window.RAW_SETS['aim-' + k] = { title: 'The sheet "' + s.sheet + '" (4 files)', summary: 'One file for each tab of AIM\u2019s public sheet.' };
    TABS.forEach((t) => {
      const notes = ['Exported on 20 Dec 2026 from the public Google Sheet (last changed by AIM on ' + s.modified + '): computed values only, empty rows and columns dropped, nothing else changed.', 'These are AIM\u2019s own working estimates, not a published study.'];
      if (t.key === 'intensity' && ['pigs', 'salmon', 'silkworm', 'layers', 'broilers'].includes(k)) notes.push('The name of a person at AIM was replaced by "AIM staff member".');
      if (t.key === 'scenarios' && ['rabbits', 'silkworm', 'broilers'].includes(k)) notes.push('The columns "result_days_in_pain_adjusted" and "SADs" show #N/A in the sheet itself; they are kept as they are.');
      window.RAW_FILES.push({ path: 'data/aim-sads/' + k + '-' + t.key + '.csv', set: 'aim-' + k, kind: kindOf(k), status: 'sheet', origin: ORIGIN[k][t.key], name: t.title + ' (' + s.label + ')', what: t.what,
        source: 'AIM (Ambitious Impact), public Google Sheet "' + s.sheet + '", tab "' + t.tab + '"', page: url, notes });
    });
    window.RAW_FILES.push({ path: 'data/aim-sads/' + k + '-links.csv', set: 'helper-' + k, kind: kindOf(k), status: 'derived', origin: AIM_ + ': read from the formulas of its Issues tab.', name: 'Values tied to the scenarios (' + s.label + ')',
      what: 'Which values of the Issues tab move when the death rate or the time at slaughter of a scenario changes, and by how much, as the sheet\u2019s own formulas say (for example "= Scenarios!D2 \u00d7 0.25").',
      made: 'We changed the death rate and the time at slaughter a little in AIM\u2019s formulas, and wrote down how much each value of the Issues tab moved.',
      from: 'The formulas of AIM\u2019s public Google Sheet "' + s.sheet + '", tab "Issues" (read on 20 Dec 2026).',
      how: ['Each cell of the Issues tab that points to the death rate (Scenarios column B) or the time at slaughter (column D) is re-worked with a slightly different value, to read off how much it moves per unit (column a) and where it starts (column b): value = a \u00d7 scenario value + b.', 'Re-working the sheet\u2019s formulas with the original values gives the sheet\u2019s own numbers back (largest gap below 0.0000001).'].concat(k === 'rabbits' ? ['Rabbits only: the sheet does not point its "times per animal" to the time at slaughter, but types the same number (80) in each of these cells. They are listed here as moving together with it (rows marked "same number"). This is our reading.'] : []),
      notes: ['Made from the Issues tab formulas, not a tab of the sheet itself.'] });
  });

  /* the species pages of the Data tab: AIM's files sit in the first stage (time in pain) until we have decided how to use them */
  /* where a sheet gets its data, in short, and how far we trust it: shown on the animal's Data page and in the intervention estimate (BOTEC) */
  window.AIM_WHY = (k) => SP[k].about.why;
  window.aimAbout = function (k, h, short) {   // short: without our confidence, on the pages that have a box "How solid is it?" for it
    const a = SP[k].about, row = (t, x) => h('p', { class: 'meta' }, h('b', {}, t + ': '), x);
    return h('div', { class: 'aimabout' }, k === 'rabbits' ? h('p', { class: 'meta' }, h('b', {}, 'This is AIM\u2019s original sheet. '), 'The tool now uses newer estimates of our own, which are lower for caged rabbits. ', h('a', { href: '#data-rabbits--time', class: 'xl' }, 'See them on the page of rabbits')) : null, row('Days in pain and share of animals affected', a.days), row('Pain levels', a.levels),
      short ? null : row('Our confidence', [h('b', {}, a.conf), '. ' + a.why]),
      h('p', { class: 'meta' }, (short ? '' : 'Confidence is our own judgement of how well the sheet describes a typical farmed animal of its kind. ') + 'Shares of the pain are worked out with our default pain weights.'));
  };
  window.aimSideBox = function (k, ctx) {
    const { h, fileCard } = ctx, s = SP[k];
    const files = window.RAW_FILES.filter((f) => f.set === 'aim-' + k), set = window.RAW_SETS['aim-' + k];
    return h('div', { class: 'aimside' },
      h('div', { class: 'aimhead' }, window.EARLY.chip(h), h('b', {}, 'What we have so far: AIM\u2019s own estimates'), h('span', { class: 'aimwip' }, 'Not in the totals')),
      window.EARLY.note(h),
      h('p', {}, 'We have not found a complete published dataset of time in pain for ' + s.label.toLowerCase() + '. Ambitious Impact (AIM) has made its own estimates in a public spreadsheet, copied here. You can work with them in the ', h('a', { href: '#botec', class: 'xl' }, 'intervention estimate (BOTEC)'), '.'),
      window.aimAbout(k, h, true),
      h('p', { class: 'meta' }, 'AIM calls each sheet a "welfare footprint analysis", because it follows the method of the Welfare Footprint Institute (WFI). That does not mean that the numbers are WFI\u2019s. This is our reading of the notes in the sheets, and we are fairly but not fully sure of it.'),
      h('p', { class: 'meta' }, h('b', {}, 'What the sheet covers: '), s.scen),
      h('details', { class: 'set' }, h('summary', {}, h('b', {}, set.title), h('span', { class: 'sum' }, set.summary)), files.map(fileCard)));
  };
  window.drawAim = (d, ctx, root) => window.drawPlaceholder(ctx, d, root, (a) => (d.id === 'rabbits' ? window.RABBITS.stage(a, ctx) : [window.aimSideBox(d.id, ctx)]));   // rabbits: our own estimate (js/rabbit-time.js)
})();
