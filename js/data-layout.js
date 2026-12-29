/* THE LAYOUT OF THE DATA PAGES: the answer of each stage on top, then the boxes in a few words. The full text of a file or a step opens when its title is clicked.
   It runs each time the tool has drawn a Data page: js/model.js reads the boxes, js/versions.js lays them out (the short texts are in js/short.js). */
(function () {
  'use strict';
  const { $$, undo, read, draw } = window.NIGHT;
  const panel = document.getElementById('panel-data'), inner = () => $$('.rawcol.wide', panel).find((x) => x.offsetParent), pageId = () => ((location.hash.match(/^#data-(.+?)(--.*)?$/) || [])[1] || 'chickens');
  let busy = false, timer = null, tries = 0;
  const fresh = (r) => $$('.stage', r).some((s) => !$$('.nx', s).length && $$('.card,.pbox', s).length && !s.dataset.empty);
  function apply() {
    const r = inner(); if (!r) return; busy = true; obs.disconnect(); undo(); $$('.nx,.xsum', panel).forEach((e) => e.remove()); panel.dataset.look = 'mix';
    r.classList.toggle('nnarrow', r.clientWidth < 760);
    try { draw('mix', read(pageId(), r)); } catch (e) { console.error('layout', e); } finally { r.classList.add('nready'); }
    $$('.stage', r).forEach((s) => { if (!$$('.nx', s).length) s.dataset.empty = 1; });
    setTimeout(() => { busy = false; obs.observe(panel, { childList: true, subtree: true }); }, 60);
  }
  const later = () => { if (busy) return; clearTimeout(timer); timer = setTimeout(() => { const r = inner(); if (!r) return; if (/Loading\u2026/.test(r.innerText) && tries++ < 25) { later(); return; } tries = 0; if (!r.classList.contains('nready') || fresh(r)) apply(); }, 450); };
  const obs = new MutationObserver(later);
  addEventListener('resize', () => { const r = inner(); if (r) r.classList.toggle('nnarrow', r.clientWidth < 760); });
  addEventListener('hashchange', later); obs.observe(panel, { childList: true, subtree: true }); later();
})();
