/* =====================================================================
   PRESETS: common views, each one a set of options the tool already offers (Agree to disagree, first section).
   TO ADD A PRESET: add one entry. name: as shown. text: one sentence saying what differs and whose view it rests on. set(): only what differs from our defaults, in the words of js/choices.js:
     sentBy, welfBy   { species id: value }   chance of sentience and welfare range of a species (ids: the list of the Data tab, js/app.js)
     weights (number of the option), sent, welf, rate (id of the option), levels, cap, mix
   No invented numbers. The SADs-per-DALY rate follows the pain weights on its own (js/choices.js).
   ===================================================================== */
(function () {
  const group = (g, v) => Object.fromEntries((window.SPECIES || []).filter((d) => d.group === g).map((d) => [d.id, v]));   // every species of a group of the Data tab
  const weightsOf = (start) => { const i = ((window.ASSUMPTIONS || {}).painWeightOptions || []).findIndex((o) => o.name.startsWith(start)); return i < 0 ? {} : { weights: i }; };   // an option for the pain weights, by the start of its name
  window.PRESETS = [
    { id: 'rp', name: 'RP pain weights', text: 'Severe pain counts far more than mild pain, as in the weights of Rethink Priorities\u2019 shrimp study. SADs are consistent, but the comparison in DALYs borrows our rate.', set: () => weightsOf('Rethink Priorities') },
    { id: 'survey', name: 'Health survey weights', text: 'Pain levels are weighed as a Dutch health survey weighs health problems (EQ-5D, Versteegh et al. 2016).', set: () => weightsOf('EQ-5D') },
    { id: 'nodouble', name: 'No double counting', text: 'An animal cannot spend more time in pain than it lives. Two pains felt at once count once.', set: () => ({ cap: true }) }
  ];
  /* name in the files of moral weights -> species id */
  const ID = { Crabs: 'crab', Silkworms: 'silkworm', 'Black soldier fly larvae': 'black-soldier-fly', Octopuses: 'octopus' };
  window.speciesId = (name) => ID[name] || name.toLowerCase().replace(/ /g, '-');

  /* the section of Agree to disagree */
  window.presetSection = function (h, load) {
    const C = window.CHOICES, ST = C.state, tables = h('div', {}), rows = h('div', { class: 'opts', role: 'radiogroup', 'aria-label': 'Which view' }), full = h('p', { class: 'meta' });
    const all = [{ id: null, name: 'Our defaults', text: 'The best averages we found in the literature.' }, ...window.PRESETS];
    rows.append(...all.map((p) => h('label', { class: 'optrow presetrow' }, h('input', { type: 'radio', name: 'q-presets', onchange: () => (p.id ? C.load(p.id) : C.reset()) }), h('span', { class: 'on' }, p.name), h('span', { class: 'ois' }, p.text))));
    /* what differs, one line per value: our default beside the preset */
    Promise.all(['data/aim/sentience-estimates-by-animal.csv', 'data/own/welfare-range-by-animal.csv'].map(load)).then(([se, wr]) => {
      const find = (t, id, cols) => { const r = t.slice(1).find((x) => window.speciesId(x[0]) === id), v = r && cols.map((c) => r[t[0].indexOf(c)]).find((x) => x); return v ? window.twoDec(parseFloat(v)) : 'none'; };
      const label = (id) => (window.SPECIES.find((d) => d.id === id) || { label: id }).label;
      tables.replaceChildren(...window.PRESETS.map((p) => {
        const o = p.set(), L = [];
        Object.entries(o.sentBy || {}).forEach(([id, v]) => L.push(['Chance of sentience, ' + label(id).toLowerCase(), find(se, id, ['rp_book_2024_mean', 'rp_2023_mean', 'aim_combined']), window.twoDec(v)]));
        Object.entries(o.welfBy || {}).forEach(([id, v]) => L.push(['Welfare range, ' + label(id).toLowerCase(), find(wr, id, ['mean']), window.twoDec(v)]));
        const W = window.ASSUMPTIONS.painWeightOptions || [], R = C.RATES, own = { cap: 'Pains felt at once', sent: 'Chance of sentience, every animal', welf: 'Welfare range, every animal', levels: 'Pain levels counted', mix: 'How animals are kept' };
        if (o.weights != null) L.push(['Pain weights', (W[0] || {}).name, (W[o.weights] || {}).name]);
        if (o.rate != null) L.push(['SADs per DALY', (R[0] || {}).label, (R.find((x) => x.id === o.rate) || {}).label]);
        Object.keys(own).forEach((k) => { if (o[k] != null) L.push(k === 'cap' ? [own[k], 'They add up', 'Never more than the time lived'] : [own[k], 'our default', 'changed']); });
        const outside = Object.keys(Object.assign({}, o.sentBy, o.welfBy)).filter((id) => !window.ANIMALS.some((a) => a.id === id));
        return h('details', { class: 'more', 'data-preset': p.id, open: ST.preset === p.id ? 'open' : null }, h('summary', {}, 'What ' + p.name + ' would change (' + L.length + (L.length === 1 ? ' value)' : ' values)')),
          h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Value', 'Our default', p.name].map((x) => h('th', {}, x)))), h('tbody', {}, ...L.map((r) => h('tr', {}, h('td', {}, r[0]), h('td', {}, r[1]), h('td', {}, h('b', {}, r[2]))))))),
          outside.length ? h('p', { class: 'meta' }, window.listNames(outside.map((id, i) => (i ? label(id).toLowerCase() : label(id)))) + ' are not in the totals yet, so their values do not move the result on this page. They do change these animals in the ', h('a', { href: '#data', class: 'xl' }, 'Data tab'), ' and on the ', h('a', { href: '#dashboard', class: 'xl' }, 'Dashboard'), '.') : null);
      }));
    }).catch(() => tables.replaceChildren(h('p', { class: 'warn' }, 'The values could not be loaded.')));
    let was = ST.preset;
    const sync = () => {
      const now = C.presetNow(); all.forEach((p, i) => { const e = rows.children[i], on = p.id === ST.preset && (p.id ? true : !C.mine().length); e.classList.toggle('sel', on); e.querySelector('input').checked = on; });
      if (was !== ST.preset) { was = ST.preset; tables.querySelectorAll('details').forEach((d) => { d.open = d.dataset.preset === was; }); }
      full.textContent = now && now.changed ? 'You started from \u201c' + now.name + '\u201d and changed some answers.' : ''; full.hidden = !full.textContent;
    };
    ['choices-changed', 'assumptions-changed'].forEach((n) => document.addEventListener(n, sync)); sync();
    return h('section', { class: 'presets', id: 'q-presets' }, h('h3', {}, 'Which view do you start from?'),
      h('p', {}, 'Our defaults follow the literature. Each other view changes one thing that people often disagree on. Choosing one applies it to the whole tool, except The big picture, and you can still change anything below.'), rows, full, tables);
  };
})();
