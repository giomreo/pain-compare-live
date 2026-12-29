/* HENS BY FARMING SYSTEM, COUNTRY BY COUNTRY: for the Dashboard (the graph of farming systems, and the world map through js/country-dalys.js) and step C3.5 of the Data tab. No total of the tool uses it.
   window.henSystems(load) gives { own, regions, fill, hens, meat, code, where }:
     own     { country code: { name, year, s } }        the latest published shares; s = [cages, barn, free range, organic] in %
     regions [ { name, s, n, hens, all } ]              the average of each region, weighted by the hens of the countries that have a figure
     fill    { country code: { name, region, s } }      the countries without a figure: they take the average of their region
     hens, meat { country code: { name, v, year } }     the FAO counts
   Nothing is rounded. */
(function () {
  const FILES = ['data/fao/fao-laying-hens-all-countries.csv', 'data/fao/fao-chickens-slaughtered-by-country.csv', 'data/owid/eggs-by-housing-system.csv', 'data/owid/world-regions.csv'];
  /* names that FAO writes in another way than Our World in Data */
  const ALIAS = { 'United States of America': 'USA', 'United Kingdom of Great Britain and Northern Ireland': 'GBR', 'Russian Federation': 'RUS', 'Iran (Islamic Republic of)': 'IRN', 'T\u00fcrkiye': 'TUR', 'Venezuela (Bolivarian Republic of)': 'VEN', 'Netherlands (Kingdom of the)': 'NLD', 'China, mainland': 'CHN', 'China, Taiwan Province of': 'TWN', 'Taiwan Province of China': 'TWN', 'China, Hong Kong SAR': 'HKG', 'China, Macao SAR': 'MAC', 'Bolivia (Plurinational State of)': 'BOL', 'Brunei Darussalam': 'BRN', 'Cabo Verde': 'CPV', "Democratic People's Republic of Korea": 'PRK', 'Republic of Korea': 'KOR', 'Democratic Republic of the Congo': 'COD', "Lao People's Democratic Republic": 'LAO', 'Republic of Moldova': 'MDA', 'Syrian Arab Republic': 'SYR', 'United Republic of Tanzania': 'TZA', 'Viet Nam': 'VNM', 'Timor-Leste': 'TLS', 'Micronesia (Federated States of)': 'FSM', "C\u00f4te d'Ivoire": 'CIV' };
  /* the Americas are cut in two, because the United States and Canada, which have their own figures, farm very differently from their neighbours */
  const region = (code, r) => (code === 'USA' || code === 'CAN' ? 'United States and Canada' : r === 'North America' || r === 'South America' ? 'Latin America and the Caribbean' : r);
  let once = null;
  window.henSystems = (load) => (once = once || Promise.all(FILES.map(load)).then((T) => {
    const [hen, meat, sys, reg] = T.map((t) => t.slice(1).map((r) => Object.fromEntries(t[0].map((k, i) => [k, r[i]]))));
    const byName = {}, where = {}; reg.forEach((r) => { if (r.Code) { byName[r.Entity] = r.Code; where[r.Code] = region(r.Code, r['World region according to OWID']); } });
    const code = (n) => ALIAS[n] || byName[n] || n, count = (R) => Object.fromEntries(R.map((r) => [code(r.Area), { name: r.Area.replace(/ \(.*\)$/, ''), v: parseFloat(r.Value) * 1000, year: r.Year }]));
    const K = Object.keys(sys[0]).slice(3), own = {}, H = count(hen), regions = {}, fill = {};
    sys.forEach((r) => { if (!own[r.Code] || +r.Year > own[r.Code].year) own[r.Code] = { name: r.Entity, year: +r.Year, region: where[r.Code], s: K.map((k) => parseFloat(r[k]) || 0) }; });
    Object.keys(H).forEach((c) => { const g = where[c]; if (!g) return; const R = regions[g] = regions[g] || { name: g, n: 0, missing: 0, hens: 0, all: 0, w: [0, 0, 0, 0] }; R.all += H[c].v; if (own[c]) { R.n++; R.hens += H[c].v; own[c].s.forEach((x, i) => { R.w[i] += x * H[c].v; }); } else R.missing++; });
    Object.values(regions).forEach((R) => { R.s = R.w.map((x) => x / R.hens); });
    Object.keys(H).forEach((c) => { const g = where[c]; if (g && !own[c]) fill[c] = { name: H[c].name, region: g, s: regions[g].s }; });
    return { code, own, regions: Object.values(regions).sort((a, b) => b.all - a.all), fill, hens: H, meat: count(meat), where };
  }));
})();
