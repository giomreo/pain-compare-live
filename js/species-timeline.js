/* ONE TIMELINE FRAME FOR EVERY ANIMAL (the same look as the Chickens tab, so all species stay consistent):
   numbered stages joined by arrows, a rail on the left, raw files at the top of a stage, then one box per DECIDED step that changed them,
   a waiting box (the final file comes when the steps are decided), the questions not yet decided, and an end box with the total SADs.
   Use: window.drawSpeciesTimeline(ctx, cfg, root); cfg = { name, stages: [{ id, short, title, blurb, steps, build(api) }], endTitle } */
(function () {
  window.drawSpeciesTimeline = function (ctx, cfg, root) {
    const { h, fileCard, stepCard, load } = ctx;
    const conn = () => h('div', { class: 'conn' });
    const stepBox = (x) => window.stepBox(h, { ...x, title: x.boxTitle || x.title, what: x.did });
    const waiting = (title, text) => h('div', { class: 'pbox none' }, h('b', {}, title), h('p', { class: 'meta' }, text));
    const conn2 = () => h('div', { class: 'tl2' }, h('div', { class: 'lane' }, conn()), h('div', { class: 'lane' }, conn()));   // one arrow under each of two columns
    const api = { h, load, fileCard, conn, conn2, stepBox, waiting, lanes: (...k) => h('div', { class: 'tl2' }, ...k.map((n) => h('div', { class: 'lane' }, ...n))) };
    const stages = cfg.stages;
    const stage = (st, i) => {
      const open = st.steps.filter((x) => x.status !== 'decided' && x.status !== 'done');
      return h('section', { class: 'stage', id: 'sstage-' + st.id },
        h('div', { class: 'stagehead' }, h('span', { class: 'stagenum' }, String(i + 1)), h('h3', {}, st.title), st.steps.some((x) => x.status === 'asked') ? h('span', { class: 'pnote waiting' }, 'Question waiting') : null),
        h('p', { class: 'lead' }, st.blurb),
        ...st.build(api),
        open.length ? h('h4', {}, 'Not decided yet') : null,
        ...open.map(stepCard));
    };
    const arrow = () => h('div', { class: 'conn big' });
    const jump = h('nav', { class: 'rail', 'aria-label': 'Stages of this timeline' }, stages.map((c, i) => h('button', { 'data-stage': c.id, title: c.title, 'aria-label': (i + 1) + '. ' + c.title, onclick: () => document.getElementById('sstage-' + c.id).scrollIntoView({ behavior: 'smooth', block: 'start' }) }, h('span', { class: 'rn' }, String(i + 1)), h('span', { class: 'rl' }, c.short || c.title))));
    if (window.__railOff) window.__railOff();
    const onScroll = () => {
      if (!document.body.contains(jump)) return;
      const line = window.innerHeight * 0.66; let cur = stages[0].id;
      stages.forEach((c) => { const n = document.getElementById('sstage-' + c.id); if (n && n.getBoundingClientRect().top <= line) cur = c.id; });
      jump.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.stage === cur));
      const idx = stages.findIndex((c) => c.id === cur); jump.style.setProperty('--fill', stages.length > 1 ? (idx / (stages.length - 1) * 100) + '%' : '0%');
    };
    let tick = false; const handler = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; onScroll(); }); } };
    window.addEventListener('scroll', handler, { passive: true }); window.addEventListener('resize', handler);
    window.__railOff = () => { window.removeEventListener('scroll', handler); window.removeEventListener('resize', handler); };
    setTimeout(onScroll, 50);
    const end = h('div', { class: 'pbox endbox' }, h('b', {}, cfg.endTitle), cfg.endChartId ? h('div', { id: cfg.endChartId }) : null, h('p', cfg.endNoteId ? { class: 'meta', id: cfg.endNoteId } : { class: 'meta' }, cfg.endNote));
    root.append(jump, h('div', { class: 'rawcol wide' }, ...stages.map((st, i) => stage(st, i)).flatMap((s, i) => i ? [h('div', { class: 'stagegap' }), s] : [s]).concat(cfg.noEnd ? [] : [arrow(), end])));
  };

  /* the page of an animal that has no timeline yet: the same six stages as Chickens and Shrimp, empty until we fill them one by one.
     first(api) = boxes to show in the first stage instead of the empty one (AIM's sheets). Values come from the two shared tables; nothing is counted in a total. */
  const ONE = { pigs: 'Pig', rabbits: 'Rabbit', crab: 'Crab', silkworm: 'Silkworm', octopus: 'Octopus', 'black-soldier-fly': 'Larvae' };   // the title of stage 2, as Chicken numbers and Shrimp numbers
  window.drawPlaceholder = function (ctx, d, root, first) {
    const { h, load } = ctx, name = d.label.toLowerCase(), row = d.label;   // the label is also the name in the files of moral weights
    const empty = (a, need) => a.waiting('Nothing here yet', 'What we need: ' + need);
    const feel = (key) => {   // key: 'sent' or 'welf'
      const box = h('div', { class: 'pbox final' }, h('p', { class: 'meta' }, 'Loading\u2026'));
      Promise.all([load('data/aim/sentience-estimates-by-animal.csv'), load('data/own/welfare-range-by-animal.csv')]).then(([se, wr]) => {
        const get = (t) => { const r = t.find((x) => x[0] === row); return (c) => (r ? r[t[0].indexOf(c)] || '' : ''); }, s = get(se), w = get(wr);
        const from = (b) => (b ? 'Borrowed: ' + b : 'Made for this animal'), none = ['No estimate yet', '\u2013'];
        const sv = s('rp_book_2024_mean') || s('rp_2023_mean') || s('aim_combined');
        const now = (key, v, src) => { const o = window.CHOICES.speciesValue(key, d.id); return o ? [String(o.v), o.who[0].toUpperCase() + o.who.slice(1) + '. Our default: ' + (v ? window.twoDec(parseFloat(v)) : 'none')] : [v, src]; };
        const line = (n, [v, src]) => h('tr', {}, h('td', {}, n), ...(v ? [window.twoDec(parseFloat(v)), src] : none).map((c) => h('td', {}, c)));
        box.replaceChildren(h('b', {}, 'Result: what the tool uses'),
          h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Value', 'Estimate', 'Where it comes from'].map((c) => h('th', {}, c)))), h('tbody', {},
            key === 'sent' ? line('Chance of sentience', now('sent', sv, (s('rp_book_2024_mean') ? 'Rethink Priorities, book (2024)' : s('rp_2023_mean') ? 'Rethink Priorities, model (2023)' : 'AIM\u2019s combined value') + '. ' + from(s('stand_in_for'))))
              : line('Welfare range', now('welf', w('mean'), w('source') + '. ' + from(w('stand_in_for'))))))),
          h('p', { class: 'meta' }, d.id === 'black-soldier-fly' ? 'This is the value for larvae, because it is the larvae that are farmed. ' : null, 'The full tables are in ', h('a', { href: '#data-all-species', class: 'xl' }, 'Moral weights'), '.'));
      }).catch(() => box.replaceChildren(h('p', { class: 'warn' }, 'The shared tables could not be loaded.')));
      return box;
    };
    const numbers = (ONE[d.id] || d.label) + ' numbers', stages = [
      { id: 'time', short: 'Time in pain', title: 'Time in pain', steps: [], blurb: 'How long are ' + name + ' in pain over their lives, and how strongly?',
        build: (a) => [...(first ? first(a) : [empty(a, 'the hours or days at each pain level, for each source of pain.')]), ...(d.id === 'rabbits' ? [] : [a.conn(), window.solidBox(h, d.id, 'time', name)])] },
      { id: 'count', short: numbers, title: numbers, steps: [], blurb: 'How many ' + name + ' are farmed in the world each year?',
        build: (a) => window.countStage(a, d.id, h, load) },
      { id: 'systems', short: 'Farming systems', title: 'Farming systems', steps: [], blurb: 'How are ' + name + ' raised, and how much does each kind of farm produce?',
        build: (a) => window.systemsStage(a, d.id, h, load) },
      { id: 'values', short: 'Sentience', title: 'Chance of sentience', steps: [], blurb: 'How likely are ' + name + ' to feel anything at all? A chance from 0 (certainly not) to 1 (certainly).',
        build: (a) => [...window.SPECIES_FEEL[d.id](a, h, load), feel('sent'), a.conn(), window.sentienceBox(d.id, h, load)] },
      { id: 'welfare', short: 'Welfare range', title: 'Welfare range', steps: [], blurb: 'If ' + name + ' can feel, how strongly? The span between their best and worst moments, compared with a human\u2019s (human = 1).',
        build: (a) => [...window.welfareFiles(a, d.id), a.stepBox(window.welfareStep(d.id)), a.conn(), feel('welf'), a.conn(), window.welfareBox(d.id, h, load)] },
      { id: 'total', short: 'Putting together', title: 'Putting it together', steps: [], blurb: 'Days in pain, number of ' + name + ', chance of sentience and welfare range, multiplied into one total.',
        build: (a) => (d.id === 'rabbits' ? window.RABBITS.totalStage(a, ctx) : [empty(a, first ? 'a published time in pain. The estimates of stage 1 are not solid enough for a total. The other values are ready, in stages 2, 4 and 5.' : 'a published time in pain (stage 1). The other values are ready, in stages 2, 4 and 5.'), a.conn(), window.solidBox(h, d.id, 'total', name)]) }
    ];
    root.replaceChildren(h('h2', {}, d.label), h('p', { class: 'lead' }, d.id === 'rabbits' ? 'Every stage has a first value, but the time in pain is still experimental. Rabbits only join the totals of the Dashboard, and only if you tick \u201cExperimental animals\u201d.' : 'Not in the totals yet. We fill the stages below one by one.'));
    window.drawSpeciesTimeline(ctx, { stages, endTitle: 'The result: SADs of ' + name + ' in a year', endNote: d.id === 'rabbits' ? 'Waiting for the stages above\u2026' : 'Empty until every stage above is filled.', endNoteId: d.id === 'rabbits' ? 'rabbit-end-note' : null }, root);
  };
})();
