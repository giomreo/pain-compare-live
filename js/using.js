/* Suggestion 22: quote, cite, copy a link to your assumptions, download the data, report an error.
   A link holds only what differs from our defaults (?set=...). Numbers in the sentence are read from the calculation. */
(function () {
  'use strict';
  const LIVE = 'https://giomreo.github.io/pain-compare-live/', ISSUES = 'https://github.com/giomreo/pain-compare-live/issues/new';
  const DATA = {"files":["data/ciwf/eu-furnished-cage-share.csv","data/counts/crab-mean-weights.csv","data/counts/fish-mean-weights.csv","data/counts/published-counts.csv","data/efsa/rabbits-other-figures.csv","data/efsa/rabbits-severity-scores.csv","data/efsa/rabbits-shares-and-time.csv","data/fao/fao-chickens-slaughtered-by-country.csv","data/fao/fao-chickens-slaughtered-regions-2024.csv","data/fao/fao-eu-laying-hens-2024.csv","data/fao/fao-farmed-fish-crabs-octopus.csv","data/fao/fao-farmed-shrimp-2020-2024.csv","data/fao/fao-laying-hens-all-countries.csv","data/fao/fao-laying-hens-by-country.csv","data/fao/fao-rabbits-by-country.csv","data/fao/fao-shrimp-farming-systems.csv","data/fao/fao-silkworm-cocoons-2024.csv","data/fao/fao-world-2024-chickens.csv","data/fao/fao-world-2024-mammals.csv","data/faunalytics/laying-hen-replacement-parameters.csv","data/guyonnet/world-laying-hens-by-housing-system.csv","data/ihme/gbd-2023-dalys-by-country.csv","data/ihme/gbd-2023-global-dalys.csv","data/ihme/gbd-2023-global-life-expectancy.csv","data/ihme/gbd-2023-global-ylds.csv","data/owid/eggs-by-housing-system.csv","data/owid/eggs-cage-free.csv","data/owid/world-regions.csv","data/own/rabbits-pain-levels.csv","data/own/sads-per-daly-conversion.csv","data/own/welfare-range-by-animal.csv","data/stunning/published-stunning-shares.csv","data/stunning/wfi-stunning-scenarios.csv","data/systems/eu-rabbits-by-country-2016.csv","data/systems/farming-systems.csv","data/wfi/broiler-farm-time-in-pain.csv","data/wfi/broiler-stunning-time-in-pain.csv","data/wfi/chicken-life-lengths.csv","data/wfi/laying-hens-time-in-pain.csv"],"sources":[{"folder":"fao","name":"FAO, FAOSTAT and fisheries statistics","link":"https://www.fao.org/faostat/en/#data/QCL","licence":"CC BY 4.0 for FAOSTAT; other FAO pages: licence not checked"},{"folder":"wfi","name":"Welfare Footprint Institute","link":"https://welfarefootprint.org/datasets","licence":"CC BY 4.0"},{"folder":"ihme","name":"IHME, Global Burden of Disease 2023","link":"https://www.healthdata.org/research-analysis/gbd","licence":"non-commercial use only; sharing allowed"},{"folder":"own","name":"Our own values and assumptions","link":"https://giomreo.github.io/pain-compare-live/","licence":"no licence chosen yet for this tool"},{"folder":"owid","name":"Our World in Data","link":"https://ourworldindata.org/grapher/continents-according-to-our-world-in-data","licence":"licence not checked"},{"folder":"ciwf","name":"Compassion in World Farming","link":"https://www.compassioninfoodbusiness.com/media/7455153/review-of-global-egg-production-2023.pdf","licence":"licence not checked"},{"folder":"efsa","name":"EFSA","link":"https://pmc.ncbi.nlm.nih.gov/articles/PMC7008839/","licence":"licence not checked"},{"folder":"faunalytics","name":"Faunalytics","link":"https://faunalytics.org/global-chick-culling-2019-2024","licence":"licence not checked"},{"folder":"counts","name":"Published counts and weights, named in each file","link":"https://pmc.ncbi.nlm.nih.gov/articles/PMC10936281/","licence":"licence not checked"},{"folder":"guyonnet","name":"Guyonnet, named in the Data tab","link":"","licence":"licence not checked"},{"folder":"stunning","name":"Stunning sources, named in each file","link":"","licence":"licence not checked"},{"folder":"systems","name":"Sources on farming systems, named in each file","link":"","licence":"licence not checked"}],"out":[{"name":"Ambitious Impact (AIM) sheets","link":"https://docs.google.com/spreadsheets/d/1poQ2wpGvH_rbov90R0hGAefvQDsidipHPxyhQ0wYfBs"},{"name":"Rethink Priorities (shrimp code, moral weights)","link":"https://docs.google.com/document/d/1xUvMKRkEOJQcc6V7VJqcLLGAJ2SsdZno0jTIUb61D8k/edit"}]};
  const KEYS = ['weights', 'unit', 'cap', 'levels', 'sent', 'sentOwn', 'welf', 'welfOwn', 'rate', 'rateOwn', 'sentBy', 'welfBy', 'mix'];
  const version = () => (window.PROJECT_LOG && window.PROJECT_LOG.updated) || '';
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => { if (v == null) return; if (k === 'onclick') e.addEventListener('click', v); else e.setAttribute(k, v); }); e.append(...kids.flat().filter((x) => x != null)); return e; };

  /* ---------- the link ---------- */
  function link() {
    const C = window.CHOICES, url = location.href.split('#')[0].split('?')[0];
    if (!C || !C.mine().length) return url + location.hash;
    const o = {}; KEYS.forEach((k) => { o[k] = C.state[k]; });
    const A = window.ASSUMPTIONS; if (A.painWeightOptions[C.state.weights].own) o.own = A.ownWeights.slice();
    return url + '?set=' + encodeURIComponent(JSON.stringify(o)) + location.hash;
  }
  function copy(text, button) {
    const was = button.textContent, done = () => { button.textContent = 'Copied'; setTimeout(() => { button.textContent = was; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => window.prompt('Copy this', text)); else window.prompt('Copy this', text);
  }
  function reopen() {
    const q = new URLSearchParams(location.search).get('set'); if (!q) return;
    let o; try { o = JSON.parse(q); } catch (e) { return; }
    let tries = 0; const wait = setInterval(() => {
      const C = window.CHOICES; if (++tries > 200) clearInterval(wait);
      if (!C || C.state.rate == null || !window.setPainWeights || !window.setChickenPick || !window.ANIMALS.totals()) return;
      clearInterval(wait);
      const set = {}; KEYS.forEach((k) => { if (o[k] !== undefined && o[k] !== null) set[k] = o[k]; });
      if (o.own && window.ASSUMPTIONS.ownWeights) window.ASSUMPTIONS.ownWeights.splice(0, 4, ...o.own.map(Number));
      C.set(set);
    }, 150);
  }

  /* ---------- the download: a zip file, written here (stored, not compressed) ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const le = (...v) => { const out = []; v.forEach(([x, n]) => { for (let i = 0; i < n; i++) out.push((x >>> (8 * i)) & 255); }); return new Uint8Array(out); };
    files.forEach((f) => { const name = enc.encode(f.name), head = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc(f.bytes), 4], [f.bytes.length, 4], [f.bytes.length, 4], [name.length, 2], [0, 2]];
      const local = le([0x04034b50, 4], ...head); parts.push(local, name, f.bytes);
      dir.push(le([0x02014b50, 4], [20, 2], ...head, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), name); at += local.length + name.length + f.bytes.length; });
    const size = dir.reduce((t, x) => t + x.length, 0);
    return new Blob([...parts, ...dir, le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2])], { type: 'application/zip' });
  }
  const about = () => ['PAIN.compare, data files, version of ' + version(), LIVE, '', 'INCLUDED, by folder: source, link, licence', ...DATA.sources.map((s) => 'data/' + s.folder + '/  ' + s.name + (s.link ? '  ' + s.link : '') + '  Licence: ' + s.licence), '',
    'LEFT OUT, because we found no licence that lets us pass them on. Get them from their source:', ...DATA.out.map((s) => s.name + '  ' + s.link), '', 'Licences as far as we checked them. Check with the source before you republish a file.', ''].join('\n');
  function download(button) {
    button.disabled = true; button.textContent = 'Preparing\u2026';
    Promise.all(DATA.files.map((p) => fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.arrayBuffer(); }).then((b) => ({ name: p, bytes: new Uint8Array(b) })))).then((files) => {
      files.unshift({ name: 'SOURCES-AND-LICENCES.txt', bytes: new TextEncoder().encode(about()) });
      const a = h('a', { href: URL.createObjectURL(zip(files)), download: 'pain-compare-data.zip' }); document.body.append(a); a.click(); a.remove();
      button.disabled = false; button.textContent = 'Download the data';
    }).catch((e) => { button.disabled = false; button.textContent = 'A file did not load: try again'; });
  }

  /* ---------- the section at the foot of the Credits page (js/log.js) ---------- */
  function fill(box) {
    if (window.DEFAULT_START && window.DATA_LOAD) window.DEFAULT_START(window.DATA_LOAD);
    const button = (t, f) => h('button', { type: 'button', class: 'btn', onclick: (e) => f(e.target) }, t);
    const cite = 'PAIN.compare, version of ' + version() + '. ' + LIVE;
    const report = ISSUES + '?title=' + encodeURIComponent('Error report') + '&body=' + encodeURIComponent('Page: \nWhat is wrong: \nSource that shows it: \n\nVersion: ' + version());
    box.replaceChildren(
      h('h3', {}, 'How to cite it'), h('p', {}, cite), button('Copy the citation', (b) => copy(cite, b)),
      h('h3', {}, 'Share your own assumptions'), h('p', {}, 'A link that opens the tool with the assumptions you have chosen.'), button('Copy link', (b) => copy(link(), b)),
      h('h3', {}, 'The data'), h('p', {}, 'One zip file with the data files, their sources and licences. The sheets of Ambitious Impact and the files of Rethink Priorities are left out, because we found no licence for them: the file gives their links.'), button('Download the data', download),
      h('h3', {}, 'Report an error'), h('p', {}, 'Reports are public, on the GitHub page of this tool. You need a free GitHub account.'), h('a', { class: 'btn', href: report, target: '_blank', rel: 'noopener' }, 'Report an error'));
  }
  const look = () => { const b = document.querySelector('.using'); if (b && !b.dataset.on) { b.dataset.on = '1'; fill(b); } };
  new MutationObserver(() => { look(); topButton(); }).observe(document.documentElement, { childList: true, subtree: true });
  /* "Copy link" beside "Reset" in the top bar, shown when something was changed */
  let top = null;
  function topButton() {
    const r = document.getElementById('resetbtn'); if (!r) return;
    if (!top) { top = h('button', { type: 'button', id: 'linkbtn', class: 'linkbtn', onclick: () => copy(link(), top) }, 'Copy link'); }
    if (top.previousElementSibling !== r) r.after(top);
    const hide = r.hidden; if (top.hidden !== hide) top.hidden = hide;
  }
  document.addEventListener('choices-changed', () => setTimeout(topButton, 50));
  reopen(); look();
})();
