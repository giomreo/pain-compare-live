/* Shared page furniture, added on top of what the other files draw. It never changes a number or a word:
   1. the title band (page title, summary, pages of the tab);
   2. long tables are shown a page at a time instead of in a box that scrolls;
   3. a table too wide for its space turns each row into a small list, so nothing scrolls sideways. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const main = document.querySelector('main');
  ['subtabs', 'res-subtabs'].forEach((id) => { const n = $(id); if (n) $('bandsubs').append(n); });

  /* ---------- title band ---------- */
  const shown = (e) => !e.closest('[hidden]');
  function band() {
    const tab = document.body.dataset.tab, box = $('band');
    box.hidden = !tab || ['data', 'story', 'dashboard', 'botec'].includes(tab);
    $('bandhero').hidden = !(tab === 'results' && !$('res-big').hidden);
    $('subtabs').hidden = tab !== 'explainers'; $('res-subtabs').hidden = tab !== 'results';
    main.querySelectorAll('.in-band').forEach((e) => e.classList.remove('in-band'));
    if (box.hidden) return;
    const panel = $('panel-' + tab); let title = '', leads = [];
    if (tab === 'explainers') title = 'How it works';   // here each page opens with its own title and definition, under the list of pages
    else {
      const h2 = [...panel.querySelectorAll('h2')].find((e) => shown(e) && !e.closest('.os-stage'));
      if (h2) {
        title = h2.textContent; h2.classList.add('in-band');
        let n = h2.nextElementSibling;
        while (n && n.matches('p.lead, p.os-dek') && !n.querySelector('button, input, select')) { leads.push(n); n = n.nextElementSibling; }
      } else title = (document.querySelector('#tabs button.on') || {}).textContent || '';
    }
    if ($('bandtitle').textContent !== title) $('bandtitle').textContent = title;
    const html = leads.map((p) => '<p>' + p.innerHTML + '</p>').join('');
    if ($('bandlead').dataset.html !== html) { $('bandlead').innerHTML = html; $('bandlead').dataset.html = html; }
    leads.forEach((p) => p.classList.add('in-band'));
  }

  /* ---------- tables: pages of rows, and stacking when too wide ---------- */
  const PAGE = 20;
  const sizes = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
  function fit(wrap) {
    const t = wrap.querySelector(':scope > table'); if (!t || !wrap.clientWidth) return;
    if (wrap.dataset.w === String(wrap.clientWidth)) return;
    wrap.dataset.w = wrap.clientWidth; wrap.classList.remove('stack', 'tight');
        /* five or more columns in a narrow space stack too: they would fit only by breaking words apart */
    const cols = t.querySelectorAll('thead tr:last-child th').length;
    if (!(wrap.clientWidth < 560 && (cols >= 5 || wrap.classList.contains('btw')))) {
      if (t.scrollWidth <= wrap.clientWidth + 1) return;
      wrap.classList.add('tight');
      if (t.scrollWidth <= wrap.clientWidth + 1) return;
    }
    const heads = [...t.querySelectorAll('thead tr:last-child th')].map((x) => x.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => td.setAttribute('data-label', td.colSpan > 1 ? '' : heads[i] || '')));
    wrap.classList.add('stack');
  }
  function paginate(wrap) {
    const body = wrap.querySelector(':scope > table > tbody'); if (!body) return;
    const rows = [...body.rows], key = rows.length + '|' + (rows[0] ? rows[0].textContent : '') + '|' + (rows.length ? rows[rows.length - 1].textContent : '');
    if (wrap.dataset.key === key) return;
    wrap.dataset.key = key; delete wrap.dataset.w;
    let pager = wrap.nextElementSibling && wrap.nextElementSibling.classList.contains('pager') ? wrap.nextElementSibling : null;
    if (pager) pager.remove();
    rows.forEach((r) => { r.hidden = false; });
    if (rows.length <= PAGE + 5) { fit(wrap); return; }
    let at = 0, all = false;
    const btn = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = txt; b.onclick = fn; return b; };
    const say = document.createElement('span');
    const prev = btn('Previous', () => { at--; draw(); }), next = btn('Next', () => { at++; draw(); }), every = btn('', () => { all = !all; at = 0; draw(); });
    pager = document.createElement('div'); pager.className = 'pager'; pager.append(prev, next, say, every);
    function draw() {
      const last = Math.ceil(rows.length / PAGE) - 1; at = Math.max(0, Math.min(last, at));
      rows.forEach((r, i) => { r.hidden = !all && (i < at * PAGE || i >= (at + 1) * PAGE); });
      say.textContent = all ? 'All ' + rows.length + ' rows' : 'Rows ' + (at * PAGE + 1) + ' to ' + Math.min(rows.length, (at + 1) * PAGE) + ' of ' + rows.length;
      prev.disabled = all || at === 0; next.disabled = all || at === last; every.textContent = all ? 'Show ' + PAGE + ' at a time' : 'Show all';
    }
    draw(); wrap.after(pager);
  }
  function tables() {
    main.querySelectorAll('.table-wrap, .btw').forEach((w) => { if (!w.dataset.seen) { w.dataset.seen = '1'; sizes.observe(w); } if (w.classList.contains('table-wrap')) paginate(w); else if (w.querySelector('tbody td:not([data-label])')) delete w.dataset.w; fit(w); });
  }

  let due = false;
  const later = () => { if (!due) { due = true; setTimeout(() => { due = false; band(); tables(); }, 0); } };
  new MutationObserver(later).observe(main, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  new MutationObserver(later).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  window.addEventListener('hashchange', later);
  band(); tables();
})();
