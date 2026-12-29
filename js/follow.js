/* Suggestion 24: How it works > Follow a number. Start from a result and open each multiplication down to the lines of the original files.
   Everything is worked out here from the same calculation as the rest of the site, so it cannot drift from it. Main estimates only: ranges are not covered. */
(function () {
  'use strict';
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => { if (v != null) e.setAttribute(k, v); }); e.append(...kids.flat().filter((x) => x != null)); return e; };
  const sum = (a) => a.reduce((x, y) => x + y, 0), dot = (a, b) => sum(a.map((x, i) => x * b[i])), LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
  const num = (x) => (x === 0 ? '0' : Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en') : String(Number(x.toPrecision(4))));
  const WFI = (animal) => 'data/wfi/' + (/laying/i.test(animal) ? 'laying-hens' : /slaughter/i.test(animal) ? 'broiler-stunning' : 'broiler-farm') + '-time-in-pain.csv';
  const fileLink = (path) => h('a', { href: path, class: 'xl', target: '_blank', rel: 'noopener' }, path);
  const to = (hash, text) => h('a', { href: hash, class: 'xl' }, text);

  /* one value: its name, the number, how it is made; it opens when there is something underneath */
  function node(table, depth, name, value, unit, how, kids, file) {
    table.push([depth, name, value, unit, how || '', file || '']);
    const line = [h('span', { class: 'fn' }, name), h('b', {}, typeof value === 'number' ? num(value) : value), h('span', { class: 'fu' }, unit)];
    const note = how || file ? h('p', { class: 'meta' }, how || '', file ? [' File: ', fileLink(file)] : null) : null;
    if (!kids) return h('div', { class: 'fleaf' }, h('div', { class: 'fline' }, line), note);
    const d = h('details', { class: 'fnode' }, h('summary', {}, h('span', { class: 'fline' }, line)), note);
    if (typeof kids === 'function') { let done = false; d.addEventListener('toggle', () => { if (d.open && !done) { done = true; kids(d); } }); } else d.append(...kids);
    return d;
  }
  /* the lines of a file that pass the test, shown as they are, with their line number */
  function lines(box, path, keep) {
    const note = h('p', { class: 'meta' }, 'Reading the file\u2026'); box.append(note);
    window.DATA_LOAD(path).then((rows) => {
      const head = rows[0], found = rows.map((r, i) => [i + 1, r]).slice(1).filter(([, r]) => keep((k) => r[head.indexOf(k)]));
      if (!found.length) { note.textContent = 'No single line carries this value: see the steps in the Data tab, and the file above.'; return; }
      note.replaceWith(h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Line'), head.map((x) => h('th', {}, x)))), h('tbody', {}, found.map(([i, r]) => h('tr', {}, h('td', { class: 'n' }, String(i)), r.map((x) => h('td', {}, x))))))));
    }, () => { note.textContent = 'The file did not load.'; });
  }

  /* the same spelling fixes and renamings as the steps C1.1 to C1.5 of the chickens page, to find a source's lines in the raw file */
  function fits(v, scen, level, source) {
    let sc = String(v('Scenario')).replace('Electrial', 'Electrical'); if (sc === 'Waterbath: low carcass damage') sc = 'Electrical ' + sc;
    const moved = / \(depopulation and transport\)$/.test(source), name = source.replace(/ \(depopulation and transport\)$/, ''), c = String(v('Challenge')).trim();
    const same = c === name || (name === 'Hunger of their mothers' && c === 'Hunger') || (name === 'Peritonitis of their mothers' && /Peritonitis$/.test(c));
    return sc.trim() === scen && v('Intensity') === level && same && (!/farm|slaughter/i.test(v('Animal / Study')) || moved === /Transport/.test(v('Category of Challenge')));
  }
  function draw(root) {
    const D = window.DEFAULT_RESULTS && window.DEFAULT_RESULTS(), SH = window.SHRIMP; if (!D || !SH || !SH.ready) return false;
    const T = [], N = (...a) => node(T, ...a), W = D.weights, rate = D.conv, [ch, sp] = D.species, animals = ch.dalys + sp.dalys, people = D.humans.dalys, share = animals / people * 100;
    const weights = () => N(3, 'Pain weights (annoying, hurtful, disabling, excruciating)', W.map(num).join(' : '), 'per day', 'The average of seven studies, our default. The excruciating value is projected.', null, 'data/aim/pain-level-weights.csv');
    const conv = () => N(2, 'SADs counted as one DALY', rate, 'disabling-pain days', 'From the seven studies behind the pain weights.', null, 'data/own/sads-per-daly-conversion.csv');
    const moral = (s, who) => [N(3, 'Chance of sentience, ' + who, s.sentience, '0 to 1', 'Rethink Priorities, mean.', null, who === 'shrimp' ? 'data/aim/sentience-estimates-by-animal.csv' : 'data/rp/probability-of-sentience-2024.csv'), N(3, 'Welfare range, ' + who, s.welfare, 'human = 1', 'Rethink Priorities, mean.', null, who === 'shrimp' ? 'data/own/welfare-range-by-animal.csv' : 'data/rp/welfare-range-2024.csv')];
    const toDaly = (s) => 'SADs \u00f7 ' + num(W[2]) + ' (to days of disabling pain) \u00f7 ' + rate + ' = ' + num(s.dalys) + ' DALYs';

    const hens = ch.rows.filter((r) => r.n).map((r) => N(3, r.g + ', ' + r.s, r.total, 'SADs a year', num(r.n) + ' animals \u00d7 ' + num(r.weighted) + ' weighted days \u00d7 ' + num(ch.sentience) + ' \u00d7 ' + num(ch.welfare), [
      N(4, 'Animals a year', r.n, 'animals', 'FAO counts, shared between the ways of keeping them.', [h('p', {}, to('#data-chickens--count', 'See how this number is built'))]),
      N(4, 'Weighted days in one life', r.weighted, 'days of annoying pain', LV.map((l, i) => num(r.d[i]) + ' \u00d7 ' + num(W[i])).join(' + '), LV.map((l, i) => N(5, l + ' pain in one life', r.d[i], 'days', 'The sum of its sources, after the corrections of the Data tab.', (box) => {
        const src = window.PAIN_SOURCES.filter((q) => q.animal === r.animal && q.scenario === r.scen && q.level === l && q.days > 0).sort((a, b) => b.days - a.days);
        box.append(...src.map((q) => N(6, q.source, q.days, 'days', '', (inner) => lines(inner, WFI(r.animal), (v) => fits(v, r.scen, l, q.source)), WFI(r.animal))));
      })))
    ]));
    const shrimpDays = LV.map((l, i) => N(4, l + ' pain in one life', SH.data.days[l].mean, 'days', 'The sum of the threats of this level, in hours, \u00f7 24.', (box) => lines(box, 'data/rp-shrimp/all-welfare-threats.csv', (v) => String(v('row')).split('_')[0] === l), 'data/rp-shrimp/all-welfare-threats.csv'));
    const sd = LV.map((l) => SH.data.days[l].mean), sw = dot(sd, W);

    const top = N(0, 'Animals, as a share of all human disease and injury', num(share) + '%', '', num(animals) + ' \u00f7 ' + num(people) + ' \u00d7 100', [
      N(1, 'Chickens and shrimp', animals, 'DALYs a year', num(ch.dalys) + ' + ' + num(sp.dalys), [
        N(2, 'Chickens', ch.dalys, 'DALYs a year', toDaly({ dalys: ch.dalys }), [
          N(3, 'Chickens', ch.total, 'SADs a year', 'The sum of every way of keeping them, and of slaughter.', hens), ...moral(ch, 'chickens')]),
        N(2, 'Shrimp', sp.dalys, 'DALYs a year', toDaly({ dalys: sp.dalys }), [
          N(3, 'Shrimp', sp.total, 'SADs a year', num(SH.data.N) + ' shrimp \u00d7 ' + num(sw) + ' weighted days \u00d7 ' + num(sp.sentience) + ' \u00d7 ' + num(sp.welfare), [
            N(4, 'Farmed shrimp a year', SH.data.N, 'animals', 'FAO tonnes and Rethink Priorities\u2019 weights.', [h('p', {}, to('#data-shrimp', 'See how this number is built'))]),
            N(4, 'Weighted days in one life', sw, 'days of annoying pain', sd.map((d, i) => num(d) + ' \u00d7 ' + num(W[i])).join(' + '), shrimpDays)]),
          ...moral(sp, 'shrimp')]),
        weights(), conv()]),
      N(1, 'People, all causes', people, 'DALYs a year', 'Global Burden of Disease 2023.', (box) => lines(box, 'data/ihme/gbd-2023-global-dalys.csv', (v) => v('cause') === 'All causes'), 'data/ihme/gbd-2023-global-dalys.csv')
    ]);
    top.open = true;
    const csv = () => { const q = (x) => '"' + String(x).replace(/"/g, '""') + '"'; const a = h('a', { href: URL.createObjectURL(new Blob([['level,name,value,unit,how,file', ...T.map((r) => r.map(q).join(','))].join('\n')], { type: 'text/csv' })), download: 'pain-compare-values.csv' }); document.body.append(a); a.click(); a.remove(); };
    const b = h('button', { type: 'button', class: 'btn' }, 'Download these values as a table'); b.addEventListener('click', csv);
    root.replaceChildren(h('div', { class: 'ftree' }, top), h('p', { class: 'meta' }, 'The table holds the values shown so far: open a line to add what is under it. Numbers are rounded for reading only.'), b);
    return true;
  }
  window.EXPLAINERS.push({ id: 'follow', label: 'Follow a number', html: '<p class="lead">Open a result and follow it down, one multiplication at a time, to the lines of the original files. These are the main estimates, with our method. Ranges are not covered here.</p><div class="followpage"></div>' });
  const look = () => { const b = document.querySelector('.followpage:not([data-on])'); if (!b) return; b.dataset.on = '1'; b.textContent = 'Working out the numbers from the raw files\u2026'; (function again() { if (!b.isConnected) return; if (window.DEFAULT_START && window.DATA_LOAD) window.DEFAULT_START(window.DATA_LOAD); if (!draw(b)) setTimeout(again, 400); })(); };
  new MutationObserver(look).observe(document.documentElement, { childList: true, subtree: true }); look();
})();
