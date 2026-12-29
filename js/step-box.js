/* THE STEP BOX of the Data tab, the same for every animal (what we do to a file, and why).
   window.stepBox(h, { id, title, what, calc, why, check, limits, extra })
   Each part is one labelled row, so the eye can jump straight to What, Calculation or Why. Leave a part out and its row disappears.
   what / why / check / limits: a text, or a list of texts (drawn as a list).
   calc: lines of [name, calculation, result]; the numbers are passed already written, nothing is computed here.
   extra: anything drawn under the rows (a graph). Looks: "step boxes" at the end of css/site.css. */
window.boxRow = (h, label, ...kids) => h('div', { class: 'brow' }, h('span', { class: 'blabel' }, label), h('div', { class: 'bval' }, ...kids));
window.stepBox = function (h, s) {
  const text = (v) => (Array.isArray(v) ? h('ul', {}, ...v.map((x) => h('li', {}, x))) : h('p', {}, v));
  const row = (label, v) => (v ? window.boxRow(h, label, text(v)) : null);
  return h('div', { class: 'pbox step', id: 'step-' + s.id },
    h('div', { class: 'phead' }, h('span', { class: 'pid' }, s.id), h('b', {}, s.title)),
    row('What', s.what),
    s.calc ? window.boxRow(h, 'Calculation', h('div', { class: 'calc' }, ...s.calc.map(([name, how, res]) => h('div', { class: 'cline' }, h('span', { class: 'cname' }, name), h('span', { class: 'chow' }, how), h('b', { class: 'cres' }, '= ' + res))))) : null,
    row('Why', s.why), row('Check', s.check), row('Limits', s.limits), s.extra || null);
};
