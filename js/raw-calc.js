/* Chickens > "Putting it together": step C6.1, the central total of SADs for chickens, walked through.
   For each system: chickens a year x (days in pain at each level x its weight) x welfare range x chance of sentience.
   Reads the choices from the other stages live (window.PAIN_DAYS, window.CHICKEN_COUNTS, window.ASSUMPTIONS) and repaints when one changes.
   Nothing is rounded in the calculation. */
(function () {
  window.drawChickenTotal = function (S, root) {
    const { h } = S;
    const step = window.stepBox(h, { id: 'C6.1', title: 'Multiply everything, system by system',
      what: 'We bring the stages above together, first for one chicken, then for all the chickens that live the same way.',
      calc: [['One chicken', '(days at each pain level × weight of that level, added up) × welfare range × chance of sentience', 'its SADs'], ['One system', 'SADs of one chicken × chickens that live this way each year', 'SADs of the system'], ['All chickens', 'all the systems, added up', 'the total']],
      why: 'It is AIM’s formula for one weighted total, applied to every system. We also keep the four pain levels apart, in the first table below, so you can read the result without relying on the weights.' });
    const LV = ['Annoying', 'Hurtful', 'Disabling', 'Excruciating'];
    const fmt = (x, sig) => {
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a < 0.01 || a >= 1e6) { const [m, e] = x.toExponential(sig - 1).split('e'); return m + 'e' + String(Number(e)); }
      return Number(x.toPrecision(sig)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false });
    };
    const big = (x) => Math.round(x).toLocaleString('en');
    /* C6.2: simulation. 10,000 draws, fixed seed. Time in pain: the draws already made in stage 1 (C1.8). Welfare range and chance of sentience:
       drawn together from the book's range of the two multiplied (window.CALC.moral): straight lines between the published percentiles, continued to 0% and 100% with the slope of the nearest segment, kept between 0 and 1. */
    const { DRAWS, pct } = window.CALC;   // the calculation itself is in js/calc-core.js
    const stepC2 = window.stepBox(h, { id: 'C6.2', title: 'Work out how uncertain the total is',
      what: ['We redo the whole calculation ' + DRAWS.toLocaleString('en') + ' times.', 'Each time, we take one of the days in pain simulated in step C1.8, and pick at random how much a chicken can feel. Rethink Priorities’ book gives the range of the welfare range and the chance of sentience already multiplied (chapter 8, table 8.6, p. 233), so we use that one. Within one round, the value is the same for every chicken.', 'If you fix the welfare range yourself, the chance of sentience varies within its own range. If you fix the chance of sentience, we keep the book’s range and scale it to your value.', 'We report the 5th to 95th percentile of all the totals.'],
      why: 'A single number would look far more certain than it is. AIM reports ranges in the same way.',
      limits: 'Some things do not vary here: the number of chickens, the pain weights (you can switch them instead), and any value you type yourself. The true uncertainty is therefore wider than the range shown.' });
    const bookCard = S.fileCard(window.fileFor(window.CALC.MORAL, 'chickens'));
    const out = h('div', {}, h('p', { class: 'meta' }, 'Waiting for the stages above\u2026'));
    root.append(out, h('div', { class: 'conn' }), window.solidBox(h, 'chickens', 'total'));
    /* C6.3: the total cut by country, in SADs (js/country-dalys.js). No DALYs for animals in the Data tab: that comparison is only in Results and on the Dashboard */
    const byCountry = h('div', {}), all = h('div', { hidden: 'hidden' }); root.append(h('h4', { class: 'sysgroup' }, 'Country by country, for the world map only'), byCountry);
    window.countryBurden(S.load).then((B) => {
      const pct2 = (x) => (x * 100).toFixed(2) + '%', num = (x, f) => h('td', { class: 'num' }, x == null ? '' : (f || big)(x)), add = (R, k) => Object.values(R).reduce((t, x) => t + (x[k] || 0), 0), heads = (L) => h('thead', {}, h('tr', {}, L.map((x) => h('th', {}, x))));
      const draw = () => {
        const E = B.compute(true), O = B.compute(false), T = window.CHICKEN_TOTAL; if (!E || !O) return; const p = E.per, n = Object.values(O.rows).filter((x) => x.sads != null).length;
        const rows = Object.entries(E.rows).filter(([, x]) => x.sads != null).sort((x, y) => y[1].sads - x[1].sads), from = { own: 'Own figure', est: 'Average of the region', chosen: 'Your shares' };
        const line = ([, x]) => h('tr', {}, h('td', {}, x.name), num(x.hens), num(x.meat), num(x.sads), h('td', {}, from[x.sys])), H = ['Country', 'Laying hens', 'Meat chickens a year', 'SADs a year', 'How hens are farmed'];
        all.replaceChildren(h('div', { class: 'table-wrap' }, h('table', {}, heads(H), h('tbody', {}, rows.map(line)))));
        byCountry.replaceChildren(window.stepBox(h, { id: 'C6.3', title: 'Cut the total by country',
          what: ['We redo step C6.1 for each country, with its own number of chickens and its own farming systems.', 'On the world map of the Dashboard, ' + n + ' countries with a figure on how hens are farmed have a value of their own. The others take the average of their region (step C3.5) and are hatched. Untick \u201cEstimate missing countries\u201d to leave them empty.'],
          calc: [['One hen', 'SADs in a conventional cage', fmt(p.conv, 5)], ['', 'in a furnished cage', fmt(p.furn, 5)], ['', 'cage-free', fmt(p.free, 5)], ['One meat chicken', 'SADs of all meat chickens \u00f7 their number', fmt(p.meat, 5)],
            ['China', big(E.rows.CHN.hens) + ' laying hens \u00d7 ' + fmt(window.CHICKEN_COUNTS.factor, 6) + ' (step C2.2) \u00d7 SADs per hen, following its farming systems + ' + big(E.rows.CHN.meat) + ' meat chickens \u00d7 ' + fmt(p.meat, 5), big(E.rows.CHN.sads) + ' SADs']],
          why: 'It shows in which countries farmed chickens suffer the most.',
          check: 'Added up, all the countries give ' + pct2(add(E.rows, 'sads') / T.total) + ' of the SADs of step C6.1, or ' + pct2(add(O.rows, 'sads') / T.total) + ' without the estimated countries.',
          limits: ['Cages count as furnished in the European Union and as conventional elsewhere, as in step C3.2.', 'We found no farming systems by country for meat chickens, so each one gets the world average.', 'If you change how hens are kept in Agree to disagree, every country takes your shares.'] }), h('div', { class: 'conn' }),
          h('div', { class: 'pbox final' }, h('div', { class: 'phead' }, h('b', {}, 'Result: the ten countries with the most SADs of chickens'), h('span', { class: 'pnote' }, 'used in the Dashboard')),
            h('div', { class: 'table-wrap' }, h('table', {}, heads(H), h('tbody', {}, rows.slice(0, 10).map(line)))),
            h('button', { class: 'btn', type: 'button', onclick: () => window.openTable({ title: 'SADs of chickens a year in every country', note: 'With the assumptions in use. Countries without their own farming figure are estimated.', body: all }) }, 'View table of every country'), all));
      };
      draw(); const again = () => { if (!document.body.contains(byCountry)) { document.removeEventListener('assumptions-changed', again); document.removeEventListener('choices-changed', again); return; } if (all.closest('dialog')) return; draw(); };
      document.addEventListener('assumptions-changed', again); document.addEventListener('choices-changed', again); setTimeout(again, 1500);
    }).catch((e) => { console.error(e); byCountry.replaceChildren(h('p', { class: 'warn' }, 'The files by country could not be loaded.')); });

    /* C6.4: SADs per year lived, for finding C of The big picture. No total uses it */
    const yearBox = h('div', {}); root.append(h('h4', { class: 'sysgroup' }, 'Per year lived, for The big picture only'), yearBox);
    window.lifeLengths(S.load).then(() => {
      const f = window.RAW_FILES.find((x) => x.path === 'data/wfi/chicken-life-lengths.csv'), card = S.fileCard(f), slot = h('div', {}); yearBox.replaceChildren(card, h('div', { class: 'conn' }), slot);
      const n3 = (x) => Number(x.toPrecision(3)).toLocaleString('en'), num = (t) => h('td', { class: 'num' }, t);
      const draw = () => {
        const A = window.ANIMALS, T = A.totals(); if (!T || !A.lifeDays(A[0])) return;
        const C = A[0], L = C.lives(), kind = (re, name) => { const X = L.filter((l) => re.test(l.group)), n = X.filter((l) => !l.part).reduce((t, l) => t + l.n, 0); return { name, n, days: X.filter((l) => !l.part).reduce((t, l) => t + C.life(l) * l.n, 0) / n, per: X.reduce((t, l) => t + l.total, 0) / n }; };
        const hen = kind(/hens/i, 'Laying hen'), meat = kind(/^Meat/, 'Meat chicken'), avg = (a) => ({ name: 'Average ' + a.one, days: A.lifeDays(a), per: A.average(a).per });
        const rows = [hen, meat, avg(C)];
        slot.replaceChildren(window.stepBox(h, { id: 'C6.4', title: 'Divide the SADs of one life by its length',
          what: ['We take the SADs of one average life, and divide them by the number of days lived. Then we multiply by 365.', 'For hens, we take the middle of the range of WFI: 70 weeks. The average chicken mixes hens and meat chickens, following their numbers.'],
          calc: [['Length of an average chicken life', '(' + big(hen.n) + ' hens \u00d7 ' + n3(hen.days) + ' + ' + big(meat.n) + ' meat chickens \u00d7 ' + n3(meat.days) + ') \u00f7 all of them', n3(rows[2].days) + ' days'], ['SADs per year lived', 'SADs in one life \u00f7 days lived \u00d7 365', 'SADs a year']],
          why: 'An animal that lives longer has more time to suffer. This shows how bad each day is, whatever the length of the life.',
          limits: ['The lengths are assumptions of WFI, not counts. Within the range of 60 to 80 weeks, a hen goes from ' + n3(hen.per / 420 * 365) + ' down to ' + n3(hen.per / 560 * 365) + ' SADs per year lived.', 'For hens, WFI only studied the laying phase. The first 20 weeks count as days lived, but without pain, so the figure for hens is probably too low.', 'Chickens that die early are not taken into account.', 'Few of these animals live a whole year. It is a way to compare, not a real year.'] }), h('div', { class: 'conn' }),
          h('div', { class: 'pbox final' }, h('div', { class: 'phead' }, h('b', {}, 'Result: SADs per year lived'), h('span', { class: 'pnote' }, 'used in The big picture')),
            h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Animal', 'Days lived', 'SADs in one life', 'SADs per year lived'].map((x) => h('th', {}, x)))), h('tbody', {}, rows.map((r) => h('tr', {}, h('td', {}, r.name), num(n3(r.days)), num(n3(r.per)), num(h('b', {}, n3(r.per / r.days * 365)))))))),
            h('p', { class: 'meta' }, 'These numbers follow the choices in use. The big picture keeps our defaults.')));
      };
      draw(); const again = () => { if (!document.body.contains(yearBox)) { document.removeEventListener('assumptions-changed', again); return; } draw(); }; document.addEventListener('assumptions-changed', again); setTimeout(again, 1500);
    }).catch((e) => { console.error(e); yearBox.replaceChildren(h('p', { class: 'warn' }, 'The file on the length of life could not be loaded.')); });

    const paint = () => {
      const A = window.ASSUMPTIONS || {}, C = window.CHICKEN_COUNTS, PD = window.PAIN_DAYS;
      /* Dashboard overrides (window.OVERRIDES) win over the Data tab values and apply to every species. Default: no override. */
      const OV = window.OVERRIDES || {}, UNITS = ['Annoying-pain days', 'Disabling-pain days'];
      let w = A.painWeightsInUnit, unitName = A.painUnit;
      if (OV.weights != null || OV.unit != null) {
        const sel = A.sel || {}, o = (A.painWeightOptions || [])[OV.weights != null ? OV.weights : (sel.weights || 0)], un = OV.unit != null ? OV.unit : (sel.unit || 0);
        if (o) { const kk = un === 0 ? o.w[0] : o.w[2]; w = o.w.map((x) => x / kk); unitName = UNITS[un]; }
      }
      const os = window.ownValue('sentience', 'chickens'), or = window.ownValue('welfareRange', 'chickens');   // typed for chickens, or for every animal
      const sAdata = A.sentience, rAdata = A.welfareRange;
      const sA = sAdata && (os != null ? { chickens: os, p05: os, p50: os, p95: os } : sAdata);
      const rA = rAdata && (or != null ? { chickens: or, p05: or, p50: or, p95: or } : rAdata);
      const s = sA && sA.chickens, r = rA && rA.chickens;
      const overridden = [OV.weights != null || OV.unit != null ? 'pain-level weights or unit' : null, os != null ? 'sentience' : null, or != null ? 'welfare range' : null].filter(Boolean);
      if (!window.CALC.ready({ C, PD, w, sA, rA })) return;
      const unit = unitName.toLowerCase();
      /* Dashboard: pain levels switched off count for nothing (weight 0). 'w' keeps the real weights (they are needed to convert to disabling-pain days). */
      const on = (OV.levels && OV.levels.length === 4) ? OV.levels : [true, true, true, true], wEff = w.map((x, i) => (on[i] ? x : 0));
      const { rows, total, tot, gtot, stot, lev, sim, groups } = window.CALC.compute({ w: wEff, sA, rA, C, PD, cap: !!OV.cap });
      const sum = (f) => rows.filter(f).reduce((t, x) => t + x.total, 0);
      window.CHICKEN_TOTAL_SIM = Object.assign({ unit: unitName }, sim);
      window.CHICKEN_SYS_DRAWS = Object.fromEntries(rows.map((x, i) => [x.g + '|' + x.s, stot[i]]));   // the same, system by system
      window.CHICKEN_TOT_DRAWS = tot;   // the simulated totals, so that other animals can be added up draw by draw
      window.CHICKEN_TOTAL = { total, rows: rows.map((x) => ({ group: x.g, system: x.s, chickens: x.n, perChicken: x.per, total: x.total })), unit: unitName, overridden, sentience: s, welfareRange: r, weightsUsed: w, levelsOn: on.slice() };
      const td = (t, c) => h('td', c ? { class: c } : {}, t);
      const body = [];
      groups.forEach((g) => { body.push(h('tr', { class: 'grouprow' }, h('td', { colspan: '5' }, h('b', {}, g)))); rows.filter((x) => x.g === g).forEach((x) => body.push(h('tr', {}, td(x.s), td(big(x.n), 'num'), td(fmt(x.weighted, 6), 'num'), td(fmt(x.per, 6), 'num'), td(fmt(x.total, 6), 'num')))); });
      const table = h('div', { class: 'table-wrap' }, h('table', {},
        h('thead', {}, h('tr', {}, ['System', 'Chickens a year', 'Weighted days in pain per chicken', 'SADs per chicken', 'SADs a year'].map((x) => h('th', {}, x)))),
        h('tbody', {}, ...body)));
      const levCentral = (gi) => LV.map((_, l) => rows.filter((x) => gi === 3 || x.g === groups[gi]).reduce((t, x) => t + x.n * x.d[l] * r * s, 0));
      window.CHICKEN_TOTAL.weightedByLevel = LV.map((_, l) => levCentral(3)[l] * wEff[l]);
      window.CHICKEN_TOTAL.weights = wEff.slice();
      window.CHICKEN_TOTAL.byLevel = [0, 1, 2, 3].map((gi) => ({ group: gi === 3 ? 'All chickens' : groups[gi], central: levCentral(gi), p5: LV.map((_, l) => pct(lev[gi][l], 0.05)), p95: LV.map((_, l) => pct(lev[gi][l], 0.95)) }));
      const levBox = h('div', { class: 'pbox final' },
        h('div', { class: 'phead' }, h('b', {}, 'Result: SADs of chickens a year, each pain level on its own'), h('span', { class: 'pnote' }, 'no pain-level weights')),
        h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Group', ...LV].map((x) => h('th', {}, x)))),
          h('tbody', {}, ...window.CHICKEN_TOTAL.byLevel.map((g, gi) => h('tr', {}, gi === 3 ? h('td', {}, h('b', {}, g.group)) : td(g.group),
            ...g.central.map((c, l) => h('td', { class: 'num' }, gi === 3 ? h('b', {}, fmt(c, 4)) : fmt(c, 4), h('br'), h('small', { class: 'muted' }, fmt(g.p5[l], 3) + ' to ' + fmt(g.p95[l], 3))))))))),
        h('div', { class: 'minirow' }, ...LV.map((n, l) => { const b = window.CHICKEN_TOTAL.byLevel[3]; return window.simHisto(h, lev[3][l], { small: true, name: n, color: 'var(--pi' + (l + 1) + ')', central: b.central[l], p5: b.p5[l], p95: b.p95[l] }); })),
        h('p', { class: 'meta' }, 'Each value is days at that level \u00d7 chickens \u00d7 welfare range \u00d7 chance of sentience, with its range in small type. The levels are not added up here, because a day of annoying pain is not a day of excruciating pain. The small graphs show the 10,000 simulated totals of each level: dashed lines for the 5th and 95th percentile, a solid line for the main estimate. Their axis is a log scale.'));
      const final = h('div', { class: 'pbox final' },
        h('div', { class: 'phead' }, h('b', {}, 'Result: SADs of chickens a year, one weighted total'), h('span', { class: 'pnote' }, 'used in Results')),
        h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Group', 'SADs a year', '5th to 95th percentile', 'Share'].map((x) => h('th', {}, x)))),
          h('tbody', {}, ...groups.map((g, gi) => h('tr', {}, td(g), td(fmt(sum((x) => x.g === g), 6), 'num'), td(fmt(pct(gtot[gi], 0.05), 3) + ' to ' + fmt(pct(gtot[gi], 0.95), 3), 'num'), td(fmt(sum((x) => x.g === g) / total * 100, 3) + '%', 'num'))),
            h('tr', {}, h('td', {}, h('b', {}, 'All chickens')), h('td', { class: 'num' }, h('b', {}, fmt(total, 6))), h('td', { class: 'num' }, h('b', {}, fmt(sim.p5, 3) + ' to ' + fmt(sim.p95, 3))), td('100%', 'num'))))),
        window.simHisto(h, tot, { name: 'Chickens', central: total, p5: sim.p5, p95: sim.p95 }),
        window.simShape(h, 'Chickens', 'a chicken', sA, rA),
        h('p', { class: 'meta' }, 'Simulated mean ' + fmt(sim.mean, 4) + ', median ' + fmt(sim.p50, 4) + '. The main estimate uses the published means. The simulated mean can differ a little, because several inputs lean to one side.'),
        overridden.length ? h('p', { class: 'warn' }, 'You have set your own value for: ' + overridden.join(', ') + '. The numbers here use it. To go back, press “Reset” at the top right.') : null,
        h('p', { class: 'meta' }, 'One SAD is one day at the level of ' + unit.replace('-pain days', ' pain') + ' as a human would feel it. The total follows the choices made in Agree to disagree. The slaughter of laying hens is missing, because WFI has no stunning data for hens.'));
      out.replaceChildren(step, h('div', { class: 'conn' }), h('div', { class: 'pbox none' }, h('b', {}, 'Each system, multiplied out'), table), h('div', { class: 'conn' }), bookCard, h('div', { class: 'conn' }), stepC2, h('div', { class: 'conn' }), levBox, h('div', { class: 'conn' }), final);
      const ec = document.getElementById('end-chart'); if (ec) ec.replaceChildren(window.drawTotalBar(h, { levels: true }));
      const en = document.getElementById('end-note');
      if (en) en.textContent = fmt(total, 6) + ' SADs a year with the current choices (5th to 95th percentile: ' + fmt(sim.p5, 3) + ' to ' + fmt(sim.p95, 3) + '). Missing, for lack of pain data: the killing of male chicks, hatcheries, the rearing of young hens, breeding males, the other harms of breeding hens and the transport of meat chickens. The real total is probably higher.';
    };
    paint();
    const on = () => { if (!document.body.contains(out)) { document.removeEventListener('assumptions-changed', on); return; } paint(); };
    document.addEventListener('assumptions-changed', on);
  };
})();
