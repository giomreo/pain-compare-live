/* Four ways to draw the same page of the Data tab, from the data of js/model.js.
   A short:   today's order and boxes, in fewer words, small steps grouped.
   B answer:  each stage opens with its number, graph and table; the working is below.
   C line:    no boxes: every file and step is a row on a coloured line, with what comes out of it.
   D article: each stage reads like a short paper, with numbered sources in the margin. */
(function () {
  'use strict';
  const { h, $, $$, T, take, cls, show } = window.NIGHT;
  let M = null, refNo = null;

  /* ---------- pieces shared by the versions ---------- */
  const chips = (f) => h('span', { class: 'xchips' }, f.chips.map((c) => c.cloneNode(true)), f.madeBy ? h('span', { class: 'xmade' }, 'Made in ' + f.madeBy) : null);
  const open = (x, text, c) => h('button', { type: 'button', class: 'xopen ' + (c || ''), title: x.k === 'file' ? 'Everything we know about this file' : 'The full step', onclick: () => { show.all = M.stages.flatMap((s) => s.I.filter((y) => y.k === 'file' || (y.k === 'step' && !y.live))); show(x); } }, text);
  /* the source, and the original file where the source offers one */
  const link = (f) => { const d = f.links.slice(1).find((a) => /\.(csv|zip|xlsx?)([?#]|$)/i.test(a.href)), a = f.links[0] ? h('a', { href: f.links[0].href, target: '_blank', rel: 'noopener', class: 'xsrc' }, f.src) : h('span', { class: 'xsrc' }, f.src); return d ? h('span', { class: 'xsrcs' }, a, ' · ', h('a', { href: d.href, target: '_blank', rel: 'noopener', class: 'xsrc' }, 'original file')) : a; };
  const viewBtn = (f) => (f.btn ? take(f.btn) : null), rows = (f) => (f.rowsEl ? take(f.rowsEl) : null);
  const go = (sel) => () => { const t = typeof sel === 'string' ? $(sel) : sel; if (t) { t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); t.classList.add('xflash'); setTimeout(() => t.classList.remove('xflash'), 1600); } };
  /* what a step takes from elsewhere: another step, another stage, the pain weights */
  function refs(s, prev, st) {
    return (st.uses[s.id] || []).filter((u) => u !== prev).map((u) => {
      if (typeof u === 'number') return null;
      if (u === 'M') return h('a', { class: 'xref', href: '#data-all-species--weights' }, 'pain weights');
      const r = u.match(/^@(\d+)$/); if (r) { const t = M.stages[+r[1]]; return h('button', { type: 'button', class: 'xref', onclick: go('#' + t.sec.id) }, 'stage ' + (t.i + 1) + ', ' + t.title.toLowerCase()); }
      if (u[0] === '@') return null; return h('button', { type: 'button', class: 'xref', onclick: go('[data-step="' + u + '"]') }, 'step ' + u); }).filter(Boolean);
  }
  const filesOf = (s, st, seen) => (st.uses[s.id] || []).filter((u) => typeof u === 'number').map((n) => st.I[n]).filter((f) => f && (!seen || !seen.has(f)));
  const calc = (s, c) => (s.calc.length ? h('div', { class: 'xcalc ' + (c || '') }, s.calc.map((l) => h('div', {}, h('span', { class: 'xcn' }, l.n), h('span', { class: 'xch' }, l.how), h('b', {}, '= ' + l.res)))) : null);
  const note = (label, t, c) => (t ? h('p', { class: 'xnote ' + (c || '') }, h('b', {}, label + ' '), t) : null);
  /* the exact place in the source, the links and the buttons that the full step holds */
  const exact = (s) => [s.where && s.where.length ? h('p', { class: 'xnote' }, h('b', {}, 'Where in the source: '), s.where.join('; ')) : null, s.cites && s.cites.length ? h('p', { class: 'xnote' }, h('b', {}, 'See: '), s.cites.flatMap((a, i) => { const c = a.cloneNode(true); return i ? [', ', c] : [c]; })) : null, s.go && s.go.length ? h('p', { class: 'xnote' }, s.go.map((b) => take(b))) : null];
  const notes = (s) => [note('Why:', s.y), note('Check:', s.c), note('Limit:', s.l, 'lim'), exact(s)];
  const extra = (s) => (s.extra ? h('div', { class: 'xextra' }, take(s.extra)) : null);
  const result = (x, c) => { const e = take(x.e); cls(e, 'xres'); cls(e, 'jnum');
    $$('table', e).forEach((t) => { const L = $$('thead th', t), first = $$('tbody tr', t).find((tr) => tr.cells.length === L.length); if (first) L.forEach((x, i) => { if (first.cells[i].classList.contains('num')) cls(x, 'num'); }); const k = L.map((x, i) => ($('.pl', x) ? i : -1)).filter((i) => i >= 0); if (k.length !== 4 || L.length > 6 || k[0] !== L.length - 4) return; cls(t, 'p4'); $$('tbody tr', t).forEach((tr) => k.forEach((i) => tr.cells[i] && tr.cells[i].setAttribute('data-lv', T($('.pl', L[i]))))); }); if (c) cls(e, c); return e; };
  const text = (x) => take(x.e);
  function solid(st, c) { const s = st.solid; if (!s) return null; const e = take(s.e); cls(e, 'xsolid'); cls(e, 'jnum'); if (c) cls(e, c);
    if (s.rest.length && !s.rest.some((x) => $('table .lvtag', x))) { const a = window.NIGHT.make(h('div', { class: 'xso' })), l = h('div'), g = h('div'); a.append(l, g); s.lead.forEach((x) => l.append(take(x))); s.rest.forEach((x) => g.append(take(x))); e.append(a); }
    return e; }
  const pill = (id) => h('span', { class: 'xpill' }, id);
  /* the branches of a stage, in reading order: [[{ n, steps }]] */
  function phases(st) {
    const by = (id) => st.I.find((x) => x.id === id), fl = st.flow;
    if (!fl) return [[{ n: '', steps: st.steps }]];
    return fl.phases.map((L) => L.map((l) => ({ n: l.n, steps: l.s.map(by).filter(Boolean) })));
  }
  const hue = (n, x) => (n === 'Laying hens' ? 0 : n === 'Meat chickens' ? 1 : x);
  const group = (steps) => { const out = []; for (const s of steps) { const g = window.PREP[s.id]; if (g) { out.push({ prep: g, steps: g.ids.map((id) => steps.find((x) => x.id === id)).filter(Boolean) }); continue; } if (Object.values(window.PREP).some((p) => p.ids.includes(s.id))) continue; out.push(s); } return out; };
  /* the boxes that follow a step in the page (tables on the way, results), so that they stay with it */
  const after = (s, st) => { const o = []; for (let m = s.n + 1; st.I[m] && ['mid', 'result', 'text'].includes(st.I[m].k) && st.I[m].e.tagName !== 'H4'; m++) if (st.main.includes(st.I[m]) && !st.own.includes(st.I[m])) o.push(st.I[m]); return o; };
  const heads = (st) => st.main.filter((x) => x.k === 'text' && x.e.tagName === 'H4');
  /* tables whose numbers all come back in the result just below */
  const REPEAT = /^(So far: hen lives per year|Hen lives per year, by housing)/;

  /* ---------- on top of the page: the whole calculation in one line ---------- */
  /* the answers on top follow the calculation: they are read from the values in use, and repainted when a choice changes */
  const big = (x) => window.wordNum(x, 3), pc = (x) => Math.round(x * 100) + '%', two = (x) => window.twoDec(x);
  const chicken = () => window.ANIMALS[0], shrimp = () => window.ANIMALS[1];
  const days = (d) => Math.round(d[0]) + ' days annoying, ' + Math.round(d[1]) + ' hurtful' + (d[2] >= 0.5 ? ', ' + Math.round(d[2]) + ' disabling' : '');
  let RAB = null;
  const hens = () => { const C = window.CHICKEN_COUNTS; return C.hensCageFree + C.hensConventional + C.hensFurnished; };
  const LIVE = {
    chickens: [() => days(chicken().lives().find((x) => /Conventional cage/.test(x.name)).days),
      () => big(window.CHICKEN_COUNTS.meatChickens + hens()) + ' a year',
      () => pc(window.CHICKEN_COUNTS.hensConventional / hens()) + ' of hens in conventional cages',
      () => two(chicken().T().sentience), () => two(chicken().T().welfareRange), () => big(chicken().T().total) + ' SADs a year'],
    shrimp: [() => { const d = window.SHRIMP.data.days; return days([d.Annoying.mean, d.Hurtful.mean, d.Disabling.mean]); },
      () => big(window.SHRIMP.data.N) + ' a year', () => 'Four types of farm',
      () => two(shrimp().T().sentience), () => two(shrimp().T().welfareRange), () => big(shrimp().T().total) + ' SADs a year'],
    rabbits: [() => days(RAB.M.systems[0].days), () => big(RAB.count.world) + ' a year', () => pc(RAB.mix[0].share) + ' in conventional cages',
      () => two(RAB.now().s), () => two(RAB.now().r.c), () => big(RAB.sum(RAB.now()).total * RAB.count.eu / RAB.count.world) + ' SADs a year in the EU']
  };
  const range = (a, b) => big(a) + ' to ' + big(b);
  const SUB = { chickens: ['One hen, conventional cage', 'Meat chickens and laying hens', 'By number of hen lives', '0 to 1', 'Human = 1', () => 'All chickens. Range: ' + range(window.CHICKEN_TOTAL_SIM.p5, window.CHICKEN_TOTAL_SIM.p95)],
    shrimp: ['Average farmed shrimp', 'Farmed', '', '0 to 1', 'Human = 1', () => 'All farmed shrimp. Range: ' + range(window.SHRIMP_TOTAL_SIM.p5, window.SHRIMP_TOTAL_SIM.p95)],
    rabbits: ['One rabbit, conventional cage, EU', 'World, slaughtered in 2024', 'EU, 2016', '0 to 1', 'Human = 1', () => { const t = RAB.sum(RAB.now()), k = RAB.count.eu / RAB.count.world; return 'Experimental. Range: ' + range(t.p5 * k, t.p95 * k) + '. World, with borrowed values: ' + big(t.total); }] };
  const safe = (f) => { try { return (typeof f === 'function' ? f() : f) || ''; } catch (e) { return ''; } };
  let painted = [];
  const repaint = () => { painted = painted.filter((p) => p()); };
  ['choices-changed', 'assumptions-changed'].forEach((n) => document.addEventListener(n, () => setTimeout(repaint, 100)));
  const follow = (el, f) => { let n = 0; const p = () => { const v = safe(f); if (v && el.textContent !== v) el.textContent = v; return el.isConnected; }; painted.push(p); const wait = () => { p(); if (n++ < 20) setTimeout(wait, 500); }; setTimeout(wait, 0); return el; };
  const loadRab = () => { if (!RAB && window.RABBITS && window.DATA_LOAD) window.RABBITS.total(window.DATA_LOAD).then((r) => { RAB = r; repaint(); }); };
  function answer(st) {
    const L = LIVE[M.pg] && LIVE[M.pg][st.i]; if (L) return safe(L) || '\u2026';
    const r = st.main.find((x) => x.k === 'result'); if (!r) return ''; const big = $('.bignum', r.e); if (big) return T(big);
    const sy = $('.sysn', r.e); if (sy) return T(sy) + ', ' + T($('.syscard h4', r.e)).toLowerCase(); const td = $('tbody td:nth-child(2)', r.e); return td ? T(td) : '';
  }
  /* does the farming stage change the total? only where the tool uses it */
  const SPLITS = ['chickens', 'rabbits'];
  function sum() {
    if (M.pg === 'all-species') return null; const n = M.stages.length, aside = (i) => i === 2 && !SPLITS.includes(M.pg);
    const cell = (st) => { const a = answer(st), g = st.solid && T(st.solid.grade); return h('button', { type: 'button', class: 'xs' + (a ? '' : ' no') + (st.i === n - 1 ? ' tot' : ''), onclick: () => st.sec.scrollIntoView({ behavior: 'smooth' }) }, h('span', { class: 'xst' }, st.title.replace('Putting it together', 'Total')), (() => { const e = h('b', { class: a.length > 13 ? 'long' : '' }, a || 'Nothing yet'); return LIVE[M.pg] && LIVE[M.pg][st.i] ? follow(e, LIVE[M.pg][st.i]) : e; })(), h('span', { class: 'xsu' }, aside(st.i) ? 'Not in the total' : SUB[M.pg] ? safe(SUB[M.pg][st.i]) : ''), g && a && st.i !== n - 1 ? h('span', { class: 'xsg ' + (st.solid.grade.className.match(/lv\d/) || [''])[0] }, g) : null); };
    const out = []; M.stages.forEach((st, i) => { if (i) out.push(h('span', { class: 'xop', 'aria-hidden': 'true' }, i === n - 1 ? '=' : aside(i) ? '' : '×')); out.push(cell(st)); });
    const used = $(':scope > .used', M.R.parentElement), names = used ? $$('b', used).map(T) : []; if (used) cls(used, 'nhide');
    return h('div', { class: 'xsum' }, h('p', { class: 'xsumh' }, 'What goes into the total, in one line. The exact calculation, kind of farm by kind of farm, is in the last stage. Below, click the title of a file or a step to read everything we know about it.'), h('div', { class: 'xsumr' }, out), used ? h('p', { class: 'xsumh2' }, 'The pain levels are added up with ', h('a', { class: 'xref', href: '#data-all-species--weights' }, 'pain weights'), ', here: ', (() => { const b = h('b', {}, (names[0] || '…').toLowerCase()); [800, 2500, 6000].forEach((ms) => setTimeout(() => { const n = $('b', used); if (n && T(n)) b.textContent = T(n).toLowerCase(); }, ms)); return b; })(), '. ', h('a', { class: 'xref', href: '#agree' }, 'Change the values in Agree to disagree')) : null);
  }

  /* one real number followed through the two steps that only had a formula: read from the tables of the page, not typed */
  function examples() {
    const by = (id) => M.stages.flatMap((s) => s.steps).find((x) => x.id === id), num = (t) => parseFloat(String(t).replace(/,/g, '')), tabs = (i) => $$('table', M.stages[i].sec), f3 = (x) => String(+x.toPrecision(6));
    const val = (i) => { for (const td of $$('td', M.stages[i].sec)) if (/^0\.\d+$/.test(T(td))) return T(td); return null; }, row = (i, a, b) => { for (const t of tabs(i)) if (b.test(T(t.tHead || t))) for (const tr of t.tBodies[0].rows) if ([...tr.cells].some((c) => a.test(T(c)))) return [...tr.cells]; return null; };
    const put = (s, l) => { if (s && !s.calc.some((c) => c.ex)) s.calc = [...s.calc, ...l.map((c) => Object.assign({ ex: 1 }, c))]; };
    if (M.pg === 'chickens') {
      const c = row(0, /^Conventional cage$/, /Disabling/), m = c && c[4] && (c[4].title || '').match(/(\d+) sources, ([\d.,]+) hours/); if (m) put(by('C1.7'), [{ n: 'Example: a caged hen, disabling pain', how: m[1] + ' sources of pain, ' + m[2] + ' hours in all, ÷ 24', res: T(c[4].firstChild) + ' days' }]);
      const g = row(5, /^Conventional cage$/, /Weighted days/), a = val(3), w = val(4); if (g && a && w) put(by('C6.1'), [{ n: 'Example: one hen in a conventional cage', how: T(g[2]) + ' weighted days × ' + w + ' × ' + a, res: T(g[3]) + ' SADs' }, { n: 'All hens in conventional cages', how: T(g[3]) + ' × ' + T(g[1]) + ' hens', res: T(g[4]) + ' SADs' }]);
    }
    if (M.pg === 'shrimp') {
      const t = tabs(5).find((x) => /Weight/.test(T(x.tHead || x)) && /Annoying/.test(T(x))), a = val(3) || '0.4', w = val(4) || '0.2'; if (t) { const R = [...t.tBodies[0].rows].filter((x) => /^(Annoying|Hurtful|Disabling|Excruciating)/.test(T(x))).map((x) => [num(T(x.cells[1])), num(T(x.cells[2]))]), d = R.reduce((q, x) => q + x[0] * x[1], 0), one = d * num(a) * num(w), tot = num(T([...t.tBodies[0].rows].pop().cells[3])); if (R.length === 4 && Math.abs(one * window.SHRIMP.data.N / tot - 1) < .002) put(by('S6.1'), [{ n: 'With our numbers', how: R.map((x) => f3(x[0]) + ' × ' + x[1]).join(' + '), res: d.toFixed(1) + ' weighted days' }, { n: 'One shrimp', how: d.toFixed(1) + ' × ' + w + ' × ' + a, res: one.toFixed(1) + ' SADs' }, { n: 'All shrimp', how: one.toFixed(1) + ' × ' + big(window.SHRIMP.data.N), res: (tot / 1e12).toFixed(1) + ' trillion SADs' }]); }
    }
  }

  /* ---------- side work: for the world map or The big picture only ---------- */
  function sideBlock(st, row) {
    if (!st.side.length) return null; const box = h('div', { class: 'xside' }); let any = false;
    st.side.forEach((x) => { if (x.e.tagName === 'H4') { any = true; box.append(h('h4', {}, x.t)); } });
    if (!any) box.append(h('h4', {}, 'By country, for the world map only')); $('h4', box).append(h('span', {}, 'from stage ' + (st.i + 1)));
    const f = st.side.filter((x) => x.k === 'file'), s = st.side.filter((x) => x.k === 'step'), r = st.side.filter((x) => x.k === 'result' || x.k === 'mid');
    if (row === SIDE.mix) { const flow = h('div', { class: 'xsideflow' }), seen = new Set(), add = (e) => { if (flow.childElementCount) flow.append(conn()); flow.append(e); };
      s.forEach((x) => { filesOf(x, st, seen).filter((y) => f.includes(y)).forEach((y) => { seen.add(y); add(row.file(y, st)); }); add(row.step(x, st)); }); f.filter((y) => !seen.has(y)).forEach((y) => flow.append(row.file(y, st))); box.append(flow); }
    else box.append(h('div', { class: 'xsiderows' }, f.map((x) => row.file(x, st)), s.map((x) => row.step(x, st)))); r.forEach((x) => box.append(result(x))); return box;
  }

  /* ========== A. Short timeline ========== */
  /* one rule: an arrow under each box that feeds the next one */
  const conn = (n) => h('div', { class: 'aconn n' + (n || 1) }, Array.from({ length: n || 1 }, () => h('i')));
  const joined = () => h('div', { class: 'ajoin' }, h('i'));
  const A = {
    file: (f) => h('div', { class: 'afile' }, open(f, f.t, 'aft'), chips(f), h('p', {}, f.desc), f.used ? h('p', { class: 'ause' }, h('b', {}, 'What we do with it: '), f.used) : null, h('div', { class: 'afoot' }, link(f), rows(f), viewBtn(f))),
    step: (s, st, prev) => { const R = refs(s, prev, st); return h('div', { class: 'astep', 'data-step': s.id }, h('div', { class: 'ahead' }, pill(s.id), open(s, s.title, 'ast')), h('p', { class: 'aw' }, s.w), calc(s), h('div', { class: 'anotes' }, notes(s), R.length ? h('p', { class: 'xnote' }, h('b', {}, 'Takes: '), R.flatMap((r, i) => (i ? [', ', r] : [r]))) : null), extra(s)); },
    prep: (g, st) => h('div', { class: 'astep aprep' }, h('div', { class: 'ahead' }, h('b', { class: 'ast' }, g.prep.t)), h('div', { class: 'aplist' }, g.steps.map((s) => h('div', { 'data-step': s.id }, pill(s.id), h('div', {}, h('p', {}, open(s, s.w, 'inl')), [note('Why:', s.y), note('Check:', s.c), note('Limit:', s.l, 'lim')]))))),
    stage(st) {
      const out = [], seen = new Set(); st.main.filter((x) => x.madeBy).forEach((f) => seen.add(f));
      const late = [], lane = (l, wide, end) => { const o = []; let prev = null; group(l.steps).forEach((s) => { const list = s.prep ? s.steps : [s], F = list.flatMap((x) => filesOf(x, st, seen)).filter((f, i, a) => a.indexOf(f) === i).sort((a, b) => a.n - b.n); F.forEach((f) => seen.add(f)); if (o.length) o.push(conn()); if (F.length) { const k = wide ? Math.min(F.length, 3) : 1; o.push(h('div', { class: 'afiles n' + k }, F.map(A.file)), conn(k)); } o.push(s.prep ? A.prep(s, st) : A.step(s, st, prev)); const last = list[list.length - 1]; prev = last.id; st.main.filter((x) => x.madeBy === last.id).forEach((f, i) => { if (!i) o.push(conn(), h('div', { class: 'afiles n' + st.main.filter((y) => y.madeBy === last.id).length }, st.main.filter((y) => y.madeBy === last.id).map(A.file))); }); after(last, st).forEach((x) => { if (REPEAT.test(x.t)) return; if (x.k === 'text') { o.push(text(x)); return; } if (end && x.k === 'result') { late.push(x); return; } o.push(conn(), result(x)); }); }); return o; };
      const P = phases(st); P.forEach((L, i) => { if (i) out.push(P[i - 1].length > 1 ? joined() : conn()); if (L.length > 1 && !st.names) { out.push(h('div', { class: 'alanes' }, L.map((l) => h('div', { class: 'alane' }, l.n ? h('h4', { class: 'abr', style: 'color:var(--k' + hue(l.n, L.indexOf(l)) + ')' }, l.n) : null, lane(l, false, true))))); if (late.length) out.push(joined()); late.splice(0).forEach((x, j) => { if (j) out.push(conn()); out.push(result(x)); }); } else L.forEach((l) => { if (l.n && L.length > 1) out.push(h('h4', { class: 'abr big', style: 'color:var(--k' + hue(l.n, L.indexOf(l)) + ')' }, l.n)); out.push(...lane(l, true)); }); });
      return out;
    }
  };

  /* ========== B. Answer first ========== */
  const B = {
    file: (f) => h('div', { class: 'qbfile' }, h('div', {}, open(f, f.t, 'aft'), chips(f)), h('div', { class: 'qbfoot' }, link(f), rows(f), viewBtn(f))),
    step: (s, st, prev) => h('div', { class: 'qbstep', 'data-step': s.id }, h('div', { class: 'qbl' }, h('div', { class: 'ahead' }, pill(s.id), open(s, s.title, 'ast')), h('p', { class: 'aw' }, s.w), calc(s), notes(s), extra(s)), h('div', { class: 'qbr' }, (() => { const F = filesOf(s, st, st.seen), R = refs(s, prev, st), again = filesOf(s, st).filter((f) => st.seen.has(f)); F.forEach((f) => st.seen.add(f)); return [F.map(B.file), again.map((f) => h('button', { type: 'button', class: 'xref blk', onclick: () => show(f) }, f.t)), R.map((r) => { r.classList.add('blk'); return r; })]; })())),
    prep: (g, st) => { const F = g.steps.flatMap((s) => filesOf(s, st, st.seen)); F.forEach((f) => st.seen.add(f)); return h('div', { class: 'qbstep' }, h('div', { class: 'qbl' }, h('div', { class: 'ahead' }, h('b', { class: 'ast' }, g.prep.t)), h('div', { class: 'aplist' }, g.steps.map((s) => h('div', { 'data-step': s.id }, pill(s.id), h('div', {}, h('p', {}, open(s, s.w, 'inl')), note('Why:', s.y), note('Check:', s.c), note('Limit:', s.l, 'lim')))))), h('div', { class: 'qbr' }, F.map(B.file))); },
    stage(st) {
      const res = [], out = []; st.seen = new Set(st.main.filter((x) => x.madeBy)); const P = phases(st), many = P.flat().length > 1;
      const work = h('div', { class: 'qbwork' }, h('div', { class: 'qbwh' }, h('h4', {}, 'How we got there'), h('span', {}, 'Files used')));
      const work0 = work; P.forEach((L, pi) => { L.forEach((l, li) => { let work = work0; if (l.n && many) { work = h('div', { class: 'qbb', style: L.length > 1 ? '--bc:var(--k' + hue(l.n, li) + ')' : '' }, h('h5', { class: 'qbbr' }, l.n)); work0.append(work); } let prev = null; group(l.steps).forEach((s) => { work.append(s.prep ? B.prep(s, st) : B.step(s, st, prev)); prev = s.prep ? s.steps[s.steps.length - 1].id : s.id; const made = st.main.filter((x) => x.madeBy === prev); if (made.length) work.append(h('div', { class: 'qbmade' }, made.map(B.file))); after(s.prep ? s.steps[s.steps.length - 1] : s, st).filter((x) => /^So far/.test(x.t) && !REPEAT.test(x.t)).forEach((x) => work.append(result(x, 'qbres'))); }); }); if (L.length > 1) work0.append(h('p', { class: 'qbjoin' }, L.map((l) => l.n).join(' and ') + (P[pi + 1] ? ' meet in the next step' : (st.names ? ' each have their own result above' : ' meet in the result above')))); });
      st.main.forEach((x) => { if (REPEAT.test(x.t) || st.own.includes(x) || /^So far/.test(x.t)) return; if (x.k === 'result' || x.k === 'mid') res.push(x); else if (x.k === 'text' && !st.intro.includes(x) && x.e !== st.lead && x.e.tagName !== 'H4') res.push(x); else if (x.k === 'step' && x.live) res.push(x); });
      const a = answer(st); if (a) out.push(h('div', { class: 'qbans' }, h('b', {}, a), h('span', {}, st.c && st.c.s ? st.c.s : SUB[M.pg] ? SUB[M.pg][st.i] : '')));
      const live = st.steps.filter((s) => s.live); res.filter((x) => !live.includes(x)).forEach((x) => out.push(x.k === 'text' ? text(x) : result(x, 'qbres'))); return [...out, { solid: 1 }, st.steps.length || st.files.length ? work : null];
    }
  };

  /* ========== C. One line ========== */
  const C = {
    row: (cls0, tr, main, side, at) => h('div', Object.assign({ class: 'crow ' + cls0 }, at || {}), h('div', { class: 'ctr' }, tr), h('div', { class: 'cm' }, main), side === false ? null : h('div', { class: 'cs' }, side)),
    rails: (n, me, kind) => Array.from({ length: Math.max(n.length, 1) }, (_, j) => h('i', { class: 'cl k' + j + ' ' + (n[j] || 'off') + (j === me ? ' me ' + (kind || '') : ''), style: '--j:' + j })),
    file: (f, st, R, me) => C.row('cfile', [R ? C.rails(R, me, 'f') : null, h('span', { class: 'cfn', style: '--j:' + (me || 0) })], [h('div', { class: 'cft' }, open(f, f.t, 'aft'), chips(f)), h('p', {}, f.desc, ' ', link(f))], [rows(f), viewBtn(f)]),
    step: (s, st, R, me, prev) => { const rf = refs(s, prev, st); return C.row('cstep', [R ? C.rails(R, me) : null, h('span', { class: 'xpill cp', style: '--j:' + (me || 0) }, s.id)], [open(s, s.title, 'ast'), h('p', { class: 'aw' }, s.w), rf.length ? h('p', { class: 'xnote' }, h('b', {}, 'Takes: '), rf.flatMap((r, i) => (i ? [', ', r] : [r]))) : null, calc(s), notes(s), extra(s)], s.out ? [h('span', { class: 'cgo' }, 'Comes out'), h('b', {}, s.out)] : null, { 'data-step': s.id }); },
    mini: (s, st, R, me) => C.row('cmini', [R ? C.rails(R, me) : null, h('span', { class: 'xpill cp', style: '--j:' + (me || 0) }, s.id)], [h('p', {}, open(s, s.w, 'inl')), notes(s)], s.out ? [h('b', {}, s.out)] : null, { 'data-step': s.id }),
    stage(st) {
      const out = []; const seen = new Set(st.main.filter((x) => x.madeBy)), P = phases(st), wrap = h('div', { class: 'cwrap' });
      const put = (x) => wrap.append(x), big = (x, R) => { if (x.k === 'text') { wrap.append(h('div', { class: 'cfull' }, C.rails(R || ['on'], -1), text(x))); return; } wrap.append(h('div', { class: 'cfull res' }, C.rails(R || ['on'], -1), result(x))); };
      P.forEach((L, pi) => {
        const par = L.length > 1 && !st.names; if (par) wrap.style.setProperty('--n', L.length);
        L.forEach((l, li) => { const me = par ? li : 0, R = (state) => (par ? L.map((_, j) => (j < li ? 'on' : j === li ? state : 'off')) : [state]); if (l.n && (par || L.length > 1)) put(C.row('chead', par ? C.rails(L.map((_, j) => (j < li ? 'on' : 'off')), -1) : null, h('h4', { class: 'k' + hue(l.n, li) }, l.n), false)); let prev = null, begun = false; const st8 = () => { const r = begun ? 'on' : 'start'; begun = true; return r; };
          group(l.steps).forEach((s) => { const ls = s.prep ? s.steps : [s]; if (s.prep) { ls.flatMap((x) => filesOf(x, st, seen)).filter((f, i, a) => a.indexOf(f) === i).sort((a, b) => a.n - b.n).forEach((f) => { seen.add(f); put(C.file(f, st, R(st8()), me)); }); ls.forEach((x) => put(C.mini(x, st, R('on'), me))); } else { filesOf(s, st, seen).forEach((f) => { seen.add(f); put(C.file(f, st, R(st8()), me)); }); put(C.step(s, st, R(st8()), me, prev)); } const last = ls[ls.length - 1]; prev = last.id; st.main.filter((x) => x.madeBy === last.id).forEach((f) => put(C.file(f, st, R('on'), me))); if (!par) after(last, st).forEach((x) => { if (!REPEAT.test(x.t)) big(x, ['on']); }); }); });
        if (par) { wrap.append(h('div', { class: 'cjoin' }, h('i', {}), h('span', {}, L.map((l) => l.n).join(' and ') + ' meet here'))); after(L[L.length - 1].steps.slice(-1)[0], st).forEach((x) => big(x, ['on'])); if (P[pi + 1]) wrap.style.removeProperty('--x'); }
      });
      out.push(wrap); return out;
    }
  };

  /* ========== D. Article ========== */
  const D = {
    sup: (f) => { if (!refNo.has(f.path)) refNo.set(f.path, refNo.size + 1); return refNo.get(f.path); },
    file: (f) => h('li', { class: 'rdfile' }, h('span', { class: 'rdn' }, String(D.sup(f))), h('div', {}, open(f, f.t, 'aft'), h('p', {}, link(f), ' ', rows(f)), chips(f), viewBtn(f))),
    par: (s, st, prev, F) => { const rf = refs(s, prev, st); return h('div', { class: 'rdsec', 'data-step': s.id }, h('div', { class: 'rdmain' }, h('p', {}, h('b', { class: 'rdrun' }, open(s, s.title + (s.w.startsWith(s.title) || /[?!]$/.test(s.title) ? '' : '.'), 'inl')), s.w.startsWith(s.title) ? s.w.slice(s.title.length) : ' ' + s.w, filesOf(s, st).map((f) => h('sup', {}, h('button', { type: 'button', onclick: () => show(f) }, String(D.sup(f))))), s.y ? ' ' + s.y : '', s.c ? ' ' + s.c : '', rf.length ? [' It uses ', ...rf.flatMap((r, i) => (i ? [i === rf.length - 1 ? ' and ' : ', ', r] : [r])), '.'] : '', h('span', { class: 'rdcode' }, s.id)), calc(s, 'eq'), exact(s), extra(s)), h('aside', { class: 'rdm' }, F.length ? h('ol', {}, F.map(D.file)) : null, s.l ? h('p', { class: 'rdlim' }, h('b', {}, 'Limit. '), s.l) : null)); },
    stage(st) {
      const out = [], seen = new Set(); const P = phases(st), many = P.flat().length > 1;
      P.forEach((L) => L.forEach((l) => { if (l.n && many) out.push(h('h4', { class: 'rdbr' }, l.n)); let prev = null; l.steps.forEach((s) => { const F = filesOf(s, st, seen).filter((f) => !f.madeBy); F.forEach((f) => seen.add(f)); const made = st.main.filter((x) => x.madeBy === s.id); made.forEach((f) => seen.add(f)); if (!s.live) out.push(D.par(s, st, prev, [...F, ...made])); prev = s.id; if (s.live) { out.push(D.par(s, st, prev, F)); } after(s, st).forEach((x) => { if (REPEAT.test(x.t)) return; out.push(x.k === 'text' ? text(x) : h('div', { class: 'rdfig' }, result(x))); }); }); }));
      return out;
    }
  };
  /* the rows used for side work */
  const SIDE = { short: { file: A.file, step: (s, st) => A.step(s, st) }, mix: { file: A.file, step: (s, st) => A.step(s, st) }, answer: { file: B.file, step: (s, st) => { st.seen = st.seen || new Set(); st.side.forEach((x) => { if (x.k === 'file') st.seen.add(x); }); return B.step(s, st); } }, line: { file: (f, st) => C.file(f, st, null), step: (s, st) => C.step(s, st, null) }, article: { file: (f) => h('ol', { class: 'rdol' }, D.file(f)), step: (s, st) => D.par(s, st, null, []) } };
  /* D: the answer, its confidence and where it comes from; then the boxes of C */
  const E = { stage: (st) => {
    loadRab(); const a = answer(st), out = A.stage(st), last = st.i === M.stages.length - 1, L = LIVE[M.pg] && LIVE[M.pg][st.i], S = SUB[M.pg] && SUB[M.pg][st.i]; let sub = safe(S), more = null;
    /* a table of one line that only repeats the answer: its last column goes beside the answer */
    const k = out.findIndex((e) => e && e.classList && e.classList.contains('xres') && /^Result: what the tool uses/.test(T(e))); if (k > 0) { const td = $('tbody td:last-child', out[k]); sub = (sub && !/^(0 to 1|Human = 1)$/.test(sub) ? sub.replace(/\.?$/, '. ') : '') + (td ? (sub && !/^(0 to 1|Human = 1)$/.test(sub) ? T(td).replace(/\s*(Made for|Borrowed).*$/, '') : T(td)) : ''); more = h('a', { class: 'xref', href: '#data-all-species' }, 'All values in Moral weights'); out.splice(k - 1, 2); }
    if (!a) return out; const g = st.solid && st.solid.grade && !last && M.pg !== 'all-species' ? st.solid.grade.cloneNode(true) : null;
    const num = h('b', {}, a), say = h('span', {}, sub.replace(/\.?$/, sub ? '.' : '')); if (L) follow(num, L); if (typeof S === 'function') follow(say, () => safe(S) && safe(S) + '.');
    return [h('div', { class: 'qbans' }, num, g, say, more ? h('span', {}, more) : null), ...out]; } };
  const V = { short: A, answer: B, line: C, article: D, mix: E };

  /* ---------- draw one page ---------- */
  function draw(name, m) {
    M = m; examples(); refNo = new Map(); const ver = V[name], drawn = [], sides = [];
    const s = sum(); if (s) { m.R.before(window.NIGHT.make(s)); }
    m.stages.forEach((st) => {
      const box = window.NIGHT.make(h('div', { class: 'nx n-' + name })); if (st.none) { $$('.conn', st.sec).forEach((e) => cls(e, 'nhide')); drawn.push(null); return; }
      const parts = ver.stage(st).filter(Boolean), used = parts.some((p) => p.solid === 1); box.append(...parts.map((p) => (p.solid === 1 ? solid(st) || '' : p)));
      /* what the version did not place: other results, files only to compare, notes */
      const left = st.main.filter((x) => x.e.isConnected && x.k !== 'solid' && !st.intro.includes(x) && x.e !== st.lead && x.k !== 'set' && !REPEAT.test(x.t) && !(x.k === 'step') && !(x.k === 'text' && x.e.tagName === 'H4') && !(x.k === 'file' && !x.e.querySelector('.btn')));
      const F = left.filter((x) => x.k === 'file'), O = left.filter((x) => x.k !== 'file' && !st.own.includes(x)), rf = SIDE[name].file;
      if (F.length && name !== 'line') box.append(h('div', { class: 'xcmp' }, h('h4', {}, F.every((f) => f.compare) ? 'To compare' : F.some((f) => /Exported sheet/.test(f.chips.map(T).join(' '))) ? 'AIM’s sheets' : 'Also here'), h('div', { class: 'afiles n' + (F.length === 4 ? 2 : Math.min(3, F.length)) }, F.map((f) => rf(f, st))))); else if (F.length) box.append(h('div', { class: 'xcmp' }, h('h4', {}, F.every((f) => f.compare) ? 'To compare' : 'Also here'), F.map((f) => rf(f, st))));
      O.forEach((x) => box.append(x.k === 'text' ? text(x) : result(x))); if (!used && st.solid) box.append(solid(st)); st.own.forEach((x) => box.append(result(x))); const sd = sideBlock(st, SIDE[name]); if (sd) sides.push(sd);
      const host = $(':scope > .aimside, :scope > div > .aimside', st.sec) || st.sec, keep = new Set([$('.stagehead', st.sec), st.lead, ...st.intro.map((x) => x.e)]);
      [...host.children].forEach((e) => { if (!keep.has(e)) cls(e, 'nhide'); }); if (host !== st.sec) [...st.sec.children].forEach((e) => { if (!e.contains(host) && !keep.has(e)) cls(e, 'nhide'); }); host.append(box); drawn.push(box);
    });
    /* the box that closes the page goes with the last stage; the work for the map comes after it */
    const end = $(':scope > .endbox', m.R), lastSec = m.stages[m.stages.length - 1].sec;
    if (end) { const cn = end.previousElementSibling; if (cn && cn.classList.contains('conn')) cls(cn, 'nhide'); if (/Empty until every stage/.test(T(end))) { cls(end, 'nhide'); if (name === 'mix') $$('.conn', lastSec).forEach((c) => cls(c, 'nhide')); } else { take(end); cls(end, 'xres'); cls(end, 'xend'); } const an = name === 'answer' && $('.qbans', lastSec); if (end.classList.contains('nhide')) { /* nothing to show yet */ } else if (an) an.after(end); else lastSec.append(end); }
    if (sides.length) m.stages[m.stages.length - 1].sec.append(window.NIGHT.make(h('div', { class: 'nx xlast n-' + name }, h('h3', {}, 'Only for the world map and The big picture'), h('p', { class: 'xlastp' }, 'No total of this page uses what follows.'), sides)));
    return drawn;
  }
  window.NIGHT.draw = draw;
})();
