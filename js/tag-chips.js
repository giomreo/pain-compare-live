/* Draws the file tags and status labels as the same small chips used on the file boxes of the Data tab, wherever their exact names appear in the text of the page:
   Peer-reviewed, Official statistics, Official report, White paper, Experimental (kind tags) and Published data, Exported sheet, Extract, Processed, Assumptions (status labels).
   Like pain-colors.js it runs after every redraw and skips charts, links, buttons, menus, raw tables and chips that already exist. */
(function () {
  'use strict';
  const RE = /\b(Peer-reviewed|Official statistics|Official reports?|White papers?|Experimental|Published data|Exported sheet|Extract|Processed|Assumptions)\b/g;
  const CLS = {
    'peer-reviewed': 'kindtag kt-peer', 'official statistics': 'kindtag kt-official', 'official report': 'kindtag kt-report', 'official reports': 'kindtag kt-report', 'white paper': 'kindtag kt-research', 'white papers': 'kindtag kt-research', 'experimental': 'kindtag kt-own',
    'published data': 'real', 'exported sheet': 'real', 'extract': 'real', 'processed': 'derived', 'assumptions': 'low'
  };
  const SKIP = 'svg, script, style, a, button, select, option, textarea, input, code, pre, summary, title, h1, h2, h3, .chip, .chips, .skey, .viewer, .pi, .pl';
  function paint(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => { RE.lastIndex = 0; return (RE.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(SKIP))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }
    });
    const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach((t) => {
      RE.lastIndex = 0;
      const frag = document.createDocumentFragment(); let last = 0, m; const s = t.nodeValue;
      while ((m = RE.exec(s))) {
        frag.append(s.slice(last, m.index));
        const sp = document.createElement('span'); sp.className = 'chip inl ' + CLS[m[1].toLowerCase()]; sp.textContent = m[1]; frag.append(sp);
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
