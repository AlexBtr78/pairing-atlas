/* From printed charts to ingredients: one entry per ingredient, with evidence read in both directions. */
const Model = (() => {
  'use strict'; /* needs Fam and Kit */
  /* heads that say little without their variety: "cheese: feta" is feta, but "lemon: juice" is still lemon */
  const LOOSE = new Set('cheese,fish,nut,oil,vinegar,wine,meat,shellfish,seafood,fruit,herb,chile pepper,sauce,stock,liqueur,mushroom,bean,rice,bread,pasta,berry,sugar,salt,pepper,cuisine,game,poultry,seed,spice,bell pepper,onion,cabbage,squash,sausage,vegetable,green,olive,mustard,liquor,spirit,tea,noodle,truffle,melon'.split(','));
  const SEAS = ['spring', 'summer', 'autumn', 'winter'], ORD = { Season: SEAS, Weight: ['light', 'medium', 'heavy'], Volume: ['quiet', 'moderate', 'loud'] };
  const SYN = { fall: 'autumn', midsummer: 'summer', midwinter: 'winter', moderately: 'moderate', mild: 'quiet', delicate: 'light', warming: 'heating' };
  /* what a printed attribute covers: "autumn–spring" includes winter */
  function covers(kind, v) {
    const out = new Set(), low = v.toLowerCase(), clean = kind === 'Taste' || kind === 'Function' ? low : low.replace(/\([^)]*\)/g, '').replace(/light(?= (?:in|on|of))/g, ''), O = ORD[kind];
    if (!O) { (clean.match(/\p{L}+/gu) || []).forEach(w => out.add(SYN[w] || w)); return out; }
    if (kind === 'Season' && /year.?round/.test(clean)) { SEAS.forEach(s => out.add(s)); return out; }
    for (const part of clean.split(/[,;]/)) {
      const w = [...part.matchAll(/\p{L}+/gu)].map(m => { let x = SYN[m[0]] || m[0]; if (kind === 'Volume' && x === 'medium') x = 'moderate'; if (kind === 'Volume' && x === 'light') x = 'quiet'; if (kind === 'Weight' && x === 'moderate') x = 'medium'; return [O.indexOf(x), m.index]; }).filter(x => x[0] >= 0);
      w.forEach((x, i) => { out.add(O[x[0]]); if (i && /–/.test(part.slice(w[i - 1][1], x[1]))) for (let s = w[i - 1][0]; s !== x[0]; s = kind === 'Season' ? (s + 1) % 4 : s + Math.sign(x[0] - s)) out.add(O[s]); });
    }
    return out;
  }
  const cap = s => s.replace(/^\p{Ll}/u, c => c.toUpperCase());
  function build(K) {
    const B = K.blocks, C = K.charts, ents = [], ofChart = [], ofTerm = new Map(), bySlug = new Map(), taken = {}, ofChartSlug = [];
    const base = c => c.name.replace(/\s*(?:—|:)\s*IN GENERAL$/i, '');
    const PROPER = /\b(vermont shepherd|pacific northwest|hawaiian|japanese|maldon|banyuls|cabernet sauvignon|chardonnay|merlot|pinot noir|riesling|sauvignon blanc|spanish|christmas|kaffir|reblochon|vacherin|époisses|azeitao|garrotxa|cornish|scotch|serrano)\b/g;
    /* a readable name: "BEANS, FLAGEOLET" -> "flageolet beans", "BEEF — BRISKET" -> "beef brisket" */
    function readable(c, t) {
      const n = base(c), paren = /\((\p{Lu}[\p{Lu} ]*)\)/u.exec(n), title = x => x.toLowerCase().replace(/(^|[ (,-])\p{Ll}/gu, m => m.toUpperCase()).replace(/ Cuisine/, ' cuisine');
      let p = n.replace(/\s*\([^)]*\)/, '').split(/\s*(?:,|—|:)\s*/);
      if (/CUISINE/.test(n)) return p.length > 1 && /CUISINES?$/.test(p[0]) ? title(p[1] + ' ' + p[0]) : title(p.join(' ')) + (paren ? ' (' + title(paren[1]) + ')' : '');
      if (p.length > 1 && /^(BEEF|PORK|VEAL|LAMB)$/.test(p[0])) return (p[2] ? p[2] + ' ' + p[1] : p.join(' ')).toLowerCase().replace('beef kobe', 'Kobe beef').replace(/^filet mignon steak$/, 'filet mignon');
      if (t) return t.label.replace(/^esp\. /, '').replace(/^(\S+[^s])s (mushrooms|beans)$/, '$1 $2').replace(/’ /, '’s ');
      if (p.length > 1) { const v = p.slice(1).reverse().join(' '), last = p[0].split(' ').pop().replace(/S$/, ''); p = [/ AND |GREENS/.test(v) || v.replace(/S$/, '').endsWith(last) ? v : v.replace(/([^S])S$/, '$1') + ' ' + p[0]]; }
      return p[0].toLowerCase().replace(/\s*\/\s*/, ' / ').replace(PROPER, m => m.replace(/(^| )\p{Ll}/gu, q => q.toUpperCase()));
    }
    /* names the book joins, as a cook says them. The printed name stays under the title */
    const SHORT = { 'miso and miso soup': 'miso', 'coconut and coconut milk': 'coconut', 'eggs and egg-based dishes': 'eggs', 'coffee and espresso': 'coffee', 'peanuts and peanut butter': 'peanuts', 'calf\u2019 liver': 'calf\u2019s liver', 'curry powder and sauces': 'curry powder', 'Kaffir limes and Kaffir lime leaf': 'Kaffir limes' };
    const slug = (p, s) => { s = p + s.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (taken[s]) return s + '-' + ++taken[s]; taken[s] = 1; return s; };
    const make = (o, s) => { const e = { id: ents.length, charts: [], out: new Map(), in: new Map(), bad: new Map(), words: [], ...o, slug: s }; e.group = Fam.SUBS[e.sub][0]; ents.push(e); bySlug.set(s, e); return e; };
    /* charts, with charts the PDF prints twice sharing one entry; old links keep working */
    const late = [];
    for (const c of C) {
      const s = slug('c-', K.norm(c.name)), twin = c.ref ? null : ents.find(e => e.name === c.name); ofChartSlug[c.id] = s;
      if (c.ref) { c.slug = s; continue; }
      if (!c.pairs.length && !c.aff.length && c.targets.length === 1 && /^\(see (?!also)/i.test(c.note)) { late.push([c, s]); continue; }   // only a pointer and a quotation
      if (twin) { twin.charts.push(c); ofChart[c.id] = twin; bySlug.set(s, twin); continue; }
      const parts = base(c).replace(/\s*\([^)]*\)/, '').split(/\s*(?:,|—|:)\s*/), nat = K.norm(parts.slice().reverse().join(' ')), own = K.norm(base(c));
      const t = K.terms.get(nat) || K.terms.get(own);
      const full = readable(c, t), label = SHORT[full] || full;
      let sub = Fam.sub(nat); if (sub === 'other') sub = Fam.sub(own); if (sub === 'other') sub = Fam.sub(K.norm(parts[0]));
      ofChart[c.id] = make({ name: c.name, label, sub, charts: [c] }, s);
    }
    for (const [c, s] of late) { const e = ofChart[c.targets[0]]; e.charts.push(c); ofChart[c.id] = e; bySlug.set(s, e); }
    for (const c of C) if (c.ref) { const t = c.targets.map(x => ofChart[x]).filter(Boolean); if (t.length === 1) bySlug.set(c.slug, t[0]); else bySlug.set(c.slug, { ref: c, targets: t, slug: c.slug }); }
    /* names without a chart; "eggs and egg dishes" joins eggs, "walnut nut" joins walnut */
    const known = k => ofTerm.get(k) || (K.key.get(k) != null ? ofChart[K.key.get(k)] : null), terms = [...K.terms.values()], hold = [];
    const alias = k => { let m = / (?:and|or) /.exec(k); if (m) return known(k.slice(0, m.index)); const g = Fam.group(k), same = x => { const e = x.length > 3 && known(x); return e && e.group === g ? e : null; };
      if ((m = /^(.+) (?:wine|nut|berry|game|shellfish|seafood|fish|cured meat|herb|spice|poultry|beverage|melon)$/.exec(k))) return same(m[1]); if ((m = /^(?:fruit|puree|pureed|regular|in dessert|in cocktail) (.+)$/.exec(k))) return same(m[1]); return null; };
    for (const t of terms) { const id = K.key.get(t.k); if (id != null && ofChart[id]) ofTerm.set(t.k, ofChart[id]); else hold.push(t); }
    const fresh = t => ofTerm.set(t.k, make({ name: '', label: t.label.replace(/^— /, ''), sub: Fam.sub(t.k), key: t.k }, slug('t-', t.k)));
    const plain = hold.filter(t => !/ (and|or) |^(fruit|puree|pureed|regular|in dessert|in cocktail) | (wine|nut|berry|game|shellfish|seafood|fish|cured meat|herb|spice|poultry|beverage|melon)$/.test(t.k)); plain.forEach(fresh);
    for (const t of hold) if (!ofTerm.has(t.k)) { const e = alias(t.k); if (e) ofTerm.set(t.k, e); else fresh(t); }
    const find = k => ofTerm.get(k) || (K.key.get(k) != null ? ofChart[K.key.get(k)] : null);

    /* every printed line becomes evidence: chart -> ingredient, with its printed strength */
    const add = (map, e, lvl, line) => { const r = map.get(e.id); if (r) { r.lvl = Math.max(r.lvl, lvl); if (!r.lines.includes(line)) r.lines.push(line); } else map.set(e.id, { lvl, lines: [line] }); };
    for (const c of C) {
      const e = ofChart[c.id]; if (!e) continue; const W = new Map();
      for (const kind of ['pairs', 'avoid']) for (const i of c[kind]) {
        const P = B[i].pieces, bad = kind === 'avoid'; if (!P.length) continue;
        for (const p of P) { const x = ofTerm.get(p.k); if (!x || x === e) continue; if (bad) { add(e.bad, x, 1, i); add(x.bad, e, 1, i); } else { add(e.out, x, p.lvl, i); add(x.in, e, p.lvl, i); } }
        if (bad) continue;
        /* the word that stands for this line under the flower */
        const colon = /^[^(,]*:/.test(B[i].text), kids = colon ? P.slice(1).filter(p => !P[0].label.includes(p.label)) : [], own = kids.filter(p => LOOSE.has(P[0].k) || ofTerm.get(p.k)?.charts.length);
        let use = own.length ? own.map(p => [ofTerm.get(p.k), K.terms.get(p.k).label, p.lvl]) : null;
        if (!use || own.length < kids.length) { const h = P.find(p => ofTerm.get(p.k)?.charts.length && !kids.includes(p)) || P[0]; (use ||= []).push([ofTerm.get(h.k), K.terms.get(P[0].k)?.label || P[0].label, own.length ? P[0].lvl : B[i].lvl]); }
        for (const [x, label, lvl] of use) { if (!x || x === e && P.length > 1 && use.length > 1) continue; const o = W.get(x.id); if (o) { o.lvl = Math.max(o.lvl, lvl); if (!o.lines.includes(i)) o.lines.push(i); } else W.set(x.id, { e: x, label: x.charts.length ? x.label : label, lvl, lines: [i] }); }
      }
      for (const w of W.values()) { const o = e.words.find(q => q.e === w.e); if (o) { o.lvl = Math.max(o.lvl, w.lvl); o.lines.push(...w.lines); } else e.words.push(w); }
    }
    /* attributes */
    for (const e of ents) {
      e.has = {}; for (const c of e.charts) for (const f of c.fields) { const k = /^Technique/.test(f.k) ? 'Techniques' : f.k; const set = e.has[k] ??= new Set(); if (k === 'Techniques') f.v.toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;:]/).forEach(x => { x = Kit.canon(x.trim().replace(/\.$/, '')); if (x) set.add(x); }); else covers(k, f.v).forEach(x => set.add(x)); }
      e.title = cap(e.label);
    }
    /* flavor affinities, each part tied to an ingredient */
    const aff = []; for (const c of C) for (const i of c.aff) { const b = B[i]; aff.push({ i, c, e: ofChart[c.id], parts: b.parts.map(p => ({ t: p.t, e: find(p.k) || (p.id != null ? ofChart[p.id] : null) })) }); }

    /* how two ingredients sit together: s is the average of the marks their two charts give, never the better one alone; lvl is s rounded, halves down */
    const mean = (x, y) => x && y ? (x + y) / 2 : x || y || 0;
    /* ai: the pair is not in the book, but larder.js has it. The book always comes first */
    function rate(a, b) { const x = a.out.get(b.id), y = a.in.get(b.id), z = a.bad.get(b.id), t = x || y || z ? null : a.ai?.get(b.id), s = t ? t.lvl : mean(x?.lvl, y?.lvl); return { s, lvl: Math.ceil(s - .5), a: x, b: y, bad: z ? z.lines : null, ai: t?.by || '' }; }
    const links = e => { const m = new Map(); for (const id of new Set([...e.out.keys(), ...e.in.keys()])) m.set(id, mean(e.out.get(id)?.lvl, e.in.get(id)?.lvl)); if (e.ai) for (const [id, t] of e.ai) if (!m.has(id) && !e.bad.has(id)) m.set(id, t.lvl); return m; };
    /* everything that goes with at least one pick, best first */
    function combine(picks) {
      const L = picks.map(links), all = new Map();
      L.forEach((m, j) => m.forEach((lvl, id) => { if (picks.some(p => p.id === id)) return; if (!all.has(id)) all.set(id, { e: ents[id], lv: picks.map(() => 0) }); all.get(id).lv[j] = lvl; }));
      const R = [...all.values()]; for (const r of R) { r.n = r.lv.filter(Boolean).length; r.sum = r.lv.reduce((a, b) => a + b, 0); r.min = Math.min(...r.lv.filter(Boolean)); r.bad = picks.filter(p => p.bad.has(r.e.id)); r.ai = picks.filter(p => p.ai?.has(r.e.id) && !p.out.has(r.e.id) && !p.in.has(r.e.id)); r.use = r.e.in.size; }
      return R.sort((a, b) => b.n - a.n || b.sum - a.sum || b.min - a.min || b.use - a.use);
    }
    const trios = picks => aff.map(a => { const on = picks.filter(p => a.parts.some(x => x.e === p) || a.e === p); return { ...a, on, miss: a.parts.filter(x => !picks.includes(x.e)) }; }).filter(a => a.on.length >= Math.min(2, picks.length) && a.parts.filter(x => picks.includes(x.e)).length >= Math.min(2, picks.length)).sort((a, b) => b.on.length - a.on.length || a.miss.length - b.miss.length);
    /* the dishes chefs put on their menus: "Title — Chef, Restaurant (City)", tied to the ingredients their title names */
    const named = s => { const w = K.norm(s.toLowerCase().replace(/[^\p{L}\s’'-]/gu, ' ')).split(' ').filter(Boolean), L = []; for (let i = 0; i < w.length;) { let hit = 0; for (let n = Math.min(4, w.length - i); n; n--) { const e = find(w.slice(i, i + n).join(' ')); if (e && e.out && !['idea', 'dish', 'world'].includes(e.group)) { if (!L.includes(e)) L.push(e); hit = n; break; } } i += hit || 1; } return L; };
    const menu = [], told = new Set(), FILL = new Set('in general and the of fresh dried cuisine'.split(' '));
    /* does a title name the ingredient of a chart? by its entry, or by every telling word of its name */
    const tells = (c, title, L) => { if (!c) return false; if (L.includes(ofChart[c.id])) return true; const T = ' ' + K.norm(title.replace(/[^\p{L}\s]/gu, ' ')), w = K.norm(c.name.toLowerCase().replace(/[^\p{L}\s]/gu, ' ')).split(' ').filter(x => x.length > 2 && !FILL.has(x)); return w.length > 0 && w.every(x => T.includes(' ' + x)); };
    C.forEach((c, at) => { const mine = []; for (const i of c.dishes) for (const runs of U.dishes(B[i].runs)) {
      const text = runs.map(r => r.t).join('').trim(), cut = text.indexOf('—'); if (cut < 4 || told.has(text)) continue; told.add(text);
      const title = text.slice(0, cut).trim(), L = named(title), of = [c, C[at + 1], C[at + 2], C[at + 3]].find(x => tells(x, title, L)); // the PDF often prints a chart's dishes just before its heading
      const d = { id: menu.length, title, by: text.slice(cut + 1).trim(), i, p: B[i].p, ents: L }; menu.push(d); mine.push([d, of]);
    }
    /* a title that names neither belongs to the chart when most of its neighbours do */
    const most = mine.filter(x => x[1] === c).length * 2 > mine.length; for (const [d, of] of mine) { const e = ofChart[(of || (most ? c : null))?.id]; if (e && !['idea', 'dish', 'world'].includes(e.group) && !d.ents.includes(e)) d.ents.unshift(e); } });
    return { K, ofChartSlug, ents, bySlug, ofChart, ofTerm, find, rate, combine, trios, aff, ORD, cap, menu };
  }
  return { build, ORD, SEAS };
})();
if (typeof module !== 'undefined') module.exports = Model;
