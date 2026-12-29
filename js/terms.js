/* Suggestion 18: key words get a light dotted underline the first time they appear on a page; a small card (hover, tap or keyboard) gives the meaning and the page that explains it.
   To add a word: one entry in TERMS (re: how it is written on the page). The four pain levels are the coloured words made by js/pain-colors.js. */
(function () {
  'use strict';
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => { if (v == null) return; if (k === 'onclick') e.addEventListener('click', v); else e.setAttribute(k, v); }); e.append(...kids.filter((x) => x != null)); return e; };
  const TERMS = [
    { id: 'sad', t: 'SAD, suffering-adjusted day', re: 'SADs?(?! per DALY)|[Ss]uffering-[Aa]djusted [Dd]ays?', d: 'One day of pain, adjusted for how bad the pain is and for how much the animal\u2019s pain may count next to a human\u2019s. The unit used here for animals.', to: 'explainers-sads' },
    { id: 'daly', t: 'DALY, disability-adjusted life year', re: 'DALYs?', d: 'One year of healthy life lost, to an early death or to living with an illness or injury. The unit public health uses for people.', to: 'explainers-daly' },
    { id: 'time', t: 'Time in pain', re: '[Tt]ime in pain', d: 'How long an animal is in pain over its life, at each of four levels, from annoying to excruciating.', to: 'explainers-time-in-pain' },
    { id: 'pw', t: 'Pain weights', re: '[Pp]ain weights?', d: 'How much a day at one level of pain counts, compared with a day at the mildest level.', to: 'explainers-pain-weights' },
    { id: 'mw', t: 'Moral weight', re: '[Mm]oral weights?', d: 'How much an animal\u2019s pain counts here next to the same pain in a human: its chance of sentience times its welfare range.', to: 'explainers-moral-weight' },
    { id: 'sent', t: 'Chance of sentience', re: '[Cc]hance of sentience|[Ss]entience', d: 'How likely it is that an animal feels anything at all, from 0 (certainly not) to 1 (certainly). A judgement informed by studies, not a measurement.', to: 'explainers-moral-weight' },
    { id: 'wr', t: 'Welfare range', re: '[Ww]elfare ranges?', d: 'How strongly an animal can feel, if it feels at all, compared with a human (human = 1).', to: 'explainers-moral-weight' },
    { id: 'rate', t: 'SADs per DALY', re: 'SADs per DALY', d: 'How many SADs count as one DALY. Our default, 496, comes from the same seven studies as our pain weights.', to: 'explainers-compared' },
    { id: 'sim', t: 'Simulation', re: '10,000 simulations|[Ss]imulations?', d: 'We run the whole calculation 10,000 times, each time drawing the uncertain inputs from their published ranges. It shows how far the result could move. The pain weights and the number of SADs per DALY stay fixed.', to: 'data-chickens--total' },
    { id: 'perc', t: '5th to 95th percentile', re: '5th to 95th percentile', d: 'The middle 90% of the simulated results: 5 in 100 fall below this range and 5 in 100 above it.', to: null },
    { id: 'main', t: 'Main estimate', re: '[Mm]ain estimates?', d: 'The result when each uncertain input is set to its average. It can sit well above the middle simulation, because a few very large outcomes pull averages up.', to: null },
    { id: 'stand', t: 'Stand-in', re: '[Ss]tand-ins?', d: 'A value borrowed from a similar animal, because nobody has published one for this animal.', to: null }
  ];
  const LEVELS = [['Annoying', 'A discomfort the animal notices but can mostly ignore. It still eats, plays and mixes with others.'], ['Hurtful', 'It clouds attention and lowers motivation. Basic tasks such as eating still happen.'], ['Disabling', 'It takes over. Most behaviour stops and the distress is constant.'], ['Excruciating', 'Pain that is not normally tolerated. It can drive desperate behaviour, even at a risk to the body.']];
  const RE = new RegExp('(?<![\\w-])(' + TERMS.map((x) => '(?:' + x.re + ')').join('|') + ')(?![\\w-])', 'g');
  const which = (s) => TERMS.find((x) => new RegExp('^(?:' + x.re + ')$').test(s));
  const SKIP = 'svg, script, style, a, button, select, option, input, textarea, code, pre, summary, th, h1, h2, h3, h4, .chip, .bk, .baxis, .term, .os-stage, #panel-botec, .toc, .noterm, .tcard, .dx-side, [lang="fr"]';
  const shown = (e) => e.getClientRects().length > 0;
  const has = (id) => [...document.querySelectorAll('.term[data-t="' + id + '"]')].some(shown);
  function mark(root) {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { RE.lastIndex = 0; return RE.test(n.nodeValue) && n.parentElement && !n.parentElement.closest(SKIP) && shown(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
    const done = new Set(TERMS.filter((x) => has(x.id)).map((x) => x.id));
    nodes.forEach((t) => {
      const s = t.nodeValue, frag = document.createDocumentFragment(); let last = 0, m, hit = false; RE.lastIndex = 0;
      while ((m = RE.exec(s))) { const x = which(m[1]); if (!x || done.has(x.id)) continue; done.add(x.id);
        frag.append(s.slice(last, m.index), h('span', { role: 'button', tabindex: '0', class: 'term', 'data-t': x.id, 'aria-haspopup': 'dialog' }, m[1])); last = m.index + m[1].length; hit = true; }
      if (hit) { frag.append(s.slice(last)); t.replaceWith(frag); }
    });
    LEVELS.forEach((L, i) => { if (has('pl' + i)) return; const e = [...root.querySelectorAll('.pl-' + (i + 1))].find((x) => shown(x) && !x.closest(SKIP)); if (e) { e.classList.add('term'); e.dataset.t = 'pl' + i; e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); } });
  }
  let card = null, from = null;
  const close = (back) => { if (!card) return; card.remove(); card = null; if (back && from) from.focus(); from = null; };
  function open(e, title, text, to, hover) {
    close(); from = e;
    card = h('div', { class: 'tcard', role: 'dialog', 'aria-label': title }, h('b', {}, title), h('p', { class: 'noterm' }, text), to ? h('a', { href: '#' + to, class: 'xl', onclick: () => close() }, 'Read more') : null, h('button', { type: 'button', class: 'tx', 'aria-label': 'Close', onclick: () => close(true) }, '\u00d7'));
    document.body.append(card);
    const r = e.getClientRects()[0] || e.getBoundingClientRect(), W = card.offsetWidth, H = card.offsetHeight, x = Math.max(12, Math.min(window.innerWidth - W - 12, r.left)), below = r.bottom + 8 + H < window.innerHeight - 50;
    card.style.left = x + 'px'; card.style.top = (below ? r.bottom + 8 : Math.max(8, r.top - H - 8)) + 'px'; if (!hover) card.querySelector('.tx').focus({ preventScroll: true });
    byHover = !!hover; card.addEventListener('mouseenter', () => clearTimeout(wait)); card.addEventListener('mouseleave', leave);
  }
  let byHover = false, wait = 0;
  const show = (t, hover) => { const x = TERMS.find((y) => y.id === t.dataset.t), L = x ? null : LEVELS[+t.dataset.t.slice(2)]; open(t, x ? x.t : L[0] + ' pain', x ? x.d : L[1], x ? x.to : 'explainers-time-in-pain', hover); };
  const term = (e) => e.target.closest && e.target.closest('.term');
  const leave = () => { clearTimeout(wait); if (byHover) wait = setTimeout(() => close(), 250); };
  const hit = (e) => { const t = term(e); if (!t) return false; if (from === t && !byHover) { close(true); return true; } show(t); return true; };
  document.addEventListener('mouseover', (e) => { const t = term(e); if (!t || t === from || (card && !byHover)) return; clearTimeout(wait); wait = setTimeout(() => show(t, true), 200); });
  document.addEventListener('mouseout', (e) => { if (term(e)) leave(); });
  document.addEventListener('click', (e) => { clearTimeout(wait); if (!hit(e) && card && !card.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.term')) { e.preventDefault(); hit(e); } });
  window.addEventListener('scroll', () => close(), { passive: true }); window.addEventListener('hashchange', () => { close(); later(); });
  /* the pages are drawn late and redrawn: look again after each change; only what is on screen is marked */
  let due = false; function later() { if (!due) { due = true; setTimeout(() => { due = false; mark(document.body); }, 250); } }
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); later();
})();
