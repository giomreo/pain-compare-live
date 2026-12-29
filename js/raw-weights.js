/* Moral weights > Pain-level weights: one file, several options to switch between.
   The chosen option goes to window.ASSUMPTIONS.painWeights (default: first row). This page only shows the options; they are chosen in js/choices.js. */
(function () {
  window.drawPainWeights = function (S, root) {
    const { h, load, fileCard, rawFile } = S;
    const f = rawFile('data/aim/pain-level-weights.csv');
    const conn = () => h('div', { class: 'conn' });
    const sig = (x, k) => Number(x.toPrecision(k)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false });
    const out = h('div', {}, h('p', { class: 'meta' }, 'Loading\u2026'));
    const fRP = rawFile('data/rp/rp-pain-weights.csv');
    const step = window.stepBox(h, { id: 'M1.1', title: 'Write every set of weights in the same unit',
      what: ['The studies and surveys of the first file: nothing to do, it already counts one day of annoying pain as 1.', 'Rethink Priorities: it gives a range for each level, in days of disabling pain. We take the middle of each range and convert it to days of annoying pain.'],
      why: 'Sets of weights can only be compared, and swapped, when they share a unit.',
      limits: ['Rethink Priorities draws a new value from each range in every simulation. In theory this is better than fixing the weights, as we do: the doubt about the weights is then part of the result. In practice it is more tedious, so we keep the weights fixed and let you switch between sets.', 'Fixing or simulating the weights changes the totals very little. Choosing another set matters much more: with Rethink Priorities\u2019 weights, the total is about a third of our default.', 'For more precision, it is better to look at each pain level on its own, without weights.'] });
    /* one column per file; both feed the same step */
    root.append(h('div', { class: 'tl2 onlysteps' }, h('div', { class: 'lane' }, fileCard(f), conn()), h('div', { class: 'lane' }, fileCard(fRP), conn()), h('div', { class: 'span2' }, step)), conn(), out, conn(), window.solidBox(h, 'all-species', 'weights'));
    Promise.all([load(f.path), load(fRP.path)]).then(([rows, rpRows]) => {
      const opts = rows.slice(1).map((r) => ({ name: r[0], w: [1, 2, 3, 4].map((i) => parseFloat(r[i])), what: r[5] }));
      /* Rethink Priorities' weights are ranges in disabling-pain days; the table uses the middle of each range, written in annoying-pain days like the other rows (annoying = 1) */
      const rp = rpRows.slice(1).map((r) => ({ lo: parseFloat(r[1]), hi: parseFloat(r[2]) })), mid = rp.map((x) => (x.lo + x.hi) / 2);
      const rg = (x) => sig(x.lo, 4) + ' to ' + sig(x.hi, 4);
      opts.push({ name: 'Rethink Priorities (shrimp project)', w: mid.map((x) => x / mid[0]), rp: true,
        what: 'The weights of its shrimp study, in days of disabling pain: annoying ' + rg(rp[0]) + ', hurtful ' + rg(rp[1]) + ', disabling 1, excruciating ' + rg(rp[3]) + '. The table uses the middle of each range.' });
      /* "Own values": four numbers typed by the person. They are a choice, not data, so they are not in a file; they start as a copy of the first row (full precision).
         js/choices.js edits these four numbers (window.ASSUMPTIONS.ownWeights). */
      const ownW = opts[0].w.slice();
      opts.push({ name: 'My own values', w: ownW, own: true, what: 'How many days of annoying pain one day at each level is worth to you, typed in Agree to disagree. They start as a copy of the first row, and are forgotten when you leave the page.' });
      window.ASSUMPTIONS = window.ASSUMPTIONS || {};
      window.ASSUMPTIONS.ownWeights = ownW;
      window.ASSUMPTIONS.painWeightOptions = opts;
      window.ASSUMPTIONS.sel = window.ASSUMPTIONS.sel || {};
      let cur = window.ASSUMPTIONS.sel.weights || 0, unit = window.ASSUMPTIONS.sel.unit || 0;   // unit 0 = annoying-pain days (default), 1 = disabling-pain days
      const UNITS = ['Annoying-pain days', 'Disabling-pain days'];
      const tbody = h('tbody', {}), cap = h('b', {}), note = h('p', { class: 'meta' });
      const draw = () => {
        const w = opts[cur].w, k = unit === 0 ? w[0] : w[2], scaled = w.map((x) => x / k);
        window.ASSUMPTIONS.painWeights = w; window.ASSUMPTIONS.painWeightsName = opts[cur].name;
        window.ASSUMPTIONS.painUnit = UNITS[unit]; window.ASSUMPTIONS.painWeightsInUnit = scaled;
        /* every option is a row of the table; the ticked one is the one in use, the others are faded */
        tbody.replaceChildren(...opts.map((o, i) => {
          const kk = unit === 0 ? o.w[0] : o.w[2];
          return h('tr', { class: i === cur ? 'wsel' : 'wfade' },
            h('td', { class: 'wtick' }, i === cur ? h('b', { title: 'In use' }, '\u2713') : ''),
            h('td', {}, h('b', {}, o.name)),
            ...o.w.map((x) => h('td', { class: 'num' }, sig(x / kk, 6))),
            h('td', { class: 'wwhat' }, o.what));
        }));
        cap.textContent = 'How many ' + UNITS[unit].toLowerCase() + ' is one day at each level worth?';
        note.replaceChildren('The ticked row is in use. ', unit === 0 ? 'One day of annoying pain counts as 1.' : 'One day of disabling pain counts as 1: each row is divided by its own disabling weight.', ' To use another row, or type your own, go to ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.');
        window.ASSUMPTIONS.sel.weights = cur; window.ASSUMPTIONS.sel.unit = unit;
        document.dispatchEvent(new Event('assumptions-changed'));
      };
      draw();
      /* used by js/choices.js: choose an option and a unit from outside */
      window.setPainWeights = (o) => { if (o.weights != null) cur = o.weights; if (o.unit != null) unit = o.unit; draw(); };
      out.replaceChildren(h('div', { class: 'pbox final' },
        h('div', { class: 'phead' }, cap, h('span', { class: 'pnote' }, 'used for every animal')),
        h('div', { class: 'table-wrap' }, h('table', { class: 'wtable' }, h('thead', {}, h('tr', {}, ['', 'Option', 'Annoying', 'Hurtful', 'Disabling', 'Excruciating', 'What it is'].map((x) => h('th', {}, x)))), tbody)),
        note));
    }).catch(() => out.replaceChildren(h('p', { class: 'warn' }, 'The file of weights could not be loaded.')));
  };
})();
