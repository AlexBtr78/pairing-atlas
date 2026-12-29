/* Makes world.js, the outlines of the map, from Natural Earth (public domain, 1:50m).
   In an empty folder: npm i world-atlas@2 topojson-client@3 topojson-simplify@3 d3-geo@3
   then: node /path/to/tools/make-world.js > /path/to/world.js
   The names on the left are those of Natural Earth, the ones on the right those of PLACES in cookbook.js. */
const path = require('path'), at = n => require(require.resolve(n, { paths: [process.cwd()] }));
const C = require('../cookbook.js'), topo = at('world-atlas/countries-50m.json'), { feature } = at('topojson-client'), S = at('topojson-simplify');
const NAMES = { 'Faeroe Is.': 'Faroe Islands', 'Bosnia and Herz.': 'Bosnia', Macedonia: 'North Macedonia', 'Cabo Verde': 'Cape Verde', "Côte d'Ivoire": 'Ivory Coast', 'Central African Rep.': 'Central African Republic', 'Dem. Rep. Congo': 'DR Congo', 'Eq. Guinea': 'Equatorial Guinea', 'São Tomé and Principe': 'São Tomé and Príncipe', 'S. Sudan': 'South Sudan', eSwatini: 'Eswatini', Macao: 'Macau', 'South Korea': 'Korea', 'Timor-Leste': 'East Timor', 'Dominican Rep.': 'Dominican Republic', 'St. Vin. and Gren.': 'Saint Vincent', 'Antigua and Barb.': 'Antigua and Barbuda', 'St. Kitts and Nevis': 'Saint Kitts and Nevis', 'United States of America': 'United States', 'Solomon Is.': 'Solomon Islands', 'Marshall Is.': 'Marshall Islands', 'N. Cyprus': 'Cyprus', Somaliland: 'Somalia' };
/* no outline of their own at this scale: a point is enough */
const POINTS = { Tibet: [30.5, 88.5], Tuvalu: [-8.5, 179.2] };
(() => {
  const { geoProjection, geoPath } = at('d3-geo');
  const W = 1000, k = W / (2 * Math.PI), raw = (l, p) => [l, 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * p))]; raw.invert = (x, y) => [x, 2.5 * Math.atan(Math.exp(.8 * y)) - .625 * Math.PI];
  const TOP = raw(0, 83.7 * Math.PI / 180)[1] * k, proj = geoProjection(raw).scale(k).rotate([-11, 0]).translate([W / 2, TOP]).precision(.05), H = Math.round(TOP - raw(0, -57 * Math.PI / 180)[1] * k);
  const t = S.simplify(S.presimplify(topo), +process.argv[2] || .012), all = Object.values(C.PLACES).flatMap(p => p[1].split(',')), lands = {}, rest = [];
  const r1 = v => String(Math.round(v * 10) / 10), pen = g => { // one path with relative moves, a decimal deep
    let d = ''; const rings = (g.type === 'Polygon' ? [g] : g.type === 'MultiPolygon' ? g.coordinates.map(c => ({ type: 'Polygon', coordinates: c })) : []);
    const s = geoPath(proj).digits(4)({ type: 'FeatureCollection', features: rings.map(x => ({ type: 'Feature', geometry: x })) }) || '';
    for (const ring of s.split('Z').filter(Boolean)) { const P = ring.slice(1).split('L').map(q => q.split(',').map(v => Math.round(v * 10))); let [x, y] = P[0]; const out = [[x, y]]; for (const q of P.slice(1)) if (q[0] !== x || q[1] !== y) { [x, y] = q; out.push(q); } if (out.length < 3) continue; [x, y] = out[0]; d += `M${x} ${y}l`; d += out.slice(1).map(q => { const m = `${q[0] - x} ${q[1] - y}`; [x, y] = q; return m; }).join(' ').replace(/ -/g, '-') + 'z'; } return d;
  };
  for (const g of feature(t, t.objects.countries).features) {
    const n = NAMES[g.properties.name] || g.properties.name; if (n === 'Antarctica') continue; const d = g.geometry ? pen(g.geometry) : ''; if (!all.includes(n)) { rest.push(d); continue; }
    /* the heart of a country and its size: of its largest part, so that France is not pulled towards Guiana */
    const full = feature(topo, topo.objects.countries).features.find(f => f.id === g.id && f.properties.name === g.properties.name), parts = full.geometry.type === 'Polygon' ? [full.geometry] : full.geometry.coordinates.map(c => ({ type: 'Polygon', coordinates: c })), P = geoPath(proj), size = parts.map(p => P.area(p)), main = parts[size.indexOf(Math.max(...size))], c = P.centroid(main);
    /* islands close by belong in the picture of a country, far ones do not */
    const big = Math.max(...size); let b = P.bounds(main); parts.forEach((p, i) => { const q = P.bounds(p), far = Math.hypot(Math.max(0, q[0][0] - b[1][0], b[0][0] - q[1][0]), Math.max(0, q[0][1] - b[1][1], b[0][1] - q[1][1])); if (size[i] > big * .02 && far < 25) b = [[Math.min(b[0][0], q[0][0]), Math.min(b[0][1], q[0][1])], [Math.max(b[1][0], q[1][0]), Math.max(b[1][1], q[1][1])]]; });
    const box = [b[0][0], b[0][1], b[1][0], b[1][1]].map(r1).map(Number), had = lands[n]; if (had) { had[0] += d; continue; } lands[n] = [d, +r1(c[0]), +r1(c[1]), box];
  }
  for (const n in POINTS) { const c = proj([POINTS[n][1], POINTS[n][0]]).map(r1).map(Number); lands[n] = ['', c[0], c[1], [c[0] - 4, c[1] - 4, c[0] + 4, c[1] + 4]]; }
  const lost = all.filter(n => !lands[n]); if (lost.length) console.error('No outline for', lost.join(', '));
  console.log(`/* The outlines of the map: Natural Earth, public domain, made simpler by tools/make-world.js. Not written by hand.\n   lands: {country: [outline in tenths, x and y of its middle, [left, top, right, bottom]]}. rest: land that is no country of PLACES */\nconst WORLD = {"w":${W},"h":${H},"top":${TOP.toFixed(3)},"rest":${JSON.stringify(rest.join(''))},"lands":{\n${Object.entries(lands).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([n, v]) => JSON.stringify(n) + ':' + JSON.stringify(v)).join(',\n')}\n}};`);
})();
