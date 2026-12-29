/* =====================================================================
   THE PAGE CODE: tabs, Explainers sub-tabs, Raw data tab.
   The words and the file list are in content.js. No numbers are calculated here.
   Addresses: #story  #results-big (The big picture)  #results-life-chickens (one per animal, and #results-life-people)  #agree  #dashboard
              #explainers-sads  #explainers-time-in-pain  #explainers-pain-weights  #explainers-moral-weight  #explainers-daly  #explainers-compared  #explainers-objections  #data  #data-chickens  #data-all-species  #botec  #log
              Old addresses (#results-people, #results-animals, #dashboard-sads..., #story-ours, #story-yours) lead to the page that replaced them.
   ===================================================================== */
(function () {
  'use strict';
  try { const t = localStorage.getItem('pain-theme'); if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); } catch (e) { /* storage not allowed */ }
  const $ = (id) => document.getElementById(id);

  /* tiny helper to build page elements: h('div', {class:'x'}, 'text', child) */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v);
    });
    kids.flat().forEach((c) => { if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c)); });
    return el;
  }

  /* ---------- the four main tabs ---------- */
  const TABS = [
    { id: 'story', label: 'Story' },   // the opening animation
    { id: 'results', label: 'Results' },
    { id: 'agree', label: 'Agree to disagree' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'explainers', label: 'How it works' },
    { id: 'data', label: 'Data' },
    { id: 'botec', label: 'Estimate an intervention', sep: true }   // a tool, not a page of the story: set apart from the tabs before it
  ];
  let tab = 'story', sub = 'sads', dsub = '', rsub = 'big', ask = '', card = '', sect = '';
  const AIM_IDS = ['pigs', 'rabbits', 'salmon', 'silkworm'];   // animals that rest on AIM's own sheets (experimental)
  /* the pages of the Data tab that are about an animal have a tier of evidence (window.EVIDENCE in js/content.js); the shared pages have none */
  const NO_TIER = ['humans', 'all-species', window.EARLY.page];
  const RES_SUBS = [{ id: 'big', label: 'The big picture' }, { id: 'life', label: 'Inside one average life' }];
  /* sub-tabs of Data: the shared inputs, then one tab per animal (only Chickens is built; the others are empty for now, same list as the first SADs explorer) */
  const DATA_SUBS = [
    { group: 'Mammals', id: 'pigs', label: 'Pigs' },
    { group: 'Mammals', id: 'cattle', label: 'Cattle' },
    { group: 'Mammals', id: 'sheep', label: 'Sheep' },
    { group: 'Mammals', id: 'rabbits', label: 'Rabbits' },
    { group: 'Birds', id: 'chickens', label: 'Chickens' },
    { group: 'Fish', id: 'salmon', label: 'Salmon' },
    { group: 'Fish', id: 'rainbow-trout', label: 'Rainbow trout' },
    { group: 'Fish', id: 'carp', label: 'Carp' },
    { group: 'Crustaceans', id: 'shrimp', label: 'Shrimp' },
    { group: 'Crustaceans', id: 'crab', label: 'Crabs' },
    { group: 'Insects', id: 'silkworm', label: 'Silkworms' },
    { group: 'Insects', id: 'black-soldier-fly', label: 'Black soldier fly larvae' },
    { group: 'Molluscs', id: 'octopus', label: 'Octopuses' },
    { group: 'People', id: 'humans', label: 'Human disease and injury' },
    { group: 'Judgements, for every animal', id: 'all-species', label: 'Moral weights' },
    { group: 'Work in progress', id: window.EARLY.page, label: 'Experimental time in pain' }
  ];

  window.SPECIES = DATA_SUBS.filter((d) => !NO_TIER.includes(d.id));   // the animals, with their group: read by js/presets.js

  function go(hash) { if (location.hash.slice(1) !== hash) location.hash = hash; else render(); }

  function readHash() {
    const OLD = { 'explainers-hen': 'explainers-sads', 'explainers-sources': 'data-sources', 'explainers-checks': 'data-checks', 'explainers-using': 'log', 'dashboard-sads': 'results-big', 'dashboard-dalys': 'results-big', 'dashboard-comparison': 'results-big', 'story-ours': 'results-big', 'story-yours': 'agree' };
    let k = location.hash.slice(1); k = OLD[k] || k;
    if (k.startsWith('explainers')) {
      tab = 'explainers';
      let s = k.slice('explainers-'.length); if (s === 'daly-qaly') s = 'daly';   // old link
      sub = window.EXPLAINERS.some((e) => e.id === s) ? s : window.EXPLAINERS[0].id;
    } else if (k.startsWith('data') || k.startsWith('raw-data') || k === 'chickens' || k === 'all-species') {
      tab = 'data';
      const [d, part] = k.replace(/^(raw-)?data-?/, '').split('--'); sect = part || '';   // #data-pigs--count goes straight to that section of the page
      dsub = DATA_SUBS.some((x) => x.id === d) || (window.DATA_PAGES || {})[d] ? d : '';   // no animal in the address: the Data tab opens on nothing
    } else if (k === 'log') {
      tab = 'log';
    } else if (k.startsWith('results')) {
      tab = 'results';
      const [, d, ...a] = k.split('-'); rsub = RES_SUBS.some((x) => x.id === d) ? d : 'big'; if (rsub === 'life' && a.length) window.LIFE.animal = a.join('-');
    } else if (k.startsWith('agree')) { tab = 'agree'; ask = k.slice(6);   // #agree-sent goes straight to that question
    } else if (k.startsWith('dashboard-')) { tab = 'dashboard'; card = k.slice(10);   // #dashboard-map goes straight to that graph
    } else if (TABS.some((t) => t.id === k)) tab = k;
    else tab = 'story';
  }

  /* the top bar is built once; afterwards only the marks of the chosen page change */
  function drawTabs() {
    const box = $('tabs');
    if (!box.firstChild) {
      const target = (t) => (t.id === 'explainers' ? 'explainers-' + sub : t.id === 'data' ? (dsub ? 'data-' + dsub : 'data') : t.id === 'results' ? 'results-' + rsub : t.id);
      box.append(...TABS.map((t) => {
        const b = h('button', { type: 'button', 'data-tab': t.id, class: t.sep ? 'tabsep' : '' }, t.id === 'botec' ? [h('span', { class: 'long' }, 'Estimate an intervention'), h('span', { class: 'short' }, 'Estimate')] : t.label);
        b.addEventListener('click', () => go(t.id === 'data' && tab === 'data' ? 'data' : target(t))); return b;   // Data again = back to its overview
      }));
    }
    box.querySelectorAll('[data-tab]').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }

  /* ---------- Explainers ---------- */
  function drawExplainers() {
    $('subtabs').replaceChildren(...window.EXPLAINERS.map((e) => h('button', {
      role: 'tab', 'aria-selected': String(e.id === sub), class: e.id === sub ? 'on' : '',
      onclick: () => go('explainers-' + e.id)
    }, e.label)));
    const e = window.EXPLAINERS.find((x) => x.id === sub);
    const body = $('explainer-body');
    body.replaceChildren(h('h2', {}, e.title));
    body.insertAdjacentHTML('beforeend', e.html);
    /* a number of our own result inside a text: read from the calculation, so that it cannot go out of date */
    const live = () => { const D = window.DEFAULT_RESULTS && window.DEFAULT_RESULTS(); if (D) body.querySelectorAll('[data-live="share"]').forEach((x) => { x.textContent = Number((D.combined.dalys / D.humans.dalys * 100).toPrecision(3)) + '%'; }); return !!D; };
    if (body.querySelector('[data-live]') && !live()) { const on = () => { if (live() || !document.body.contains(body)) document.removeEventListener('assumptions-changed', on); }; document.addEventListener('assumptions-changed', on); if (!$('shared-body').firstChild) drawData('all-species'); if (!$('raw-body').firstChild) drawData('chickens'); }
    if (window.drawExplainerCharts) window.drawExplainerCharts(body, load);   // our own text from content.js, not user input
  }

  /* ---------- Plan (overview) and the step cards shared with the Raw data sub-tabs ---------- */
  const STATUS_TEXT = { asked: 'Open question', open: 'Not asked yet', unapproved: 'In use, not yet approved', decided: 'Decided', done: 'Decided and built' };
  function stepCard(x) {
    return h('div', { class: 'pstep st-' + x.status },
      h('div', { class: 'phead' }, h('span', { class: 'pid' }, x.id), h('b', {}, x.title), h('span', { class: 'pnote pst' }, STATUS_TEXT[x.status])),
      h('p', { class: 'pq' }, x.question),
      x.options && x.options.length ? h('ul', { class: 'popts' }, x.options.map((o) => h('li', { class: o.rec ? 'rec' : '' }, o.t, o.rec ? h('em', {}, ' (recommended)') : null))) : null,
      x.decision ? h('p', { class: 'pdec' }, h('b', {}, 'Decision: '), x.decision) : null,
      x.data ? h('p', { class: 'meta' }, h('b', {}, 'Data needed: '), x.data) : null,
      x.note ? h('p', { class: 'meta' }, h('b', {}, 'Note: '), x.note) : null);
  }
  const planSteps = () => window.PLAN.areas.flatMap((a) => a.steps.map((x) => ({ ...x, home: a.home })));
  /* ---------- Raw data ---------- */
  function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  const cache = {};
  window.DATA_LOAD = (p) => load(p);
  function load(path) {
    /* a failed file is not kept, and js/notice.js names it at the top of the page */
    if (!cache[path]) cache[path] = fetch(path).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(parseCsv).catch((e) => { delete cache[path]; document.dispatchEvent(new CustomEvent('file-failed', { detail: { path } })); throw e; });
    return cache[path];
  }

  function tableOf(rows) {
    const [head, ...body] = rows;
    const tbody = h('tbody', {});
    const count = h('span', { class: 'rows' });
    const input = h('input', { type: 'search', class: 'filter', placeholder: 'Filter rows', 'aria-label': 'Filter rows' });
    function draw() {
      const q = input.value.trim().toLowerCase();
      const shown = q ? body.filter((r) => r.join(' ').toLowerCase().includes(q)) : body;
      tbody.replaceChildren(...shown.map((r) => h('tr', {}, r.map((c) => h('td', { class: /^-?[\d.]+(e-?\d+)?$/i.test(c) ? 'n' : '' }, c)))));
      count.textContent = shown.length + ' of ' + body.length + ' rows';
    }
    input.addEventListener('input', draw);
    draw();
    return h('div', {},
      h('div', { class: 'viewer-tools' }, input, count),
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, c)))), tbody)));
  }

  const STATUS = {
    published: { text: 'Published data', cls: 'real' },
    typed: null,
    extract: { text: 'Extract', cls: 'real' },
    sheet: { text: 'Exported sheet', cls: 'real' },
    combined: { text: 'Published data', cls: 'real' },
    derived: { text: 'Processed', cls: 'derived' },
    ours: { text: 'Assumptions', cls: 'low' },
    fake: { text: 'Made-up example', cls: 'fake' }
  };

  function fileCard(f) {
    const st = STATUS[f.status];
    const rowsEl = h('span', { class: 'rows' }, '…');
    const slot = h('div', { class: 'viewer', hidden: true });
    let built = false;
    const btn = h('button', { class: 'btn', 'aria-haspopup': 'dialog', onclick: () => {
      window.openTable({ title: f.name, note: f.path.split('/').pop(), body: slot });
      if (!built) {
        built = true;
        load(f.path).then((rows) => slot.append(tableOf(kept(rows)))).catch(() => slot.append(h('p', { class: 'warn' }, 'This file could not be loaded.')));
      }
    } }, 'View table');
    const kept = (rows) => (f.keep ? [rows[0], ...rows.slice(1).filter((r) => f.keep(r, rows[0]))] : rows);   // the page of an animal shows only its rows (js/file-views.js)
    load(f.path).then(kept).then((rows) => { rowsEl.textContent = (rows.length - 1) + (rows.length === 2 ? ' row' : ' rows'); }).catch(() => { rowsEl.textContent = 'not loaded'; });
    const src = (...v) => h('p', { class: 'meta' }, ...v);
    const line = (label, ...v) => h('p', { class: 'meta' }, h('b', {}, label + ' '), ...v);
    const list = (title, items) => items && items.length ? h('div', { class: 'meta' }, h('b', {}, title), h('ul', {}, items.map((x) => h('li', {}, x)))) : null;
    return h('div', { class: 'card kind-' + f.kind },
      h('div', { class: 'card-head' }, h('b', {}, f.name), h('span', { class: 'chips' }, st ? h('span', { class: 'chip ' + st.cls }, st.text) : null, f.kind && window.KINDS[f.kind] ? h('span', { class: 'chip kindtag kt-' + f.kind }, window.KINDS[f.kind].label) : null), rowsEl),
      window.boxRow(h, 'What', h('p', {}, f.what)),
      f.use ? window.boxRow(h, 'Used for', h('p', {}, f.use.charAt(0).toUpperCase() + f.use.slice(1))) : null,
      window.boxRow(h, f.status === 'derived' ? 'Made from' : 'Source', f.origin ? h('p', {}, f.origin) : null,
      f.status === 'fake' ? line('Real source later:', f.intended) : null,
      f.status === 'published' ? src(f.source, ' · ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'web page'), ' · ', h('a', { href: f.url, target: '_blank', rel: 'noopener' }, 'original file')) : null,
      f.status === 'extract' ? src(f.source, ' \u00b7 ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'web page'), ' \u00b7 ', h('a', { href: f.url, target: '_blank', rel: 'noopener' }, 'full file (zip)')) : null,
      f.status === 'combined' ? src(f.source, ' \u00b7 ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'RP\u2019s repository')) : null,
      f.status === 'sheet' ? src(f.source, ' \u00b7 ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'original sheet')) : null,
      f.status === 'ours' ? src(f.source, ' \u00b7 ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'web page')) : null,
      f.status === 'typed' ? src(f.source, ' \u00b7 ', h('a', { href: f.page, target: '_blank', rel: 'noopener' }, 'web page')) : null,
      f.status === 'derived' ? src(f.from) : null),
      f.made ? window.boxRow(h, 'What we did', h('p', {}, f.made)) : null,   // every file tagged Processed: one sentence, or the step box that shows it
      h('details', { class: 'more', ontoggle: (e) => { const d = e.target, row = d.closest('.card').parentElement; row.querySelectorAll(':scope > .card > details.more').forEach((o) => { if (o.open !== d.open) o.open = d.open; }); } }, h('summary', {}, 'More about this file'),
        list('Worth knowing', f.notes), list('How we made it', f.how), list('Checks against published figures', f.checks),
        f.status === 'published' && f.url ? line('Name of the original file:', h('code', {}, f.url.split('/').pop())) : null,
        line('Our copy:', h('code', {}, f.path))),
      btn, slot);
  }

  /* files that share a "set" go in one collapsible block; the others stay as single cards */
  function groupCards(files) {
    const out = [], seen = new Set();
    files.forEach((f) => {
      if (!f.set) { out.push(fileCard(f)); return; }
      if (seen.has(f.set)) return;
      seen.add(f.set);
      const members = files.filter((x) => x.set === f.set), info = window.RAW_SETS[f.set];
      const d = h('details', { class: 'set' },
        h('summary', {}, h('b', {}, info.title), h('span', { class: 'sum' }, info.summary),
          h('span', { class: 'names' }, members.map((m) => m.path.split('/').pop()).join(' · '))),
        members.map(fileCard));
      out.push(d);
    });
    return out;
  }

  /* a step box of the Moral weights page */
  const mstep = (s) => window.stepBox(h, s);
  const rawFile = (path) => window.RAW_FILES.find((f) => f.path === path);
  /* the result of steps H1.1 and H1.2: one life as a bar, then the causes as a table with bars. Same numbers as Inside one average life (js/choices.js) */
  function humanLife() {
    const box = h('div', { class: 'pbox final lifebox' }, h('p', { class: 'meta' }, 'Loading\u2026'));
    const paint = () => {
      const H = window.CHOICES.human(); if (!H || !H.life) return false;
      const P = H.life, rest = 100 - P.causes.reduce((a, c) => a + c.share, 0), max = Math.max(rest, ...P.causes.map((c) => c.share)), w = (x) => 'width:' + x + '%';
      const row = (name, share, cls) => h('tr', { class: cls || '' }, h('td', {}, name), h('td', { class: 'num' }, share.toFixed(2) + '%'), h('td', { class: 'num' }, (P.lost * share / 100).toFixed(2)), h('td', { class: 'barcell', 'aria-hidden': 'true' }, cls === 'total' ? null : h('i', { style: w(share / max * 100) })));
      box.replaceChildren(h('div', { class: 'phead' }, h('b', {}, 'Result: healthy years lost in one average life'), h('span', { class: 'pnote' }, 'used in Results')),
        h('div', { class: 'lifebar', role: 'img', 'aria-label': 'One life of ' + P.life.v.toFixed(2) + ' years: ' + P.healthy.v.toFixed(2) + ' in full health, ' + P.lost.toFixed(2) + ' lost' }, h('i', { style: w(P.healthy.v / P.life.v * 100) }), h('i', { class: 'lost', style: w(P.lost / P.life.v * 100) })),
        h('div', { class: 'lifekey' }, h('span', {}, h('i'), h('b', {}, P.healthy.v.toFixed(2) + ' years'), ' in full health'), h('span', {}, h('i', { class: 'lost' }), h('b', {}, P.lost.toFixed(2) + ' years'), ' of healthy life lost')),
        h('div', { class: 'table-wrap' }, h('table', { class: 'lifetable' }, h('thead', {}, h('tr', {}, h('th', {}, 'Cause'), h('th', { class: 'num' }, 'Share'), h('th', { class: 'num' }, 'Years lost'), h('th', { 'aria-hidden': 'true' }, ''))),
          h('tbody', {}, ...P.causes.map((c) => row(c.cause, c.share)), row('All other causes', rest, 'other'), row('All causes', 100, 'total')))),
        h('p', { class: 'meta' }, 'Shown to two decimals; the calculation keeps every digit. \u201cAll other causes\u201d is what remains after the ten causes of the file.'));
      return true;
    };
    /* the files may still be loading: draw as soon as they are there */
    const on = () => { if (paint()) ['assumptions-changed', 'choices-changed'].forEach((n) => document.removeEventListener(n, on)); };
    if (!paint()) ['assumptions-changed', 'choices-changed'].forEach((n) => document.addEventListener(n, on));
    return box;
  }
  /* Humans (GBD): the disease burden of a year, and the average human life (worked out in js/choices.js, steps H1.1 and H1.2) */
  function drawHumans(root) {
    const f = rawFile('data/ihme/gbd-2023-global-dalys.csv'), conn = () => h('div', { class: 'conn' });
    root.replaceChildren(h('h2', {}, 'Human disease and injury'),
      h('p', { class: 'lead' }, 'The other side of the comparison: the years of healthy life that people lose to disease in a year. The figures come from the Global Burden of Disease study (GBD) and are used exactly as published for the total. Two short steps give the average human life.'),
      h('div', { class: 'stagehead' }, h('h3', {}, 'What everyone loses in a year')),
      h('div', { class: 'tl2' }, h('div', { class: 'lane' }, fileCard(f)), h('div', { class: 'lane' }, fileCard(rawFile('data/ihme/gbd-2023-dalys-by-country.csv')))), conn(), window.solidBox(h, 'humans', 'burden'),
      h('div', { class: 'stagehead' }, h('h3', {}, 'One average life')), /* one column per file: the file, then the step that uses it; both lead to the result */
      h('div', { class: 'tl2 onlysteps' },
        h('div', { class: 'lane' }, fileCard(rawFile('data/ihme/gbd-2023-global-life-expectancy.csv')), conn(), mstep({ id: 'H1.1', title: 'Subtract the healthy years from the whole life', what: 'We take healthy life expectancy away from life expectancy, with every digit of the file.', calc: [['Healthy years lost', '73.84 \u2212 63.14 years', '10.70 years']], why: 'The study defines healthy life expectancy as the years a person can expect to live in full health, so the difference is the healthy life lost to illness and injury before death.' }), conn()),
        h('div', { class: 'lane' }, fileCard(rawFile('data/ihme/gbd-2023-global-ylds.csv')), conn(), mstep({ id: 'H1.2', title: 'Share those years between causes', what: 'Each cause gets the share it has of all the years lived with disability (YLDs) in the world.', calc: [['Low back pain', '7.11% \u00d7 10.70 years (step H1.1)', '0.76 years']], why: 'The study does not publish the years lost to each cause over one life.', limits: 'This is an approximation: it takes the mix of causes of everyone alive in 2023, not the mix met by one person from birth to death.' }), conn()),
        h('div', { class: 'span2' }, humanLife(), conn(), window.solidBox(h, 'humans', 'life'))),
      h('p', { class: 'meta emptyinfo' }, 'Used in ', h('a', { href: '#results-big', class: 'xl' }, 'The big picture'), ' and ', h('a', { href: '#results-life-people', class: 'xl' }, 'Inside one average life'), '. For what a DALY is, see ', h('a', { href: '#explainers-daly', class: 'xl' }, 'DALYs')));
  }

  /* the front page of the Data tab: what we have for each animal, and what is still missing */
  /* our confidence in a value (window.CONFIDENCE in js/content.js), as a small label beside the title of a box "How solid is it?": the same grade and colour as in the table of the Data overview */
  window.gradeTag = (C) => h('a', { class: 'lvtag lv' + C[0], href: '#data', title: 'Our confidence in this value: ' + C[1] + '. The Data overview shows every grade.' }, window.CONFIDENCE_WORDS[C[0]] + ' confidence');
  window.solidHead = (title, id, part) => { const C = (window.CONFIDENCE[id] || {})[part]; return h('div', { class: 'solidhead' }, h('b', {}, title), C ? window.gradeTag(C) : null); };
  function drawDataStart(root) {
    const kind = (k) => h('span', { class: 'chip kindtag kt-' + k }, window.KINDS[k].label), no = () => h('span', { class: 'hasnot' }, 'nothing yet'), animals = DATA_SUBS.filter((d) => !NO_TIER.includes(d.id));
    const body = h('tbody', {}, h('tr', {}, h('td', {}, 'Loading\u2026')));
    root.replaceChildren(h('h2', {}, 'Data'),
      h('p', { class: 'lead' }, 'Every file the tool reads, and every step from the file to the result. Nothing is chosen here: this is where you check us.'),
      h('h3', {}, 'How good is the evidence?'),
      h('p', {}, 'Each animal has a tier, from 1 (the best) to 4. The tier follows the weakest part of what we have, and it is our own judgement.'),
      h('dl', { class: 'tierlist' }, ...Object.entries(window.TIERS).map(([t, v]) => h('div', { class: 'tier' + t }, h('dt', {}, h('b', {}, 'Tier ' + t), ' ' + v.name), h('dd', {}, v.blurb), h('dd', { class: 'tnames' }, ...animals.filter((d) => window.tierOf(d.id) === +t).flatMap((d, i) => [i ? ', ' : '', h('a', { href: '#data-' + d.id, class: 'xl' }, d.label)]))))),
      h('h4', { class: 'os-h4' }, 'What a tier does not tell you'),
      h('p', {}, 'A tier compares the evidence we have from one animal to another. It does not mean that the numbers are precise. Even if the tier follows the weakest part, every other part brings its own uncertainty, and they all add up: the time in pain, the number of animals, the chance of sentience, the welfare range, the pain weights. So a total is more uncertain than its weakest part alone, and even the totals of Tier 1 animals are very uncertain.'),
      h('p', {}, 'The total of an animal is also, in most cases, probably a low estimate, because a lot of data is missing. For chickens, we found no time in pain for hatcheries, breeding males or the transport of meat chickens, so none of that is counted. Some of our choices push the other way: when an animal feels two pains at once, we count both.'),
      h('p', {}, 'We don\u2019t plan to show only solid data. Over time, we will add datasets that are even more uncertain, and this is why you can choose which kinds of data to include on the ', h('a', { href: '#dashboard', class: 'xl' }, 'Dashboard'), '. There is a limit, though: when data is so uncertain that it says nothing useful, we leave it out.'),
      h('h3', {}, 'What the tags mean'),
      h('p', {}, 'Every file box carries a tag that says what kind of source it comes from.'),
      h('dl', { class: 'tierlist taglist' }, ...Object.entries(window.KINDS).map(([k, v]) => h('div', {}, h('dt', {}, kind(k)), h('dd', {}, v.blurb)))),
      h('p', {}, 'Some boxes carry a second tag, for what was done to the file: Published data is the file as its author shared it, Extract is a few rows of a larger file, unchanged, Exported sheet is a copy of an online sheet, Processed was worked out by us from other files, and Assumptions holds our own values. Without a second tag, we typed the values from a page or a document.'),
      h('h3', {}, 'What we have, and what is missing'),
      h('p', { class: 'meta' }, 'A total needs all of these. Only chickens and shrimp have them so far: the others still miss a published time in pain. Rabbits have an experimental total, off by default on the Dashboard. Each cell names the source we use, or says Stand-in when the value is borrowed from other animals. Click on it to see the value and how we got it. The colour is our overall confidence in the value. It is a broad judgement, not a measurement. Point at a cell to see the reason. The page of each animal says more, in the box \u201cHow solid is it?\u201d after each result.'),
      h('div', { class: 'evtable' }, h('ul', { class: 'lvkey' }, h('li', { class: 'lvname' }, 'Our confidence:'), ...[4, 3, 2, 1].map((n) => h('li', { class: 'lv lv' + n }, window.CONFIDENCE_WORDS[n])), h('li', { class: 'lv lv0' }, 'One person\u2019s view'), h('li', { class: 'early' }, h('a', { href: '#data-experimental', class: 'xl' }, 'Experimental'))),
      h('div', { class: 'table-wrap datamap evidence' }, h('table', {}, h('thead', {}, h('tr', {}, ['Animal', 'Time in pain', 'Number of animals', 'Farming systems', 'Chance of sentience', 'Welfare range', 'In the totals'].map((t) => h('th', {}, t)))), body))),
      h('h3', {}, 'Used for every animal'),
      h('div', { class: 'table-wrap datamap' }, h('table', {}, h('tbody', {}, ...[['Pain weights', '#data-all-species--weights', ['research', 'est', 'own'], 'Our choice: the average of seven studies listed by AIM. Other sets come from surveys, from Rethink Priorities or from us', ['weights']], ['Chance of sentience and welfare range', '#data-all-species--sentience', ['research', 'est'], 'Rethink Priorities; without it, AIM\u2019s combined value for sentience, and a stand-in for the welfare range', ['sentience', 'welfare']], ['SADs per DALY', '#data-all-species--rate', ['own'], 'Our own placeholder: we found no published rate', ['rate']], ['Human disease and injury', '#data-humans', ['peer'], 'Global Burden of Disease study', ['burden']]].map(([n, u, k, t, g]) => h('tr', {}, h('td', {}, h('a', { href: u, class: 'xl' }, n)), h('td', {}, h('a', { class: 'dcell', href: u }, h('span', { class: 'chips' }, ...k.map(kind)))), h('td', {}, h('a', { class: 'dcell', href: u }, t)), h('td', { class: 'gradecell' }, ...g.map((x) => { const C = window.CONFIDENCE[x === 'burden' ? 'humans' : 'all-species'][x]; return h('span', { class: 'lvtag lv' + C[0], title: C[1][0].toUpperCase() + C[1].slice(1) }, (g.length > 1 ? (x === 'welfare' ? 'Welfare range: ' : 'Sentience: ') : '') + window.CONFIDENCE_WORDS[C[0]].toLowerCase().replace(/^./, (c) => (g.length > 1 ? c : c.toUpperCase())) + ' confidence'); }))))))),
      h('h3', {}, 'How to read a page'),
      h('p', {}, 'Every animal has the same six stages: time in pain, numbers, farming systems, chance of sentience, welfare range, and putting it together. A stage stays empty until we have data for it. The line on top of a box says what it is:'), boxKey(),
      h('p', {}, 'The number names the step: C3.1 is chickens (C), stage 3, first step. S stands for shrimp, H for people and M for the moral weights. Quote it when you want to discuss a step.'),
      h('p', {}, 'Three pages are not about one animal: ', h('a', { href: '#data-humans', class: 'xl' }, 'Human disease and injury'), ', the other side of the comparison, ', h('a', { href: '#data-all-species', class: 'xl' }, 'Moral weights'), ', the judgements used for every animal, and ', h('a', { href: '#data-experimental', class: 'xl' }, 'Experimental time in pain'), ', about the estimates we are improving for four of them.'));
    Promise.all([load('data/aim/sentience-estimates-by-animal.csv'), load('data/own/welfare-range-by-animal.csv')]).then(([se, wr]) => {
      const find = (rows, d) => { const want = d.id === 'black-soldier-fly' ? 'black soldier fly larvae' : d.label.toLowerCase(); return rows.slice(1).find((r) => { const n = r[0].toLowerCase(); return n === want || n === want + 's' || n + 's' === want || n.startsWith(want) || (want === 'rainbow trout' && n === 'trout'); }); };
      const at = (rows, r, c) => (r ? r[rows[0].indexOf(c)] : '') || '';
      /* every cell has the same shape: the source of the value the tool uses, on the colour of our confidence in it (window.CONFIDENCE in js/content.js; .lv1 to .lv4 in css/site.css). A thin red outline (.early): experimental time in pain. own: a value chosen by the reader or a preset. A click opens the section of the animal's page where the value is */
      const cell = (d, part, source, own) => { const early = part === 'time' && window.EARLY.ids.includes(d.id), C = own ? [0] : source ? (window.CONFIDENCE[d.id] || {})[part] || [] : [], n = C[0], words = own ? 'One person\u2019s view, chosen in Agree to disagree' : n ? (early ? 'Experimental. ' : '') + window.CONFIDENCE_WORDS[n] + ' confidence: ' + C[1] : ''; return h('td', { class: 'lv' + (n >= 0 ? ' lv' + n : '') + (early ? ' early' : '') }, h('a', { class: 'dcell', href: '#data-' + d.id + '--' + part, title: words, 'aria-label': (source || 'Nothing yet') + (words ? '. ' + words : '') }, h('span', { class: source ? 'dval' : 'hasnot' }, source || 'Nothing yet'))); };
      const by = (b, who) => (b ? 'Stand-in' : who);   // the animal's page says which animals a stand-in comes from, and who made it
      const feel = (d, part, key, source) => { const o = window.CHOICES.speciesValue(key, d.id); return o ? cell(d, part, o.who[0].toUpperCase() + o.who.slice(1), true) : cell(d, part, source); };
      const row = (d) => {
        const s = find(se, d), w = find(wr, d), rp = at(se, s, 'rp_book_2024_mean') || at(se, s, 'rp_2023_mean'), sb = at(se, s, 'stand_in_for'), wb = at(wr, w, 'stand_in_for'), E = window.EVIDENCE[d.id] || {}, t = window.tierOf(d.id);
        return h('tr', { class: 'tier' + t }, h('td', {}, h('a', { href: '#data-' + d.id, class: 'xl' }, d.label)),
          cell(d, 'time', E.pain), cell(d, 'count', E.count), cell(d, 'systems', E.sys),
          feel(d, 'sentience', 'sent', by(sb, rp ? 'Rethink Priorities' : E.sent || 'AIM')),
          feel(d, 'welfare', 'welf', by(wb, 'Rethink Priorities')),
          h('td', {}, h('a', { class: 'dcell', href: '#data-' + d.id + '--total' }, t <= 2 ? h('b', { class: 'yes' }, 'Yes') : h('span', { class: 'hasnot' }, d.id === 'rabbits' ? 'If ticked' : 'Not yet'))));
      };
      /* one group of rows per tier, best evidence first; the order of the list within a tier */
      body.replaceChildren(...Object.keys(window.TIERS).flatMap((t) => { const D = animals.filter((d) => window.tierOf(d.id) === +t); return D.length ? [h('tr', { class: 'tgroup tier' + t }, h('td', { colspan: '7' }, h('span', { class: 'tghead' }, h('b', {}, 'Tier ' + t), h('span', {}, window.TIERS[t].name)))), ...D.map(row)] : []; }));
    }).catch(() => body.replaceChildren(h('tr', {}, h('td', {}, 'The shared tables could not be loaded.'))));
  }
  /* the tier of an animal, with the reason, under the title of its page */
  function drawTier(id, box) {
    if (NO_TIER.includes(id) || !window.EVIDENCE[id]) return; const old = box.querySelector(':scope > .tierline'); if (old) old.remove(); const t = window.tierOf(id), lead = box.querySelector(':scope > .lead');
    if (lead) lead.after(h('p', { class: 'tierline tier' + t }, h('b', { class: 'tn' }, 'Tier ' + t + ' evidence. '), window.EVIDENCE[id].why, ' ', h('a', { href: '#data', class: 'xl' }, 'What the tiers mean')));
  }

  /* what the colours of the boxes mean, at the top of every page that has steps; the same words and colours in the overview */
  const boxKey = () => h('ul', { class: 'boxkey', 'aria-label': 'Colours of the boxes' }, ...[['file', 'File', 'the data'], ['step', 'Step', 'what we do and why'], ['mid', 'In between', 'numbers on the way'], ['res', 'Result', 'used further on']].map(([c, n, t]) => h('li', { class: 'bk-' + c }, h('b', {}, n), ' ' + t)));
  function drawKey(box) {
    const old = box.querySelector(':scope > .boxkey'); if (old) old.remove(); const at = box.querySelector(':scope > .used') || box.querySelector(':scope > .lead');
    if (at && box.querySelector('.pbox.step, .stagehead')) at.after(boxKey());
  }

  function drawData(which) {
    const body = $(which === 'chickens' ? 'raw-body' : 'shared-body'), P = window.PLAN;
    const cats = P.categories.filter((c) => (which === 'chickens') === (c.tab === 'chickens'));
    const all = planSteps(), systems = h('div', {}, h('p', { class: 'meta' }, 'Loading\u2026')), picks = h('div', {});   // picks: the welfare range box, filled with the chance of sentience one stage earlier
    const conn = () => h('div', { class: 'conn' }), lanes = (...k) => h('div', { class: 'tl2' }, ...k.map((n) => h('div', { class: 'lane' }, ...n))), flow = { fileCard, conn, lanes, conn2: () => lanes([conn()], [conn()]) };
    const stage = (cat, i) => {
      const steps = all.filter((x) => x.home === cat.id);
      const waiting = steps.some((x) => x.status === 'asked');
      const box = h('section', { class: 'stage', id: 'stage-' + cat.id },
        h('div', { class: 'stagehead' }, h('span', { class: 'stagenum' }, String(i + 1)), h('h3', {}, cat.label), waiting ? h('span', { class: 'pnote waiting' }, 'Question waiting') : null),
        h('p', { class: 'lead' }, cat.blurb));
      const tail = () => {
        const todo = steps.filter((x) => x.status !== 'decided' && x.status !== 'done');
        box.append(...[todo.length ? h('h4', {}, 'Not decided yet') : null, ...todo.map((x) => stepCard(x))].filter(Boolean));
      };
      if (cat.id === 'time-in-pain') {
        const slot = h('div', {}); box.append(slot);
        window.drawTimeInPain({ h, load, tableOf, fileCard, rawFile, steps, plan: P, after: tail }, slot);
      } else if (cat.id === 'pain-weights') {
        const slot = h('div', {}); box.append(slot);
        window.drawPainWeights({ h, load, fileCard, rawFile }, slot);
        tail();
      } else if (cat.id === 'general') {
        const slot = h('div', {}); box.append(slot);
        window.drawChickenTotal({ h, load, fileCard }, slot);
        tail();
      } else if (cat.id === 'chicken-picks') {
        const slot = h('div', {}); box.append(slot);
        slot.append(...window.sentienceFiles('chickens', flow));
        window.drawChickenPicks({ h, load }, slot, picks);
        slot.append(conn(), window.sentienceBox('chickens', h, load));
        tail();
      } else if (cat.id === 'chicken-welfare') {
        box.append(h('div', {}, ...window.welfareFiles(flow, 'chickens'), picks, conn(), window.welfareBox('chickens', h, load)));
        tail();
      } else if (cat.id === 'sentience') {
        const slot = h('div', {}); box.append(slot);
        const chart = h('div', {}, h('p', { class: 'meta' }, 'Loading\u2026'));
        slot.append(fileCard(rawFile('data/aim/sentience-estimates-by-animal.csv')), h('div', { class: 'conn' }), mstep({ id: 'M2.1', title: 'Choose one estimate for each animal', what: ['By default we take the mean of Rethink Priorities’ 2024 book.', 'For an animal that is not in the book, we take AIM’s combined value. For cattle, crabs and silkworms we take Rethink Priorities’ own 2023 estimate instead, and the larvae of black soldier flies borrow the one of silkworms (steps CA4.1, CR4.1, SW4.1 and BF4.1).', 'You can switch to the median, to AIM’s combined value or to a value of your own in Agree to disagree. The choice applies to every animal.'], why: 'The book is the most recent source in the sheet and the only one with a range, which the simulations need.', limits: 'AIM’s own method uses its combined value instead.' }),
          h('p', { class: 'meta' }, 'All the estimates of the file, side by side. The ', h('a', { href: '#explainers-moral-weight', class: 'xl' }, 'Moral weight explainer'), ' says who made them.'), chart, conn(), window.solidBox(h, 'all-species', 'sentience'));
        window.speciesChart('sentience', load, { noTable: true }).then((c) => chart.replaceChildren(c)).catch(() => chart.replaceChildren(h('p', { class: 'warn' }, 'The chart could not be drawn.')));
        tail();
      } else if (cat.id === 'welfare-range') {
        const slot = h('div', {}); box.append(slot);
        const chart = h('div', {}, h('p', { class: 'meta' }, 'Loading\u2026')); const chart2 = h('div', {});
        slot.append(...window.welfareFiles(flow), mstep({ id: 'M3.1', title: 'Choose one estimate for each animal, and fill the gaps', what: ['First choice: Rethink Priorities’ 2024 book, for pigs, chickens, octopuses, carp, shrimp and black soldier flies.', 'Second choice: its online estimates of 2023, for salmon, crabs and silkworms, which are not in the values we have from the book.', 'Third choice: the values of the closest animal that has some. We then mark them as a stand-in. Cattle, sheep and rabbits borrow from pigs, rainbow trout from salmon, and black soldier fly larvae from silkworms.', 'All the values come from Rethink Priorities.'], why: 'An estimate made for the animal seems better to us than one borrowed from another. Leaving an animal empty would amount to saying that it feels nothing.', limits: ['The 2023 and 2024 estimates do not come from exactly the same calculation, so small gaps between animals mean little.', 'Every borrowed value stays between close relatives, except for rabbits and, above all, for the larvae. The page of each animal says how solid its value is.', 'None of the totals use a stand-in so far.'] }), conn(), fileCard(rawFile('data/own/welfare-range-by-animal.csv')),
          h('p', { class: 'meta' }, 'The values of this last file. We use the mean. A bar shows the 5th to 95th percentile and a line the median, for the estimates of 2023 only: the 2024 book gives no range for this value alone. The ', h('a', { href: '#explainers-moral-weight', class: 'xl' }, 'Moral weight explainer'), ' says how they were made.'), chart, conn(), fileCard(rawFile('data/rp/moral-weight-2024.csv')), h('p', { class: 'meta' }, 'The welfare range already multiplied by the chance of sentience, with the range that the book prints. The simulations use this one.'), chart2, conn(), window.solidBox(h, 'all-species', 'welfare'));
        window.speciesChart('both', load, { noTable: true }).then((c) => chart2.replaceChildren(c)).catch(() => chart2.replaceChildren(h('p', { class: 'warn' }, 'The chart could not be drawn.')));
        window.speciesChart('welfare', load, { noTable: true }).then((c) => chart.replaceChildren(c)).catch(() => chart.replaceChildren(h('p', { class: 'warn' }, 'The chart could not be drawn.')));
        tail();
      } else if (cat.id === 'sads-per-daly') {
        const slot = h('div', {}); box.append(slot);
        const f = rawFile('data/own/sads-per-daly-conversion.csv');
        slot.append(fileCard(rawFile('data/aim/healthy-days-lost-seven-studies.csv')), conn(), mstep({ id: 'M4.1', title: 'Derive our default rate', what: ['One DALY is one healthy year lost, or 365 days.', 'The seven studies behind our pain weights also say how many healthy days one day of disabling pain costs: from 0.31 to 1.29. When a study has several curves, we first average them. The average of the seven is 0.736 (geometric means, as for the weights).'], calc: [['SADs per DALY', '365 ÷ 0.736', '495.9, rounded to 496']], why: 'The weights and the rate then come from the same source. With the pain weights of the Dutch health survey, the rate is the one of that survey: 365 ÷ 1.24 = 294.35, rounded to 294.', limits: ['The studies asked people about human pain, so please read 496 as a placeholder.', 'The seven values are read on curves that AIM drew through the answers. They are not printed in the studies, and several studies did not go as far as disabling pain.', 'The two rates are rounded so that they are easy to read and to remember; no other value in the tool is.'] }), conn(), fileCard(f),
          h('p', { class: 'meta' }, 'You can pick another rate, or type your own, in ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.'), conn(), window.solidBox(h, 'all-species', 'rate'));
        tail();
      } else if (cat.id === 'chicken-systems') {
        box.append(systems);
      } else if (cat.id === 'chickens') {
        const slot = h('div', {}); box.append(slot);
        window.drawChickenNumbers({ h, load, fileCard, rawFile, steps, plan: P, systems }, slot);   // it also fills the next stage, once its files are loaded
        tail();
      } else {
        if (cat.id !== 'general') box.append(h('p', { class: 'meta' }, 'No file here yet.'));
        tail();
      }
      return box;
    };
    const arrow = () => h('div', { class: 'conn big' });
    const stages = cats.map(stage);
    const jump = h('nav', { class: 'rail', 'aria-label': 'Stages of this timeline' }, cats.map((c, i) => h('button', { 'data-stage': c.id, title: c.label, 'aria-label': (i + 1) + '. ' + c.label, onclick: () => document.getElementById('stage-' + c.id).scrollIntoView({ behavior: 'smooth', block: 'start' }) }, h('span', { class: 'rn' }, String(i + 1)), h('span', { class: 'rl' }, c.short || c.label))));
    /* the stage you are reading lights up: the last stage whose top is above the line at two thirds of the screen */
    if (window.__railOff) window.__railOff();
    const onScroll = () => {
      if (!document.body.contains(jump)) return;
      const line = window.innerHeight * 0.66; let cur = cats[0].id;
      cats.forEach((c) => { const n = document.getElementById('stage-' + c.id); if (n && n.getBoundingClientRect().top <= line) cur = c.id; });
      jump.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.stage === cur));
      const idx = cats.findIndex((c) => c.id === cur); jump.style.setProperty('--fill', cats.length > 1 ? (idx / (cats.length - 1) * 100) + '%' : '0%');
    };
    let tick = false; const handler = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; onScroll(); }); } };
    window.addEventListener('scroll', handler, { passive: true }); window.addEventListener('resize', handler);
    window.__railOff = () => { window.removeEventListener('scroll', handler); window.removeEventListener('resize', handler); };
    setTimeout(onScroll, 50); new ResizeObserver(handler).observe(body);   // the page grows while its files load: check again
    const end = h('div', { class: 'pbox endbox' }, h('b', {}, 'The result: SADs of chickens in a year'), h('div', { id: 'end-chart' }), h('p', { class: 'meta', id: 'end-note' }, 'Waiting for the stages above\u2026'));
    const chick = which === 'chickens';
    body.replaceChildren(h('h2', {}, chick ? 'Chickens' : 'Moral weights'),
      h('p', { class: 'lead' }, chick ? 'From the published files to one number: how much chickens suffer in a year, across the world. Laying hens and meat chickens are counted together.' : 'Four judgements that apply to every animal: how to weigh pain, how likely an animal is to feel, how strongly it can feel, and how to compare it with people.'),
      chick ? h('p', { class: 'meta' }, 'Looking for what a chicken goes through rather than the working? See ', h('a', { href: '#results-life-chickens', class: 'xl' }, 'Inside one average life'), '.') : h('p', { class: 'meta' }, 'This page shows the options and where they come from. To choose between them, go to ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.'), window.CHOICES.used(h, chick ? ['weights', 'sent', 'welf', 'levels', 'mix'] : ['weights', 'sent', 'welf', 'rate']), jump, h('div', { class: 'rawcol wide' }, ...(chick ? stages.flatMap((st, i) => i ? [h('div', { class: 'stagegap' }), st] : [st]).concat([arrow(), end]) : stages.flatMap((st, i) => i ? [h('div', { class: 'stagegap' }), st] : [st]))));
  }

  /* ---------- show the chosen tab ---------- */
  /* the name of the page in the browser tab, for bookmarks and the history */
  const SITE = document.title;
  function nameTab() {
    const t = TABS.find((x) => x.id === tab), d = tab === 'data' && (DATA_SUBS.find((x) => x.id === dsub) || (window.DATA_PAGES[dsub] && { label: window.DATA_PAGES[dsub].title })), a = [...document.querySelectorAll('#panel-' + tab + ' [aria-current], #panel-' + tab + ' [aria-selected="true"]')].find((x) => x.offsetParent), part = d ? d.label : tab === 'explainers' ? (window.EXPLAINERS.find((x) => x.id === sub) || {}).label : tab === 'results' ? a && a.textContent.trim() : '';
    const n = [part, t ? t.label : tab === 'log' ? 'Credits' : tab === 'botec' ? 'Estimate an intervention' : ''].filter(Boolean).join(', ');
    document.title = tab === 'story' || !n ? SITE : n + ' \u00b7 ' + SITE;
  }
  function render() {
    readHash();
    drawTabs();
    TABS.forEach((t) => { const p = $('panel-' + t.id); if (p) p.hidden = t.id !== tab; });
    document.body.dataset.tab = tab;
    setTimeout(nameTab);
    $('panel-log').hidden = tab !== 'log'; $('logbtn').classList.toggle('on', tab === 'log'); $('logbtn').setAttribute('aria-pressed', String(tab === 'log'));
    if (tab === 'log') window.drawLog({ h }, $('log-body'));
    if (tab === 'story') {
      /* the numbers are made in the Data tab: draw it quietly first if it has not been opened yet */
      if (!$('shared-body').firstChild) drawData('all-species');
      if (!$('raw-body').firstChild) drawData('chickens');
      if (!$('story-open').firstChild) window.drawStoryOpening({ h }, $('story-open'));
    }
    if (tab === 'botec') {
      if (!$('shared-body').firstChild) drawData('all-species');   // the pain-level weights chosen there are used here
      if (!$('botec-body').firstChild) window.drawBotec({ h, load }, $('botec-body'));
    }
    if (tab === 'explainers') drawExplainers();
    if (tab === 'data') {
      /* on narrow screens the list is folded behind a button that names the page shown (css/site.css), so that the page itself is in view */
      if (!$('data-fold')) $('data-side').prepend(h('button', { type: 'button', id: 'data-fold', class: 'btn', 'aria-controls': 'data-subtabs', onclick: () => { $('data-fold').setAttribute('aria-expanded', String($('data-side').classList.toggle('open'))); } }));
      $('data-side').classList.remove('open'); $('data-fold').setAttribute('aria-expanded', 'false');
      $('data-fold').textContent = (dsub ? (window.DATA_PAGES[dsub] ? window.DATA_PAGES[dsub].title : DATA_SUBS.find((x) => x.id === dsub).label) : 'Overview of all data') + ' \u25BE';
      /* the list goes by family, close relatives next to each other; the colour and the word on the right say the tier of evidence */
      const tierOf = (d) => (NO_TIER.includes(d.id) ? 0 : window.tierOf(d.id));
      if (!$('data-subtabs').firstChild) $('data-subtabs').append(
        h('div', { class: 'sgroup' }, h('div', { class: 'sgtiles' }, h('button', { role: 'tab', 'data-id': '', class: 'over', title: 'What data we have, and what is missing', onclick: () => go('data') }, h('span', { class: 'sl' }, 'Overview of all data')), ...Object.entries(window.DATA_PAGES).map(([id, p]) => h('button', { role: 'tab', 'data-id': id, class: 'over', onclick: () => go('data-' + id) }, h('span', { class: 'sl' }, p.title))))),
        ...[...new Set(DATA_SUBS.map((d) => d.group))].map((g) => h('div', { class: 'sgroup' }, h('div', { class: 'sglabel' }, g),
          h('div', { class: 'sgtiles' }, DATA_SUBS.filter((d) => d.group === g).map((d) => { const t = tierOf(d); return h('button', { role: 'tab', 'data-id': d.id, class: 'sp tier' + t, title: t ? 'Tier ' + t + ': ' + window.TIERS[t].blurb : null, onclick: () => go(dsub === d.id ? 'data' : 'data-' + d.id) }, window.STARS.mini(d.id, t), h('span', { class: 'sl' }, d.label, window.EARLY.ids.includes(d.id) || d.id === window.EARLY.page ? window.EARLY.mark(h) : null), t ? h('span', { class: 'st' }, 'Tier ' + t) : null); })))));
      $('data-subtabs').querySelectorAll('button').forEach((b) => { const on = b.dataset.id === dsub; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });   // built once, so the galaxies keep turning
      $('data-start').hidden = !!dsub; if (!dsub) drawDataStart($('data-start')); $('raw-body').hidden = dsub !== 'chickens'; $('shared-body').hidden = dsub !== 'all-species'; $('empty-body').hidden = !dsub || dsub === 'chickens' || dsub === 'all-species';
      if (['all-species', 'shrimp', 'rabbits'].includes(dsub) && !$('raw-body').firstChild) { if (!$('shared-body').firstChild) drawData('all-species'); drawData('chickens'); }   // the line of values in use needs every total
      if ((dsub === 'chickens' || dsub === 'shrimp') && !$('shared-body').firstChild) drawData('all-species');   // the Chickens and Shrimp tabs read the choices made there
      if (!dsub) { /* nothing chosen yet: only the tiles are shown */ }
      else if (window.DATA_PAGES[dsub]) { const p = window.DATA_PAGES[dsub]; $('empty-body').innerHTML = '<h2>' + p.title + '</h2>' + p.html; }
      else if (dsub === 'chickens' || dsub === 'all-species') { drawData(dsub); drawTier(dsub, $('raw-body')); }
      else if (dsub === 'humans') drawHumans($('empty-body'));
      else if (dsub === window.EARLY.page) window.EARLY.draw({ h, load, fileCard }, $('empty-body'));
      else if (dsub === 'shrimp') window.drawShrimp({ h, load, fileCard, stepCard }, $('empty-body'));
      else { const d = DATA_SUBS.find((x) => x.id === dsub), ctx = { h, load, fileCard, stepCard }; if (AIM_IDS.includes(dsub)) window.drawAim(d, ctx, $('empty-body')); else window.drawPlaceholder(ctx, d, $('empty-body')); }   // no timeline yet: empty stages
      if (dsub && dsub !== 'chickens' && !window.DATA_PAGES[dsub]) drawTier(dsub, $('empty-body'));
      if (dsub && !window.DATA_PAGES[dsub]) drawKey($(dsub === 'chickens' ? 'raw-body' : dsub === 'all-species' ? 'shared-body' : 'empty-body'));
    }
    if (tab === 'story' || tab === 'results' || tab === 'agree' || tab === 'dashboard' || (tab === 'explainers' && ['follow'].includes(sub)) || tab === 'log' || (tab === 'data' && dsub === 'checks')) {
      /* the numbers are made in the Data tab: draw it quietly first if it has not been opened yet */
      if (!$('shared-body').firstChild) drawData('all-species');
      if (!$('raw-body').firstChild) drawData('chickens');
    }
    if (tab === 'dashboard' && !$('dash-body').firstChild) window.drawDashboard({ h, load }, $('dash-body'), window.SPECIES);
    if (tab === 'agree' && !$('agree-body').firstChild) window.drawAgree({ h, load }, $('agree-body'));
    if (tab === 'results') {
      $('res-subtabs').replaceChildren(...RES_SUBS.map((d) => h('button', { role: 'tab', 'aria-selected': String(d.id === rsub), class: d.id === rsub ? 'on' : '', onclick: () => go('results-' + d.id) }, d.label)));
      const DRAW = { big: (S, root) => window.drawStoryOurs({ h, load }, root), life: window.drawResultsLife };
      RES_SUBS.forEach((d) => { const p = $('res-' + d.id); p.hidden = d.id !== rsub; if (d.id === rsub) { if (!p.firstChild) DRAW[d.id]({ h }, p); else if (p.repaint) p.repaint(); } });
    }
    document.dispatchEvent(new Event('page-shown'));   // pages that waited while hidden catch up
    window.scrollTo(0, 0);
    if (tab === 'agree' && ask) window.askAgree(ask); ask = '';
    if (tab === 'dashboard' && card) { const id = card; if (window.dashboardShow) window.dashboardShow(id); holdAt(() => document.getElementById('dx-' + id)); } card = '';
    if (tab === 'data' && sect) { const id = dsub, part = sect; holdAt(() => sectionOf(id, part)); } sect = '';
  }
  /* go to one graph of the Dashboard (#dashboard-map) or one section of an animal's page (#data-pigs--count). The parts above it grow while their files load, so we hold the place for 8 seconds, or until the reader moves. */
  const PARTS = {   // the sections a cell of the data overview opens, where a page has its own names
    chickens: { time: 'stage-time-in-pain', count: 'stage-chickens', systems: 'stage-chicken-systems', sentience: 'stage-chicken-picks', welfare: 'stage-chicken-welfare', total: 'stage-general' }, shrimp: { count: 'sstage-numbers' },
    'all-species': { weights: 'stage-pain-weights', sentience: 'stage-sentience', welfare: 'stage-welfare-range', rate: 'stage-sads-per-daly' } };
  const sectionOf = (id, part) => document.getElementById((PARTS[id] || {})[part] || { time: 'sstage-time', count: 'sstage-count', systems: 'sstage-systems', sentience: 'sstage-values', welfare: 'sstage-welfare', total: 'sstage-total' }[part]);
  function holdAt(find) {
    const until = Date.now() + 8000, moves = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'hashchange']; let stop = false;
    const end = () => { stop = true; moves.forEach((n) => window.removeEventListener(n, end)); };
    moves.forEach((n) => window.addEventListener(n, end, { passive: true }));
    const hold = () => { if (stop || Date.now() > until) return end(); const e = find(); if (e) e.scrollIntoView({ block: 'start' }); setTimeout(hold, 100); };
    setTimeout(hold, 0);
  }
  /* light / dark switch (top right): follows the device until you choose; the choice is remembered when the browser allows it */
  const ICON = {
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
  };
  const current = () => document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function drawTheme() {
    const now = current();
    $('themeswitch').replaceChildren(...[['light', 'sun', 'Light mode'], ['dark', 'moon', 'Dark mode']].map(([k, ic, label]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(now === k), 'aria-label': label, title: label, onclick: () => {
        document.documentElement.setAttribute('data-theme', k);
        try { localStorage.setItem('pain-theme', k); } catch (e) { /* not allowed here: the choice lasts until the page is closed */ }
        drawTheme();
      } });
      b.innerHTML = ICON[ic];   // our own icons
      return b;
    }));
  }
  drawTheme();
  $('logbtn').addEventListener('click', () => go('log'));

  /* the reset button (top right) is there only while something differs from our defaults */
  let picked = '{}{}';
  const drawReset = () => {
    const n = window.CHOICES.mine().length, P = window.CHOICES.presetNow(), a = P ? 'Preset: ' : 'Your assumptions: ', b = P ? P.name + (P.changed ? ', changed' : '') : n + ' changed';   // a preset is named, whatever it changes
    $('resetbtn').hidden = !n && !P; $('resetbtn').replaceChildren(h('span', { class: 'r1' }, a), b, h('span', { class: 'r2' }, '. Reset')); $('resetbtn').setAttribute('aria-label', a + b + '. Reset');
    /* the overview and the pages without a timeline show the values chosen for a species: draw them again when these change */
    const S = window.CHOICES.state, now = JSON.stringify(S.sentBy) + JSON.stringify(S.welfBy);
    if (now !== picked) { picked = now; if (tab === 'data' && !['chickens', 'shrimp', 'humans', 'all-species'].includes(dsub)) { const y = window.scrollY; render(); window.scrollTo(0, y); } }
  };
  document.addEventListener('choices-changed', drawReset); drawReset();
  $('resetbtn').addEventListener('click', () => window.CHOICES.reset());
  window.addEventListener('hashchange', () => { render(); });
  window.DEFAULT_START(load); window.CHOICES.start(load);   // the rates and the human burden
  render();
  if (window.SHRIMP) window.SHRIMP.start(load);   // the shrimp total is computed once its files are loaded, whatever tab is open
})();
