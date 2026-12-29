/* The recipes that come with the app. dishes.js holds them as plain text, one block each, so that they can be read and corrected by hand.
   This file turns that text into recipes and sorts them. It needs neither the PDF nor the page. */
const Cookbook = (() => {
  'use strict';
  /* what it is: [name, family whose colour and drawing it borrows, shelf] */
  const KINDS = {
    starter: ['Starters and snacks', 'herb', 'Meals'],     vegetables: ['Vegetables, beans, tofu', 'veg', 'Meals'], meat: ['Meat and poultry', 'meat', 'Meals'], fish: ['Fish and seafood', 'fish', 'Meals'], 'pasta-rice': ['Pasta, rice, noodles', 'grain', 'Meals'],
    soup: ['Soups', 'dish', 'Meals'], side: ['Salads and sides', 'root', 'Meals'], eggs: ['Eggs and breakfast', 'dairy', 'Meals'], bread: ['Breads and doughs', 'nut', 'Meals'], dessert: ['Desserts', 'sweet', 'Meals'],
    sauce: ['Sauces and dips', 'sauce', 'Basics'], broth: ['Broths and stocks', 'oil', 'Basics'], larder: ['Spice mixes, pickles, jams', 'spice', 'Basics'],
    cocktail: ['Cocktails', 'drink', 'Drinks'], soft: ['Without alcohol', 'fruit', 'Drinks']
  };
  /* where it comes from. A country that is not listed here is in none of them, and tools/check-recipes.js says so */
  const PLACES = {
    france: ['French', 'France,Monaco'], italy: ['Italian', 'Italy,San Marino'], iberia: ['Spanish and Portuguese', 'Spain,Portugal,Andorra'], greek: ['Greek, Cypriot, Maltese', 'Greece,Cyprus,Malta'],
    british: ['British and Irish', 'United Kingdom,Ireland'], german: ['German, Austrian, Swiss', 'Germany,Austria,Switzerland,Liechtenstein'], benelux: ['Belgian and Dutch', 'Belgium,Netherlands,Luxembourg'],
    nordic: ['Nordic and Baltic', 'Denmark,Sweden,Norway,Finland,Iceland,Faroe Islands,Greenland,Estonia,Latvia,Lithuania'], eastern: ['Central and Eastern European', 'Poland,Czechia,Slovakia,Hungary,Ukraine,Belarus,Moldova,Russia'],
    balkan: ['Balkan', 'Romania,Bulgaria,Slovenia,Croatia,Bosnia,Serbia,Montenegro,Kosovo,North Macedonia,Albania'], caucasus: ['Caucasus and Central Asian', 'Georgia,Armenia,Azerbaijan,Kazakhstan,Kyrgyzstan,Tajikistan,Turkmenistan,Uzbekistan'],
    east: ['Middle Eastern', 'Turkey,Lebanon,Syria,Palestine,Israel,Jordan,Iraq,Iran,Egypt,Yemen,Saudi Arabia,Oman,United Arab Emirates,Qatar,Bahrain,Kuwait'], maghreb: ['North African', 'Morocco,Algeria,Tunisia,Libya,Mauritania'],
    africa: ['African', 'Senegal,Gambia,Guinea,Guinea-Bissau,Cape Verde,Mali,Burkina Faso,Niger,Sierra Leone,Liberia,Ivory Coast,Ghana,Togo,Benin,Nigeria,Cameroon,Chad,Central African Republic,Gabon,Congo,DR Congo,Equatorial Guinea,São Tomé and Príncipe,Sudan,South Sudan,Eritrea,Ethiopia,Djibouti,Somalia,Kenya,Uganda,Tanzania,Rwanda,Burundi,Angola,Zambia,Malawi,Mozambique,Zimbabwe,Botswana,Namibia,South Africa,Lesotho,Eswatini,Madagascar,Mauritius,Seychelles,Comoros'],
    south: ['Indian and South Asian', 'India,Pakistan,Bangladesh,Nepal,Bhutan,Tibet,Sri Lanka,Maldives,Afghanistan'], asia: ['East and South-East Asian', 'China,Hong Kong,Macau,Taiwan,Japan,Korea,North Korea,Mongolia,Thailand,Vietnam,Laos,Cambodia,Myanmar,Malaysia,Singapore,Brunei,Indonesia,East Timor,Philippines'],
    mexico: ['Mexican', 'Mexico'], caribbean: ['Caribbean', 'Cuba,Jamaica,Haiti,Dominican Republic,Puerto Rico,Trinidad and Tobago,Barbados,Bahamas,Bermuda,Grenada,Saint Lucia,Saint Vincent,Dominica,Antigua and Barbuda,Saint Kitts and Nevis'],
    latin: ['Central and South American', 'Guatemala,Belize,El Salvador,Honduras,Nicaragua,Costa Rica,Panama,Colombia,Venezuela,Guyana,Suriname,Ecuador,Peru,Bolivia,Brazil,Paraguay,Uruguay,Argentina,Chile'],
    north: ['American and Canadian', 'United States,Canada'], pacific: ['Australian and Pacific', 'Australia,New Zealand,Papua New Guinea,Fiji,Samoa,Tonga,Vanuatu,Solomon Islands,Kiribati,Tuvalu,Nauru,Palau,Micronesia,Marshall Islands']
  };
  /* how a dish tastes and feels, in the order of the filters */
  const FEELS = ['spicy', 'sour', 'sweet', 'salty', 'savoury', 'smoky', 'bitter', 'fresh', 'herby', 'nutty', 'creamy', 'rich', 'crisp', 'light'];
  const placeOf = c => Object.keys(PLACES).find(k => PLACES[k][1].split(',').includes(c)) || '';
  const SOURCES = {
    W: ['Wikibooks Cookbook', r => 'https://en.wikibooks.org/wiki/Cookbook:' + r, 'CC BY-SA 4.0'], P: ['Public Domain Recipes', r => 'https://github.com/ronaldl29/public-domain-recipes/blob/master/content/' + r + '.md', 'public domain'],
    H: ['HowToCook', r => 'https://github.com/Anduin2017/HowToCook/blob/master/dishes/' + encodeURI(r) + '.md', 'public domain'], I: ['International Bartenders Association', () => 'https://iba-world.com/cocktails/all-cocktails/', 'measures only'], A: ['Written for this app', () => '', '']
  };

  const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, ' ').trim();
  const pair = s => { const i = s.indexOf('|'); return i < 0 ? ['', s.trim()] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }, items = s => s.split(';').map(x => x.trim()).filter(Boolean);
  /* "see the recipe, or any chilli crisp": the app links the recipe by itself, so only the rest is shown. see: the name, when the note gives one */
  const SEE = /[,;]?\s*(?:\b(?:or|and) )?\bsee (?:the|that|those) (?:[a-z]+ ){0,5}?recipes?(?: ([A-Z][^,;|]*))?/, note = s => { const m = SEE.exec(s || ''); return m ? { how: (s.slice(0, m.index) + s.slice(m.index + m[0].length)).replace(/^[\s,;]+/, '').replace(/\s+([,;])/g, '$1').trim(), see: (m[1] || '').trim() || true } : { how: s || '' }; };
  function one(block) {
    const r = { name: '', items: [], steps: [], tools: [], also: [], feel: [], uses: [] }, bad = []; let g = '', st = null;
    for (const line of block.split('\n').map(l => l.trim()).filter(Boolean)) {
      let m;
      if (line.startsWith('# ')) r.name = line.slice(2).trim();
      else if (line.startsWith('== ')) g = line.slice(3).trim();
      else if (line.startsWith('- ')) { const p = line.slice(2).split('|').map(x => x.trim()); if (p.length < 2 || p.length > 3 || !p[1]) bad.push('ingredient line: ' + line); r.items.push({ q: p[0], t: p[1] || '', ...note(p[2]), g }); }
      else if (m = /^(\d+)\. (.+)$/.exec(line)) { if (+m[1] !== r.steps.length + 1) bad.push('step number: ' + line.slice(0, 40)); st = { text: m[2], min: 0, wait: false, heat: '', done: '', b: [] }; r.steps.push(st); }
      else if (m = /^([a-z]+): (.+)$/.exec(line)) {
        const [, k, v] = m;
        if (['kind', 'more', 'from', 'region', 'diet', 'serves', 'level', 'about', 'taste', 'family', 'keep', 'tip', 'veggie'].includes(k)) r[k] = v.trim();
        else if (k === 'total' || k === 'active') { r[k] = +v; if (!(r[k] > 0)) bad.push(line); }
        else if (k === 'tools' || k === 'uses') r[k] = items(v); else if (k === 'also' || k === 'feel') r[k] = v.split(',').map(x => x.trim()).filter(Boolean);
        else if (k === 'ref') { const [t, u] = v.split('|').map(x => x.trim()); (r.refs ||= []).push({ t, u: /^https?:/.test(u || '') ? u : '' }); }
        else if (k === 'place') { const [n, c, at] = v.split('|').map(x => x.trim()), p = (at || '').split(',').map(Number); if (!n || !c || p.length !== 2 || !p.every(isFinite)) bad.push('place: Restaurant or chef | City | latitude, longitude'); else r.spot = { name: n, city: c, at: p }; }
        else if (k === 'of') r.of = v.trim();
        else if (k === 'made') (r.made ||= []).push(v.trim());
        else if (k === 'source') { const [a, b] = pair(v); r.src = [a, b]; if (!SOURCES[a]) bad.push(line); }
        else if (st && k === 'time') { const t = /^([\d.]+)( wait)?$/.exec(v.trim()); if (!t) bad.push(line); else { st.min = +t[1]; st.wait = !!t[2]; } }
        else if (st && (k === 'heat' || k === 'done')) st[k] = v.trim();
        else if (st && k === 'planb') { const p = pair(v); if (!p[0]) bad.push('plan B without a situation: ' + line); st.b.push(p); }
        else bad.push('unknown line: ' + line);
      } else bad.push('unknown line: ' + line);
    }
    r.id = 'd-' + flat(r.name).replace(/ /g, '-').slice(0, 70); r.place = placeOf(r.from); r.kinds = [r.kind, r.more].filter(Boolean); r.bad = bad; return r;
  }
  const parse = text => text.split(/\n(?=# )/).map(b => b.trim()).filter(b => b.startsWith('# ')).map(one);

  /* ---------- the cook's own steps ---------- */
  /* they are kept as plain text, one step per line, so that they read well anywhere:
       Brown the eggplant in two batches. (14 min)
       Heat: medium-high
       Ready when: light brown, still firm
       Plan B: no time to fry | roast it at 220 °C for 20 minutes */
  function readSteps(text) {
    const S = []; let st = null, m;
    for (const l of String(text || '').split('\n').map(x => x.trim()).filter(Boolean)) {
      if (st && (m = /^plan b ?: ?(.*)$/i.exec(l))) { const [a, b] = pair(m[1]); st.b.push([a, b]); }
      else if (st && (m = /^heat ?: ?(.+)$/i.exec(l))) st.heat = m[1];
      else if (st && (m = /^(?:ready|done) when ?: ?(.+)$/i.exec(l))) st.done = m[1];
      else { m = /^(.*?) ?\((\d+(?:\.\d+)?) min( wait)?\)$/.exec(l); st = { text: (m ? m[1] : l).replace(/^\d{1,2}[.)]\s+(?=\S)/, '').replace(/^…$/, ''), min: m ? +m[2] : 0, wait: !!m?.[3], heat: '', done: '', b: [] }; S.push(st); }
    }
    return S;
  }
  const oneLine = s => String(s || '').replace(/\s*\n\s*/g, ' ').trim(), hasMore = s => s.min || s.heat || s.done || s.b.some(b => b[0] || b[1]);
  const writeSteps = S => S.filter(s => oneLine(s.text) || hasMore(s)).map(s => [(oneLine(s.text) || '…') + (s.min ? ` (${s.min} min${s.wait ? ' wait' : ''})` : ''), s.heat && 'Heat: ' + oneLine(s.heat), s.done && 'Ready when: ' + oneLine(s.done), ...s.b.filter(b => b[0] || b[1]).map(b => `Plan B: ${oneLine(b[0]).replace(/\|/g, '/')} | ${oneLine(b[1])}`)].filter(Boolean).join('\n')).join('\n');

  /* minutes as a person says them: "15 s", "45 min", "2 h 30", "3 days" */
  const clock = m => m < 1 ? Math.round(m * 60) + ' s' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(Math.round(m % 60)).padStart(2, '0') : ''}` : `${Math.round(m / 1440 * 2) / 2} days`.replace(/^1 days/, '1 day').replace('.5', '½');
  /* the cook's private recipes come on top of the ones in dishes.js: the same name replaces, a new one is added */
  let L = null, more = []; const byId = new Map(), add = texts => { more = texts; L = null; };
  const all = () => { if (!L) { byId.clear(); const own = more.flatMap(parse).filter(r => r.items.length && r.steps.length); own.forEach(r => { r.priv = true; }); const seen = new Map([...parse(typeof DISHES === 'string' ? DISHES : ''), ...own].map(r => [r.id, r])); L = [...seen.values()]; for (const r of L) { r.key = ' ' + flat([r.name, r.from, r.region || '', PLACES[r.place]?.[0] || '', ...r.also, r.family || '', ...r.kinds.map(k => KINDS[k]?.[0] || '')].join(' ')); r.foods = ' ' + flat([...r.items.map(i => i.t), ...r.feel].join(' ')); byId.set(r.id, r); } } return L; };
  const get = id => { all(); return byId.get(id) || null; };
  /* ---------- an ingredient that is a recipe of its own ---------- */
  /* names are compared word by word, without plurals and without what only says how it is served */
  const words = s => flat(s).split(' ').map(w => /^chil(?:l?i|e)(?:e?s)?$/.test(w) ? 'chilli' : w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1')).filter(w => w && !/^(?:homemade|cooked|fresh|warm|hot|cold|leftover|good|your)$/.test(w)), key = s => words(s).join(' ');
  const BASE = /^(?:sauce|broth|larder|bread)$/, DULL = /^(?:oil|sauce|noodle|stock|broth|paste|dough|rice|bread|salt|powder|water|vinegar|butter|soup|cream|chilli|meat)$/;
  let names = null, namesOf = null; const index = () => { const L = all(); if (namesOf !== L) { namesOf = L; names = new Map(); for (const r of L) { const m = /^(.+?) \(([^()]+)\)$/.exec(r.name); for (const n of m ? [r.name, m[1], m[2]] : [r.name]) { const k = key(n), was = names.get(k); if (!was || BASE.test(r.kind) && !BASE.test(was.kind)) names.set(k, r); } } } return names; };
  /* a basic by its name: "nuoc cham", "naan breads" */
  const named = t => { const N = index(), k = key(t), r = N.get(k) || N.get(k.replace(/ bread$/, '')); return r && BASE.test(r.kind) ? r : null; };
  /* the recipe behind one ingredient of r, if the cookbook has it: the one its note names, one of that name, or one that r says it is built on */
  function behind(r, i) {
    const N = index(), ok = x => x && x.id !== r.id ? x : null; if (typeof i.see === 'string') { const x = ok(N.get(key(i.see))); if (x) return x; } const x = ok(named(i.t)); if (x) return x;
    const W = words(i.t), t = ' ' + W.join(' '), B = (r.uses || []).map(u => ok(N.get(key(u)))).filter(Boolean), main = b => ' ' + key(b.name.replace(/ \(.*/, '')), dull = W.every(w => DULL.test(w));
    const b = B.find(b => main(b) === t) || (i.see ? ok(N.get(t.trim())) : null) || B.find(b => t.endsWith(main(b)) || W.length && (i.see || !dull) && main(b).endsWith(t)) || B.find(b => (' ' + words(i.how || '').join(' ') + ' ').includes(main(b) + ' ') && !r.items.some(x => x !== i && ' ' + words(x.t).join(' ') === main(b))); if (b || !i.see) return b || null;
    return B.map(b => [words(b.name).filter(w => w.length > 3 && !DULL.test(w) && W.includes(w)).length, b]).filter(x => x[0]).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
  }
  /* one line that says where a recipe of the app is from, for a shared text */
  const credit = id => { const r = get(id), S = r && SOURCES[r.src[0]]; return S ? [S[0], S[1](r.src[1]), S[2]].filter(Boolean).join(', ') : ''; };
  const veg = r => r.diet === 'vegetarian' || r.diet === 'vegan';
  /* every word typed has to start a word of the recipe. In the name counts most, then what it is, then what is in it */
  function search(q, more = () => '') {
    const w = flat(q).split(' ').filter(Boolean); if (!w.length) return [];
    return all().map(r => { const n = ' ' + flat(r.name); let s = 0; const food = r.foods + more(r); for (const x of w) { const f = ' ' + x, whole = t => (t + ' ').includes(f + ' ') ? .5 : 0; if (n.startsWith(f)) s += 6 + whole(n); else if (n.includes(f)) s += 5 + whole(n); else if (r.key.includes(f)) s += 3 + whole(r.key); else if (food.includes(f)) s += 1 + whole(food); else return null; } return [s, r]; }).filter(Boolean).sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).map(x => x[1]);
  }
  return { add, named, behind, note, KINDS, PLACES, SOURCES, FEELS, readSteps, writeSteps, credit, all, get, parse, search, veg, clock, flat, placeOf };
})();
if (typeof module !== 'undefined') module.exports = Cookbook;
