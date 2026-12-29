/* =====================================================================
   STARS: the small drawings that carry the night-sky idea of the opening animation through the site.
   1. STARS.mini(id, kind)   a small turning galaxy beside each name of the Data tab: each has its own shape, its colour says how good the data is.
   2. STARS.hero(h, c)       three galaxies at the top of The big picture, each kind with its shape from the opening animation: one star is one million DALYs a year (numbers from js/story-ours.js, at our defaults).
   3. STARS.hens(h)          days in pain of one average hen, one dot for five days (numbers from window.PAIN_DAYS, Data tab > Chickens).
   Star positions are decoration, drawn from a fixed seed; only the NUMBER of stars or dots means something.
   ===================================================================== */
window.STARS = (function () {
  'use strict';
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const seedOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  const TINT = { chickens: '#f7c95c', shrimp: '#ff8f86', humans: '#9cc4ff' };
  /* the colours of the Data tab's list: brighter = better evidence */
  const STATUS = { 1: '#ffcc4d', 2: '#f1dfb4', 3: '#c2c5e6', 4: '#8d94c4', 0: '#9cc4ff' };   // the tiers of evidence, same colours as --t* in css/site.css; 0 = the pages that are not about an animal

  /* the shapes. Chickens, shrimp, pigs, cattle, salmon and silkworm have the ones of the opening animation (js/intro-sky.js); the others are other kinds of galaxies seen in the sky.
     kind: what is drawn; arms and wind: number of arms and how tightly wound; core: share of stars in the centre; lean and roll: how it leans on screen; turn: where it starts */
  const SHAPE = {
    chickens: { kind: 'spiral', arms: 2, wind: 2.5, core: 0.17, lean: 0.92, roll: -0.2, turn: 0.4 },
    shrimp: { kind: 'spiral', arms: 4, wind: 2.1, core: 0.17, lean: 1.0, roll: 0.12, turn: 1.1 },
    humans: { kind: 'spiral', arms: 2, wind: 5.2, core: 0.24, lean: 0.86, roll: 0.24, turn: 2.2 },   // wound tighter than in the opening, to tell it from the chickens
    'all-species': { kind: 'ball', lean: 0.3, roll: 0, turn: 0 },
    experimental: { kind: 'clumps', lean: 0.4, roll: -0.3, turn: 1.2 },
    pigs: { kind: 'ring', core: 0, lean: 0.8, roll: -0.25, turn: 0 },
    cattle: { kind: 'cloud', lean: 0.8, roll: -0.2, turn: 0.5 },
    sheep: { kind: 'clumps', lean: 0.7, roll: 0.15, turn: 0 },
    rabbits: { kind: 'bar', lean: 0.75, roll: 0.2, turn: 0.6 },
    salmon: { kind: 'spiral', arms: 2, wind: 1.3, core: 0.12, lean: 0.95, roll: 0.25, turn: 0.2 },
    'rainbow-trout': { kind: 'spiral', arms: 1, wind: 4.4, core: 0.14, lean: 0.8, roll: -0.1, turn: 2.4 },
    carp: { kind: 'ring', core: 0.38, lean: 0.95, roll: 0.3, turn: 0 },
    crab: { kind: 'ringbar', lean: 0.75, roll: -0.15, turn: 0.5 },
    silkworm: { kind: 'spiral', arms: 3, wind: 3, core: 0.17, lean: 0.8, roll: -0.2, turn: 0.3 },
    'black-soldier-fly': { kind: 'pair', lean: 0.85, roll: 0.1, turn: 0.3 },
    octopus: { kind: 'spiral', arms: 8, wind: 0.7, core: 0.2, lean: 0.7, roll: 0.15, turn: 0.3 }
  };
  const PER = 1e6;   // one star = one million DALYs a year
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), WARM = [255, 226, 184], STEPS = 7, TAU = 6.2832;
  /* n stars seen from above, radius 1: [x, y, colour step (0 = centre), size, brightness]. tidy: how closely the stars keep to the arms */
  function galaxyStars(n, S, r, tidy) {
    const bell = () => r() + r() - 1, disc = (R, p) => { const d = R * Math.pow(r(), p), a = r() * TAU; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const ring = (R, w) => { const d = R + w * bell(), a = r() * TAU; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const clumps = Array.from({ length: 7 }, (_, i) => { const a = i * TAU / 7 + 0.5 * bell(), d = 0.62 + 0.14 * bell(); return [Math.cos(a) * d, Math.sin(a) * d]; });
    const DRAW = {
      spiral() {
        if (r() < S.core) return disc(0.3, 1.4);
        const q = r(), d = 0.07 + 0.95 * Math.pow(q, 0.72), j = bell(), a = Math.floor(r() * S.arms) * TAU / S.arms + S.wind * Math.log(1 + 6 * d) + tidy * Math.min(1, 3 / S.arms) * Math.sign(j) * Math.pow(Math.abs(j), 1.7) * (1.45 - 0.6 * q);
        return [Math.cos(a) * d, Math.sin(a) * d];
      },
      ball: () => disc(0.8, 1.1),
      cloud() { const p = disc(1, r() < 0.4 ? 1.6 : 0.6); return [p[0], p[1] * 0.62]; },
      ring: () => (r() < S.core ? disc(0.34, 1) : ring(0.84, 0.15)),
      clumps() { if (r() < 0.14) return disc(0.2, 1); const c = clumps[Math.floor(r() * 7)], p = disc(0.24, 0.9); return [c[0] + p[0], c[1] + p[1]]; },
      bar() { const s = r() < 0.5 ? 1 : -1; if (r() < 0.45) return [bell() * 0.6, bell() * 0.1]; const u = Math.pow(r(), 0.9), a = u * 2.1, d = 0.55 + 0.4 * u; return [s * (Math.cos(a) * d + 0.09 * bell()), s * (Math.sin(a) * d + 0.09 * bell())]; },
      ringbar: () => (r() < 0.34 ? [bell() * 0.85, bell() * 0.11] : ring(0.86, 0.11)),
      pair() { const s = r() < 0.55 ? 1 : -1, k = s > 0 ? 1 : 0.75; if (r() < 0.16) return [bell() * 0.5, 0.2 * bell()]; const p = disc(0.42 * k, 1.1); return [s * 0.55 + p[0], s * 0.08 + p[1]]; }
    };
    return Array.from({ length: n }, () => { const giant = Math.pow(r(), 14), [x, y] = DRAW[S.kind](), d = Math.hypot(x, y); return [x, y, Math.min(STEPS - 1, Math.floor(d * 2 * STEPS)), 0.8 + 1.3 * giant, Math.min(1, 0.42 + 0.5 * r() + giant)]; });
  }
  /* A galaxy is drawn ONCE, seen from above, as a still picture. The browser then only leans and turns that picture (css: .gx), which the graphics card does at almost no cost.
     size: radius, as a share of the width of its box */
  function galaxy(n, size, col, S, r, o) {
    o = Object.assign({ star: 3.1, min: 0.5, glow: [5, 14], warm: WARM, tidy: 1, cls: '' }, o);
    const box = document.createElement('span'), tilt = document.createElement('span'), canvas = document.createElement('canvas'), EDGE = 1.16;   // EDGE: room for the glow
    box.className = 'gx ' + o.cls; tilt.style.width = (size * 200 * EDGE).toFixed(2) + '%'; tilt.style.transform = 'translate(-50%, -50%) rotate(' + S.roll + 'rad) scaleY(' + Math.cos(S.lean).toFixed(3) + ')'; canvas.style.setProperty('--from', S.turn + 'rad'); tilt.append(canvas); box.append(tilt);
    const stars = galaxyStars(n, S, r, o.tidy), c1 = rgb(col); let D = 0;
    const draw = (W) => {
      const g = canvas.getContext('2d'), R = D / 2 / EDGE, px = Math.max(W / 400, o.min * (devicePixelRatio || 1)) * o.star;
      const dots = Array.from({ length: STEPS }, (_, i) => {
        const k = i / (STEPS - 1), c = o.warm.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(), s = document.createElement('canvas'); s.width = s.height = 32; const x = s.getContext('2d'), f = x.createRadialGradient(16, 16, 0, 16, 16, 16);
        f.addColorStop(0, 'rgba(' + c + ',1)'); f.addColorStop(0.3, 'rgba(' + c + ',.75)'); f.addColorStop(0.6, 'rgba(' + c + ',.2)'); f.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = f; x.fillRect(0, 0, 32, 32); return s;
      });
      g.globalCompositeOperation = 'lighter';
      for (const s of stars) { const d = px * s[3]; g.globalAlpha = s[4]; g.drawImage(dots[s[2]], D / 2 + R * s[0] - d / 2, D / 2 + R * s[1] - d / 2, d, d); }
      const glow = o.glow.map((k) => { const c = document.createElement('canvas'), w = c.width = c.height = Math.max(4, Math.round(D / k)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, w, w); return c; });
      g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.5; glow.forEach((c) => g.drawImage(c, 0, 0, D, D));   // the light around the stars is their own light, blurred
      /* pure light: a faint point becomes see-through instead of dark */
      const im = g.getImageData(0, 0, D, D), p = im.data; for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]); if (m) { const k = 255 / m; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = p[i + 3] * m / 255; } } g.putImageData(im, 0, 0);
    };
    new ResizeObserver(() => { const q = Math.min(2, devicePixelRatio || 1), d = Math.round(canvas.offsetWidth * q); if (d > 3 && Math.abs(d - D) > D * 0.1) { canvas.width = canvas.height = D = d; draw(box.offsetWidth * q); } }).observe(canvas);
    return box;
  }
  /* the small galaxy beside each name of the Data tab */
  const mini = (id, kind) => { const b = galaxy(kind === 4 ? 170 : 280, 0.43, STATUS[kind], SHAPE[id], rng(seedOf(id)), { star: 4.6, glow: [4], tidy: 0.6, cls: 'mini', warm: rgb(STATUS[kind]).map((v) => Math.round(v + (255 - v) * 0.65)) }); b.setAttribute('aria-hidden', 'true'); return b; };
  function hero(h, c) {
    const items = [...c.species.map((s) => ({ id: s.id, name: 'Farmed ' + s.label.toLowerCase(), v: s.dalys, lo: s.dp5, hi: s.dp95, what: '5th to 95th percentile' })), { id: 'humans', name: 'People, all causes', v: c.humans.dalys, lo: c.humans.lo, hi: c.humans.hi, what: '95% range' }];
    const top = Math.max(...items.map((x) => x.v));
    /* the answer to the question in the title, in one sentence with its range, before the pictures */
    const share = (v) => c.pct(v / c.humans.dalys * 100), all = c.species.reduce((t, s) => t + s.dalys, 0);
    const answer = h('div', { class: 'heroanswer' },
      h('p', {}, 'With our method and default assumptions, the suffering of farmed ' + window.listNames(c.species.map((s) => s.label.toLowerCase())) + ' equals about ' + share(all) + ' of all human disease and injury.'),
      h('p', { class: 'herorange' }, 'Confidence: it exceeds all human disease and injury in ' + c.often((i) => c.combined.draws[i] * c.k > c.humans.dalys) + ' simulations, and 90 of 100 fall between ' + share(c.combined.dp5) + ' and ' + share(c.combined.dp95) + '. ', h('a', { href: '#agree' }, 'Change the assumptions')));
    return h('div', { class: 'hero' }, answer, h('div', { class: 'galaxies' }, ...items.map((x) => {
      const n = Math.round(x.v / PER), col = TINT[x.id], pic = galaxy(n, 0.47 * Math.sqrt(x.v / top), col, SHAPE[x.id] || SHAPE.chickens, rng(seedOf(x.id)));
      pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', 'A galaxy of ' + n + ' stars, one for a million DALYs a year');
      return h('figure', { class: 'galaxy', style: '--c:' + col }, pic, h('figcaption', {}, h('span', { class: 'gn' }, x.name), h('b', {}, c.big(x.v)), h('span', { class: 'gr' }, 'DALYs a year, ' + c.big(x.lo) + ' to ' + c.big(x.hi) + ' (' + x.what + ')')));
    })), h('p', { class: 'herokey' }, 'One star is one million DALYs a year. For animals this uses our defaults, with ' + c.conv + ' SADs counted as one DALY.'), odds(c));
  }

  const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'], EACH = 5;
  function hens(h) {
    const P = (window.PAIN_DAYS || []).filter((x) => /hen/i.test(x.animal)); if (!P.length) return null;
    const scen = [...new Set(P.map((x) => x.scenario))].map((s) => ({ s, d: LV.map((l) => (P.find((x) => x.scenario === s && x.intensity === l) || { days: 0 }).days) }));
    scen.sort((a, b) => b.d.reduce((x, y) => x + y, 0) - a.d.reduce((x, y) => x + y, 0));
    const show = (v) => (v < 0.01 ? v.toExponential(2).replace('e-', 'e-') : String(Number(v.toPrecision(3))));
    return h('figure', { class: 'hens' }, h('h3', {}, 'What an average hen goes through'),
      h('p', { class: 'meta' }, 'Her days in pain over a whole life, in three kinds of housing. One dot is five days at that level. Two pains felt at the same time are both counted, so the days can overlap.'),
      ...scen.map((x) => h('div', { class: 'henrow' }, h('b', {}, x.s),
        h('div', { class: 'dots', 'aria-hidden': 'true' }, ...x.d.flatMap((v, l) => Array.from({ length: Math.round(v / EACH) }, () => h('i', { style: 'background: var(--pi' + (l + 1) + ')' })))),
        h('div', { class: 'henval' }, ...x.d.map((v, l) => h('span', {}, h('i', { style: 'background: var(--pi' + (l + 1) + ')' }), LV[l] + ' ' + show(v)))))),
      h('p', { class: 'meta' }, 'Excruciating pain lasts a few minutes, too little for one dot. The exact values are in the table at the end of stage 1.'));
  }
  return { mini, hero, hens };
  /* 50 dots = 50 equally likely results (every 2nd percentile of the simulation), placed on a log scale. Blue: less than all human disease; gold: more */
  function odds(c) {
    const NS = 'http://www.w3.org/2000/svg', el = (t, a, tx) => { const e = document.createElementNS(NS, t); Object.keys(a).forEach((k) => e.setAttribute(k, a[k])); if (tx) e.textContent = tx; return e; };
    const D = Float64Array.from(c.combined.draws).sort(), k = c.fd / c.conv / c.humans.dalys * 100, n = D.length, Q = Array.from({ length: 50 }, (_, i) => D[Math.floor((i + 0.5) / 50 * n)] * k);
    const over = Math.round(D.filter((v) => v * k > 100).length / n * 100), mid = D[Math.floor(n / 2)] * k;
    const small = window.innerWidth < 600, W = small ? 390 : 900, H = 250, x0 = 14, x1 = W - 14, lo = Math.log10(Math.min(3, Q[0] / 1.3)), hi = Math.log10(Math.max(3000, Q[49] * 1.3)), X = (v) => x0 + (x1 - x0) * (Math.log10(v) - lo) / (hi - lo), r = small ? 3.6 : 8, base = 196, bins = {};
    const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Fifty equally likely results. Animal suffering is larger than all human disease in ' + over + ' of 100.', style: 'width:100%;max-width:900px;display:block;margin:8px auto 0' });
    Q.forEach((v) => { const b = Math.round(X(v) / (2 * r + 1)); bins[b] = (bins[b] || 0) + 1; svg.append(el('circle', { cx: b * (2 * r + 1), cy: base - r - (bins[b] - 1) * (2 * r + 1), r, fill: v > 100 ? '#f2c14e' : '#7fa8f5' })); });
    svg.append(el('line', { x1: x0, x2: x1, y1: base + 3, y2: base + 3, stroke: '#8d94c4' }));
    svg.append(el('line', { x1: X(100), x2: X(100), y1: 18, y2: base + 3, stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }));
    const t = (x, y, s, a, size, fill) => svg.append(el('text', { x, y, 'text-anchor': a || 'middle', fill: fill || '#c2c5e6', 'font-size': size || 15 }, s));
    t(X(100) - 8, 30, 'People weigh more', 'end', 16, '#7fa8f5'); t(X(100) + 8, 30, 'Animals weigh more', 'start', 16, '#f2c14e');
    [[10, 'a tenth'], [100, 'equal to all human disease'], [1000, 'ten times']].forEach(([v, s]) => { t(X(v), base + 24, v + '%'); t(X(v), base + 42, small && v === 100 ? 'all human disease' : s, 'middle', 13); });
    return h_('div', svg, over, mid);
    function h_(tag, pic, o, m) { const d = document.createElement(tag); d.className = 'odds';
      const a = document.createElement('p'); a.style.cssText = 'text-align:center;margin:0;font-size:20px;color:#fff'; a.textContent = 'In ' + o + ' of 100 simulations, it is more than all human disease. The middle result is ' + c.pct(m) + '.';
      const b = document.createElement('p'); b.style.cssText = 'text-align:center;margin:4px auto 24px;font-size:13.5px;color:#c2c5e6;max-width:70ch'; b.textContent = 'Each dot is one of 50 equally likely results of our simulation. The scale multiplies by ten at each labelled step. The dots leave out doubt about the pain weights and about the scale from SADs to DALYs.';
      d.append(a, pic, b); return d; }
  }
})();
