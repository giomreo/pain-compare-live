/* DALYs COUNTRY BY COUNTRY, animals and people (only SADs are shown in the Data tab): the world map of the Dashboard and steps C6.3 and S2.4 of the Data tab.
   window.countryBurden(load) gives { G, human, compute }:
     G        the counts and the farming systems of js/hen-systems.js
     shrimp   { country code: { name, tonnes, by: { species group: tonnes } } }, farmed in 2024 (FAO)
     human    { country code: { name, v, lo, hi } }, DALYs of people in a year (GBD 2023, all causes)
     compute(guess)   with the assumptions in use: { rows: { code: { name, hens, meat, sads, daly, human, sys, shrimp, shrimpSads, shrimpDaly } }, per, chosen }
                      sads and daly are those of chickens; a country without farmed shrimp in FAO's data has 0 shrimp
                      sys: 'own' (own farming figure), 'est' (average of the region, only when guess is true), 'chosen' (shares typed in Agree to disagree), null (no figure: no value for animals)
                      null while the assumptions are still loading
   Chickens and shrimp only. Rabbits (experimental) are added by the Dashboard, from js/rabbit-total.js. Nothing is rounded. */
(function () {
  /* cages in the European Union count as furnished, elsewhere as conventional, as in step C3.2 */
  const EU = 'AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE'.split(' ');
  window.EU27 = EU;   // also for the rabbits of the map (js/rabbit-total.js)
  let once = null;
  window.countryBurden = (load) => (once = once || Promise.all([window.henSystems(load), load('data/ihme/gbd-2023-dalys-by-country.csv'), load('data/fao/fao-farmed-shrimp-2020-2024.csv')]).then(([G, t, f]) => {
    const i = (k) => t[0].indexOf(k), human = {};
    t.slice(1).forEach((r) => { human[G.code(r[i('location')])] = { name: r[i('location')].replace(/ \(.*\)$/, ''), v: parseFloat(r[i('dalys')]), lo: parseFloat(r[i('dalys_lower_95')]), hi: parseFloat(r[i('dalys_upper_95')]) }; });
    /* step S2.4: the tonnes of each country, by the same three groups of species as the world count */
    const shrimp = {}, j = (k) => f[0].indexOf(k);
    f.slice(1).filter((r) => r[j('PERIOD')] === '2024').forEach((r) => { const v = parseFloat(r[j('VALUE')]) || 0, c = G.code(r[j('country')]), g = window.SHRIMP.groupOf(r[j('scientific_name')]), x = (shrimp[c] = shrimp[c] || { name: r[j('country')].replace(/ \(.*\)$/, ''), tonnes: 0, by: {} }); x.tonnes += v; x.by[g] = (x.by[g] || 0) + v; });
    function compute(guess) {
      const T = window.CHICKEN_TOTAL, C = window.CHICKEN_COUNTS, all = window.ANIMALS && window.ANIMALS.totals(), rate = window.CHOICES.rate(); if (!T || !C || !all || !rate) return null;
      const one = (s) => (T.rows.find((r) => r.group === 'Laying hens' && r.system === s) || {}).perChicken, meatTotal = T.rows.filter((r) => r.group !== 'Laying hens').reduce((a, r) => a + r.total, 0);
      const per = { free: one('Cage-free'), conv: one('Conventional cage'), furn: one('Furnished cage'), meat: meatTotal / C.meatChickens, shrimp: window.SHRIMP_TOTAL.total / window.SHRIMP_TOTAL.shrimp, toDaly: all.fd / rate }, groups = window.SHRIMP.data.count.groups;
      const chosen = !!window.CHOICES.state.mix.hens, n = C.hensCageFree + C.hensConventional + C.hensFurnished, mine = (C.hensCageFree * per.free + C.hensConventional * per.conv + C.hensFurnished * per.furn) / n;
      const rows = {}; new Set([...Object.keys(G.hens), ...Object.keys(G.meat), ...Object.keys(human), ...Object.keys(shrimp)]).forEach((c) => {
        const q = G.own[c] || (guess && G.fill[c]), H = G.hens[c], M = G.meat[c], cages = EU.includes(c) ? per.furn : per.conv;
        const sys = chosen ? 'chosen' : G.own[c] ? 'own' : q ? 'est' : null, hen = chosen ? mine : q ? (q.s[0] * cages + (q.s[1] + q.s[2] + q.s[3]) * per.free) / (q.s[0] + q.s[1] + q.s[2] + q.s[3]) : null;
        const sads = hen != null && H && M ? H.v * C.factor * hen + M.v * per.meat : null;
        const X = shrimp[c], ns = X ? groups.reduce((a, g) => a + (X.by[g.id] || 0) / g.t1 * g.n1, 0) : 0;
        rows[c] = { name: (H || M || human[c] || X).name.replace(', mainland', ''), hens: H ? H.v : null, meat: M ? M.v : null, sads, daly: sads == null ? null : sads * per.toDaly, human: human[c] ? human[c].v : null, sys: sads == null ? null : sys,
          tonnes: X ? X.tonnes : 0, shrimp: ns, shrimpSads: ns * per.shrimp, shrimpDaly: ns * per.shrimp * per.toDaly }; });
      return { rows, per, chosen };
    }
    return { G, human, shrimp, compute };
  }));
})();
