/* Results > The big picture > "What could change the answer": how far each doubt moves the main result, one at a time, everything else at our defaults.
   Each bar is worked out live from the SADs of each animal at each pain level (c.species[].levels, no weights). The only typed numbers are the alternatives themselves, with their source next to them. */
(function () {
  'use strict';
  const LOG = Math.log10, MIN = 1, MAX = 3000, x = (v) => (LOG(Math.min(MAX, Math.max(MIN, v))) - LOG(MIN)) / (LOG(MAX) - LOG(MIN)) * 100;
  window.drawSwing = function (c, h) {
    const L = Object.fromEntries(c.species.map((s) => [s.id, s.levels])), W = c.weights, H = c.humans.dalys, dot = (a, w) => a.reduce((t, v, i) => t + v * w[i], 0);
    const C = window.CHOICES, SH = window.SHRIMP, rate = c.conv, D = SH.data.days, LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], mean = LV.map((l) => D[l].mean), toShrimp = (d) => dot(d, W) / dot(mean, W);
    const share = (o) => { const w = o.w || W, k = (id) => (o.k && o.k[id]) || 1; return (dot(L.chickens, w) * k('chickens') + dot(L.shrimp, w) * k('shrimp')) / w[2] / (o.rate || rate) / H * 100; };
    const now = share({});
    /* every end is read from the tool: nothing about the current result is typed */
    const feel = (name, id) => { const b = window.CALC.book[name], x = c.species.find((s) => s.id === id), mid = x.rs; return [{ k: { [id]: b.p5 / mid } }, (b.p5 < 0.01 ? String(Number(b.p5.toPrecision(2))) : window.twoDec(b.p5)) + ' of a person', { k: { [id]: b.p95 / mid } }, window.twoDec(b.p95) + ' of a person']; };
    const draws = Float64Array.from(SH.data.count.draws).sort(), q = (p) => draws[Math.floor(p * draws.length)], big = (n) => window.wordNum(n, 3);
    const days = (p) => Math.round(LV.reduce((t, l) => t + D[l][p], 0)) + ' days';
    const IN = [
      ['How much a shrimp can feel', 'Chance of sentience and welfare range together, Rethink Priorities\u2019 5th to 95th percentile', ...feel('Shrimp', 'shrimp')],
      ['How long a shrimp is in pain', 'Rethink Priorities\u2019 5th to 95th percentile', { lv: 'p5' }, days('p5'), { lv: 'p95' }, days('p95')],
      ['How many shrimp are farmed', 'The range of the simulation', { k: { shrimp: q(0.05) } }, big(SH.data.N * q(0.05)), { k: { shrimp: q(0.95) } }, big(SH.data.N * q(0.95))],
      ['How much a chicken can feel', 'Chance of sentience and welfare range together, Rethink Priorities\u2019 5th to 95th percentile', ...feel('Chickens', 'chickens')]
    ];
    /* each set of pain weights goes with its own SADs per DALY (suggestion 1) */
    const sets = window.ASSUMPTIONS.painWeightOptions.map((o, i) => ({ o, i })).filter((x) => !x.o.own).map(({ o, i }) => ({ w: o.w.map((v) => v / o.w[0]), rate: C.rateWith(i) || rate, name: C.bare(o.name) })).sort((m, n) => share(m) - share(n));
    const OUT = [
      ['How much worse severe pain is than mild pain', 'The weights offered in Agree to disagree, each with its own SADs per DALY', sets[0], sets[0].name, sets[sets.length - 1], sets[sets.length - 1].name],
      ['What a day of disabling pain costs in healthy life', 'Health surveys: severe pain alone, or severe problems everywhere', { rate: 365 / 0.407 }, '0.41 day', { rate: 365 / 1.33 }, '1.33 days (US)'],
      ['Several pains at the same moment', 'Today they add up. Here, they stop at the time lived', { cap: true }, 'never more than the time lived', null, ''],
      ['Whether crowding hurts shrimp at all', 'Rethink Priorities warns that its estimate may be far too high', { dense: true }, 'no pain from crowding', null, '']
    ];
    const hens = () => { const sum = (cap) => window.ANIMALS[0].lives(true, cap).reduce((t, l) => t + dot(l.days, W) * l.n, 0); return sum(true) / sum(false); };
    const real = (o) => { if (!o) return null; if (o.lv) return { k: { shrimp: toShrimp(LV.map((l) => D[l][o.lv])) } }; if (o.cap) return { k: { shrimp: toShrimp(window.CALC.capDays(mean, SH.data.systems.lifeDays)), chickens: hens() } };
      if (o.dense) { const d = mean.slice(); SH.data.threats.filter((t) => t.source === SH.CROWDING).forEach((t) => { d[LV.indexOf(t.level)] -= t.days; }); return { k: { shrimp: toShrimp(d) } }; } return o; };
    const p = (v) => (v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v)).toLocaleString('en') + '%';
    const row = ([name, why, a, ta, b, tb]) => { const lo = a ? share(real(a)) : now, hi = b ? share(real(b)) : now, l = x(lo), r = x(hi);
      return h('div', { class: 'sw-row' }, h('div', { class: 'sw-n' }, h('b', {}, name), h('span', {}, why)),
        h('div', { class: 'sw-t', title: name + ': ' + (a ? p(lo) + ' (' + ta + ')' : '') + (a && b ? ' to ' : '') + (b ? p(hi) + ' (' + tb + ')' : '') }, h('i', { class: 'sw-100', style: 'left:' + x(100) + '%' }), h('i', { class: 'sw-b', style: 'left:' + l + '%;width:' + (r - l) + '%' }), h('i', { class: 'sw-now', style: 'left:' + x(now) + '%' })),
        h('div', { class: 'sw-e' }, a ? h('span', {}, h('b', {}, p(lo)), ' ' + ta) : null, b ? h('span', {}, h('b', {}, p(hi)), ' ' + tb) : null)); };
    const order = (R) => R.map((r) => [r, Math.abs(LOG((r[4] ? share(real(r[4])) : now) / (r[2] ? share(real(r[2])) : now)))]).sort((m, n) => n[1] - m[1]).map((m) => m[0]);
    const ticks = [1, 3, 10, 30, 100, 300, 1000, 3000];
    const axis = h('div', { class: 'sw-row sw-ax', 'aria-hidden': 'true' }, h('div', {}), h('div', { class: 'sw-t' }, ...ticks.map((t) => h('span', { style: 'left:' + x(t) + '%' }, t.toLocaleString('en') + '%'))), h('div', {}));
    const block = (t, s, R) => [h('h4', { class: 'sw-h' }, t), h('p', { class: 'meta' }, s), ...order(R).map(row)];
    return [h('figure', { class: 'swing' }, h('p', { class: 'sw-key' }, 'Suffering of chickens and shrimp, as a share of all human disease. ', h('i', { class: 'k1' }), ' our result, ' + p(now) + ' ', h('i', { class: 'k2' }), ' animals and people weigh the same'),
      axis, ...block('Not in our range', 'Choices we had to fix. The range we give ignores them.', OUT), ...block('Already in our range', 'The simulation varies these.', IN),
      h('figcaption', {}, 'One change at a time, everything else at our defaults. The scale is a log scale: each step is about three times the one before. Not shown, because nobody has measured them: pain with no published data, such as hatcheries and transport, and good moments.'))];
  };
})();
