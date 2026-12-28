/* The larder: ingredients that the book does not have, and what the cook changes or adds by hand.
   pantry.js holds the app's own list, Notes the cook's. Both are laid over the book's ingredients without touching what the book says:
   a pairing from here is kept apart in e.ai, with who it comes from, and is always shown as such. */
const Larder = (() => {
  'use strict';
  /* plain text blocks -> [{name, f: {field: text}, steps: [], many: {field: [text]}}]. pantry.js and techs.js share this form */
  const blocks = text => text.split(/\n\s*\n/).map(b => b.trim()).filter(b => b.startsWith('# ')).map(b => {
    const o = { name: '', f: {}, steps: [], many: {} }; let m;
    for (const l of b.split('\n').map(x => x.trim())) if (l.startsWith('# ')) o.name = l.slice(2); else if (m = /^\d+\. (.+)$/.exec(l)) o.steps.push(m[1]); else if (m = /^([a-z]+): (.+)$/.exec(l)) { o.f[m[1]] ??= m[2]; (o.many[m[1]] ||= []).push(m[2]); }
    return o;
  });
  const names = s => String(s || '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean), slugOf = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  /* names in recipes that the book has under another name, or that would be taken for something else. null: not an ingredient to pair */
  const SAME = [
    [/^(?:ice|ice cubes|crushed ice|iced? water|ice-cold water|.*\bice water|(?:cold|cool|warm|hot|lukewarm|boiling|sparkling)? ?water|toppings|.*wood|hardwood chips?|pure stevia|sev|fruit salt|prawn crackers|sauerkraut juice)$/, null],
    [/^(?:fresh )?coriander(?: leaves| roots?| stalks| sprigs)?(?: and parsley)?$/, 'cilantro'], [/^garlic (?:cloves?|bulbs?|powder)$/, 'garlic'], [/^allspice berries$/, 'allspice'], [/scotch bonnets?|habanero/, 'habanero chile peppers'], [/serrano/, 'serrano chile peppers'], [/chipotle/, 'chipotle chile peppers'], [/\bancho\b/, 'ancho chile peppers'], [/guajillo/, 'guajillo chile peppers'], [/poblano/, 'poblano chile peppers'],
    [/^(?:hot )?chil(?:li|e|i) sauce$|^hot pepper sauce$/, 'hot sauce'], [/^long green peppers?$/, 'chile pepper'], [/^cayenne pepper$/, 'cayenne'], [/^(?:ground )?sichuan pepper(?:corns?)?$/, 'Szechuan pepper'],
    [/^catfish steaks?$/, 'catfish'], [/fish steaks?$/, 'fish'], [/^ham steaks?$/, 'ham'], [/^crab ?meat$/, 'crab'], [/^prawn paste$/, 'shrimp paste'], [/^(?:raw |large |small )*prawns?$/, 'shrimp'], [/tart shells$/, 'pastries'], [/crackers$|^vegetable shortening$/, null],
    [/^(?:dried |thick |thin )*rice vermicelli$/, 'rice noodles'], [/\begg noodles$|^vermicelli$|^yakisoba noodles$|^somen noodles$/, 'noodles'], [/^(?:rigatoni|penne|orzo|fusilli|bucatini)$/, 'pasta'], [/ketchup$/, 'ketchup'], [/^groundnut oil$/, 'peanut oil'], [/^rapeseed oil$/, 'canola oil'],
    [/^(?:dried )?black-eyed beans$/, 'black-eyed peas'], [/^haricot beans$/, 'white beans'], [/^pork liver pâté$/, 'pâté'], [/^(?:mung )?bean ?sprouts$/, 'bean sprouts'], [/^(?:canned )?sweetcorn$/, 'corn'], [/^(?:leafy greens|pea shoots)$/, 'greens'], [/^annatto seeds$|^achiote paste$/, 'achiote seeds'],
    [/^pico de gallo$/, 'salsa'], [/aniseed$/, 'anise seeds'], [/^edam$/, 'cheese'], [/^(?:baby back|pork spare|spare) ?ribs$/, 'pork ribs'], [/^panko/, 'panko'], [/^injera/, 'injera'], [/sandwich loaves$/, 'white bread'], [/^(?:meat )?stock cubes?$/, 'stocks'], [/trotters$/, 'pork'], [/^raw banana$|^banana$/, 'bananas'], [/^blackcurrant juice$/, 'currants'], [/^niter kibbeh$/, 'ghee'], [/lager$/, 'beer'], [/^pork hock(?: meat)?$/, 'ham hocks'], [/^(?:dried )?wakame/, null, 'wakame'],
    [/^(?:light |dark |soup )?soy sauce$/, 'soy sauce'], [/^toast$/, 'breads'], [/^plain yoghurt$|yoghurt$/, 'yogurt'], [/^ginger[- ]garlic paste$/, 'garlic'], [/^(?:red|green|yellow|massaman) curry paste$/, 'curry paste'], [/^milk powder$|^whole milk powder$/, 'milk'], [/^lemon ?grass/, 'lemongrass']
  ];
  /* these keep their capital in the middle of a sentence */
  const PROPER = /^(?:Oaxaca|Indian|Aleppo|Thai|Chinese|Korean|Shaoxing|MSG|John Dory|Lillet|Aperol|Khmeli|Japanese|Mexican|Italian|French|Vietnamese|[A-Z]{2,})/;
  let M = null, first = 0, find0 = null, byWord = new Map(), long = [];
  const labelled = n => { const k = n.toLowerCase(); return M.ents.find(e => e.label.toLowerCase() === k && (e.charts.length || e.x)) || M.ents.find(e => e.label.toLowerCase() === k); };
  const named = n => { const b = typeof BRIT === 'object' && BRIT[n.toLowerCase()]; return labelled(n) || M.find(M.K.norm(n)) || (b ? M.find(M.K.norm(b)) : null); };
  const put = (a, b, lvl, by) => { if (!a || !b || a === b) return; for (const [x, y] of [[a, b], [b, a]]) { const was = x.ai.get(y.id); if (!was || lvl > was.lvl || by === 'you') x.ai.set(y.id, { lvl, by }); } };
  /* everything from here goes over the book's ingredients anew: at the start, and after each change by the cook */
  function apply(model) {
    if (M !== model) { M = model; first = M.ents.length; find0 = M.find; M.ents.forEach(e => { e.home = [e.sub, e.group]; }); }
    M.ents.length = first; for (const [s, e] of M.bySlug) if (e.x) M.bySlug.delete(s); byWord = new Map();
    for (const e of M.ents) { e.ai = new Map(); e.info = null; [e.sub, e.group] = e.home; e.mine = false; }
    M.find = k => find0(k) || byWord.get(k) || null;
    const mine = Notes.live('kb').filter(x => x.k === 'food'), edits = new Map(mine.filter(x => !x.own).map(x => [x.id.slice(2), x.f])), todo = [];
    function one(name, f, by, slug) {
      const same = by === 'claude' ? find0(M.K.norm(name)) : null, own = same && same.out && same.label.toLowerCase() === name.toLowerCase() ? same : null; // the book mentions it, without a chart
      const sub = Fam.SUBS[f.shelf] ? f.shelf : 'other', e = own && !own.charts.length ? own : { id: M.ents.length, charts: [], out: new Map(), in: new Map(), bad: new Map(), words: [], name: '', label: PROPER.test(name) ? name : name[0].toLowerCase() + name.slice(1), slug, has: {}, title: name, x: by === 'you' ? 2 : 1, ai: new Map() };
      if (e !== own) { M.ents.push(e); M.bySlug.set(slug, e); } e.sub = sub; e.group = Fam.SUBS[sub][0]; e.info = f; e.mine = by === 'you'; for (const w of [name, ...names(f.words)]) if (!byWord.has(w.toLowerCase())) byWord.set(w.toLowerCase(), e); todo.push([e, f, by]);
    }
    for (const b of base()) { const s = 'x-' + slugOf(b.name), ed = edits.get(s); one(ed?.name || b.name, { ...b.f, ...ed }, 'claude', s); if (ed) todo[todo.length - 1][0].edited = true; }
    for (const x of mine) if (x.own) one(x.f.name || 'Unnamed', x.f, 'you', x.id.slice(2));
    for (const x of mine) if (!x.own && !x.id.startsWith('f-x-')) { const e = M.bySlug.get(x.id.slice(2)); if (!e?.out) continue; e.info = { ...e.info, ...x.f }; if (Fam.SUBS[x.f.shelf]) { e.sub = x.f.shelf; e.group = Fam.SUBS[e.sub][0]; } for (const w of names(x.f.words)) byWord.set(w.toLowerCase(), e); todo.push([e, x.f, 'you']); }
    for (const [e, f, by] of todo) for (const [k, l] of [['great', 3], ['good', 2]]) for (const n of names(f[k])) put(e, named(n), l, by);
    for (const e of M.ents) if (e.x || !e.charts.length && !e.in.size) e.words = [...e.ai].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], ai: r.by }));
    long = [...byWord.keys()].filter(w => w.length > 3).sort((a, b) => b.length - a.length);
    for (const r of Cookbook.all()) r.tied = false; return M;
  }
  let B = null; const base = () => B ||= blocks(PANTRY);
  /* what a recipe calls something -> an ingredient, null for what is none, undefined when it is not for this file to say */
  function match(name) {
    const s = name.toLowerCase().replace(/\s*\([^)]*\)/g, '').trim(), hit = byWord.get(name.toLowerCase().trim()) || byWord.get(s); if (hit) return hit;
    for (const [re, to, word] of SAME) if (re.test(s)) return to ? named(to) || undefined : word ? byWord.get(word) || null : null;
    const w = long.find(x => s.endsWith(' ' + x)); return w ? byWord.get(w) : undefined;
  }
  return { blocks, names, slugOf, apply, match, base, SAME, named };
})();
if (typeof module !== 'undefined') module.exports = Larder;
