/* Contents list beside the long pages (the article, each Explainer, Credits): built from the page's own headings, the one you are reading lights up.
   It adds navigation only; no text or number on the page is changed. */
(function () {
  'use strict';
  const PAGES = [['.os-article', '.os-sec > h3'], ['#explainer-body', ':scope > h3'], ['#log-body', ':scope > h3']];
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lists = [];
  function build(box, sel) {
    const heads = [...box.querySelectorAll(sel)], old = box.querySelector(':scope > .toc');
    const key = heads.map((x) => x.textContent).join('|');
    if (old && old.dataset.key === key) return;
    if (old) old.remove();
    box.classList.toggle('has-toc', heads.length > 1);
    if (heads.length < 2) return;
    const nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', 'On this page'); nav.dataset.key = key;
    heads.forEach((head) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = head.textContent; b.onclick = () => head.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); nav.append(b); });
    box.prepend(nav);
    lists.push({ nav, heads }); light();
  }
  function light() {
    for (let i = lists.length - 1; i >= 0; i--) {
      const { nav, heads } = lists[i]; if (!nav.isConnected) { lists.splice(i, 1); continue; }
      let cur = 0; heads.forEach((x, k) => { if (x.getBoundingClientRect().top <= window.innerHeight * 0.4) cur = k; });
      [...nav.children].forEach((b, k) => b.classList.toggle('on', k === cur));
    }
  }
  function all() {
    PAGES.forEach(([p, sel]) => { const box = document.querySelector(p); if (box && box.childElementCount) build(box, sel); });
    const bar = document.getElementById('topbar'); if (bar) document.documentElement.style.setProperty('--tb', bar.offsetHeight + 'px');
  }
  let due = false;
  const later = () => { if (!due) { due = true; setTimeout(() => { due = false; all(); }, 30); } };
  new MutationObserver(later).observe(document.querySelector('main'), { childList: true, subtree: true });
  window.addEventListener('resize', later);
  window.addEventListener('scroll', light, { passive: true });
  all();
})();
