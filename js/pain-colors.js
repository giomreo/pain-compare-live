/* Colours the four pain level names (annoying, hurtful, disabling, excruciating) wherever they appear in the text of the page,
   in the colour codes of the Welfare Footprint Institute. It runs after every redraw and skips charts, links, buttons, menus and names already coloured. */
(function () {
  'use strict';
  const RE = /\b(annoying|hurtful|disabling|excruciating)\b/gi;
  const IDX = { annoying: 1, hurtful: 2, disabling: 3, excruciating: 4 };
  const SKIP = 'svg, script, style, a, button, select, option, textarea, input, code, pre, summary, title, .pi, .pl';
  function paint(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (RE.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(SKIP))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    RE.lastIndex = 0;
    const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach((t) => {
      RE.lastIndex = 0;
      const frag = document.createDocumentFragment(); let last = 0, m; const s = t.nodeValue;
      while ((m = RE.exec(s))) {
        frag.append(s.slice(last, m.index));
        const sp = document.createElement('span'); sp.className = 'pl pl-' + IDX[m[1].toLowerCase()]; sp.textContent = m[1]; frag.append(sp);
        last = m.index + m[1].length;
      }
      frag.append(s.slice(last)); t.replaceWith(frag);
    });
  }
  let queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; paint(document.querySelector('main') || document.body); }); }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  schedule();
})();
