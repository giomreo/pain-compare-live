/* Stages 2 and 3 of the Chickens timeline: chicken numbers (root), then farming systems and slaughter (S.systems).
   Two files side by side (FAO flock, WFI's weeks of laying), a step under each, then one box with the numbers so far.
   Nothing is rounded in the calculation. */
(function () {
  window.drawChickenNumbers = function (S, root) {
    const { h, load, fileCard, rawFile } = S;
    const fao = rawFile('data/fao/fao-world-2024-chickens.csv');
    const fau = rawFile('data/faunalytics/laying-hen-replacement-parameters.csv'), len = rawFile('data/wfi/chicken-life-lengths.csv');
    const guy = rawFile('data/guyonnet/world-laying-hens-by-housing-system.csv');
    const stunPub = rawFile('data/stunning/published-stunning-shares.csv'), faoEU = rawFile('data/fao/fao-chickens-slaughtered-regions-2024.csv'), wfiSc = rawFile('data/stunning/wfi-stunning-scenarios.csv');
    const owidCF = rawFile('data/owid/eggs-cage-free.csv'), faoCty = rawFile('data/fao/fao-laying-hens-by-country.csv');
    const faoEUh = rawFile('data/fao/fao-eu-laying-hens-2024.csv'), furn = rawFile('data/ciwf/eu-furnished-cage-share.csv');
    const conn = () => h('div', { class: 'conn' });
    const sig = (x, k) => Number(x.toPrecision(k)).toLocaleString('en', { maximumFractionDigits: 12, useGrouping: false });
    const big = (x) => Math.round(x).toLocaleString('en');
    const bn = (x) => sig(x / 1e9, 3) + ' billion';
    const step = (s) => window.stepBox(h, s);
    const slotL = h('div', { class: 'stepslot' }), slotR = h('div', { class: 'stepslot' });
    const left = h('div', { class: 'lane' }, fileCard(fao), conn(), slotL, conn());
    const right = h('div', { class: 'lane' }, fileCard(len), conn(), slotR, conn());
    const result = h('div', { class: 'span2' }, h('p', { class: 'meta' }, 'Loading…'));
    root.append(h('div', { class: 'tl2' }, left, right, result), conn(), window.solidBox(h, 'chickens', 'count'));
    root.append(h('div', { class: 'tl2 maponly' }, h('h4', { class: 'span2' }, 'For comparison only, in the check of step C2.2'), h('div', { class: 'lane' }, fileCard(fau))));
    /* the same counts country by country: for steps C3.5 and C6.3 (the world map), not for the totals */
    root.append(h('div', { class: 'tl2 maponly' }, h('h4', { class: 'span2' }, 'By country, for the world map only'),
      h('div', { class: 'lane' }, fileCard(rawFile('data/fao/fao-chickens-slaughtered-by-country.csv'))), h('div', { class: 'lane' }, fileCard(rawFile('data/fao/fao-laying-hens-all-countries.csv')))));
    Promise.all([load(fao.path), load(fau.path), load(guy.path), load(owidCF.path), load(faoCty.path), load(stunPub.path), load(faoEU.path), load(faoEUh.path), load(furn.path), load(len.path)]).then(([fr, pr, gr, cr, hcr, spr, fer, euh, fur, lenr]) => {
      const P = {}; pr.slice(1).forEach((r) => { P[r[0]] = parseFloat(r[1]); });
      const F = {}; const hd = fr[0]; const ie = hd.indexOf('Element'), iv = hd.indexOf('Value'), iu = hd.indexOf('Unit');
      fr.slice(1).forEach((r) => { F[r[ie]] = { v: parseFloat(r[iv]), unit: r[iu] }; });
      /* weeks of laying: the ones WFI's time in pain covers (40 to 60, middle 50), so that every week of a hen that is counted also has its pain */
      const lay = lenr.find((r) => r[0] === 'Laying hens (laying only)').slice(1, 3).map((d) => parseFloat(d) / 7), layMid = (lay[0] + lay[1]) / 2, YEAR = 52, factor = YEAR / layMid;
      const fauFactor = P.weeks_per_year / (P.laying_weeks * (1 - P.pre_lay_mortality) * (1 - P.in_lay_mortality / 2));
      const k = 1000;   // FAO unit "1000 An" = thousands of animals
      const laying = F['Laying'].v * k, killed = F['Producing Animals/Slaughtered'].v * k;
      const hensYear = laying * factor;
      window.HEN_TURNOVER = factor;
      window.CHICKEN_COUNTS = { factor, layingFlock: laying, hensPerYear: hensYear, meatChickens: killed, overlapMax: hensYear };
      slotL.replaceWith(step({ id: 'C2.1', title: 'Count the meat chickens',
        what: 'FAO writes its numbers in thousands. We count every chicken slaughtered in a year as one meat chicken.',
        calc: [['Meat chickens', big(F['Producing Animals/Slaughtered'].v) + ' × 1,000', big(killed)]],
        why: 'A meat chicken lives a few weeks, so the number slaughtered in a year is also the number of lives lived.',
        limits: 'FAO’s figure may include some old laying hens: at the very most ' + bn(hensYear) + ', or ' + sig(hensYear / killed * 100, 2) + '% of it. The closest figure we found is from a model of FAO: farms that keep hens for eggs give 6% of the world\u2019s poultry meat, by weight (FAO, 2013, i3460e, p. 6). It is not a count of birds, so we do not correct for it.' }));
      slotR.replaceWith(step({ id: 'C2.2', title: 'Turn the hens alive today into hen lives per year',
        what: 'FAO counts the hens alive and laying on a given day. The Welfare Footprint Institute (WFI) gives the pain of ' + layMid + ' weeks of laying. So we divide the 52 weeks of a year by ' + layMid + ': this is how many of those lives fit in the place of one hen in a year.',
        calc: [['Lives per hen counted', YEAR + ' \u00f7 ' + layMid, sig(factor, 6)], ['Hen lives a year', big(laying) + ' laying hens \u00d7 ' + sig(factor, 6), big(hensYear)], ['If hens lay for ' + lay[0] + ' or ' + lay[1] + ' weeks', big(laying) + ' \u00d7 ' + sig(YEAR / lay[0], 3) + ' or \u00d7 ' + sig(YEAR / lay[1], 3), bn(laying * YEAR / lay[0]) + ' or ' + bn(laying * YEAR / lay[1])]],
        why: 'The number of hens and their time in pain must cover the same weeks. If we counted hens over a longer life than the one WFI describes, some of their weeks would have no pain at all.',
        check: 'Faunalytics uses a formula with ' + P.laying_weeks + ' weeks of laying to count the chicks killed when flocks are replaced. It would give ' + bn(laying * fauFactor) + ' hens a year.',
        limits: ['WFI says that laying lasts from ' + lay[0] + ' to ' + lay[1] + ' weeks, so the number of hens could be about a quarter higher or a sixth lower. The range of our total does not include this.', 'A pain that comes only once, at the end of life, is counted slightly too often if hens live longer than ' + (layMid + 20) + ' weeks.'] }));
      const G = {}; gr.slice(1).forEach((r) => { G[r[0]] = parseFloat(r[1]); });
      const row = (a, b, c) => h('tr', {}, h('td', {}, a), h('td', { class: 'num' }, b), h('td', {}, c));
      result.replaceChildren(h('div', { class: 'pbox final' },
        h('div', { class: 'phead' }, h('b', {}, 'Result: chicken lives per year, world, 2024'), h('span', { class: 'pnote' }, 'split in stage 3')),
        h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Group', 'Number', 'Note'].map((x) => h('th', {}, x)))),
          h('tbody', {},
            row('Laying hens', big(hensYear), 'FAO laying hens \u00d7 ' + sig(factor, 6) + ' (step C2.2).'),
            row('Meat chickens', big(killed), 'FAO chickens slaughtered (step C2.1).'))))));
      /* C3.1: hens by housing system. OWID cage-free share per country where it exists, Guyonnet's world share for the rest. */
      const own = {};   // latest year per OWID country
      cr.slice(1).forEach((r) => { const y = +r[2], v = parseFloat(r[3]); if (!own[r[0]] || y > own[r[0]].y) own[r[0]] = { y, v }; });
      const fh = hcr[0], iA = fh.indexOf('Area'), iV = fh.indexOf('Value');
      const faoC = {}; hcr.slice(1).forEach((r) => { faoC[r[iA]] = parseFloat(r[iV]) * 1000; });
      const alias = { 'United States': 'United States of America', 'United Kingdom': 'United Kingdom of Great Britain and Northern Ireland', 'Russia': 'Russian Federation', 'Iran': 'Iran (Islamic Republic of)', 'Turkey': 'T\u00fcrkiye', 'Venezuela': 'Venezuela (Bolivarian Republic of)', 'Netherlands': 'Netherlands (Kingdom of the)' };
      let covFlock = 0, covCF = 0, nC = 0;
      Object.keys(own).forEach((e) => { const a = faoC[alias[e] || e]; if (a === undefined) return; nC++; covFlock += a; covCF += a * own[e].v / 100; });
      const restFlock = laying - covFlock, gShare = G.indoor_cage_free + G.free_range_and_organic;
      const cfCovered = covCF * factor, cfRest = restFlock * gShare * factor, free = cfCovered + cfRest, caged = hensYear - free;
      window.CHICKEN_COUNTS.hensCaged = caged; window.CHICKEN_COUNTS.hensCageFree = free;
      const n4 = step({ id: 'C3.1', title: 'Split the hens: caged or cage-free',
        what: ['For ' + nC + ' countries, which hold ' + sig(covFlock / laying * 100, 3) + '% of the world’s laying hens, we multiply the latest cage-free share by the country’s number of hens.', 'For all the other hens, we use the world shares of Guyonnet.', 'Whatever is left is in cages.'],
        calc: [['World cage-free share', sig(G.indoor_cage_free * 100, 3) + '% indoor + ' + sig(G.free_range_and_organic * 100, 3) + '% free-range and organic', sig(gShare * 100, 3) + '%'], ['Cage-free, ' + nC + ' countries', 'cage-free hens of each country, added up, \u00d7 ' + sig(factor, 6) + ' (step C2.2)', big(cfCovered)], ['Cage-free, elsewhere', big(restFlock) + ' hens \u00d7 ' + sig(gShare * 100, 3) + '% \u00d7 ' + sig(factor, 6), big(cfRest)], ['Caged', big(hensYear) + ' hen lives (step C2.2) \u2212 all the cage-free', big(caged)]],
        why: 'Time in pain differs a lot between housing systems, so each one needs its own number of hens. Country figures come first because they are more precise; the world figure only fills the gaps.',
        limits: ['The country shares come from different years, from 2013 to 2025.', 'Guyonnet\u2019s shares are for commercial hens only, but FAO counts every hen. Backyard flocks lay about 7.3% of the world\u2019s eggs (Compassion in World Farming, 2023). Nobody has measured their time in pain, so they are counted like the others, and many of them as caged.'] });
      const sec = h('div', { class: 'tl2' },
        h('div', { class: 'lane' }, fileCard(owidCF), conn(), fileCard(guy), conn()),
        h('div', { class: 'lane' }, fileCard(faoCty), conn()),
        h('div', { class: 'span2' }, n4, conn(),
          h('div', { class: 'pbox none' }, h('b', {}, 'So far: hen lives per year, caged or cage-free'),
            h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Housing system', 'Number', 'Note'].map((x) => h('th', {}, x)))),
              h('tbody', {},
                row('Cage-free, countries with their own figure', big(cfCovered), nC + ' countries: cage-free share \u00d7 laying hens \u00d7 ' + sig(factor, 6) + '.'),
                row('Cage-free, rest of the world', big(cfRest), big(restFlock) + ' laying hens \u00d7 ' + sig(gShare * 100, 3) + '% (Guyonnet) \u00d7 ' + sig(factor, 6) + '.'),
                row('Caged', big(caged), 'All the other hens. Split again in step C3.2.'),
                row('All hens', big(hensYear), sig(free / hensYear * 100, 3) + '% cage-free.')))))));
      S.systems.replaceChildren(h('h4', { class: 'sysgroup' }, 'Laying hens: how they are housed'), sec);
      /* C3.2: caged hens, conventional versus furnished. Furnished cages counted only in the EU (the only figure published). */
      const euHens = parseFloat(euh[1][euh[0].indexOf('Value')]) * 1000, fShare = parseFloat(fur[1][3]);
      const euRow = cr.slice(1).reduce((t, r) => { if (window.EU27.includes(r[1])) t[r[0]] = faoC[alias[r[0]] || r[0]]; return t; }, {}), euN = Object.keys(euRow).filter((e) => euRow[e] !== undefined);
      const euCaged = 1 - euN.reduce((t, e) => t + euRow[e] * own[e].v / 100, 0) / euN.reduce((t, e) => t + euRow[e], 0);
      const furnished = Math.min(caged, euHens * fShare * factor), conventional = caged - furnished;
      window.CHICKEN_COUNTS.hensConventional = conventional; window.CHICKEN_COUNTS.hensFurnished = furnished;
      const n4b = step({ id: 'C3.2', title: 'Split the cages: conventional or furnished',
        what: 'Furnished cages are larger, with a perch and a nest. In the EU, ' + sig(fShare * 100, 3) + '% of hens lived in one in 2025. We apply this share to the hens FAO counts there in 2024, and count all other caged hens in conventional cages.',
        calc: [['Furnished cages', big(euHens) + ' \u00d7 ' + sig(fShare, 3) + ' \u00d7 ' + sig(factor, 6) + ' (step C2.2)', big(furnished)], ['Conventional cages', big(caged) + ' \u2212 ' + big(furnished), big(conventional)]],
        why: 'The two kinds of cage do not cause the same pain.',
        check: 'The country shares of step C3.1 give almost the same: ' + sig(euCaged * 100, 3) + '% of EU hens in cages.',
        limits: 'We found no figure for furnished cages outside the EU, so the few that exist there are counted as conventional.' });
      const sec2 = h('div', { class: 'tl2' },
        h('div', { class: 'lane' }, conn(), fileCard(faoEUh), conn()),
        h('div', { class: 'lane' }, conn(), fileCard(furn), conn()),
        h('div', { class: 'span2' }, n4b, conn(),
          h('div', { class: 'pbox none' }, h('b', {}, 'Hen lives per year, by housing system'),
            h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Housing system', 'Number', 'Note'].map((x) => h('th', {}, x)))),
              h('tbody', {},
                row('Cage-free', big(free), 'From step C3.1.'),
                row('Furnished cages (EU only)', big(furnished), 'EU hens \u00d7 ' + sig(fShare * 100, 3) + '% \u00d7 ' + sig(factor, 6) + '.'),
                row('Conventional cages', big(conventional), 'All other caged hens.'),
                row('All hens', big(hensYear), 'Same total as in step C2.2.'))))),
          conn(),
          window.CHOICES.mixTable(h, ['hens'])));
      S.systems.append(sec2);
      /* C3.3 and C3.4: meat chickens by farm system and stunning method. Best estimate from published shares + switchable guesses. */
      const SP = {}; spr.slice(1).forEach((r) => { SP[r[0] + '|' + r[1]] = parseFloat(r[2]); });
      const fhd = fer[0], iAr = fhd.indexOf('Area'), iVl = fhd.indexOf('Value');
      const KS = {}; fer.slice(1).forEach((r) => { KS[r[iAr]] = parseFloat(r[iVl]) * 1000; });
      const CAS = 'controlled atmosphere stunning (CAS)', SK = 'Electrical Waterbath: stun-kill', LC = 'Electrical Waterbath: low carcass damage';
      const regs = [
        { name: 'European Union', n: KS['European Union (27)'], cas: SP['European Union|' + CAS], wb: SK, src: 'EU survey 2021' },
        { name: 'United States', n: KS['United States of America'], cas: SP['United States|' + CAS], wb: LC, src: 'US report 2019' },
        { name: 'United Kingdom', n: KS['United Kingdom of Great Britain and Northern Ireland'], cas: SP['United Kingdom|' + CAS], wb: SK, src: 'survey of England and Wales, 2024' }];
      const known = regs.reduce((t, r) => t + r.n, 0), china = KS['China, mainland'];
      regs.push({ name: 'Rest of the world (including China)', n: killed - known, cas: 0, wb: LC, src: 'our guess: no gas, waterbath as in the US' });
      const tot = { cas: 0, sk: 0, lc: 0 };
      regs.forEach((r) => { r.casN = r.n * r.cas; r.wbN = r.n - r.casN; tot.cas += r.casN; if (r.wb === SK) tot.sk += r.wbN; else tot.lc += r.wbN; });
      const casShare = tot.cas / killed, skShare = tot.sk / killed, lcShare = tot.lc / killed;
      const est = step({ id: 'C3.3', title: 'Estimate how the world’s chickens are stunned',
        what: ['Chickens are stunned before slaughter with gas (also called controlled atmosphere stunning, or CAS) or in an electrical waterbath.', 'EU, US and UK: we multiply the published share of gas by the chickens slaughtered there. The rest go to the waterbath.', 'Everywhere else: we assume no gas.', 'WFI models several waterbath settings. We use “stun-kill” for the EU and the UK, and “low carcass damage” for the US and the rest of the world, where WFI says each is typical.'],
        why: 'We found no world figure, so we combine the published ones and guess the rest.',
        limits: ['The guess matters: in the “low carcass damage” setting, WFI estimates that 5 to 70% of birds are immobilised but still conscious.', 'Mainland China (' + big(china) + ' chickens, ' + sig(china / killed * 100, 2) + '% of the world) has no published figure and is part of the rest of the world.', 'Birds killed without any stunning are counted with the waterbath: 1% in the US and 2.8% in the UK. WFI gives no time in pain for them, so theirs is probably too low.', 'We found nothing on how often gas stunning is done badly, and count all of it as done properly. That may be generous.'] });
      const rr = (r) => h('tr', {}, h('td', {}, r.name), h('td', { class: 'num' }, big(r.n)), h('td', { class: 'num' }, sig(r.cas * 100, 3) + '%'), h('td', {}, r.src), h('td', { class: 'num' }, big(r.casN)), h('td', {}, r.wb.replace('Electrical Waterbath: ', '')), h('td', { class: 'num' }, big(r.wbN)));
      const estTable = h('div', { class: 'pbox none' }, h('b', {}, 'How chickens are stunned, world, 2024: our estimate'),
        h('div', { class: 'table-wrap' }, h('table', {}, h('thead', {}, h('tr', {}, ['Region', 'Chickens slaughtered', 'Share stunned with gas', 'Where the share comes from', 'Birds: gas', 'Waterbath setting', 'Birds: waterbath'].map((x) => h('th', {}, x)))),
          h('tbody', {}, ...regs.map(rr),
            h('tr', { class: 'total' }, h('td', {}, 'World'), h('td', { class: 'num' }, big(killed)), h('td', { class: 'num' }, sig(casShare * 100, 3) + '%'), h('td', {}, ''), h('td', { class: 'num' }, big(tot.cas)), h('td', {}, ''), h('td', { class: 'num' }, big(tot.sk + tot.lc)))))),
        h('p', { class: 'meta' }, 'In the terms of the WFI file: ' + sig(casShare * 100, 3) + '% “Multi-stage CO2: proper”, ' + sig(skShare * 100, 3) + '% “Electrical Waterbath: stun-kill” and ' + sig(lcShare * 100, 3) + '% “Electrical Waterbath: low carcass damage”.'));
      /* our estimate is the default; the sliders let you choose other shares (each group always adds up to 100%) */
      window.ASSUMPTIONS = window.ASSUMPTIONS || {};
      window.ASSUMPTIONS.stunShares = { CO2proper: casShare, stunKill: skShare, lowCarcassDamage: lcShare };
      const farmRows0 = [{ name: 'Conventional', share: 1 }, { name: 'Reformed (BCC)', share: 0 }];
      const stunRows0 = [{ name: 'Electrical Waterbath: proper', share: 0 }, { name: SK, share: skShare }, { name: LC, share: lcShare }, { name: 'Multi-stage CO2: proper', share: casShare }, { name: 'Multi-stage CO2: poor', share: 0 }];
      const n5 = step({ id: 'C3.4', title: 'Split the meat chickens by farm and by stunning method',
        what: ['We multiply the ' + big(killed) + ' meat chickens by the share of each farm system and of each stunning method.', 'Stunning: the shares come from step C3.3.', 'Farms: we count every chicken as conventional.'],
        why: 'Each system has its own time in pain.',
        limits: 'We found no world share for farms that follow the Better Chicken Commitment (BCC), a set of higher welfare standards. These shares are among the weaker numbers on this page, so you can try others in Agree to disagree. The number of chickens stays the same.' });
      /* the shares can be changed in Agree to disagree (js/choices.js); ours are the default */
      const CC = window.CHICKEN_COUNTS;
      window.CHOICES.addMix([
        { id: 'hens', title: 'Laying hens, by housing', total: hensYear, rows: [{ name: 'Cage-free', share: free / hensYear }, { name: 'Conventional cages', share: conventional / hensYear }, { name: 'Furnished cages', share: furnished / hensYear }],
          apply: (r) => { CC.hensCageFree = r[0].n; CC.hensConventional = r[1].n; CC.hensFurnished = r[2].n; CC.hensCaged = r[1].n + r[2].n; } },
        { id: 'farm', title: 'Meat chickens, by farm', total: killed, rows: farmRows0, apply: (r) => { CC.broilerFarm = r; } },
        { id: 'stun', title: 'Meat chickens, by stunning method', minor: 'A smaller question: how meat chickens are stunned before slaughter', total: killed, rows: stunRows0, apply: (r) => { CC.broilerStunning = r; } }]);
      const sliders5 = window.CHOICES.mixTable(h, ['farm', 'stun']);
      const sec5 = h('div', { class: 'tl2' },
        h('div', { class: 'lane' }, fileCard(stunPub), conn(), fileCard(wfiSc), conn()),
        h('div', { class: 'lane' }, fileCard(faoEU), conn()),
        h('div', { class: 'span2' }, est, conn(), estTable, conn(), n5, conn(), sliders5, conn(), window.solidBox(h, 'chickens', 'systems')));
      S.systems.append(h('h4', { class: 'sysgroup' }, 'Meat chickens: how they are farmed and slaughtered'), sec5);
      /* C3.5: hens by system in every country, for the world map (js/hen-systems.js) */
      const slotG = h('div', { class: 'span2' }, h('p', { class: 'meta' }, 'Loading…'));
      S.systems.append(h('h4', { class: 'sysgroup' }, 'Country by country, for the world map only'),
        h('div', { class: 'tl2' }, h('div', { class: 'lane' }, fileCard(rawFile('data/owid/eggs-by-housing-system.csv')), conn()), h('div', { class: 'lane' }, fileCard(rawFile('data/owid/world-regions.csv')), conn()), slotG));
      window.henSystems(load).then((G) => {
        const pct = (x) => x.toFixed(2) + '%', add = (k) => G.regions.reduce((t, r) => t + r[k], 0), heads = (L) => h('thead', {}, h('tr', {}, L.map((x) => h('th', {}, x)))), num = (x) => h('td', { class: 'num' }, x), SY = ['Cages', 'Barn or aviary', 'Free range', 'Organic'];
        const asia = G.regions.find((r) => r.name === 'Asia');
        const all = h('div', { hidden: 'hidden' }, h('div', { class: 'table-wrap' }, h('table', {}, heads(['Country', 'Laying hens', ...SY, 'Where the shares come from']),
          h('tbody', {}, Object.keys(G.hens).sort((a, b) => G.hens[b].v - G.hens[a].v).map((c) => { const o = G.own[c], q = o || G.fill[c]; return h('tr', {}, h('td', {}, G.hens[c].name), num(big(G.hens[c].v)), ...(q ? q.s.map((x) => num(pct(x))) : SY.map(() => num(''))), h('td', {}, o ? 'Own figure, ' + o.year : q ? 'Average of ' + q.region : 'None')); })))));
        slotG.replaceChildren(step({ id: 'C3.5', title: 'Estimate the farming systems of the countries without a figure',
          what: [Object.keys(G.own).length + ' countries, with ' + sig(add('hens') / add('all') * 100, 3) + '% of the world’s laying hens, have their own figure.', 'The other ' + Object.keys(G.fill).length + ' take the average of their region. They are marked as estimated everywhere, and hatched on the map. Untick “Estimate missing countries” on the Dashboard to see only the countries with their own figure.', 'In the average, a country with more hens counts more. The number of hens comes from the file by country of stage 2.'],
          calc: [['Asia, in cages', 'hens in cages in its ' + asia.n + ' countries with a figure ÷ the ' + big(asia.hens) + ' laying hens of these countries', pct(asia.s[0])]],
          why: 'Neighbouring countries tend to farm in more similar ways than the world as a whole. We cut the Americas in two, because the United States and Canada, which both have their own figure, farm very differently from the rest.',
          limits: ['An average can be far from the truth for a single country.', 'Africa has little data: ' + G.regions.find((r) => r.name === 'Africa').n + ' countries, some with figures from 2013.', 'We found no file of this kind for meat chickens.', 'No total of the tool uses these estimates.'] }), conn(),
          h('div', { class: 'pbox final' }, h('div', { class: 'phead' }, h('b', {}, 'Result: average farming systems of hens, by region')),
            h('div', { class: 'table-wrap' }, h('table', {}, heads(['Region', 'Countries with a figure', 'Countries estimated', ...SY]), h('tbody', {}, G.regions.map((r) => h('tr', {}, h('td', {}, r.name), num(r.n), num(r.missing), ...r.s.map((x) => num(pct(x)))))))),
            h('button', { class: 'btn', type: 'button', onclick: () => window.openTable({ title: 'Farming systems of hens, every country', note: 'Laying hens: FAO, 2024 or latest year.', body: all }) }, 'View table of every country'), all));
      }).catch((e) => { console.error(e); slotG.replaceChildren(h('p', { class: 'warn' }, 'The files by country could not be loaded.')); });
    }).catch((e) => { console.error(e); [result, S.systems].forEach((x) => x.replaceChildren(h('p', { class: 'warn' }, 'The files behind the chicken numbers could not be loaded.'))); });
  };
})();
