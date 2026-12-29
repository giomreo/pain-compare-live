/* =====================================================================
   EXPERIMENTAL TIME IN PAIN: pigs, salmon, rabbits and silkworms.
   One shared page of the Data tab (#data-experimental), the short note at the top of the time in pain of these four animals,
   and the list of the animals concerned (EARLY.ids), read by the Data menu and the Dashboard.
   When an animal is improved: change its line in PLAN (progress), and take it out of ids once it is no longer experimental.
   Rabbits are improved since 26 December 2026 (js/rabbit-time.js); the review below is about AIM's sheets, as they were.
   ===================================================================== */
(function () {
  'use strict';
  const IDS = ['pigs', 'salmon', 'rabbits', 'silkworm'], NAME = { pigs: 'Pigs', salmon: 'Salmon', rabbits: 'Rabbits', silkworm: 'Silkworms' };
  /* our count, per animal: number of estimates, then the share (%) with a reference, AIM's own judgement, copied from chickens or shrimp, no source or unpublished data. Usual farms only: usual pigs and sows, usual salmon, caged rabbits, farmed silkworms */
  const COUNT = [['Pigs', 189, 29, 36, 16, 20], ['Salmon', 57, 56, 21, 23, 0], ['Rabbits', 54, 48, 26, 26, 0], ['Silkworms', 30, 53, 40, 7, 0], ['All four', 330, 39, 32, 18, 11]];
  const EFSA = { rabbits: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7008839/', pigs: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9405538/' };
  const FOUND = (out) => ({
    rabbits: ['This may be the best base of the four. The durations and most shares come from a ', out(EFSA.rabbits, 'survey of experts by EFSA (2020)'), ', the food safety agency of the EU, and they are copied correctly. But for the six biggest problems of caged rabbits, the sheet counts every rabbit, where the survey gives 15 to 60%. The sheet also seems to count a longer time on the farm than the survey does. Pain levels were mostly copied from chickens. Our new estimate for a conventional cage is almost three times lower than AIM\u2019s.'],
    pigs: ['The evidence is uneven. The hunger of sows is well supported by ', out(EFSA.pigs, 'EFSA\u2019s report on pigs (2022)'), ', but the sheet counts none on crate-free farms, where EFSA expects some too. Crowding makes up almost 30% of the pain of a young pig, and has no source. Two durations look too long: those of a lung and breeding disease (PRRS), and of the need to build a nest.'],
    salmon: ['Crowding and not being able to migrate make up about 80% of the total. Both are hard to measure, and we did not find a solid source for either. For some diseases, a share of farms or of groups of fish is used as if it were a share of fish.'],
    silkworm: ['The evidence is probably too thin to use for now. Hunger makes up 44% of the total, and the share of silkworms affected is borrowed from another insect. The rest describes India only.']
  });
  /* what we would do, and how far we are */
  const PLAN = {
    rabbits: ['We put back the shares and the shorter time of EFSA\u2019s survey, added the first weeks of life, and set the pain levels from the severity scores its experts gave, and took the middle of EFSA\u2019s own simulation.', 'First version done'],
    pigs: ['Start with the five or six sources of pain that count the most, using EFSA\u2019s 2022 report.', 'Not started'],
    salmon: ['Make new estimates for crowding and migration, and correct the shares of fish affected by disease.', 'Not started'],
    silkworm: ['Leave them for last, and start again if we find better sources.', 'Not started']
  };
  const ORDER = ['rabbits', 'pigs', 'salmon', 'silkworm'];
  const chip = (h) => h('span', { class: 'chip kindtag kt-own' }, window.KINDS.own.label);

  window.EARLY = {
    ids: IDS, page: 'experimental',
    /* the small red mark of the Data menu */
    mark: (h) => h('span', { class: 'earlydot', title: 'Its time in pain is experimental', role: 'img', 'aria-label': 'Experimental' }),
    note: (h) => h('p', { class: 'earlynote' }, h('b', {}, 'These estimates come from AIM.'), ' Many rest on one person\u2019s judgement, and few are well supported by their sources. We are going to improve them step by step, and they may change a lot. ', h('a', { href: '#data-experimental', class: 'xl' }, 'How they were made, and what we are changing')),
    chip,
    draw: (ctx, root) => {
      const { h } = ctx;
      const out = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t), F = FOUND(out), to = (id) => h('a', { href: '#data-' + id + '--time', class: 'xl' }, NAME[id]);
      const table = (cls, head, rows) => h('div', { class: 'table-wrap' }, h('table', { class: cls }, h('thead', {}, h('tr', {}, head.map((t) => h('th', {}, t)))), h('tbody', {}, ...rows)));
      root.replaceChildren(h('h2', {}, 'Experimental time in pain'),
        h('p', { class: 'lead' }, 'For pigs, salmon, rabbits and silkworms, we have not found a complete published dataset on time in pain. We start from the working spreadsheets of Ambitious Impact (AIM), and we improve them one animal at a time. Until then, everything built on them is marked in red and stays out of the main totals.'),
        h('h3', {}, 'How AIM made these estimates'),
        h('p', {}, 'For each source of pain, such as hunger or crowding, AIM estimated three things: how long it lasts, what share of the animals it affects, and how strong the pain is. Together, they give the days in pain of an average animal.'),
        h('p', {}, 'For many of these questions, there may be no study to start from. AIM then used its own judgement, often that of a single person, or took values from its sheets on chickens and shrimp. It shares its spreadsheets openly, and that is what makes it possible to check them and build on them.'),
        h('p', {}, 'We counted where the 330 estimates come from:'),
        table('earlycount', ['Animal', 'Estimates', 'With a reference', 'AIM\u2019s own judgement', 'Copied from chickens or shrimp', 'No source, or unpublished data'], COUNT.map((r, i) => h('tr', { class: i === 4 ? 'total' : '' }, h('td', {}, r[0]), h('td', { class: 'num' }, String(r[1])), ...r.slice(2).map((v) => h('td', { class: 'num' }, v + '%'))))),
        h('p', { class: 'meta' }, 'Usual farms only (caged rabbits, for example). Shares are rounded, so a row may not add up to exactly 100%. A pain level that is half judgement and half copied counts as copied. For rabbits, the copying is our reading: the pain levels are the same as those of chickens, but the sheet does not say so.'),
        h('p', {}, 'None of the pain levels has a reference, and none of the estimates comes with a range or a second opinion.'),
        h('h3', {}, 'What our review found'),
        h('p', { class: 'earlytake' }, h('b', {}, 'This is Claude\u2019s take, not an expert review.'), ' Claude, the AI that helps to make this tool, compared the spreadsheets with the sources they cite. It could only read some of these sources in part, and it may be wrong.'),
        h('p', {}, 'Claude checked 80 values against the source they cite. The source supported 24 of them, supported 39 in part, and did not support 17. Another 48 are still to be checked, or their source could not be opened.'),
        h('dl', { class: 'earlylist' }, ...ORDER.map((id) => h('div', {}, h('dt', {}, to(id)), h('dd', {}, ...F[id])))),
        h('h3', {}, 'What we are changing, and where we are'),
        h('p', {}, h('b', {}, 'Rabbits have a first version of our own.'), ' Each value on their page now has the place it comes from, or our reason for it. They also have a ', h('a', { href: '#data-rabbits--total', class: 'xl' }, 'first yearly total'), ', most of which borrows the values of the European Union. The numbers for pigs, salmon and silkworms are still AIM\u2019s, unchanged. The plan may move as we go.'),
        table('earlyplan', ['Animal', 'What we change', 'Progress'], ORDER.map((id) => h('tr', {}, h('td', {}, to(id)), h('td', {}, PLAN[id][0]), h('td', {}, h('span', { class: 'earlystate' }, PLAN[id][1]))))),
        window.RABBITS.compare(ctx),
        h('p', {}, 'The aim is that each value has a source or a clear reason, and a range that shows how unsure it is. An animal will join the main totals only once its time in pain is solid enough. Rabbits have a first yearly total, kept apart.'),
        h('h3', {}, 'Where these estimates appear'),
        h('p', {}, 'They are in the time in pain section of the four pages, and in the ', h('a', { href: '#botec', class: 'xl' }, 'intervention estimate (BOTEC)'), ' (for rabbits, still AIM\u2019s own sheet). The ', h('a', { href: '#dashboard', class: 'xl' }, 'Dashboard'), ' hides them unless you tick ', h('span', { class: 'chip inl kindtag kt-own' }, 'Experimental animals'), '. Pigs, salmon and silkworms then only show in the graphs about one animal, never in a total. Rabbits also join the totals and the world map while the box is ticked.'));
    }
  };
})();
