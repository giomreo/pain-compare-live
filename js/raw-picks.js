/* Chickens > stages 4 and 5: the chicken row of the Moral weights tables (sentience and welfare range), plus the pain weights chosen there.
   Chickens use the Rethink Priorities book values as listed by AIM; the statistic (mean or median) is chosen in js/choices.js, default mean.
   Sentience can also take AIM's combined value (one number, no range in the sheet): switch 'Source', default Rethink Priorities book.
   Sets window.ASSUMPTIONS.sentience and window.ASSUMPTIONS.welfareRange ({ chickens, p05, p50, p95, statistic }) and announces 'assumptions-changed'. */
(function () {
  window.drawChickenPicks = function (S, root, root2) {   // root: the stage of the chance of sentience; root2: the stage of the welfare range
    const { h, load } = S;
    const sig = (x, k) => Number(x.toPrecision(k)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false });
    const STATS = ['mean', 'median'];
    const bodies = [h('tbody', {}), h('tbody', {})];
    const table = (rows) => { const [head, ...b] = rows; return b.map((r) => { const o = {}; head.forEach((k, i) => { o[k] = r[i]; }); return o; }); };
    window.ASSUMPTIONS = window.ASSUMPTIONS || {}; window.ASSUMPTIONS.sel = window.ASSUMPTIONS.sel || {};
    const defs = [
      { key: 'sentience', label: 'Chance of sentience', file: 'data/aim/sentience-estimates-by-animal.csv', cols: { mean: 'rp_book_2024_mean', median: 'rp_book_2024_median', p05: 'rp_book_2024_p5', p95: 'rp_book_2024_p95' }, src: 'Rethink Priorities book (2024)',
        alt: { col: 'aim_combined', src: 'AIM’s combined value: the geometric mean of every source in its sheet. It has no range, so the simulation keeps it fixed' } },
      { key: 'welfareRange', label: 'Welfare range', file: 'data/own/welfare-range-by-animal.csv', cols: { mean: 'mean' }, src: 'Rethink Priorities book (2024)' }
    ];
    const rowsEl = {};
    const sourceOf = (d) => (d.alt && (window.ASSUMPTIONS.sel[d.key + 'Source'] || 0) === 1 ? d.alt : null);
    const paint = () => {
      defs.forEach((d, i) => bodies[i].replaceChildren((() => {
        const v = d.v; if (!v) return h('tr', {}, h('td', { colspan: '4' }, d.label + ': loading\u2026'));
        const k = window.ASSUMPTIONS.sel[d.key] || 0, alt = sourceOf(d);
        const mine = window.ownValue(d.key, 'chickens'), val = mine != null ? mine : alt ? d.altV : v[STATS[k]];
        return h('tr', {}, h('td', {}, d.label), h('td', { class: 'num' }, sig(val, 6)), h('td', {}, mine != null ? 'your own value' : alt ? 'AIM\u2019s combined value' : STATS[k] === 'mean' ? 'mean (our default)' : 'median'),
          h('td', {}, mine != null ? 'Typed in Agree to disagree. It has no range, so the simulation keeps it fixed' : alt ? alt.src : d.src + (d.key === 'welfareRange' ? '. The book gives a range only once it is multiplied by the chance of sentience: ' + window.CALC.book.Chickens.p5 + ' to ' + window.CALC.book.Chickens.p95 + ', with a mean of ' + window.twoDec(window.CALC.book.Chickens.mean) + ' (table 8.6, p. 233)' : '; 5th to 95th percentile ' + v.p05 + ' to ' + v.p95)));
      })()));
    };
    document.addEventListener('choices-changed', paint);
    const set = (d) => {
      const alt = sourceOf(d), v = d.v, k = window.ASSUMPTIONS.sel[d.key] || 0;
      window.ASSUMPTIONS[d.key] = alt
        ? { chickens: d.altV, p05: d.altV, p95: d.altV, p50: d.altV, statistic: 'AIM\u2019s combined value', placeholder: true }
        : { chickens: v[STATS[k]], p05: v.p05, p95: v.p95, p50: v.median, statistic: STATS[k], placeholder: true };
    };
    const apply = (d) => { set(d); paint(); document.dispatchEvent(new Event('assumptions-changed')); };
    /* used by the Story tab: choose the source (sentience: 0 = Rethink Priorities book, 1 = AIM combined) and/or the statistic (0 = mean, 1 = median) from outside */
    window.setChickenPick = (key, o) => {
      const d = defs.find((x) => x.key === key); if (!d || !d.v) return;
      if (o.source != null) window.ASSUMPTIONS.sel[key + 'Source'] = o.source;
      if (o.stat != null) window.ASSUMPTIONS.sel[key] = o.stat;
      apply(d);
    };
    Promise.all([...defs.map((d) => load(d.file)), window.CALC.loadBook(load)]).then((all) => {
      defs.forEach((d, i) => {
        const r = table(all[i]).find((x) => x.animal === 'Chickens');
        d.v = { mean: parseFloat(r[d.cols.mean]), median: parseFloat(r[d.cols.median]), p05: parseFloat(r[d.cols.p05]), p95: parseFloat(r[d.cols.p95]) };
        if (d.alt) d.altV = parseFloat(r[d.alt.col]);
        set(d);
      });
      /* the chicken values of every option, for the Story tab (it picks its own without changing the choices made here) */
      window.CHICKEN_PICK_VALUES = {}; defs.forEach((d) => { window.CHICKEN_PICK_VALUES[d.key] = { rp: d.v, aim: d.altV }; });
      paint(); document.dispatchEvent(new Event('assumptions-changed'));
    }).catch(() => bodies.forEach((b) => b.replaceChildren(h('tr', {}, h('td', { colspan: '4' }, 'The shared tables could not be loaded.')))));
    const box = (id, title, body) => h('div', { class: 'pbox final', id: 'step-' + id }, h('div', { class: 'phead' }, h('span', { class: 'pid' }, id), h('b', {}, title), h('span', { class: 'pnote' }, 'used in stage 6')),
      h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Value', 'For chickens', 'In use', 'Where it comes from'].map((x) => h('th', {}, x)))), body)),
      h('p', { class: 'meta' }, 'The full tables are in ', h('a', { href: '#data-all-species', class: 'xl' }, 'Moral weights'), '. To use another value, go to ', h('a', { href: '#agree', class: 'xl' }, 'Agree to disagree'), '.'));
    root.append(box('C4.1', 'Take the chance of sentience of chickens', bodies[0]));
    root2.append(box('C5.1', 'Take the welfare range of chickens', bodies[1]));
  };
})();
