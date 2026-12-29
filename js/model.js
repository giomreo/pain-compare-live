/* Reads the page the tool has just drawn and gives it back as data: stages, files, steps, results, "how solid" boxes.
   The versions (js/versions.js) draw from this. Real boxes with a table or a graph are moved, never copied, so every number stays live;
   everything can be put back with NIGHT.undo(). Nothing is calculated here. */
(function () {
  'use strict';
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at || {})) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); } kids.flat(9).forEach((c) => { if (c != null && c !== false) e.append(c); }); return e; };
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)], $ = (s, r) => (r || document).querySelector(s);
  const T = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  let undoList = [], made = [];
  const take = (el) => { const m = document.createComment(''); el.before(m); undoList.push([el, m]); el.remove(); return el; };
  const cls = (e, c) => { if (e.classList.contains(c)) return; e.classList.add(c); undoList.push([e, c]); };
  const make = (e) => { made.push(e); return e; };
  function undo() { undoList.reverse().forEach(([e, m]) => { if (typeof m === 'string') e.classList.remove(m); else if (m.parentNode) m.replaceWith(e); }); made.forEach((e) => e.remove()); undoList = []; made = []; }

  /* ---------- what each step uses, for the pages that js/links.js does not cover ---------- */
  Object.assign(window.STAGES, {
    shrimp: [
      { uses: { 'S1.1': [1], 'S1.2': ['S1.1'], 'S1.3': ['S1.2'], 'S1.4': [] }, main: [8], out: [[6, 'S1.4'], [7, 'S1.4']] },
      { uses: { 'S2.1': [1, 2], 'S2.2': ['S2.1', 5], 'S2.3': [2, 'S2.2'], 'S2.4': [5, 'S2.2'] }, main: [8], more: { from: 10 } },
      { uses: { 'S3.1': [1, 'S2.2'], 'S3.2': [], 'S3.3': [3, 5, 'M'] }, main: [8], out: [[5, 'S3.2']], plain: [7] },
      { uses: { 'S4.1': [1] }, main: [2] },
      { uses: { 'S5.1': [1] }, main: [3], cmp: [2] },
      { uses: { 'S6.1': ['@0', '@1', '@3', '@4', 1, 'M'], 'S6.2': ['S6.1', 'S3.2'] }, main: [3], more: { from: 5 } }
    ]
  });
  Object.assign(window.OUT, Object.fromEntries(Object.entries(window.SHORT).filter(([, s]) => s.o).map(([k, s]) => [k, s.o])));

  /* ---------- the boxes of a stage, in the order of the page ---------- */
  function itemsOf(sec) {
    const out = [], seen = (e) => e.offsetParent !== null || e.closest('details:not([open])');
    const walk = (n) => { for (const e of n.children) { if (!seen(e) || e.matches('.stagehead,summary')) continue;
      if (e.matches('.card,.pbox')) { const id = (e.id.match(/^step-(.+)$/) || [])[1]; out.push({ e, id, k: e.matches('.card') ? 'file' : e.classList.contains('solidbox') ? 'solid' : id ? 'step' : e.classList.contains('final') ? 'result' : 'mid', t: T($('b', e) || e) }); continue; }
      if (e.matches('details.set') && $('.card', e)) { const s = $('summary', e); out.push({ e: s, k: 'set', t: T($('b', s)), note: T($('.sum', s)) }); walk(e); continue; }
      if (e.matches('.conn,.arrows,.stagegap,nav.rail')) continue;
      if (e.matches('p,h2,h4,.tiernote,.aimhead,.earlynote') || !$('.card,.pbox,.stagehead,h3', e)) { if (T(e)) out.push({ e, k: 'text', t: T(e) }); continue; }
      walk(e); } };
    walk(sec); return out.map((x, n) => Object.assign(x, { n }));
  }
  const rowOf = (box, label) => $$(':scope > .brow', box).find((r) => T($('.blabel', r)) === label);
  const first = (p) => (p.match(/^.*?[.?!](?=\s+[A-Z“(]|$)/) || [p])[0];

  function file(x) {
    const b = x.e, what = T(rowOf(b, 'What')).replace(/^What/, ''), src = rowOf(b, 'Source') || rowOf(b, 'Made from'), P = src ? $$('p', src) : [], links = src ? $$('a[href^="http"]', src) : [];
    x.desc = first(what); x.what = what; x.chips = $$('.chip', b).map((c) => c.cloneNode(true)); x.rowsEl = $('.card-head .rows', b); x.btn = $(':scope > .btn', b); x.used = T(rowOf(b, 'Used for')).replace(/^Used for/, ''); x.path = T($$('code', b).pop());
    const full = P.length > 1 ? T(P[P.length - 1]) : T(P[0]); x.srcFull = T(src).replace(/^(Source|Made from)/, ''); x.links = links; x.own = !!rowOf(b, 'Made from');
    x.src = short(x.srcFull, x.path); x.compare = /^(Checking and comparing|A point of comparison)/.test(x.used);
    return x;
  }
  /* who made a file, in a few words: the full reference is in the panel */
  const WHO = [[/^data\/wfi|wfi-stunning/, 'Welfare Footprint Institute'], [/^data\/fao\/fao-shrimp-farming/, 'FAO, 2009'], [/^data\/fao/, 'FAO, 2024'], [/faunalytics/, 'Faunalytics'], [/^data\/owid/, 'Our World in Data'], [/guyonnet/, 'Guyonnet, 2022'], [/ciwf/, 'Compassion in World Farming, 2023'], [/published-stunning/, 'Three reports: EU, US and UK'], [/rp-shrimp/, 'Rethink Priorities, 2024'], [/rp-pain-weights/, 'Rethink Priorities'], [/2024\.csv$/, 'Fischer (ed.), 2024'], [/rp\/.*2023\.csv$/, 'Rethink Priorities, 2023'], [/^data\/efsa/, 'EFSA, 2020'], [/eu-rabbits/, 'European Commission, 2017'], [/^data\/own/, 'PAIN.compare'], [/^data\/aim/, 'Ambitious Impact (AIM)'], [/fish-mean/, 'Mood et al., 2023'], [/crab-mean/, 'Fishcount']];
  const short = (s, p) => (WHO.find(([re]) => re.test(p)) || [0, s.split(/[,(·]/)[0].trim()])[1];

  function step(x) {
    const b = x.e, s = window.SHORT[x.id] || {}, val = (l) => { const r = rowOf(b, l); return r ? $('.bval', r) : null; };
    const calc = $$('.cline', b).map((l) => ({ n: T($('.cname', l)), how: T($('.chow', l)), res: T($('.cres', l)).replace(/^=\s*/, '') }));
    const what = val('What'); x.title = s.t || x.t; x.full = x.t; x.w = s.w || (what ? first(T(what)) : ''); x.y = s.y || ''; x.l = s.l || ''; x.c = s.c || ''; x.calc = calc;
    x.out = s.o || (calc.length ? calc[calc.length - 1].res : ''); x.extra = $(':scope > .bextra', b); x.live = !rowOf(b, 'What'); const tx = T(b), rx = /(?:(?:chapter|section|tables?|figure|Annex) [^;:()“”]{0,60}?[, (]+)?pp?\. \d+(?: and \d+)?\)?|section \d+(?:\.\d+)+/g; x.where = [...new Set((tx.match(rx) || []).map((w) => (w.includes('(') ? w : w.replace(')', ''))))]; x.cites = $$('a[href^="http"]', b); x.go = $$('button', b).filter((y) => /^View/.test(T(y)));   // C4.1, S4.1: a step that is itself the result table
    return x;
  }
  function solid(x) {
    const b = x.e, K = [...b.children].filter((e) => !e.matches('.solidhead')); x.grade = $('.lvtag', $('.solidhead', b) || b); let n = 0; while (n < 2 && K[n] && K[n].tagName === 'P' && !/^(Good to know|What we know|What supports)/.test(T(K[n]))) n++;
    x.lead = K.slice(0, Math.max(n, 1)); x.rest = K.slice(Math.max(n, 1)); return x;
  }

  /* ---------- the whole page ---------- */
  function read(pg, R) {
    const S = window.STAGES[pg], secs = $$('.stage', R), all = secs.map(itemsOf), flat = !S;
    const stages = secs.map((sec, i) => {
      const I = all[i], c = (S && S[i]) || {}, x = { i, sec, I, title: T($('h3', sec)), num: $('.stagenum', sec), lead: $(':scope > p.lead', sec), none: false };
      I.forEach((y) => { if (y.k === 'file') file(y); else if (y.k === 'step') step(y); else if (y.k === 'solid') solid(y); });
      const from = c.more ? c.more.from : I.findIndex((y) => y.k === 'text' && y.e.tagName === 'H4' && /world map only|big picture only/i.test(y.t));
      const side = from > 0 ? I.filter((y) => y.n >= from) : [];
      let uses = c.uses; if (!uses) { const st = I.find((y) => y.id); uses = st ? { [st.id]: I.filter((y) => y.k === 'file' && !y.compare).map((y) => y.n) } : {}; }
      const usedMain = new Set(I.filter((y) => y.id && !side.includes(y)).flatMap((y) => uses[y.id] || []));
      I.forEach((y) => { if (y.k === 'file' && !side.includes(y) && !usedMain.has(y.n) && side.some((z) => z.id && (uses[z.id] || []).includes(y.n))) side.push(y); });
      const madeBy = {}; (c.out || []).forEach(([n, id]) => { madeBy[n] = id; I[n].madeBy = id; });
      const main = I.filter((y) => !side.includes(y));
      Object.assign(x, { uses, madeBy, side, main, files: main.filter((y) => y.k === 'file'), steps: main.filter((y) => y.k === 'step'), solid: main.find((y) => y.k === 'solid'), names: c.names, c,
        intro: main.filter((y) => y.k === 'text' && y.e.matches('.aimhead,.earlynote')), flow: ((window.FLOW[pg] || {})[i]) || null });
      x.none = !x.steps.length && !x.files.length; x.early = x.intro.length > 0; x.own = main.filter((y) => y.k === 'mid' && /^Where we had to choose/.test(y.t));
      I.forEach((y) => { if (y.k === 'file') { y.for = Object.entries(uses).filter(([, u]) => u.includes(y.n)).map(([id]) => id); y.stage = i; } });
      return x;
    });
    return { pg, R, stages, secs };
  }

  /* ---------- the panel: everything we know about one file or one step, as written in the tool ---------- */
  const D = h('dialog', { class: 'npanel', 'aria-label': 'Details' }); document.body.append(D); let back = null, list = [], at = 0;
  function show(x) { list = show.all || [x]; at = Math.max(0, list.indexOf(x)); fill(); if (!D.open) D.showModal(); }
  function fill() {
    const x = list[at], c = x.e.cloneNode(true); c.classList.remove('nhide'); c.removeAttribute('id'); $$('[id]', c).forEach((e) => e.removeAttribute('id')); const m = $('details.more', c); if (m) m.open = true; $$(':scope > .btn, .viewer', c).forEach((e) => e.remove());
    const go = (d) => h('button', { type: 'button', class: 'npb', disabled: !list[at + d], 'aria-label': d < 0 ? 'Previous' : 'Next', onclick: () => { at += d; fill(); } }, d < 0 ? '←' : '→');
    D.replaceChildren(h('div', { class: 'nphead' }, h('span', {}, (x.k === 'file' ? 'File' : 'Step ' + x.id) + ' · ' + (at + 1) + ' of ' + list.length), go(-1), go(1), h('button', { type: 'button', class: 'npb', onclick: () => D.close() }, 'Close')),
      h('div', { class: 'npbody' }, c, x.btn ? h('button', { type: 'button', class: 'btn', onclick: () => { D.close(); x.btn.click(); } }, 'View table') : null)); D.scrollTop = 0;
  }
  D.addEventListener('click', (e) => { if (e.target === D) D.close(); }); addEventListener('hashchange', () => D.close());
  D.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && list[at + 1]) { at++; fill(); } if (e.key === 'ArrowLeft' && list[at - 1]) { at--; fill(); } });

  window.NIGHT = { h, $, $$, T, take, cls, make, undo, read, itemsOf, show, first };
})();
