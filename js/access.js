/* Suggestion 26: graphs can be read without a mouse and without seeing them. Bars keep the Welfare Footprint Institute's colours.
   1. each mark with a box of numbers can be reached with Tab; the box opens on focus, Enter does what a click does.
   2. "View as table" under each graph of the Dashboard.
   3. screen readers are told when the headline share changes. */
(function () {
  'use strict';
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => { if (v != null) e.setAttribute(k, v); }); e.append(...kids.flat().filter((x) => x != null)); return e; };
  const lines = (t) => String(t).split('\n').map((x) => x.trim()).filter(Boolean);

  /* 1. keyboard */
  const reach = (root) => root.querySelectorAll('[data-tip]:not([tabindex])').forEach((e) => { e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', lines(e.dataset.tip).join(', ')); if (!e.matches('button, a')) e.setAttribute('role', e.classList.contains('hit') || e.classList.contains('land') ? 'button' : 'img'); });
  const at = (e, type) => { const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); };
  document.addEventListener('focusin', (e) => { if (e.target.matches && e.target.matches('[data-tip]')) setTimeout(() => at(e.target, 'pointermove'), 30); });
  document.addEventListener('focusout', (e) => { if (e.target.matches && e.target.matches('[data-tip]')) { const tip = document.querySelector('.dx-tip'); if (tip) tip.hidden = true; } });
  document.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[data-tip]:not(button):not(a)')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* 2. tables, made from what the graph itself holds: one row for each box of numbers */
  function table(rows) {
    const wide = Math.max(...rows.map((r) => r.length));
    return h('table', {}, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Name'), h('th', { scope: 'col', colspan: String(Math.max(1, wide - 1)) }, 'Values'))), h('tbody', {}, rows.map((r) => h('tr', {}, h('th', { scope: 'row' }, r[0]), r.slice(1).map((x) => h('td', {}, x)), Array.from({ length: wide - r.length }, () => h('td', {}))))));
  }
  function button(after, rows) {
    const b = h('button', { type: 'button', class: 'btn dx-mini astable', 'aria-expanded': 'false' }, 'View as table'), box = h('div', { class: 'table-wrap astable-box', hidden: '' });
    b.addEventListener('click', () => { const open = box.hidden; if (open) box.replaceChildren(table(rows())); box.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Hide the table' : 'View as table'; });
    after.after(b, box); return b;
  }
  const marks = (root) => { const seen = new Set(); return [...root.querySelectorAll('[data-tip]')].map((e) => e.dataset.tip).filter((t) => !seen.has(t) && seen.add(t)).map(lines); };
  function tables() {
    document.querySelectorAll('.dx-card').forEach((card) => { const body = card.lastElementChild && card.querySelector('[data-tip]') ? card : null; let b = card.querySelector(':scope > .astable');
      if (!b && body && !card.querySelector('table:not(.astable-box table)')) button(card.lastElementChild, () => marks(card)); else if (b && !card.querySelector('[data-tip]')) { b.nextElementSibling.remove(); b.remove(); } });
  }

  /* 3. the changed result, said aloud */
  const live = h('div', { class: 'dx-sr', role: 'status', 'aria-live': 'polite' }); let said = '';
  function announce() {
    const box = [...document.querySelectorAll('.dx-strip > div')].find((d) => /^Share of human disease/.test(d.textContent)), v = box && box.querySelector('b') && box.querySelector('b').textContent;
    if (v && box.offsetParent && v !== said) { if (said) live.textContent = 'Share of human disease and injury now ' + v; said = v; }
  }
  let due = false; const later = () => { if (due) return; due = true; setTimeout(() => { due = false; reach(document); tables(); announce(); }, 300); };
  document.body.append(live);
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); later();
})();
