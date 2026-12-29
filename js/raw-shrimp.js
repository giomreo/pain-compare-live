/* SHRIMP tab of the Data tab. Starts from Rethink Priorities' (RP) public files; AIM's shrimp sheet is not used.
   The raw files are shown where they are used; the step boxes are numbered S (shrimp) + stage + order on the page. */
(function () {
  const REPO = 'https://github.com/rethinkpriorities/quantifying_shrimp_pain';
  const RAWURL = 'https://raw.githubusercontent.com/rethinkpriorities/quantifying_shrimp_pain/main/';
  const THREATS = [
    ['ablation', 'Eyestalk ablation'], ['ammon', 'High un-ionized ammonia'], ['density', 'High stocking density'], ['disease', 'Biosecurity failures (disease)'],
    ['harvest', 'Harvest'], ['hitemp', 'High temperature'], ['hunger', 'Hunger'], ['lowdo', 'Low dissolved oxygen'], ['lowtemp', 'Low temperature'],
    ['malnu', 'Malnutrition'], ['nowater', 'Waterless transport'], ['ph', 'Non-optimal pH'], ['pollute', 'Pollutants'], ['pred', 'Predators'],
    ['salin', 'Low salinity'], ['slaught', 'Ice-slurry slaughter'], ['subst', 'Lack of substrate'], ['water', 'Water-based transport']
  ];
  const ORIGIN_T = 'Rethink Priorities (RP), the output of its own model for the report “Quantifying and prioritizing shrimp welfare threats” (2024). It draws on shrimp studies, farm data and RP’s earlier work on shrimp numbers. The four pain levels are those of the Welfare Footprint Institute.';

  /* RP's 18 result files stacked into one table, only for convenience: values untouched (see notes). */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/all-welfare-threats.csv', set: '', kind: 'research', status: 'combined', origin: ORIGIN_T,
    name: 'Time in pain: farmed shrimp, 18 threats',
    what: 'How many hours an average farmed shrimp spends at each pain level, for 18 threats to its welfare (such as low oxygen, disease and slaughter in ice slurry). Each row gives a mean, a median, and a 5th and 95th percentile, from the 100,000 simulations of Rethink Priorities (RP).',
    use: 'how long shrimp are in pain (stage 1).',
    source: 'Rethink Priorities, "Quantifying shrimp pain" (methods and data for the 2024 report), the 18 files results/*_summary.csv', page: REPO,
    notes: ['RP publishes one file per threat. We put the 18 files one under the other and changed no value. Two columns were added in front: the name of the threat, and the name of the original file.', 'All times are in hours. The files do not say so themselves, but RP’s report does.', 'The “average shrimp” is a construction: some threats, such as eyestalk ablation, only affect breeding animals.', 'For each threat, a fifth row (“Disabling-Equivalent”) applies RP’s own weights. Step S1.1 sets it aside.', 'Put together on 20 December 2026.'] });
  window.RAW_FILES.push(
    { path: 'data/rp-shrimp/die_on_farm_samples.csv', set: '', kind: 'research', status: 'published', origin: 'Rethink Priorities (RP), from the model of Waldhorn and Autric (2023), also at RP. It works out the number of shrimp from the tonnes farmed and the usual weight of a shrimp.',
      name: 'Shrimp dying on farms, 5,000 simulated values',
      what: 'Five thousand simulated values of the number of shrimp that die on farms in a year, for three groups of penaeid shrimp and for freshwater prawns. Shrimp that die before slaughter are included.',
    use: 'the range of the number (step S2.3).',
      source: 'Rethink Priorities, "Quantifying shrimp pain", data/die_on_farm_samples.csv (raw Guesstimate output)', page: REPO, url: RAWURL + 'data/die_on_farm_samples.csv',
      notes: ['The three penaeid groups average about 740 billion here. RP’s report uses 608 billion, which leaves out deaths as larvae. A footnote of the report gives the subtraction (step S2.1). So we take only the spread from this file, not its average nor its shares.', 'RP says that the model gives slightly different values each time it is opened, and it names no year.', 'Unchanged copy, downloaded on 20 December 2026.'] });

  /* one number typed from RP's report (step S2.1) */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/penaeid-shrimp-dying-on-farms-reported.csv', set: '', kind: 'research', status: 'typed', origin: 'Rethink Priorities (RP), from the model of Waldhorn and Autric (2023), also at RP.',
    name: 'Number of farmed shrimp in a year (2020)',
    what: 'Four numbers: 608 billion penaeid shrimp die on farms each year, and how they are split between three groups of species. This includes those that die before slaughter, and leaves out deaths as larvae. The model behind it uses FAO\u2019s tonnes of 2020.',
    use: 'the starting point for the number of shrimp, and their split by species (step S2.1).',
    source: 'Rethink Priorities (Hannah McKay and William McAuliffe), "Quantifying and prioritizing shrimp welfare threats" (June 2024), p. 13 and its footnote 2', page: 'https://forum.effectivealtruism.org/posts/XKJjz78BG2T2KCKd9/quantifying-and-prioritizing-shrimp-welfare-threats',
    notes: ['RP gives these numbers only in its report, so we typed them into this file. The footnote gives the split, in billions: \u201c(620-97) + (56-14) + (65-22)\u201d, those that die on farms minus those that die as larvae.', 'It fits RP’s own totals: 157 hours per shrimp (in disabling pain, by RP’s weights) and 95 trillion hours in all.', 'RP says that the model behind it gives slightly different values each time it is opened.', 'The report as a PDF: rethinkpriorities.org/wp-content/uploads/2024/06/Quantifyingandprioritizingshrimpwelfarethreats.pdf.', 'Fingerprint (SHA-256): 49f86d2c18d2bae9b93c5d089024ee6521c2d92da49bbf6c3843acba99973c60.'] });

  /* FAO's farmed tonnes (step S2.2); the same rows will give the shrimp of each country */
  window.RAW_FILES.push({ path: 'data/fao/fao-farmed-shrimp-2020-2024.csv', set: '', kind: 'official', status: 'extract',
    name: 'Tonnes of farmed shrimp, by species and country',
    what: 'How many tonnes of marine shrimp each country farmed in 2020 and in 2024, species by species. Farming only: shrimp caught by fishing are not in it.',
    use: 'bringing the number of shrimp up to 2024 (step S2.2), and sharing it between countries (step S2.4).',
    source: 'FAO, Global Aquaculture Production, release 2026.1.0', page: 'https://www.fao.org/fishery/en/collection/aquaculture', url: 'https://www.fao.org/fishery/static/Data/Aquaculture_2026.1.0.zip',
    notes: ['Rows cut out of FAO\u2019s large file, unchanged: every species of the groups Penaeus and Metapenaeus, for 2020 and 2024. We only added the names of the countries and species in front, from FAO\u2019s own lists.', 'Values are in tonnes of live weight. Freshwater prawns are not included.', 'FAO marks some values with an I: it filled them in itself, because the country had not reported them. In 2024 they make up about 17% of the tonnes.', 'Downloaded on 23 December 2026. Fingerprint (SHA-256): ab8cdc9a1b84ae23b09b8256370a6f032284d2e09fd6dfcaf6299cf4deed0197.'] });

  /* the first 10,000 draws, for the simulation of the total (step S1.4) */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/total-hours-draws.csv', set: '', kind: 'research', status: 'derived', origin: ORIGIN_T,
    name: 'Total hours in pain per shrimp, 10,000 simulations',
    what: 'The first 10,000 of RP’s 100,000 simulations. Each row is one simulated shrimp life: the hours at each pain level, with the 18 threats added up.',
    use: 'the simulation of the total (step S6.1).',
    from: 'RP\u2019s 18 files with the 100,000 simulated draws per threat (results/full_results, RP\u2019s repository, version 28d7449 of 4 Oct 2024).',
    made: 'We added up the 18 sources of pain in each simulation and kept the first 10,000 totals. Step S1.4 shows how.',
    notes: ['All times are in hours. The page turns them into days.', 'We first tried every tenth simulation. Its mean for annoying pain was 9% too low, for a reason we did not find, so we use the first 10,000 instead.', 'Made on 20 December 2026. Fingerprint (SHA-256): 842e995227e2ea9399235e68ce5b5debb7d63d214c4f3954a33cbd6417fb74af.'] });

  /* RP's shares of penaeid shrimp by farming system (stage 3) */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/shrimp-share-by-farming-system.csv', set: '', kind: 'research', status: 'typed', origin: 'Rethink Priorities (RP), from a 2018 farm survey (Boyd et al., 2021), adjusted because farms are becoming more intensive.',
    name: 'Shrimp by type of farm',
    what: 'The share of penaeid shrimp raised on extensive, semi-intensive, intensive and super-intensive farms, as estimated by RP.',
    use: 'the number of shrimp on each type of farm (step S3.1). The total does not need it: RP’s hours in pain already average over the four types.',
    source: 'Rethink Priorities, "Quantifying shrimp pain", chapter "Set-up", section Prevalence (the values ext_mean, semi_mean, int_mean and super_mean in its code)', page: REPO + '/blob/main/chapters/set-up.qmd',
    notes: ['Typed from RP’s chapter. RP calls these values estimates, and varies them a little in its simulations.', 'These are shares of the shrimp harvested. Shrimp that die earlier are not in them.', 'Fingerprint (SHA-256): aa5203ce46beb3683a55d624ce1e174edd376f0596e01da7194646fa443c7f8c.'] });

  /* what each farming system looks like (stage 3, description only) */
  window.RAW_FILES.push({ path: 'data/fao/fao-shrimp-farming-systems.csv', set: '', kind: 'research', status: 'typed',
    name: 'What the four farming systems look like',
    what: 'For each type of farm: how crowded it is, the ponds, the water and air, the food and the size of the shrimp at harvest.',
    use: 'the descriptions of this stage. No calculation uses it.',
    source: 'FAO (2009), Cultured aquatic species fact sheet on Penaeus vannamei, section Ongrowing techniques', page: 'https://www.fao.org/fishery/docs/CDrom/aquaculture/I1129m/file/en/en_whitelegshrimp.htm',
    notes: ['Typed from the text of the fact sheet, on 23 December 2026. An empty cell means that the sheet does not say.', 'It describes whiteleg shrimp only, and dates from 2009: farms may have changed since.', 'Fingerprint (SHA-256): 6fe982209377659b03f036bda67ba01649e71dd55d1e809fc8f0a00886ec468b.'] });

  /* RP's model inputs per type of farm, read from its public code (stage 3) */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/pain-inputs-by-farming-system.csv', set: '', kind: 'research', status: 'typed', origin: ORIGIN_T,
    name: 'What RP puts into its model, for each type of farm',
    what: 'For each of RP\u2019s 18 sources of pain and each type of farm: the share of shrimp affected, the hours in pain (a day, or in a whole life) and the chance of each pain level.',
    use: 'the days in pain on each type of farm (step S3.3). The total uses RP\u2019s average instead (stage 1).',
    source: 'Rethink Priorities, "Quantifying shrimp pain", the code of its chapters on water, ponds, feed, health, transport and slaughter', page: REPO,
    notes: ['Typed from RP\u2019s code, version of 4 October 2024. No value was changed, except that for slaughter in ice the share is two of RP\u2019s values multiplied (farms that use ice, and shrimp still alive by then). Five sources of pain have two rows for each type of farm, because RP works them out in two parts.', 'Column hours_shape: \u201cfixed\u201d means one value, \u201ceven\u201d any value between the lowest and the highest, \u201cbell\u201d and \u201cskewed\u201d a curve around the centre, cut at the lowest and the highest.', 'Column multiply_by: the shared values (step S3.2) that also multiply the row.', 'Fingerprint (SHA-256): b7cd9a575653ec27b05e8e21085f19cc4c8f4b46d610781c0641bf6ed781067b.'] },
  { path: 'data/rp-shrimp/pain-inputs-shared-values.csv', set: '', kind: 'research', status: 'derived', origin: ORIGIN_T,
    name: 'Values shared by all types of farm',
    what: 'Eleven values that RP applies to every type of farm, such as the average number of days a shrimp lives (115) and the share of shrimp that are female breeders (about 3 in a million).',
    use: 'the days in pain on each type of farm (step S3.3). The length of life also gives the SADs per year lived (step S6.2).',
    from: 'RP\u2019s simulated values (average_days_lived, stage_probabilities, prop_allspecies_dof, female_broodstock_prop and slaughtered_samples), and three values written in its code.', page: REPO,
    made: 'We averaged RP\u2019s simulated values and combined a few of them. Step S3.2 shows each one.',
    notes: ['Made on 23 December 2026.', 'Fingerprint (SHA-256): e88fe2dd780737640923552611e7d3392d6a9b658d2735ca653e900b84a2afd1.'] });

  /* the small result file made once from RP's 100,000-draw files (step S1.4) */
  window.RAW_FILES.push({ path: 'data/rp-shrimp/total-hours-by-pain-level.csv', set: '', kind: 'research', status: 'derived', origin: ORIGIN_T,
    name: 'Total hours in pain per shrimp, with ranges',
    what: 'For each pain level, the hours of the 18 threats added up: the mean, the median, and the 5th and 95th percentile of RP’s 100,000 simulations.',
    use: 'the ranges of the table below (step S1.4).',
    from: 'RP\u2019s 18 files with the 100,000 simulated draws per threat (results/full_results, RP\u2019s repository, version 28d7449 of 4 Oct 2024; about 130 MB, too big to keep here).',
    made: 'We added up the 18 sources of pain in each simulation, then took the mean and the percentiles. Step S1.4 shows how.',
    notes: ['All times are in hours. The page turns them into days.', 'Made on 20 December 2026. Fingerprint (SHA-256): 3e4a32e7ae0f7c0d11248e176ee2e134d5dcc30af3c96da35281ceabc607080a.'] });

  /* ---- the steps, numbered S + stage + order on the page. each part ("did", "calc", "why", "check", "limits") is a row of the box (js/step-box.js) ---- */
  const STEPS = {
    'S1.1': { id: 'S1.1', status: 'decided', boxTitle: 'Set aside RP’s own weighted total',
      did: 'RP’s table has a fifth row per threat, “Disabling-Equivalent”, where the four levels are already added up with RP’s weights. We leave these rows out.',
      why: 'Weights should be applied once, in one place. RP’s weights are not lost: you can choose them in Moral weights (step M1.1).' },
    'S1.2': { id: 'S1.2', status: 'decided', boxTitle: 'Follow the average shrimp',
      did: 'For each threat and pain level we keep the mean of RP’s simulations.',
      why: 'Means can be added up across threats; medians cannot.',
      limits: 'The mean sits above the median here, because a few simulations give very long times. For disabling pain from low oxygen, the median is 0.13 hours and the mean 0.32.' },
    'S1.3': { id: 'S1.3', status: 'decided', boxTitle: 'Turn hours into days and add up the threats',
      did: 'We write every time in days, then add up the 18 threats for each pain level. Nothing is rounded.',
      calc: [['One threat', 'hours ÷ 24', 'days'], ['One pain level', 'days of the 18 threats, added up', 'days in pain per shrimp']],
      why: 'These are the rules of the whole tool: every pain counts, and nothing is rounded before the end.',
      limits: ['Pains felt at the same time are each counted. The four levels add up to 196 days in pain, for a life of 115 days on average (step S3.2). So this is not a description of a real shrimp\u2019s life, as RP itself points out.', 'We do not cap the days at the length of life: that would be our own rule, and two pains at once may be worse than one.'] },
    'S1.4': { id: 'S1.4', status: 'decided', boxTitle: 'Work out how uncertain the totals are',
      did: ['We take RP\u2019s 18 files, one for each source of pain. Each holds 100,000 simulated shrimp lives, with the hours at the four pain levels.', 'In each simulation, we add up the 18 sources. This gives 100,000 totals for each pain level.', 'First file below: we keep the mean, the median, and the 5th and 95th percentile of these totals.', 'Second file below: we keep the first 10,000 totals themselves. The simulation of the total needs them (step S6.1).', 'RP\u2019s files are too large for this page (about 130 MB), so we did this once and only keep the two results.'],
      calc: [['One simulation, one pain level', 'hours of source 1 + hours of source 2 + \u2026 + hours of source 18', 'total hours'], ['5th percentile', 'the total that 5% of the simulations stay below', 'low end of the range'], ['95th percentile', 'the total that 95% of the simulations stay below', 'high end of the range']],
      check: ['The means equal the sum of the means of the file above.', 'In the 10,000 totals we keep, the means are close to those of the full set: 4,165 hours of annoying pain (4,175), 518 of hurtful (520), 5.89 of disabling (5.88) and 0.132 of excruciating (0.139).'],
      why: 'The ranges of single threats cannot simply be added up: that would assume that everything goes wrong at once. RP uses the same method in its report.' },
    'S2.1': { id: 'S2.1', status: 'decided', boxTitle: 'Split RP\u2019s number by species',
      did: ['We start from the 608 billion shrimp that RP reports for 2020. FAO counts farmed shrimp in tonnes, not in animals, so there is no official number.', 'We split it between three groups: whiteleg shrimp, black tiger shrimp, and all the others. For each group, RP takes the shrimp that die on farms and removes those that die as larvae.'],
      calc: [['Whiteleg shrimp', '620 \u2212 97 billion', '523 billion'], ['Black tiger shrimp', '56 \u2212 14 billion', '42 billion'], ['Other marine shrimp', '65 \u2212 22 billion', '43 billion'], ['All shrimp in 2020', '523 + 42 + 43 billion', '608 billion']],
      why: 'RP multiplies its hours in pain by this same number, so the two belong together. The split lets each group grow at its own pace in the next step.',
      limits: 'The larvae that die are not counted: about 133 billion a year. RP does not estimate their pain.' },
    'S2.2': { id: 'S2.2', status: 'decided', boxTitle: 'Bring the number up to 2024',
      did: 'Each group grows as much as its farmed tonnes did between 2020 and 2024, according to FAO. We then add up the three groups.',
      calc: [['One group in 2024', 'shrimp in 2020 \u00d7 (tonnes in 2024 \u00f7 tonnes in 2020)', 'shrimp in 2024'], ['All shrimp', 'the three groups, added up', 'shrimp a year']],
      why: 'Farming has grown fast since 2020, and the numbers of the tool are from 2024. RP updates its own count in the same way in its 2025 forecast.',
      limits: 'This assumes that shrimp are as heavy, and die as often before slaughter, as in 2020. We found no good data to check it.' },
    'S2.3': { id: 'S2.3', status: 'decided', boxTitle: 'Work out how uncertain the number is',
      did: ['RP simulated the number of shrimp 5,000 times. We bring each simulation up to 2024 as in step S2.2, and look at how far it falls from their average.', 'We apply the same distances to our number. The range goes from the 5th to the 95th percentile.'],
      why: 'Nobody counts shrimp one by one. The number depends on guesses about their weight and on how many die early.',
      limits: 'The range does not cover errors in FAO\u2019s tonnes, nor changes in weight or deaths since 2020.' },
    'S3.1': { id: 'S3.1', status: 'decided', boxTitle: 'Share the shrimp between four types of farm',
      did: 'We multiply the number of shrimp in 2024 (step S2.2) by RP\u2019s share of each type of farm.',
      calc: [['One type of farm', 'all shrimp \u00d7 its share', 'shrimp a year']],
      why: 'It shows how most shrimp live.',
      limits: 'The shares go back to a survey of 2018. They count the shrimp harvested, so types of farm where many die early may be too low.' },
    'S3.2': { id: 'S3.2', status: 'decided', boxTitle: 'Average the values shared by all farms',
      did: ['Some of RP\u2019s values are the same on every type of farm, such as how long a shrimp lives. RP simulates them 100,000 times. We take the average, with every digit.', 'We then combine a few of them, as RP does in its formulas.'],
      calc: [['Days lived', 'average of RP\u2019s simulated lives', '114.9 days'], ['Days lived, short and long lives', 'average of the lives below, then above, half of the longest one (224 days)', '51.2 and 147.7 days'], ['Species', 'average share of black tiger shrimp; the rest is whiteleg and others', '8.2% and 91.8%'], ['Alive until slaughter', 'average of RP\u2019s simulated shares', '66.5%'], ['Female breeders', 'average of RP\u2019s simulated shares', '0.00033%'], ['Moved without water', '1.5% sold live + 2 \u00d7 female breeders \u00d7 35% that are moved', '1.5%'], ['Not stunned', '1 \u2212 1.2 billion stunned \u00f7 the average number slaughtered', '99.7%'], ['Not sold live', '1 \u2212 1.5%', '98.5%'], ['Half', 'set to 0.5, for sources of pain that RP splits into two equal parts', '0.5']],
      why: 'We need one value for each input to work out the average pain on each type of farm. Averages are enough, as RP draws nearly all of these values independently of each other.' },
    'S2.4': { id: 'S2.4', status: 'decided', boxTitle: 'Share out the shrimp between countries',
      did: ['We give each country its part of the 2024 number, following the tonnes it farmed (FAO file above). We do this for each group of species, then add the groups up.', 'For the world map, each shrimp then brings the same SADs everywhere: the world average (step S6.1).'],
      calc: [['One group, in one country', 'shrimp of the group in 2024 \u00d7 tonnes of the country \u00f7 tonnes of the world', 'shrimp']],
      why: 'It shows where farmed shrimp live.',
      limits: ['A shrimp may be larger or smaller in one country than in another, and die younger or older. We found no figures on this for every country, so the number per tonne is the same everywhere.', 'We have no shares of farm types by country, so the pain of one shrimp is the same everywhere too.', 'FAO filled in some of the tonnes itself, about 17% of them.'] },
    'S3.3': { id: 'S3.3', status: 'decided', boxTitle: 'Compare the pain on each type of farm',
      did: ['RP only publishes the average of the four types. But its public code gives the inputs of each one, for its 18 sources of pain. We put them through RP\u2019s own formula.', 'We add up the 18 sources, for each pain level.', 'To compare the farms, we then apply the pain weights and moral weights in use, as for the total.'],
      calc: [['One source of pain, at one level', 'share of shrimp affected \u00d7 average hours in pain \u00d7 chance of that level \u00d7 the values of the column multiply_by, \u00f7 24', 'days in pain per shrimp'], ['Average hours', 'the middle of the lowest and the highest (even), or the average of the curve between them (bell, skewed)', 'hours a day, or in a whole life'], ['SADs of one shrimp', '(days \u00d7 weight of each level, added up) \u00d7 welfare range \u00d7 chance of sentience', 'its SADs']],
      why: 'It shows which farms bring the most pain, with the same source as the total.',
      limits: ['Many inputs are the judgement of RP\u2019s authors, above all the chance of each pain level.', 'RP uses the same length of life on every type of farm.', 'RP\u2019s formula seems to count low oxygen too long: it adds up the days of short lives and of long lives. We keep it, as RP\u2019s average includes it too.', 'We only work out averages here, without a range.', 'Overlapping pains are each counted, so the days can add up to more than a life.'] },
    'S4.1': { id: 'S4.1', status: 'decided', boxTitle: 'Take the chance of sentience of shrimp' },
    'S5.1': { id: 'S5.1', status: 'decided', boxTitle: 'Take the welfare range of shrimp' },
    'S6.1': { id: 'S6.1', status: 'decided', boxTitle: 'Multiply everything, and work out the uncertainty',
      did: ['We bring days in pain, numbers and moral weights together, first for one shrimp, then for all of them.', 'To get a range, we redo this 10,000 times with RP’s simulated days in pain, with the simulated numbers of shrimp of step S2.3, and with a value picked at random for how much a shrimp can feel. Rethink Priorities’ book gives the range of the welfare range and the chance of sentience already multiplied (chapter 8, table 8.6, p. 233), so we use that one. If you fix the welfare range yourself, the chance of sentience varies within its own range. If you fix the chance of sentience, we keep the book’s range and scale it to your value.'],
      calc: [['One shrimp', '(days at each pain level \u00d7 weight of that level, added up) \u00d7 welfare range \u00d7 chance of sentience', 'its SADs'], ['All shrimp', 'SADs of one shrimp \u00d7 number of shrimp (step S2.2)', 'the total']],
      why: 'This is the formula of a SAD: time in pain, weighted by how strong it is, then by how much the animal can feel. Shrimp get their own random numbers, because their uncertainties are their own.',
      limits: 'The pain weights do not vary, so the true uncertainty is wider than the range shown.' }
  };
  /* S6.2: SADs per year lived, for finding C of The big picture. No total uses it. The same for chickens is C6.4 (js/raw-calc.js) */
  const yearBox = (a) => {
    const { h, load } = a, box = h('div', {}), n3 = (x) => Number(x.toPrecision(3)).toLocaleString('en');
    const draw = () => {
      const A = window.ANIMALS, s = A.find((x) => x.id === 'shrimp'); if (!A.totals() || !A.lifeDays(s)) return;
      const days = A.lifeDays(s), per = A.average(s).per, cell = (t) => h('td', { class: 'num' }, t);
      box.replaceChildren(window.stepBox(h, { id: 'S6.2', title: 'Divide the SADs of one life by its length', what: 'We take the SADs of one average shrimp, and divide them by the number of days it lives. Then we multiply by 365. The length of life is the average of RP, early deaths included (steps S3.2 and S3.3).',
        calc: [['SADs per year lived', n3(per) + ' SADs \u00f7 ' + n3(days) + ' days \u00d7 365', n3(per / days * 365) + ' SADs a year']],
        why: 'An animal that lives longer has more time to suffer. This shows how bad each day is, whatever the length of the life.', limits: ['The length of life is an assumption of RP, not a count.', 'Few shrimp live a whole year. It is a way to compare, not a real year.'] }), h('div', { class: 'conn' }),
        h('div', { class: 'pbox final' }, h('div', { class: 'phead' }, h('b', {}, 'Result: SADs per year lived'), h('span', { class: 'pnote' }, 'used in The big picture')),
          h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Animal', 'Days lived', 'SADs in one life', 'SADs per year lived'].map((x) => h('th', {}, x)))), h('tbody', {}, h('tr', {}, h('td', {}, 'Average farmed shrimp'), cell(n3(days)), cell(n3(per)), cell(h('b', {}, n3(per / days * 365))))))),
          h('p', { class: 'meta' }, 'These numbers follow the choices in use. The big picture keeps our defaults.')));
    };
    window.lifeLengths(load).then(draw).catch(console.error);
    const again = () => { if (!document.body.contains(box)) { document.removeEventListener('assumptions-changed', again); return; } draw(); }; document.addEventListener('assumptions-changed', again); setTimeout(again, 1500); setTimeout(again, 4000);
    return [h('h4', { class: 'sysgroup' }, 'Per year lived, for The big picture only'), box];
  };
  window.SHRIMP_STEPS = Object.values(STEPS);
  const F = (p) => window.RAW_FILES.find((f) => f.path === p);
  const decidedBoxes = (a, ids) => ids.map((id) => STEPS[id]).filter((x) => x.status === 'decided' && x.did).flatMap((x) => [a.stepBox(x), a.conn()]);

  const fmt = (x, sig) => { if (x === 0) return '0'; const a = Math.abs(x); if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(sig - 1).split('e'); return m + 'e' + String(Number(e)); } return Number(x.toPrecision(sig)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false }); };
  const LEVELS = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  /* final table of stage 1: days in pain per average shrimp. Central value = sum of the 18 threats' means (S1.2, S1.3) / 24; range = 5th to 95th percentile of the draw-by-draw totals (S1.4) / 24. */
  window.SHRIMP_DAYS = null;
  function daysTable(a) {
    const { h, load } = a;
    const box = h('div', { class: 'pbox final' }, h('b', {}, 'Result: days in pain per shrimp'), h('p', { class: 'meta' }, 'Loading\u2026'));
    Promise.all([load('data/rp-shrimp/all-welfare-threats.csv'), load('data/rp-shrimp/total-hours-by-pain-level.csv')]).then(([all, tot]) => {
      const hd = all[0], iRow = hd.indexOf('row'), iMean = hd.indexOf('Mean');
      const days = {};
      LEVELS.forEach((l) => { days[l] = { mean: all.slice(1).filter((r) => r[iRow].split('_')[0] === l).reduce((s, r) => s + parseFloat(r[iMean]), 0) / 24 }; });
      const th = tot[0];
      tot.slice(1).forEach((r) => { const g = (c) => parseFloat(r[th.indexOf(c)]); const d = days[r[0]]; d.p5 = g('hours_5th_percentile') / 24; d.p50 = g('hours_median') / 24; d.p95 = g('hours_95th_percentile') / 24; });
      window.SHRIMP_DAYS = days;
      const NS = 'http://www.w3.org/2000/svg';
      const el = (t, at, txt) => { const e = document.createElementNS(NS, t); Object.entries(at || {}).forEach(([k, v]) => e.setAttribute(k, v)); if (txt != null) e.textContent = txt; return e; };
      const W = 760, L = 108, R = 24, T = 14, ROW = 54, B = 46, H = T + ROW * 4 + B, LO = 1e-4, HI = 1000;
      const X = (v) => L + (Math.log10(Math.max(v, LO)) - Math.log10(LO)) / (Math.log10(HI) - Math.log10(LO)) * (W - L - R);
      const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Horizontal bars: mean days in pain per average shrimp at each pain level, with the 5th to 95th percentile range, on a logarithmic scale' });
      [1e-4, 1e-3, 1e-2, 1e-1, 1, 10, 100, 1000].forEach((v) => { svg.append(el('line', { x1: X(v), x2: X(v), y1: T, y2: H - B, class: 'hgrid' }), el('text', { x: X(v), y: H - B + 16, 'text-anchor': 'middle', class: 'hlab muted' }, fmt(v, 1))); });
      LEVELS.forEach((l, i) => {
        const d = days[l], y = T + ROW * i + 10, bh = 24, cy = y + bh / 2;
        svg.append(el('text', { x: L - 10, y: cy + 4, 'text-anchor': 'end', class: 'hlab pl pl-' + (i + 1) }, l));
        const g = el('g', { class: 'hrow' }); g.append(el('title', {}, l + ': mean ' + fmt(d.mean, 6) + ' days; 5th to 95th percentile ' + fmt(d.p5, 6) + ' to ' + fmt(d.p95, 6) + ' days'));
        g.append(el('rect', { x: L, y, width: Math.max(2, X(d.mean) - L), height: bh, rx: 3, class: 'hbar pb-' + (i + 1) }),
          el('line', { x1: X(d.p5), x2: X(d.p95), y1: cy, y2: cy, class: 'hwhisk' }), el('line', { x1: X(d.p5), x2: X(d.p5), y1: cy - 7, y2: cy + 7, class: 'hwhisk' }), el('line', { x1: X(d.p95), x2: X(d.p95), y1: cy - 7, y2: cy + 7, class: 'hwhisk' }),
          el('text', { x: L, y: y + bh + 14, class: 'hlab muted small' }, 'mean ' + fmt(d.mean, 4) + ' days, range ' + fmt(d.p5, 3) + ' to ' + fmt(d.p95, 3)));
        svg.append(g);
      });
      svg.append(el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'haxis' }), el('text', { x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle', class: 'hlab muted' }, 'days in pain per average shrimp (logarithmic scale)'));
      const tbl = h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Pain level', 'Days (mean)', '5th percentile', 'Median', '95th percentile'].map((c, i) => h('th', i ? { style: 'text-align:right' } : {}, c)))),
        h('tbody', {}, LEVELS.map((l) => h('tr', {}, h('td', {}, l), h('td', { class: 'n' }, fmt(days[l].mean, 6)), h('td', { class: 'n' }, fmt(days[l].p5, 6)), h('td', { class: 'n' }, fmt(days[l].p50, 6)), h('td', { class: 'n' }, fmt(days[l].p95, 6)))))));
      box.replaceChildren(h('b', {}, 'Result: days in pain per shrimp'), svg,
        h('p', { class: 'meta' }, 'What one average shrimp goes through on a farm and at slaughter. Bars show the mean, thin lines the 5th to 95th percentile (step S1.4). Threats that overlap are each counted: an average shrimp adds up to 196 days of pain in a life of 115 days (1.7 times). You can stop at the time lived in Agree to disagree. The scale is logarithmic: each gridline is ten times the one before.'),
        h('button', { class: 'btn', 'aria-haspopup': 'dialog', onclick: () => window.openTable({ title: 'Days in pain per shrimp', body: h('div', { class: 'viewer' }, tbl,
          h('p', { class: 'meta' }, 'Shown to six digits. The calculation keeps every digit.')) }) }, 'View table'));
    }).catch(() => box.replaceChildren(h('p', { class: 'warn' }, 'The shrimp files could not be loaded.')));
    return box;
  }

  /* stage 2: the number of shrimp by species, in 2020 (before) and in 2024 (after), from window.SHRIMP.countOf (js/shrimp-calc.js) */
  function countBox(a, when) {
    const { h, load } = a, after = when === 'after', title = after ? 'Result: shrimp a year' : 'So far: shrimp in 2020, by species', out = h('div', { class: 'pbox ' + (after ? 'final' : 'none') }, h('b', {}, title), h('p', { class: 'meta' }, 'Loading\u2026'));
    Promise.all(['data/rp-shrimp/penaeid-shrimp-dying-on-farms-reported.csv', 'data/rp-shrimp/die_on_farm_samples.csv', 'data/fao/fao-farmed-shrimp-2020-2024.csv'].map(load)).then(([cnt, sm, fao]) => {
      const C = window.SHRIMP.countOf(cnt, sm, fao), bn = (x) => (x / 1e9).toLocaleString('en', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' billion', pc = (x) => (x * 100).toFixed(1) + '%', mt = (x) => (x / 1e6).toFixed(2) + ' million', n = (t) => h('td', { class: 'num', style: 'text-align:right' }, t);
      const sum = (k) => C.groups.reduce((s, g) => s + g[k], 0);
      const table = (head, rows, last) => h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((x, i) => h('th', i ? { style: 'text-align:right' } : {}, x)))), h('tbody', {}, ...rows.map((r) => h('tr', {}, h('td', {}, r[0]), ...r.slice(1).map(n))), h('tr', {}, h('td', {}, h('b', {}, last[0])), ...last.slice(1).map((t) => h('td', { class: 'num', style: 'text-align:right' }, h('b', {}, t)))))));
      out.replaceChildren(...(after ? [h('div', { class: 'phead' }, h('b', {}, title), h('span', { class: 'pnote' }, 'used in stage 6')), h('p', { class: 'bignum' }, Math.round(C.N / 1e9) + ' billion'),
        h('p', {}, 'Range: ' + Math.round(C.p5 / 1e9) + ' to ' + Math.round(C.p95 / 1e9).toLocaleString('en') + ' billion (5th to 95th percentile).'),
        table(['Species', 'Shrimp in 2020', 'Tonnes in 2020', 'Tonnes in 2024', 'Growth in tonnes', 'Shrimp in 2024'], C.groups.map((g) => [g.name, bn(g.n0), mt(g.t0), mt(g.t1), '+' + pc(g.growth - 1), bn(g.n1)]), ['Shrimp', bn(C.base), mt(sum('t0')), mt(sum('t1')), '+' + pc(sum('t1') / sum('t0') - 1), bn(C.N)]),
        h('p', { class: 'meta' }, 'Marine shrimp that die on farms or at slaughter each year, all types of farm together. Shown rounded; the calculation keeps every digit. Everywhere else in the tool, the three groups count as one animal: shrimp.')]
        : [h('b', {}, title), table(['Species', 'Share', 'Shrimp in 2020'], C.groups.map((g) => [g.name, pc(g.share), bn(g.n0)]), ['Shrimp', '100%', bn(C.base)])]));
    }).catch(() => out.replaceChildren(h('p', { class: 'warn' }, 'The shrimp files could not be loaded.')));
    return out;
  }

  /* step S2.4: the shrimp of each country (js/country-dalys.js), ten countries here and all of them in a window */
  function countryBox(a) {
    const { h, load } = a, title = 'Result: the ten countries that farm the most shrimp', out = h('div', { class: 'pbox final' }, h('b', {}, title), h('p', { class: 'meta' }, 'Loading\u2026')), all = h('div', { hidden: 'hidden' });
    let B = null, seen = false;
    const paint = () => {
      if (out.isConnected) seen = true; else if (seen) { ['assumptions-changed', 'choices-changed'].forEach((n) => document.removeEventListener(n, paint)); return; }
      const E = B && B.compute(false), T = window.SHRIMP_TOTAL; if (!E || !T || all.closest('dialog')) return;
      const R = Object.values(E.rows).filter((x) => x.shrimp > 0).sort((x, y) => y.shrimp - x.shrimp), s3 = (x) => x.toLocaleString('en', { maximumSignificantDigits: 3 }), num = (t) => h('td', { class: 'num', style: 'text-align:right' }, t);
      const table = (L) => h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Country', 'Tonnes in 2024', 'Shrimp a year', 'Share', 'SADs a year'].map((x, i) => h('th', i ? { style: 'text-align:right' } : {}, x)))),
        h('tbody', {}, L.map((x) => h('tr', {}, h('td', {}, x.name), num(Math.round(x.tonnes).toLocaleString('en')), num(window.bigNum(x.shrimp)), num(s3(x.shrimp / T.shrimp * 100) + '%'), num(window.bigNum(x.shrimpSads)))))));
      const sumN = R.reduce((t, x) => t + x.shrimp, 0) / T.shrimp * 100, top5 = R.slice(0, 5).reduce((t, x) => t + x.shrimp, 0) / T.shrimp * 100;
      all.replaceChildren(table(R));
      out.replaceChildren(h('div', { class: 'phead' }, h('b', {}, title), h('span', { class: 'pnote' }, 'used in the Dashboard')),
        h('p', {}, 'The first five, ' + window.listNames(R.slice(0, 5).map((x) => x.name)) + ', hold about ' + Math.round(top5) + '% of all farmed shrimp.'), table(R.slice(0, 10)),
        h('p', { class: 'meta' }, 'Check: added up, the ' + R.length + ' countries give ' + sumN.toFixed(2) + '% of the number of step S2.2. SADs follow the choices in use.'),
        h('button', { class: 'btn', type: 'button', onclick: () => window.openTable({ title: 'Farmed shrimp in every country, 2024', note: 'Marine shrimp only, no fishing. SADs follow the choices in use.', body: all }) }, 'View table of every country'), ' ', h('a', { href: '#dashboard-map', class: 'xl' }, 'See the world map'), all);
    };
    window.countryBurden(load).then((x) => { B = x; paint(); }).catch(() => out.replaceChildren(h('p', { class: 'warn' }, 'The files by country could not be loaded.')));
    ['assumptions-changed', 'choices-changed'].forEach((n) => document.addEventListener(n, paint));
    return out;
  }

  /* stage 3: the four types of farm side by side. Shares: RP. Days in pain: RP's inputs through RP's formula, as averages (window.shrimpSystems). Descriptions: FAO. SADs follow the choices in use. */
  /* average hours of one row: closed form, or Simpson's rule over RP's truncated normal ("bell") and truncated log-normal ("skewed", centre and spread = its mean and sd) */
  function meanHours(r) {
    const lo = parseFloat(r.hours_min), hi = parseFloat(r.hours_max), c = parseFloat(r.hours_centre), sd = parseFloat(r.hours_spread);
    if (r.hours_shape === 'fixed') return c;
    if (r.hours_shape === 'even') return (lo + hi) / 2;
    const ml = Math.log(c * c / Math.sqrt(c * c + sd * sd)), sl = Math.sqrt(Math.log(1 + sd * sd / (c * c))), N = 4000;
    const g = r.hours_shape === 'bell' ? (x) => -Math.pow((x - c) / sd, 2) / 2 : (x) => (x <= 0 ? -Infinity : -Math.pow((Math.log(x) - ml) / sl, 2) / 2 - Math.log(x));
    const xs = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N), G = xs.map(g), top = G.reduce((m, v) => Math.max(m, v), -Infinity);
    let a = 0, b = 0; xs.forEach((x, i) => { const w = (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * Math.exp(G[i] - top); a += w * x; b += w; });
    return a / b;
  }
  window.shrimpSystems = (load) => Promise.all(['data/rp-shrimp/shrimp-share-by-farming-system.csv', 'data/rp-shrimp/pain-inputs-by-farming-system.csv', 'data/rp-shrimp/pain-inputs-shared-values.csv', 'data/fao/fao-shrimp-farming-systems.csv'].map(load)).then((T) => {
    const [sh, inp, val, fao] = T.map((t) => t.slice(1).map((r) => Object.fromEntries(t[0].map((k, i) => [k.replace(/^\uFEFF/, ''), r[i]]))));
    const shared = Object.fromEntries(val.map((x) => [x.name, parseFloat(x.value)]));
    const out = sh.map((r) => {
      const src = new Map(), days = [0, 0, 0, 0];
      inp.filter((x) => x.farming_system === r.farming_system).forEach((x) => {
        const d = parseFloat(x.share_of_shrimp_affected) * meanHours(x) * x.multiply_by.split(';').filter(Boolean).reduce((m, k) => m * shared[k], 1) / 24;
        if (!src.has(x.threat)) src.set(x.threat, [0, 0, 0, 0]);
        LEVELS.forEach((n, l) => { const v = d * parseFloat(x['chance_' + n.toLowerCase() + '_pct']) / 100; src.get(x.threat)[l] += v; days[l] += v; });
      });
      return { id: r.farming_system, share: parseFloat(r.share_of_penaeid_shrimp), days, sources: [...src].map(([name, d]) => ({ name, days: d })), look: fao.find((x) => x.system === r.farming_system) || {} };
    });
    out.lifeDays = shared.days_lived;   // average length of a life, in days
    return out;
  });
  function systemsBox(a) {
    const { h, load } = a, out = h('div', { class: 'pbox final' }, h('b', {}, 'Result: the four types of farm'), h('p', { class: 'meta' }, 'Loading\u2026'));
    let L = null, seen = false;
    const paint = () => {
      if (out.isConnected) seen = true; else if (seen) { document.removeEventListener('assumptions-changed', paint); return; }
      const T = window.SHRIMP_TOTAL; if (!T || !L) return;
      const W = (d) => d.reduce((s, x, i) => s + x * T.weights[i], 0), k = T.welfareRange * T.sentience, d1 = (x) => x.toLocaleString('en', { maximumFractionDigits: 1 }), num = (t) => h('td', { class: 'num', style: 'text-align:right' }, t), bn = (x) => d1(x / 1e9) + ' billion';
      const sig = (v) => v.toLocaleString('en', { maximumSignificantDigits: 3 });
      const mean = LEVELS.map((_, i) => L.reduce((s, x) => s + x.share * x.days[i], 0)), gap = W(mean) / W(T.days) - 1;
      const row = (label, t) => (t ? window.boxRow(h, label, h('p', {}, t)) : null), dash = (t) => t.replace(/(\d)-(\d)/g, '$1 to $2');
      const cards = h('div', { class: 'sysgrid' }, ...L.map((x) => { const top = W(x.days) > 0 ? x.sources.slice().sort((p, q) => W(q.days) - W(p.days)).slice(0, 3) : [];
        return h('section', { class: 'syscard' }, h('h4', {}, x.id), h('p', { class: 'sysn' }, h('b', {}, d1(x.share * 100) + '% of shrimp'), ' ' + bn(x.share * T.shrimp) + ' a year'),
          row('Crowding', dash(x.look.shrimp_per_m2) + ' young shrimp per m\u00b2'), row('Ponds', dash(x.look.pond).replace('m2', 'm\u00b2')), row('Water and air', x.look.water_and_air), row('Food', dash(x.look.food)), row('Harvest', dash(x.look.harvest)),
          top.length ? window.boxRow(h, 'Worst pains', h('ul', {}, ...top.map((q) => h('li', {}, window.plainSource(q.name) + ' (' + Math.round(W(q.days) / W(x.days) * 100) + '%)')))) : null); }));
      const chart = h('div', { class: 'totchart norange' }, window.barRows(h, [...L.map((x) => ({ label: x.id, v: W(x.days) * k, color: 'var(--sp-shrimp)' })), { label: 'RP\u2019s average', v: W(T.days) * k, color: 'var(--tot)' }], { scale: 'linear', range: ' ', axis: 'SADs of one shrimp, in its whole life, with the current choices', aria: 'SADs of one shrimp on each type of farm' }));
      const table = h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Days in pain per shrimp', ...LEVELS].map((x, i) => h('th', i ? { style: 'text-align:right' } : {}, x)))),
        h('tbody', {}, ...L.map((x) => h('tr', {}, h('td', {}, x.id), ...x.days.map((v) => num(sig(v))))), h('tr', {}, h('td', {}, h('b', {}, 'RP\u2019s average')), ...T.days.map((v) => num(h('b', {}, sig(v))))))));
      out.replaceChildren(h('div', { class: 'phead' }, h('b', {}, 'Result: the four types of farm'), h('span', { class: 'pnote' }, 'for comparison, not in the total')), cards,
        h('h4', { class: 'sysh' }, 'Pain of one shrimp'), totNote(L, W, h), chart, table,
        h('p', { class: 'meta' }, 'Check: weighted by the share of each type of farm, these days give back the average that RP publishes, to within ' + (Math.abs(gap) < 0.001 ? '0.1' : (Math.abs(gap) * 100).toFixed(1)) + '%. The percentages after each pain are its share of the shrimp\u2019s pain, with the current weights.'));
    };
    const totNote = (L, W, h) => { const o = L.slice().sort((x, y) => W(y.days) - W(x.days)), a1 = o[0], z = o[o.length - 1], D = L.slice().sort((x, y) => y.days[2] - x.days[2]);
      return !(W(z.days) > 0) ? null : h('p', {}, 'By these estimates, one shrimp suffers most on ' + a1.id.toLowerCase() + ' farms, about ' + (W(a1.days) / W(z.days)).toFixed(1) + ' times as much as on ' + z.id.toLowerCase() + ' ones. Most of the gap comes from crowding and from having no sand or mud to dig in. Severe pain follows another order: ' + D[0].id.toLowerCase() + ' farms have the most disabling pain, and ' + D[3].id.toLowerCase() + ' farms the least.'); };
    window.shrimpSystems(load).then((x) => { L = x; paint(); }).catch(() => out.replaceChildren(h('p', { class: 'warn' }, 'The files on farming systems could not be loaded.')));
    document.addEventListener('assumptions-changed', paint);
    return out;
  }

  /* stages 4 and 5: the values of shrimp in one shared table. rows = [label, column] */
  function valueBox(a, id, file, rows, both) {   // both: add the book's range of the welfare range and the chance of sentience multiplied
    const { h } = a, box = h('div', { class: 'pbox final', id: 'step-' + id }, h('b', {}, STEPS[id].boxTitle), h('p', { class: 'meta' }, 'Loading\u2026'));
    Promise.all([a.load(file), window.CALC.loadBook(a.load)]).then(([t, K]) => { const r = t.find((x) => x[0] === 'Shrimp');
      box.replaceChildren(h('div', { class: 'phead' }, h('span', { class: 'pid' }, id), h('b', {}, STEPS[id].boxTitle), h('span', { class: 'pnote' }, 'used in stage 6')), h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Value', 'For shrimp'].map((c) => h('th', {}, c)))),
        h('tbody', {}, rows.map(([n, c]) => h('tr', {}, h('td', {}, n), h('td', {}, window.showNum(parseFloat(r[t[0].indexOf(c)]), 4))))))),
        both ? h('p', { class: 'meta' }, 'The book gives a range only once this value is multiplied by the chance of sentience: ' + K.Shrimp.p5 + ' to ' + K.Shrimp.p95 + ', with a mean of ' + window.twoDec(K.Shrimp.mean) + ' (table 8.6, p. 233).') : '',
        h('p', { class: 'meta' }, 'The full tables are in ', h('a', { href: '#data-all-species', class: 'xl' }, 'Moral weights'), '. To use another value, go to ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.'));
    }).catch(() => box.replaceChildren(h('p', { class: 'warn' }, 'The shared tables could not be loaded.')));
    return box;
  }

  /* stage 6: the total SADs for shrimp a year, for the choices currently selected in Moral weights and on the Dashboard (computed in js/shrimp-calc.js) */
  function totalBox(a) {
    const { h } = a, out = h('div', { class: 'pbox final' }, h('b', {}, 'Result: SADs of shrimp a year'), h('p', { class: 'meta' }, 'Waiting for the stages above\u2026'));
    let seen = false;
    const paint = () => {
      if (out.isConnected) seen = true; else if (seen) { document.removeEventListener('assumptions-changed', paint); return; }   // stop listening once the page was redrawn
      const T = window.SHRIMP_TOTAL, SIM = window.SHRIMP_TOTAL_SIM; if (!T || !SIM) return;
      const unit = T.unit.toLowerCase().replace('-pain days', ' pain'), b = T.byLevel[3];
      const td = (t, c) => h('td', c ? { class: c } : {}, t);
      const table = h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Pain level', 'Days in pain per shrimp', 'Weight', 'SADs a year', '5th to 95th percentile'].map((x) => h('th', {}, x)))),
        h('tbody', {}, ...LEVELS.map((l, i) => h('tr', {}, td(l), td(fmt(T.days[i], 6), 'num'), td(fmt(T.weights[i], 4), 'num'), td(fmt(T.weightedByLevel[i], 6), 'num'), td(fmt(b.p5[i] * T.weights[i], 3) + ' to ' + fmt(b.p95[i] * T.weights[i], 3), 'num'))),
          h('tr', {}, h('td', {}, h('b', {}, 'All pain levels')), td('', 'num'), td('', 'num'), h('td', { class: 'num' }, h('b', {}, fmt(T.total, 6))), h('td', { class: 'num' }, h('b', {}, fmt(SIM.p5, 3) + ' to ' + fmt(SIM.p95, 3)))))));
      out.replaceChildren(h('div', { class: 'phead' }, h('b', {}, 'Result: SADs of shrimp a year'), h('span', { class: 'pnote' }, 'used in Results')),
        table,
        ((k) => h('p', {}, h('b', {}, 'Without crowding, the total would be ' + window.wordNum(T.total * (1 - k), 3) + ' SADs instead of ' + window.wordNum(T.total, 3) + '. '), 'Crowding makes ' + Math.round(k * 100) + '% of it, and RP warns that its estimate of crowding could be \u201cfar too high\u201d (report, p. 14).'))(window.SHRIMP.shareOf(window.SHRIMP.CROWDING, T.weights)),
        SIM.p5 === 0 ? h('p', { class: 'meta' }, 'Why does the range start at 0? The published range of what shrimp can feel goes down to almost 0. In those simulations shrimp feel nothing at all, and the total is 0. In the graph, a small arrow at the left edge stands for it.') : '',
        window.SHRIMP_TOT_DRAWS ? window.simHisto(h, window.SHRIMP_TOT_DRAWS, { name: 'Shrimp', central: T.total, p5: SIM.p5, p95: SIM.p95 }) : '',
        window.SHRIMP_TOT_DRAWS ? h('p', { class: 'meta' }, 'The 10,000 simulated totals of step S6.1. Lines mark the 5th percentile, the 95th percentile and the main estimate.') : '',
        window.SHRIMP_TOT_DRAWS ? ((c) => window.simShape(h, 'Shrimp', 'a shrimp', c && c.sA, c && c.rA))(window.SHRIMP.choices()) : '',
        T.overridden.length ? h('p', { class: 'warn' }, 'You have set your own value for: ' + T.overridden.join(', ') + '. The numbers here use it. To go back, press “Reset” at the top right.') : '',
        h('p', { class: 'meta' }, 'The main estimate uses the published means. Half of the simulated totals are below ' + fmt(SIM.p50, 3) + ', far less than the main estimate, because most estimates of what shrimp can feel are low and a few are high. The high ones pull the mean up. The simulated mean (' + fmt(SIM.mean, 4) + ') differs a little from the main estimate (' + fmt(T.total, 4) + '), because the simulation only knows a few points of each published range.'),
        h('p', { class: 'meta' }, 'One SAD is one day of ' + unit + ' as a human would feel it. The total follows the choices made in Agree to disagree: now a welfare range of ' + fmt(T.welfareRange, 4) + ' and a chance of sentience of ' + fmt(T.sentience, 4) + ', for ' + Math.round(T.shrimp).toLocaleString('en') + ' shrimp a year.'));
      /* the end box is built after this box, so when the numbers are already there it does not exist yet: try again until it does */
      const fillEnd = (n) => {
        const en = document.getElementById('shrimp-end-note'), ec = document.getElementById('shrimp-end-chart');
        if (!en || !ec) { if (n < 50) setTimeout(() => fillEnd(n + 1), 100); return; }
        en.textContent = fmt(T.total, 6) + ' SADs a year with the current choices (5th to 95th percentile: ' + fmt(SIM.p5, 3) + ' to ' + fmt(SIM.p95, 3) + '). Missing, for lack of data: freshwater prawns, hatcheries and larvae, and threats that RP did not study. RP itself says that its result may be an underestimate.';
        ec.replaceChildren(window.drawTotalBar(h, { T, SIM, levels: true, animal: 'shrimp' }));
      };
      fillEnd(0);
    };
    paint(); document.addEventListener('assumptions-changed', paint);
    return out;
  }

  window.drawShrimp = function (ctx, root) {
    const { h, load, fileCard } = ctx, solid = (a, part) => [a.conn(), window.solidBox(h, 'shrimp', part)];   // the box "How solid is it?", right after the main result of a stage
    const stages = [
      { id: 'time', short: 'Time in pain', title: 'Time in pain', steps: [STEPS['S1.1'], STEPS['S1.2'], STEPS['S1.3'], STEPS['S1.4']],
        blurb: 'How many days does a farmed shrimp spend in pain, and at what level? We start from a study by Rethink Priorities (RP). It covers penaeid shrimp, such as whiteleg and black tiger shrimp, on farms and at slaughter.',
        build: (a) => [fileCard(F('data/rp-shrimp/all-welfare-threats.csv')), a.conn(), ...decidedBoxes(a, ['S1.1', 'S1.2', 'S1.3', 'S1.4']).slice(0, -1), a.conn2(),   // the last step feeds two files side by side: two arrows
          a.lanes([fileCard(F('data/rp-shrimp/total-hours-by-pain-level.csv')), a.conn()], [fileCard(F('data/rp-shrimp/total-hours-draws.csv')), a.conn()]), daysTable(a), ...solid(a, 'time')] },
      { id: 'numbers', short: 'Shrimp numbers', title: 'Shrimp numbers', steps: [STEPS['S2.1'], STEPS['S2.2'], STEPS['S2.3'], STEPS['S2.4']],
        blurb: 'How many shrimp are farmed in a year? Nobody counts them one by one, so the number is an estimate. We take the one of Rethink Priorities (RP) and bring it up to 2024. Farmed shrimp only, no fishing.',
        build: (a) => [a.lanes([fileCard(F('data/rp-shrimp/penaeid-shrimp-dying-on-farms-reported.csv')), a.conn()], [fileCard(F('data/rp-shrimp/die_on_farm_samples.csv')), a.conn()]), a.stepBox(STEPS['S2.1']), a.conn2(),
          a.lanes([countBox(a, 'before'), a.conn()], [fileCard(F('data/fao/fao-farmed-shrimp-2020-2024.csv')), a.conn()]), ...decidedBoxes(a, ['S2.2', 'S2.3']), countBox(a, 'after'), ...solid(a, 'count'), h('h4', { class: 'sysgroup' }, 'Country by country, for the world map only'), a.stepBox(STEPS['S2.4']), a.conn(), countryBox(a)] },
      { id: 'systems', short: 'Farming systems', title: 'Farming systems', steps: [STEPS['S3.1'], STEPS['S3.2'], STEPS['S3.3']],
        blurb: 'Shrimp are raised on four types of farm, from open tidal ponds to indoor tanks. What does each one look like, and how much pain does it bring? This stage compares them. The total does not depend on it.',
        build: (a) => [fileCard(F('data/rp-shrimp/shrimp-share-by-farming-system.csv')), a.conn(), a.stepBox(STEPS['S3.1']), a.conn(), fileCard(F('data/rp-shrimp/pain-inputs-by-farming-system.csv')), a.conn(), a.stepBox(STEPS['S3.2']), a.conn(), fileCard(F('data/rp-shrimp/pain-inputs-shared-values.csv')), a.conn(), a.stepBox(STEPS['S3.3']), a.conn(), fileCard(F('data/fao/fao-shrimp-farming-systems.csv')), a.conn(), systemsBox(a), ...solid(a, 'systems')] },
      { id: 'values', short: 'Sentience', title: 'Chance of sentience', steps: [STEPS['S4.1']],
        blurb: 'How likely is a shrimp to feel anything at all? A chance from 0 (certainly not) to 1 (certainly).',
        build: (a) => [...window.sentienceFiles('shrimp', a), valueBox(a, 'S4.1', 'data/aim/sentience-estimates-by-animal.csv', [['Rethink Priorities, mean (our default)', 'rp_book_2024_mean'], ['Rethink Priorities, median', 'rp_book_2024_median']]), a.conn(), window.sentienceBox('shrimp', h, load)] },
      { id: 'welfare', short: 'Welfare range', title: 'Welfare range', steps: [STEPS['S5.1']],
        blurb: 'If a shrimp can feel, how strongly? The span between its best and worst moments, compared with a human\u2019s (human = 1).',
        build: (a) => [...window.welfareFiles(a, 'shrimp'), valueBox(a, 'S5.1', 'data/own/welfare-range-by-animal.csv', [['Rethink Priorities, mean (our default)', 'mean']], true), a.conn(), window.welfareBox('shrimp', h, load)] },
      { id: 'total', short: 'Putting together', title: 'Putting it together', steps: [STEPS['S6.1']],
        blurb: 'Days in pain, number of shrimp, chance of sentience and welfare range, multiplied into one total.',
        build: (a) => [a.fileCard(window.fileFor(window.CALC.MORAL, 'shrimp')), a.conn(), a.stepBox(STEPS['S6.1']), a.conn(), totalBox(a), ...solid(a, 'total'), ...yearBox(a)] }
    ];
    root.replaceChildren(h('h2', {}, 'Shrimp'), h('p', { class: 'lead' }, 'From the published study to one number: how much farmed shrimp suffer in a year, across the world.'), window.CHOICES.used(h, ['weights', 'sent', 'welf', 'levels']));
    window.drawSpeciesTimeline(ctx, { stages, endTitle: 'The result: SADs of shrimp in a year', endNote: 'Waiting for the stages above\u2026', endNoteId: 'shrimp-end-note', endChartId: 'shrimp-end-chart' }, root);
  };
})();
