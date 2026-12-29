/* When a data file cannot be loaded, say so at the top of the page, name the file, and offer to try again.
   Without this, parts of the page wait for ever ("Working out the findings...") and nothing says why. */
(function () {
  'use strict';
  const failed = new Set(); let box = null;
  function paint() {
    if (!box) {
      box = document.createElement('div'); box.id = 'file-notice'; box.setAttribute('role', 'alert');
      box.style.cssText = 'position:sticky;top:0;z-index:100;background:#fff4e0;color:#3a2800;border-bottom:2px solid #c77d00;padding:10px 16px;font:14px/1.45 "Instrument Sans",system-ui,sans-serif;display:flex;gap:14px;align-items:center;flex-wrap:wrap';
      document.body.prepend(box);
    }
    const names = [...failed].map((p) => p.replace(/^data\//, ''));
    const text = document.createElement('span');
    text.textContent = (names.length === 1 ? 'One data file did not load' : names.length + ' data files did not load') + ': ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ' and ' + (names.length - 3) + ' more' : '') + '. Some numbers on this page are missing until it does.';
    const again = document.createElement('button'); again.type = 'button'; again.textContent = 'Try again'; again.onclick = () => location.reload();
    again.style.cssText = 'font:inherit;font-weight:600;padding:4px 14px;border-radius:6px;border:1px solid #c77d00;background:#fff;color:#3a2800;cursor:pointer';
    box.replaceChildren(text, again);
    document.querySelectorAll('.os-note').forEach((n) => { if (/^Working out/.test(n.textContent)) n.textContent = 'The findings cannot be worked out: a data file is missing (see the top of the page).'; });
  }
  document.addEventListener('file-failed', (e) => { failed.add(e.detail.path); setTimeout(paint, 300); });
})();

/* the same note at the top of every page whose DALY results follow the reader's choices, while Rethink Priorities' pain weights are chosen (The big picture keeps our defaults) */
(function () {
  'use strict';
  let box = null;
  function paint() {
    const C = window.CHOICES, o = C && ((window.ASSUMPTIONS || {}).painWeightOptions || [])[C.state.weights], tab = document.body.dataset.tab;
    const show = !!(o && o.rp && !['custom', 'survey', 'full', 'equal'].includes(C.state.rate) && (['agree', 'dashboard', 'data', 'botec'].includes(tab) || location.hash.startsWith('#results-life')));
    const main = document.querySelector('main'); if (!main || (!box && !show)) return;
    if (!box) { box = document.createElement('p'); box.id = 'rp-note'; box.style.cssText = 'margin:0;padding:8px 16px;font-size:14px;border-bottom:1px solid var(--line);background:var(--panel-2);color:var(--ink)'; box.textContent = window.RP_NOTE; main.prepend(box); }
    box.hidden = !show;
  }
  ['choices-changed', 'assumptions-changed', 'page-shown'].forEach((n) => document.addEventListener(n, () => setTimeout(paint)));
})();
