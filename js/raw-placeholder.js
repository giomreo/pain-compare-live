/* Moral weights > Sentience and Welfare range: a placeholder for chickens only (Rethink Priorities book values).
   The statistic (mean or median) is switchable; the chosen value goes to window.ASSUMPTIONS for the future dashboard. */
(function () {
  window.drawPlaceholder = function (S, root, cfg) {
    const { h, load, fileCard, rawFile } = S;
    const f = rawFile(cfg.path);
    const conn = () => h('div', { class: 'conn' });
    const out = h('div', {}, h('p', { class: 'meta' }, 'Loading\u2026'));
    root.append(fileCard(f), conn(), out);
    load(f.path).then((rows) => {
      const V = {}; rows.slice(1).forEach((r) => { V[r[0]] = parseFloat(r[1]); });
      const STATS = ['mean', 'median'];
      window.ASSUMPTIONS = window.ASSUMPTIONS || {};
      const val = h('td', { class: 'num' }), lo = h('td', { class: 'num' }), hi = h('td', { class: 'num' });
      window.ASSUMPTIONS.sel = window.ASSUMPTIONS.sel || {};
      const draw = (k) => {
        val.textContent = String(V[STATS[k]]); lo.textContent = String(V['5th percentile']); hi.textContent = String(V['95th percentile']);
        window.ASSUMPTIONS[cfg.key] = { chickens: V[STATS[k]], p05: V['5th percentile'], p95: V['95th percentile'], p50: V.median, statistic: STATS[k], placeholder: true };
        window.ASSUMPTIONS.sel[cfg.key] = k;
        document.dispatchEvent(new Event('assumptions-changed'));
      };
      const sel = h('select', { class: 'switch', 'aria-label': 'Statistic', onchange: (e) => draw(+e.target.value) }, STATS.map((s, i) => h('option', { value: String(i) }, s + (i === 0 ? ' (our default)' : ''))));
      const k0 = window.ASSUMPTIONS.sel[cfg.key] || 0; sel.value = String(k0);
      draw(k0);
      out.replaceChildren(h('div', { class: 'pbox final' },
        h('div', { class: 'phead' }, h('b', {}, cfg.title), h('span', { class: 'chip real' }, 'placeholder')),
        h('div', { class: 'switchrow' }, h('label', { class: 'switchlab' }, 'Statistic: ', sel)),
        h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Animal', 'Value used', '5th percentile', '95th percentile'].map((x) => h('th', {}, x)))),
          h('tbody', {}, h('tr', {}, h('td', {}, 'Chickens'), val, lo, hi)))),
        h('p', { class: 'meta' }, cfg.note)));
    }).catch(() => out.replaceChildren(h('p', { class: 'warn' }, 'The file could not be loaded.')));
  };
})();
