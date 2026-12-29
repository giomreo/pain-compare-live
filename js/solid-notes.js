/* The boxes "How solid is it?" that have no file of their own. Together with js/species-notes.js, js/welfare-notes.js, js/count-notes.js and
   js/system-notes.js, every section of the Data tab has one, right after its main result. The grade is in window.CONFIDENCE (js/content.js).
   window.solidBox(h, id, part, name): id = the page, part = the section, name = the animal in the text. A section without a value yet gets a short box that says so. */
(function () {
  const WEAKEST = 'A total can’t be more solid than its weakest part, and the doubts add up.';
  const NOTES = {
    chickens: {
      time: { title: 'How solid are these days in pain?', verdict: ['Among the best data of this tool, but still a judgement. ', 'The Welfare Footprint Institute (WFI) explains its method and its sources for every pain. How long a problem lasts and how many birds have it often comes from studies. How strong the pain is remains the judgement of experts.'],
        points: ['Everything comes from one organisation. Three other scientists redid four of its estimates (Rethink Priorities, 2025). WFI\u2019s were on the cautious side, but the experts often differed, so the real range is wider than the one in the table.',
          'The hunger and the peritonitis of the breeding hens, the mothers of the meat chickens, are counted. WFI shares them between the 120 to 140 chicks of each hen.',
          'WFI describes a fast-growing meat chicken killed at 42 days, and its data on lameness come mostly from northern Europe, where farms may be better than elsewhere (broilers book, chapter 7, p. 15). We use it for the whole world.',
          'Two pains felt at the same time count twice, which may make the days too high.',
          'Some moments are missing, for lack of data: the killing of male chicks, hatcheries, the rearing of young hens, breeding males, the other harms of breeding hens, the transport of meat chickens and the slaughter of hens. This makes the days too low.'] },
      count: { title: 'How solid are these numbers?', verdict: ['The size is well known, the exact number is not. ', 'FAO gathers the figures of countries, and estimates those that are missing. The countries\u2019 own figures cover about 50% of the meat chickens and 25% of the laying hens. FAO or others estimated the rest.'],
        points: ['Meat chickens: we use the number as it is. It may include some old laying hens (step C2.1).',
          'Laying hens: FAO counts the hens alive on a given day. We turn this into lives with the 50 weeks of laying that WFI assumes. With 40 or 60 weeks, there would be 11.2 or 7.5 billion hens instead of 9 (step C2.2).',
          'Our ranges do not include any doubt about these numbers.'] },
      systems: { title: 'How solid are these splits?', verdict: ['Fairly good for laying hens, weak for meat chickens. ', 'The grade covers both.'],
        points: ['Laying hens: 68 countries, with 77% of the world\u2019s hens, have their own share of cage-free hens. But the years go from 2013 to 2025, and one world average fills the gaps. That average describes commercial farms, so backyard hens are counted as if they lived there.',
          'Meat chickens, farms: we found no world figure for farms with higher standards, so we count every chicken as conventional. The real share is probably above zero.',
          'Meat chickens, stunning: we only have figures for the European Union, the United States and the United Kingdom, about 22% of the chickens. For the other 78%, we guess.',
          'The table by region, below, is weaker still: it fills the gaps with averages of neighbouring countries. No total uses it.'] },
      total: { title: 'How solid is this total?', verdict: ['Read it as a rough size, not as a measurement. ', WEAKEST + ' Here the weakest parts are the welfare range and the pain weights.'],
        points: ['With our defaults, the range goes from 426 billion to 12.6 trillion SADs: the high end is about 30 times the low end.',
          'The real doubt is wider. The range leaves out the doubt about the number of chickens, how they are farmed and the pain weights.',
          'The table of each pain level on its own is more solid than the weighted total, because it does not need the pain weights.',
          'The tables by country and per year lived, below, rest on this total, and add their own guesses.'] }
    },
    shrimp: {
      time: { title: 'How solid are these days in pain?', verdict: ['A serious first attempt, with large gaps. ', 'Rethink Priorities (RP) used studies on shrimp for many of the durations. How strong each pain is remains mostly the judgement of its authors, and little is known about what shrimp feel.'],
        points: ['The largest source, crowding, may be too high. RP counts about nine shrimp in ten as crowded, day and night, for their whole life. It says that this \u201ccould be an artifact of benchmarking farms against wild shrimp densities\u201d, known from two studies only, and that if those are wrong its estimate is \u201cfar too high\u201d (report, p. 14). We keep it, and show the total without it in stage 6.',
          'The ranges are wide: from 28 to 278 days for annoying pain.',
          'Everything comes from one organisation. We found no independent estimate to compare it with.',
          'Pains felt at the same time are each counted. The days add up to 196, for a life of 115 days on average, so this does not describe a real life.',
          'RP\u2019s formula seems to count low oxygen too long (step S3.3). This would make the days too high.'] },
      count: { title: 'How solid is this number?', verdict: ['The size is plausible, the exact number is not known. ', 'Nobody counts shrimp one by one. The number is worked out from tonnes, with guesses about the weight of a shrimp and how many die early.'],
        points: ['The range goes from 477 to 1,209 billion. It leaves out errors in the tonnes.',
          'We bring the number from 2020 up to 2024 with FAO\u2019s tonnes. This assumes that weights and early deaths have not changed, and we could not check it.',
          'FAO filled in about 17% of the tonnes itself, because countries had not reported them.',
          'The simulations behind RP\u2019s number average 740 billion for 2020, but its report uses 608 billion, because it removes the shrimp that die as larvae (p. 13, footnote 2).'] },
      systems: { title: 'How solid is this split?', verdict: ['It shows the main picture, not exact shares. ', 'RP started from a farm survey of 2018, and adjusted it because farms are becoming more intensive. The adjustment is its own judgement.'],
        points: ['The shares count the shrimp harvested. Types of farm where many die early may be too low.',
          'The descriptions of the farms date from 2009, and only cover whiteleg shrimp.',
          'The pain of each type of farm rests on the same judgements as stage 1, and we worked it out without a range.',
          'The total of stage 6 does not depend on this split.'] },
      total: { title: 'How solid is this total?', verdict: ['Read it as a rough size, not as a measurement. ', WEAKEST + ' Here every part is uncertain: the days in pain, the number of shrimp, how much they can feel and the pain weights.'],
        points: ['With our defaults, the range goes from 24 billion to 75 trillion SADs. The high end is about 3,000 times the low end, mostly because we don\u2019t know how much shrimp can feel.',
          'The real doubt is wider. The range leaves out the doubt about the pain weights.',
          'Annoying pain makes up most of the total. A small change in how we count or weigh it changes the result a lot.',
          'The table per year lived, below, rests on this total, and on RP\u2019s guess of how long a shrimp lives.'] }
    },
    rabbits: {
      time: { title: 'How solid are these days in pain?', verdict: ['A useful first picture, with large gaps. ', 'Every share and every time comes from one survey of experts in the European Union. How strong the pain is remains our own judgement.'],
        points: ['EFSA\u2019s figures are opinions, not measurements. Its experts were asked to assume good farming practices (section 2.1.2), so real farms may be worse.',
          'We compared them with visits to 12 Italian farms (Trocino et al., 2022, table 6). EFSA counts rabbits affected at least once, the study those affected on the day of the visit, so we multiply EFSA\u2019s share by the time affected. For conventional cages, enriched cages and elevated pens, gut disease should then affect 2.1%, 1.8% and 2.2% of rabbits on a given day; the study saw 1.0%, 0% and 3.5%.',
          'Skin disease differs more, in both directions: 3%, 13% and 8% from EFSA, against 11%, 0.3% and 33% on the farms. Wounds were much more common in the pens of the study (8.8%) than EFSA suggests (1.0%). With three farms for each kind of housing, a single farm can change these figures a lot.',
          'The most fragile number is the share of caged rabbits that lack space. If it were 100% instead of 50.8%, the total of a conventional cage would go from 20.5 to 26.0.',
          'Some moments are missing, for lack of data: death on the farm, transport and slaughter. This makes the days too low, above all in pens: on the Italian farms, 16.5% of rabbits died after weaning in pens, against 9% in both kinds of cages. One farm, with 30% of deaths on one visit, raises the figure for pens.',
          'Mothers, backyard farms and rabbits outside the European Union, which are most of them, are not covered.'] },
      total: { title: 'How solid is this total?', verdict: ['A first order of size for the European Union, and only a guess for the world. ', WEAKEST + ' The weakest part of the world total is that 88% of it borrows the time in pain of European rabbits.'],
        points: ['For the European Union, with our defaults, the range goes from 480 million to 14.9 billion SADs: the high end is about 30 times the low end.',
          'The real doubt is wider. The range leaves out the number of rabbits and the pain weights. We give no range for the world, because we can\u2019t measure how different the lives of rabbits are elsewhere.',
          'The European part is more solid, but not firm: experts gave the days in pain, and we set the pain levels.',
          'Their chance of sentience is borrowed from rodents and their welfare range from pigs, because we found none for rabbits.'] }
    },
    'all-species': {
      weights: { title: 'How solid are these weights?', verdict: ['They are a judgement, and no study can settle them. ', 'Our default is our own choice: the average of seven studies that asked people to trade time against pain. We do not know if the answers of people hold for animals.'],
        points: ['AIM, whose sheet lists these studies, reports each pain level on its own and gives no weighted total as its main result.', 'Our 31 for excruciating pain is extrapolated: it is read on a curve drawn through the answers of each study.', 'The options disagree a lot, above all on excruciating pain: in our default, one day of it is worth about 31 days of annoying pain, and with Rethink Priorities\u2019 weights, more than 80,000.',
          'The effect depends on the unit. With Rethink Priorities\u2019 weights, the total of chickens and shrimp is about five times our default when we count in days of annoying pain, and about a third when we count in days of disabling pain.',
          'The ranges of our totals leave out this doubt.',
          'You can avoid the question: look at each pain level on its own.'] },
      sentience: { title: 'How solid are these chances?', verdict: ['Informed judgements, not measurements. ', 'Nobody can measure if an animal feels. The estimates look at what each animal can do, and turn it into a chance. They are better for animals that have been studied a lot.'],
        grades: true, points: ['Most of the values come from one organisation, Rethink Priorities.', 'The page of each animal has its own box, with what supports a higher or a lower value.'] },
      welfare: { title: 'How solid are these welfare ranges?', verdict: ['The weakest part of the comparison between animals. ', 'The ranges are very wide, all the values come from Rethink Priorities, and several animals borrow the value of another one.'],
        grades: true, points: ['The estimates use what we know about the abilities of each animal. An ability that nobody has studied can pull the value down.', 'The page of each animal has its own box, with what supports a higher or a lower value.'] },
      rate: { title: 'How solid is this rate?', verdict: ['It is our own placeholder. ', 'We found no published rate between SADs and DALYs. We built one from the seven studies behind our pain weights, which asked people about human pain, not about animals.'],
        points: ['The seven studies do not agree: a day of disabling pain costs from 0.31 to 1.29 healthy days.',
          'With 365, a day of disabling pain costs exactly one healthy day. It would make the animals\u2019 side about 36% larger.',
          'Every comparison between animals and people depends on this rate. The totals in SADs do not.', 'The ranges of our results leave out this doubt.'] }
    },
    humans: {
      burden: { title: 'How solid are these numbers?', verdict: ['The most solid numbers of this tool. ', 'The Global Burden of Disease study gathers data from most countries, and publishes its method.'],
        points: ['For all causes, the study gives 2.80 billion DALYs, with a range from 2.57 to 3.08 billion: about 10% on each side.',
          'Models fill the gaps where a country has little data. The figures of these countries are less solid than the world total.',
          'How much each disease weighs comes from surveys. This part is a judgement too.'] },
      life: { title: 'How solid is this average life?', verdict: ['Good for the years lost, rougher for the causes. ', 'Life expectancy is well known: 73.6 to 74.1 years. The healthy part is less so: 60.2 to 65.6 years.'],
        points: ['So the healthy years lost, 10.70, could be about three years higher or lower.', 'The share of each cause is our approximation. It takes the mix of everyone alive in 2023, not the mix of one person from birth to death (step H1.2).'] }
    }
  };
  /* AIM's own sheets: the days in pain of four animals. The reasons are those of js/raw-aim.js, also shown in the intervention estimate (BOTEC) */
  const aim = (id) => ({ title: 'How solid are these days in pain?', verdict: ['Too weak for a total. ', window.AIM_WHY(id).replace(/^It /, 'AIM\u2019s sheet ')], points: ['These sheets are unpublished, and we have not found another estimate to compare them with.', 'This is our own judgement of how well the sheet describes a typical farmed animal of its kind.'] });
  const EMPTY = {
    time: (n) => ['No value yet, so there is nothing to judge. ', 'We have not found a published time in pain that covers the whole life of ' + n + '.'],
    systems: () => ['No value yet, so there is nothing to judge. ', 'The box above says why.'],
    total: (n, id) => ['No total yet, so there is nothing to judge. ', WEAKEST + ' For ' + n + ', the time in pain is ' + ((window.CONFIDENCE[id] || {}).time ? 'the weakest one today.' : 'still missing.')]
  };
  const ANIMALS = () => window.SPECIES || [];

  window.solidBox = (h, id, part, name) => {
    const G = (window.CONFIDENCE[id] || {})[part], own = (NOTES[id] || {})[part], N = own || (G ? aim(id) : null), box = (...k) => h('div', { class: 'pbox none solidbox', 'data-solid': part }, ...k), says = (v) => h('p', {}, h('b', {}, v[0]), v[1]);
    if (!N) return box(h('div', { class: 'solidhead' }, h('b', {}, 'How solid is it?'), h('span', { class: 'lvtag lvno' }, 'No value yet')), says(EMPTY[part](name, id)));
    const list = N.grades ? h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Animal', 'Our confidence', 'Why'].map((c) => h('th', {}, c)))), h('tbody', {}, ...ANIMALS().map((d) => { const C = window.CONFIDENCE[d.id][part]; return h('tr', {}, h('td', {}, h('a', { href: '#data-' + d.id + '--' + part, class: 'xl' }, d.label)), h('td', {}, window.gradeTag(C)), h('td', {}, C[1][0].toUpperCase() + C[1].slice(1))); })))) : '';
    return box(window.solidHead(N.title, id, part), says(N.verdict), list, h('p', {}, h('b', {}, 'Good to know')), h('ul', {}, ...N.points.map((p) => h('li', {}, p))));
  };
})();
