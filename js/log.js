/* =====================================================================
   RULES AND LOG: one page (button next to the light/dark switch, address #log) that keeps track of everything:
   the rules on data, the open points found by the last consistency check, and the main changes of each day.
   Written by hand and kept up to date with every change. No question numbers, no names: this page is seen by others.
   ===================================================================== */
window.PROJECT_LOG = {
  updated: '29 Dec 2026',
  dataRules: [
    { t: 'Every number has a file.', d: 'The tool computes only with files listed in the Data tab, each with its source and a link. Numbers quoted in How it works link to their source instead.' },
    { t: 'Every step is shown.', d: 'Whatever is done to a file (converting, filtering, adding up, weighting) has a box in the Data tab that says what we do and why. No step is added before it has been discussed and agreed.' },
    { t: 'Every step has a number.', d: 'The letter is the animal (C for chickens, S for shrimp, H for people, M for the moral weights shared by all), then comes the stage, then the order on the page. Step C3.2 is the second step of the third stage of chickens. A new animal gets its own letter.' },
    { t: 'Nothing is rounded along the way.', d: 'Numbers are only shortened on screen. The one exception is our default rate between SADs and DALYs, rounded to 496 so that it is easy to read.' },
    { t: 'Judgements can be changed.', d: 'Where sources disagree or nobody knows, there is a choice with a marked default. A value you type yourself is your choice, not data, and it is not stored in a file.' },
    { t: 'Placeholders say so.', d: 'Our weakest assumptions, such as the rate between SADs and DALYs, are labelled as placeholders wherever they are explained.' },
    { t: 'Borrowed values are marked.', d: 'An animal without an estimate of its own may take the value of a similar one. It is then hatched in the charts and called a stand-in.' },
    { t: 'What is missing is said.', d: 'Each result names the stages of life and the animals that it leaves out.' },
    { t: 'File boxes carry tags.', d: 'One tag gives the kind of source: Peer-reviewed (the numbers appeared in a scientific journal), Official statistics (for example FAO counts), Official report (by an official agency, adopted by its own panel of experts), White paper (sound work published with its method, but not reviewed by a journal), Estimates (most of AIM\u2019s sheets, even when they rest on published work, and values borrowed from a similar animal) or Experimental (our own assumptions, or files that contain some, and the time in pain of pigs, salmon, rabbits and silkworms, which we are improving one animal at a time). The Dashboard uses these kinds to leave some of the data out, with one box for our own values and another for the experimental animals. A second one says what was done to the file: Published data (unchanged), Extract (a few rows of a larger file, unchanged), Processed (worked out by us from other files) or Assumptions. A file without a second tag was typed from a page or a sheet.' },
    { t: 'Each animal has a tier of evidence.', d: 'Tier 1: official counts, detailed published work on time in pain, and studies of what the animal can feel. Tier 2: all of these exist, but at least one is a rough estimate. Tier 3: time in pain only from unpublished working sheets, or from our own first estimates. Tier 4: no time in pain yet. The tier follows the weakest part, it is our own judgement, and the page of each animal says why. Uncertainties add up, so even the totals of tier 1 are very uncertain. Tiers grade animals; the tags on file boxes describe files.' },
    { t: 'One animal at a time.', d: 'Each animal gets its own page in the Data tab, with the same six stages. A stage stays empty until we have data for it.' }
  ],
  open: [],   // each entry { t, d } shows under "Open points"; the heading is hidden while the list is empty
  /* credits: shown at the top of the Credits page */
  credits: {
    why: ['Animal suffering matters, and anyone who wants to reduce it needs some idea of where most of it is. That is surprisingly hard to find out, because the evidence is scattered. The time chickens spend in pain comes from one organisation and the time shrimp spend in pain from another. The number of animals rests mostly on the statistics of the FAO, and estimates of what each animal can feel are in a book. On their own, none of these says which animals suffer most.',
      'This tool puts them together on one scale, to see where most of the suffering of farmed animals may be, and how it might compare with human disease and injury. The answer depends on several judgements, some of them weak. That is why the totals come with a range, and why each value has a grade that says how far to trust it.',
      'I hope it can be of use to charities and funders deciding where to help, and just as much to researchers, students and anyone who is curious about the question.'],
    made: ['This tool is heavily AI-assisted. There is a lot of data to bring together, and changing a single assumption can move many results at once, in ways that are hard to follow by hand. So I used AI to find and prepare the data, and to write the code and the texts. AI can make mistakes that are easy to miss, so for full transparency, every step is shown on purpose, from the source file to the final number. You can follow any result back to where it came from, and see what was done to it on the way.',
      'I am the human behind it, and I am checking most of it myself, bit by bit. That work is still going on, so some mistakes have probably slipped through. The tool is made to change: I plan to keep correcting it, and to improve it as better evidence comes out.'],
    byline: ['Made by ', 'Guillaume Reho', ', with the help of Claude'],   // before the name, the name (profile chips go right after it), up to the Claude chip
    /* profile links shown as chips next to the name; a chip appears only once its url is filled in */
    claude: { label: 'Anthropic', url: 'https://www.anthropic.com/' },   // chip right after "Claude"
    links: [{ id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/guillaume-r-379664257/' }, { id: 'eaforum', label: 'EA Forum', url: 'https://forum.effectivealtruism.org/users/guillaume-reho' }],
    lead: 'It rests on the research of many other people. The Data tab names the source of every file.',
    background: 'I was a research fellow at Ambitious Impact (AIM) and an independent researcher at Rethink Priorities. This tool owes a lot to both: the idea of the SAD and several spreadsheets come from AIM, and the welfare ranges come from Rethink Priorities. So it may lean toward their way of seeing things. If you would rather not rely on their values, you can swap the main ones for others in Agree to disagree. This is a personal project, and it is not commercial.'
  },
  /* work planned for later: add a line { t, d } for each idea, take it out once it is done (and add it to the history) */
  next: [
    { t: 'Add life expectancy to SADs.', d: 'A DALY adds up years lived with a disease and years of life lost by dying early. SADs only count time in pain, so an early death adds nothing by itself. Counting the life an animal loses could make the two easier to compare.' },
    { t: 'Rework the pain level weights.', d: 'How much more a day of excruciating pain counts than a day of annoying pain changes the result a lot, and the published weights are far apart.' },
    { t: 'Find the best stand-in for each animal.', d: 'Some animals have no estimate of sentience or welfare range and borrow the value of another species. The aim is a complete list of these animals, and a method that anyone can repeat to choose the closest match.' },
    { t: 'Look at animals caught in the wild.', d: 'The tool only covers farmed animals today. A first step would be to see if there is serious evidence on the pain that fishing causes.' }
  ],
  /* the main changes only: one sentence each (t), and links to where they are (at: [text, address]) */
  history: [
    { d: '29 Dec', items: [
      { t: 'People and animals are now put on one scale with the same studies, which lowers the main result. A few errors in the data were also corrected.', at: [['The big picture', 'results-big'], ['Chickens', 'data-chickens']] },
      { t: 'Agree to disagree is now a set of questions, one at a time, with a table of what holds whatever you answer.', at: [['Agree to disagree', 'agree']] },
      { t: 'The pages are shorter and easier to read, starting with a one-minute summary.', at: [['The big picture', 'results-big'], ['SADs', 'explainers-sads']] },
      { t: 'You can now check our results, follow a number to its source, and copy or download what you need.', at: [['Recalculation check', 'data-checks'], ['Follow a number', 'explainers-follow'], ['Cite and share', 'log']] },
      { t: 'Agree to disagree can start from one of three common views. The list of sources and the check of our results are now in the Data tab.', at: [['Common views', 'agree-presets'], ['Sources', 'data-sources']] }] },
    { d: '27 Dec', items: [
      { t: 'World map: pointing at a country shows a small graph instead of text.', at: [['Dashboard map', 'dashboard-map']] },
      { t: 'The yearly total of rabbits is now also split by pain level.', at: [['Total of rabbits', 'data-rabbits--total']] },
      { t: 'The graphs of simulated totals use a wider scale, and say why the bars come in two groups.', at: [['Chickens', 'data-chickens--total'], ['Shrimp', 'data-shrimp']] },
      { t: 'The Data tab gives animals in SADs only. The comparison with human disease is in Results and on the Dashboard.', at: [['Data', 'data'], ['The big picture', 'results-big']] }] },
    { d: '26 Dec', items: [
      { t: 'Rabbits have a first yearly total. It is experimental and off by default on the Dashboard, and most of it borrows values from the European Union.', at: [['Total of rabbits', 'data-rabbits--total'], ['Dashboard', 'dashboard']] },
      { t: 'Rabbits have a new time in pain, built on a survey of experts, with the source or the reason of every value. It is still experimental.', at: [['Time in pain of rabbits', 'data-rabbits--time'], ['What we are improving', 'data-experimental']] },
      { t: 'New tag, Official report, for reports adopted by an agency\u2019s own panel of experts. The rabbit report of EFSA now has it.', at: [['What the tags mean', 'data']] },
      { t: 'The time in pain of pigs, salmon, rabbits and silkworms is now marked as experimental, with a page on how it was made and what we plan to improve.', at: [['Experimental time in pain', 'data-experimental'], ['Data on pigs', 'data-pigs']] }
    ] },
    { d: '25 Dec', items: [
      { t: 'Eight more animals now show the kinds of farm they live in, wherever a serious source gives a share.', at: [['Data on pigs', 'data-pigs'], ['Data overview', 'data']] },
      { t: 'Every value now has a grade that says how confident we are in it, and every section of the data pages has a box that explains why.', at: [['Data overview', 'data']] },
      { t: 'The ranges of the totals now come straight from Rethink Priorities\u2019 book, which makes them wider.', at: [['The big picture', 'results-big']] },
      { t: 'Every animal now has a number farmed in a year, with its sources and how solid it is.', at: [['Data overview', 'data']] },
      { t: 'Results are easier to read, the Data tab easier to browse, and the Dashboard shows one family of graphs at a time.', at: [['The big picture', 'results-big'], ['Data', 'data'], ['Dashboard', 'dashboard']] }
    ] },
    { d: '23 Dec', items: [
      { t: 'Presets apply a set of answers to the whole tool.', at: [['Agree to disagree', 'agree-presets']] },
      { t: 'A new section compares the four types of shrimp farm: how shrimp live there, and how much pain each one brings.', at: [['Data on shrimp', 'data-shrimp'], ['Types of shrimp farm', 'dashboard-shrimpfarm']] },
      { t: 'The number of shrimp now follows FAO\u2019s farmed tonnes up to 2024, species by species, and has a range.', at: [['Data on shrimp', 'data-shrimp'], ['The big picture', 'results-big']] },
      { t: 'How it works now starts with a simple overview of SADs, then gives each ingredient its own page.', at: [['SADs', 'explainers-sads'], ['Pain weights', 'explainers-pain-weights']] },
      { t: 'A world map shows the DALYs of each country, and a graph shows how hens are farmed in 68 countries.', at: [['World map', 'dashboard-map'], ['How hens are farmed', 'dashboard-farm']] },
      { t: 'The average human life now stands next to the average chicken and shrimp lives, so you can compare them.', at: [['Inside one average life', 'results-life'], ['Data on people', 'data-humans']] },
      { t: 'Every animal now has a chance of sentience and a welfare range, and a tier of evidence.', at: [['Data overview', 'data']] }
    ] },
    { d: '22 Dec', items: [
      { t: 'We moved to Claude Opus 5.6, gave the whole site a new design and rewrote most of its texts.', at: [['The big picture', 'results-big'], ['How it works', 'explainers-sads']] },
      { t: 'All assumptions can now be changed in one place, with a separate value for each species if you want one.', at: [['Agree to disagree', 'agree']] },
      { t: 'The Dashboard was rebuilt to explore the numbers: choose animals, assumptions and what is measured.', at: [['Dashboard', 'dashboard']] },
      { t: 'The BOTEC helper became easier to use: change any source of pain, see the result at once and copy it.', at: [['BOTEC helper', 'botec']] }
    ] },
    { d: '21 Dec', items: [
      { t: 'A new opening animation introduces the tool as a flight through a night sky, where every life is a star.', at: [['Story', 'story']] }
    ] },
    { d: '20 Dec', items: [
      { t: 'Shrimp joined the tool, based on Rethink Priorities\u2019 work on 18 threats to their welfare.', at: [['Data on shrimp', 'data-shrimp']] },
      { t: 'Animal suffering can now be compared with human disease, using the Global Burden of Disease study.', at: [['The big picture', 'results-big'], ['Data on people', 'data-humans']] },
      { t: 'We added estimates of how likely each animal is to feel, and how strongly, for 13 kinds of animals.', at: [['Moral weights', 'data-all-species'], ['How it works', 'explainers-moral-weight']] }
    ] },
    { d: '19 Dec', items: [
      { t: 'Chickens came first, with the Welfare Footprint Institute\u2019s data on time in pain and the FAO\u2019s animal counts.', at: [['Data on chickens', 'data-chickens']] }
    ] }
  ]
};

window.drawLog = function (S, root) {
  'use strict';
  const { h } = S, L = window.PROJECT_LOG;
  const box = (items) => h('ul', { class: 'logrules' }, items.map((r) => h('li', {}, h('b', {}, r.t + ' '), r.d)));
  /* one table, a block of rows per day; on a phone each row becomes a small stack (css .logt) */
  const changes = () => h('table', { class: 'logt' },
    h('thead', {}, h('tr', {}, ['Date (2026)', 'What changed', 'Where to see it'].map((t) => h('th', { scope: 'col' }, t)))),
    ...L.history.map((g) => h('tbody', {}, g.items.map((x, i) => h('tr', {},
      i ? null : h('th', { scope: 'rowgroup', rowspan: String(g.items.length) }, g.d),
      h('td', {}, x.t),
      h('td', { class: 'at' }, x.at.map(([t, to]) => h('a', { class: 'xl', href: '#' + to }, t))))))));
  root.replaceChildren(
    h('h2', {}, 'Credits'),
    h('p', { class: 'lead' }, 'Who made this tool, why and how, what has changed, and how to cite or reuse it.'),
    h('h3', { id: 'credits' }, 'Who made this tool'),
    h('p', { class: 'byline' }, L.credits.byline[0], h('b', {}, L.credits.byline[1]), ...L.credits.links.filter((x) => x.url).map((x) => h('a', { class: 'chip inl kindtag prof', href: x.url, target: '_blank', rel: 'noopener', title: x.label + ' profile (opens in a new tab)' }, x.label)), L.credits.byline[2], h('a', { class: 'chip inl kindtag prof', style: 'margin-left: 6px', href: L.credits.claude.url, target: '_blank', rel: 'noopener', title: L.credits.claude.label + ' (opens in a new tab)' }, L.credits.claude.label), '.'),
    h('p', { class: 'meta' }, L.credits.lead),
    h('h4', { class: 'os-h4' }, 'Background of the author'),
    h('p', {}, L.credits.background),
    h('h3', {}, 'Why this tool exists, and who it is for'), ...L.credits.why.map((t) => h('p', {}, t)),
    h('h3', {}, 'How it is made'),
    ...L.credits.made.map((t) => h('p', {}, t)),
    h('h3', {}, 'What has changed'), changes(),
    h('h3', {}, 'How we treat data'), box(L.dataRules),
    ...(L.open.length ? [h('h3', {}, 'Open points'), box(L.open)] : []),
    h('h3', {}, 'What comes next'), h('p', { class: 'meta' }, 'Ideas to work on later, in no particular order.'), box(L.next),
    h('h3', {}, 'Cite, share and report'), h('div', { class: 'using' }));
};
