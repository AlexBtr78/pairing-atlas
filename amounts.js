/* Reads the amount in a typed line, changes it for more or fewer people, and finds the times and the ingredients in a step. In English and French.
   No DOM and no app state here, so the file can be tested on its own. */
const Amt = (() => {
  'use strict';
  const flat = s => String(s ?? '').replace(/[\u00a0\u202f\u2009\t\r\n]/g, ' ');         // same length, plain spaces
  const near = (a, b) => Math.abs(a - b) < .012;
  /* \p{L} written out for the two languages: about three times faster to start than the real one */
  const rx = (src, flags) => new RegExp(src.replace(/\\p\{L\}/g, 'a-zà-öø-ÿœ'), flags);
  /* the next match that is not glued to what stands before it (older phones have no look-behind) */
  const free = (re, s, glued) => { for (let m; m = re.exec(s);) { if (!glued.test(s.slice(Math.max(0, m.index - 2), m.index))) return m; re.lastIndex = m.index + 1; } return null; };
  const AFTER_WORD = /[a-zà-öø-ÿœ]$/i;

  /* ---------- Numbers ---------- */
  const GLYPH = { '½': 1 / 2, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 1 / 4, '¾': 3 / 4, '⅛': 1 / 8, '⅜': 3 / 8, '⅝': 5 / 8, '⅞': 7 / 8, '⅕': 1 / 5, '⅖': 2 / 5, '⅗': 3 / 5, '⅘': 4 / 5, '⅙': 1 / 6, '⅚': 5 / 6 };
  const G = `[${Object.keys(GLYPH).join('')}]`;
  const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, ninety: 90,
    deux: 2, trois: 3, quatre: 4, cinq: 5, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, a: 1, an: 1, un: 1, une: 1 };
  const NAMES = Object.keys(WORDS).filter(w => w.length > 3 || !/^(an?|une?)$/.test(w)).join('|');
  /* "1½", "1 1/2", "1-1/2", "2 and a half", "1 000" (before g or ml), "1,5", "½" */
  const DIG = `(?:(?:\\d+|one|two|three|une?|deux|trois) (?:and a half|et demie?)(?![\\p{L}])|\\d+ (?:and |et |& ?)?\\d+ ?[/⁄] ?\\d+|\\d+-\\d+[/⁄]\\d+|\\d+ ?[/⁄] ?\\d+|\\d+ ?(?:(?:and|et|&) )?${G}|\\d{1,3} \\d{3}(?= ?(?:g|ml)(?![\\p{L}]))|\\d+(?:[.,]\\d+)?|\\.\\d+|${G})`;
  const WORD = `(?:half an?(?= |$)|half(?= )|(?:a |one )?quarter of an?(?= )|a (?:half|quarter)(?= )|a couple(?: of)?(?= |$)|une? demie?(?=[- ]|$)|demie?(?= )|(?:un quart|trois quarts)(?= d|$)|(?:la )?moitié d['’]une?(?= |$)|(?:an?|une?|${NAMES})(?= |$))`;
  /* `big` says that "1,250" is 1250 and not 1.25: true for g and ml, false for kg and l */
  function val(raw, big = true) {
    const s = raw.toLowerCase().replace(/⁄/g, '/'); let m;
    if (/and a half|et demi/.test(s)) return (parseInt(s, 10) || WORDS[s.split(' ')[0]]) + .5;
    if (m = /^(?:(\d+)(?: and | et | & ?|[ -]))?(\d+) ?\/ ?(\d+)$/.exec(s)) return [2, 3, 4, 5, 6, 8, 10, 16].includes(+m[3]) && +m[2] < 2 * m[3] ? (+m[1] || 0) + m[2] / m[3] : NaN;
    if (GLYPH[s.slice(-1)]) return (parseInt(s, 10) || 0) + GLYPH[s.slice(-1)];
    if (/^\d{1,3}[ .,]\d{3}$/.test(s) && s[0] !== '0' && (big || s.includes(' '))) return +s.replace(/\D/g, '');
    if (/^\.?\d/.test(s)) return +s.replace(',', '.');
    return /half|demi|moitié/.test(s) ? .5 : /trois quarts/.test(s) ? .75 : /quart/.test(s) ? .25 : /couple/.test(s) ? 2 : WORDS[s] || NaN;
  }

  /* ---------- Units ---------- */
  const SPOON = '(?:cuill?[eèé]r(?:[eé]e|e)?s?|cuill?\\.?|c\\.?)[ -]?[àa]\\.?[ -]?';
  /* key: [what it adds up with, size in that family, how it is written] */
  const MEASURE = {
    g: ['g', 1, 'g|grs?|gms?|grams?|grammes?'], kg: ['g', 1000, 'kgs?|kilos?|kilograms?|kilogrammes?'], mg: ['g', .001, 'mg|milligrams?|milligrammes?'],
    ml: ['ml', 1, 'mls?|millilit(?:er|re)s?'], cl: ['ml', 10, 'cl|centilit(?:er|re)s?'], dl: ['ml', 100, 'dl|d[eé]cilit(?:er|re)s?'], l: ['ml', 1000, 'l|lit(?:er|re)s?'],
    floz: ['floz', 1, 'fl\\.? ?oz|fluid ounces?'], pint: ['floz', 16, 'pints?|pt'], quart: ['floz', 32, 'quarts?|qt'], gallon: ['floz', 128, 'gallons?|gal'],
    oz: ['oz', 1, 'oz|ounces?|onces?'], lb: ['oz', 16, 'lbs?|pounds?|livres?'],
    tbsp: ['tsp', 3, `tbsps?|tbs|tbls?|tblsps?|tablespoons?|tablespoonfuls?|${SPOON}(?:soupe|table|s)|cs`], tsp: ['tsp', 1, `tsps?|teaspoons?|teaspoonfuls?|${SPOON}(?:caf[eé]|th[eé]|c)|cc`],
    dsp: ['tsp', 2, `dessertspoons?|${SPOON}dessert`], cup: ['tsp', 48, 'cups?|cupfuls?|tasses?|c'], t: ['tsp', 1, 't'], cm: ['cm', 1, 'cm|centim[eè]tres?|centimeters?'], inch: ['inch', 1, 'inch(?:es)?|["″]'],
  };
  /* things one counts, one kind per group, English | French; the plural is given when it is not just an s */
  const COUNTED = `clove | gousse; can tin | boîte boite conserve; jar | bocal/bocaux pot; bunch/bunches | botte bouquet; pinch/pinches | pincée pincee; slice rasher | tranche rondelle;
    sprig | brin branche rameau/rameaux; handful | poignée poignee; stick stalk rib stem | tige bâton baton; piece chunk unit | morceau/morceaux bout unité; head | tête tete; drop | goutte;
    dash/dashes splash/splashes drizzle glug squeeze | trait filet larme; knob dollop | noix/noix noisette; leaf/leaves | feuille; packet pack package pkg envelope bag | paquet sachet;
    box/boxes carton | barquette brique briquette; bottle | bouteille; glass/glasses | verre; sheet | plaque rouleau/rouleaux; ball | boule; block | bloc; bar | tablette plaquette; loaf/loaves; ear | épi;
    strip | lamelle lanière; wedge | quartier; tub tube punnet | tube; scoop ladle/ladles | louche; cube | cube; square | carré; shot | dose; bowl | bol; part | part; serving | portion; bulb | bulbe;
    thumb | pouce; sprinkle | pointe; spoon spoonful | cuillère cuillerée; dozen/dozen | douzaine; ten/ten | dizaine`;
  const PACK = new Set('can jar packet box bottle tub ball block bar loaf'.split(' ')), TINY = new Set(['pinch', 'drop', 'dash', 'sprinkle']), THING = new Map();
  for (const group of COUNTED.split(';')) {
    const sides = group.split('|').map(x => x.trim().split(/\s+/)), key = sides[0][0].split('/')[0];
    sides.forEach((list, fr) => list.forEach(w => { const [one, many = one + 's'] = w.split('/'); if (key !== 'ten' || fr) for (const x of [one, many]) THING.set(x, { key, one, many, fr: !!fr }); }));
  }
  const ANY = Object.values(MEASURE).map(m => m[2]).join('|'), THINGS = [...THING.keys()].join('|'), PACKS = [...THING].filter(([, v]) => PACK.has(v.key)).map(([w]) => w).join('|');
  const END = '(?![\\p{L}\\d]|-[\\p{L}])\\.?';
  const FRENCH = /cuil|soupe|caf|th[eé]$|[àa]\.? ?[sc]$|^c[sc]$|tasse|livre|once|gramme|^(kilos?|cl|dl)$|litre$/i;
  const seen = new Map();
  /* what a written unit is: { key, dim, by, fr } and, for things, its two forms */
  function unitOf(raw) {
    const w = raw.replace(/\.$/, ''), k = w.length < 2 ? w : w.toLowerCase(); if (seen.has(k)) return seen.get(k);
    let u; const thing = THING.get(k.toLowerCase());
    if (thing) u = { ...thing, dim: thing.key, by: 1, thing: true };
    else for (const key in MEASURE) if (rx(`^(?:${MEASURE[key][2]})$`, 'i').test(k)) { const real = key === 't' ? k === 'T' ? 'tbsp' : 'tsp' : key; u = { key: real, dim: MEASURE[real][0], by: MEASURE[real][1], fr: FRENCH.test(k) }; break; }
    seen.set(k, u); return u;
  }
  /* the same word in the singular or the plural; short forms (tbsp, g, c. à s.) do not change, and a "2 lb" keeps its lb */
  function inflect(word, many) {
    const dot = /\.$/.test(word) ? '.' : '', w = word.slice(0, word.length - dot.length), low = w.toLowerCase(), t = THING.get(low);
    if (t) { const to = many ? t.many : t.one; return low === to ? word : (w[0] === low[0] ? to : to[0].toUpperCase() + to.slice(1)) + dot; }
    if (!many && /^(lbs|tbsps|tsps|kgs|mls)$/i.test(w)) return w.slice(0, -1) + dot;
    if (/^inch(es)?$/i.test(w)) return many ? 'inches' : 'inch';
    const m = /^(cuill?[eèé]r(?:[eé]e|e)?|cup|cupful|tasse|(?:table|tea|dessert)spoon(?:ful)?|pound|ounce|once|livre|gram|gramme|kilo|kilogram(?:me)?|(?:milli|centi|d[eé]ci)?lit(?:er|re)|pint|quart|gallon)s?(?= |$)/i.exec(w);
    return m ? m[1] + (many ? 's' : '') + w.slice(m[0].length) + dot : word;
  }

  /* ---------- Reading an amount ---------- */
  const SIZEABLE = 'heaping|heaped|level|scant|rounded|generous|good|big|large|small|medium|medium-sized|little|tiny|fat|thick|thin|full|packed|whole|[\\p{L}]{3,10}-sized?|petite?s?|gros(?:se)?s?|belles?|beaux?|bel|bonnes?|bons?|grande?s?|généreuses?|épaisses?|fines?|moyenne?s?';
  const ADJ = `((?:(?:${SIZEABLE}) ){0,2})`, at = src => rx(src, 'iy');
  const R = {
    lead: at("(?:(?:the |le |les )?(?:(?:finely )?grated )?(?:juice|zest|jus|zestes?)(?: (?:and|&|et) (?:le )?(?:(?:finely )?grated )?(?:juice|zest|jus|zestes?))? (?:of |de |d['’] ?|(?=[\\d½¼¾])))?(?:(?:about|around|approximately|approx\\.?|roughly|environ|env\\.?|ca\\.?|up to|at least|au moins|scant|heaping|generous) |[~≈±] ?|jusqu['’]à )?"),
    count: at(`(${DIG}|${WORD})(?:( ?[-–—] ?| (?:to|à|a|or|ou) )(${DIG}|(?:${NAMES})(?= |$)))?`), times: at(' ?[x×](?![\\p{L}]) ?'),
    bracket: at(' ?\\([^()]{0,30}[\\d½¼¾⅓⅔][^()]{0,40}\\)'), size: at(` ?\\d+(?:[.,]\\d+)?[- ]?(?:${ANY})${END}`), pack: at(`[- ]?${ADJ}(${PACKS})${END}`),
    unit: at(`( ?|-)${ADJ}(${ANY}|${THINGS})${END}`), thing: at(`[- ]${ADJ}(${THINGS})${END}`), half: at(' (?:and a half|et demie?)(?![\\p{L}])'), heap: at(' (?:(?:bien )?(?:rase|bombée|pleine)s?(?![\\p{L}])|(?:épaisse|fine)s?(?= d|$)|à moutarde(?= d|$))'),
    more: at(' ?(\\/|\\+|&) ?|,? (plus|and|et|or|ou) '), vague: at(`(?:quelques|a few|few|some|several|plusieurs|a little|un peu|a bit)(?= |$)(?: ${ADJ}(${THINGS})${END})?`), bare: at(`${ADJ}(${THINGS})${END}(?= (?:of |de |d['’])|$)|((?:(?:${SIZEABLE}) ){1,2})(${THINGS})${END}(?= )|()(handful|pinch|dash|splash|drizzle|knob|glug|squeeze|poignée|pincée)(?= )`),
  };
  /* Reads the amount that starts at `from`. parts: the numbers that change with the servings. `bare` is where the first number ends. */
  function amount(s, from = 0) {
    let i = from; const eat = re => { re.lastIndex = i; const m = re.exec(s); if (m) i = re.lastIndex; return m; };
    const count = () => {
      const j = i, m = eat(R.count); if (!m) return null;
      const p = { at: j, num: m[1], sep: m[2] || '', num2: m[3] || '', numEnd: i }; p.lo = val(p.num); p.hi = p.num2 ? val(p.num2) : p.lo;
      if (!(p.lo > 0 && p.hi > 0)) { i = j; return null; }
      if (p.num2 && p.hi <= p.lo) { i = p.numEnd = j + p.num.length; p.sep = p.num2 = ''; p.hi = p.lo; }
      return p;
    };
    const setUnit = (p, adj, raw) => {
      p.u = unitOf(raw); p.unit = raw; p.unitEnd = i; p.unitAt = i - raw.length - (s[i - 1] === '.' && !raw.endsWith('.') ? 1 : 0); p.adj = adj || ''; p.adjAt = p.unitAt - p.adj.length;
      if (/^(kg|l|cl|dl)$/.test(p.u.key)) { p.lo = val(p.num, false); p.hi = p.num2 ? val(p.num2, false) : p.lo; }
    };
    const unit = p => {
      const j = i; let m = eat(R.unit); if (!m) return false;
      if (/["″]/.test(m[3]) && m[1] === ' ') { i = j; return false; }
      setUnit(p, m[2], m[3]);
      if (p.u.dim === 'cm' || p.u.dim === 'inch') { if (!eat(R.thing) && m[1] === '-') { i = j; delete p.u; return false; } }
      const h = i; if (eat(R.half)) { p.half = [h, i]; p.lo += .5; p.hi += .5; }
      const g = i; if (eat(R.heap)) p.heap = [g, i];
      if (/^(kg|l)$/.test(p.u.key) && !p.half && (m = eat(/ (\d{3})(?= d|$)/iy))) { p.half = [h, i]; p.lo += m[1] / 1000; p.hi = p.lo; }     // "1 kg 200"
      return true;
    };
    const lead = eat(R.lead)[0], out = { from, lead, parts: [], end: 0, bare: 0 };
    let m, p;
    if (m = eat(R.vague)) return { ...out, vague: true, end: i, unit: m[2] };
    /* "1 400 g can": the second number is the size of the can */
    if (m = /^\d{1,2}(?= (?:[-–] ?\d)?\d)/.exec(s.slice(i, i + 7))) { const j = i; i += m[0].length; eat(/ [-–]/y); if (eat(R.size) && eat(R.pack)) { i = j; p = { at: j, num: m[0], sep: '', num2: '', numEnd: j + m[0].length, lo: +m[0], hi: +m[0] }; i = p.numEnd; eat(/ [-–]/y); } else i = j; }
    p ||= count();
    if (!p) {
      if (lead || !(m = eat(R.bare))) return null;                                          // "pinch of salt"
      p = { at: from, num: '', sep: '', num2: '', numEnd: from, lo: 1, hi: 1, none: true }; const word = m[2] || m[4] || m[6]; setUnit(p, m[1] || m[3], word); if (word.toLowerCase() !== p.u.one) return null;
      return { ...out, parts: [p], end: i, unit: word };
    }
    out.parts.push(p); out.bare = i;
    const x = eat(R.times), k = i; let size = eat(R.bracket) || eat(R.size);
    if (size) {
      const inside = size[0], e = i, u = eat(R.pack) || (x || /\(|inch|["″]|cm/i.test(inside)) && eat(R.thing);
      if (u) setUnit(p, u[1], u[2]); else if (!/\(/.test(inside) && !x) { i = k; size = null; } else i = e;
      if (size) { p.size = inside; if (!u && /about|environ|approx|~/.test(inside)) inner(k + inside.indexOf('('), e); }
    }
    if (!size && unit(p)) {
      const j = i;
      if (/^(g|kg|ml|cl|l|oz|lb)$/.test(p.u.key) && !x && (m = eat(R.pack))) {               // "400g can": one can of 400 g
        p = out.parts[0] = { at: p.at, num: '', sep: '', num2: '', numEnd: p.at, lo: 1, hi: 1, implied: true, size: s.slice(p.at, j) }; setUnit(p, m[1], m[2]);
      } else {
        while (true) {
          const j = i, b = eat(R.bracket);
          if (b) { if (/each|chacun|pièce/.test(b[0]) || !/^ ?\((?:about |around |environ |approx\.? |or |ou |~ ?)?[\d½¼¾⅓⅔]/.test(b[0])) { if (!PACK.has(p.u.key)) i = j; break; } if (!PACK.has(p.u.key)) inner(j, i); else p.size = b[0]; continue; }
          const joint = eat(R.more) || /^(lb|kg|l)$/.test(p.u.key) && eat(/ (?=\d)/y); if (!joint) break;
          const q = count(); if (!q || !unit(q)) { i = j; break; }
          q.alt = /[/]|or|ou/i.test(joint[0]); out.parts.push(q);
        }
      }
    }
    /* "200 g (7 oz)": the same amount written twice, both follow the servings */
    function inner(a, b) { const keep = i; for (i = a; i < b; i++) if (/[\d½¼¾⅓⅔]/.test(s[i])) { const q = count(); if (q && unit(q)) { q.alt = true; out.parts.push(q); i--; } else break; } i = keep; }
    out.end = i; out.unit = p.unit;
    /* 7up, 5-spice, 12-inch tortillas, 2%, 180 °C, 80/20 are names, not amounts */
    if (!p.u && !size && !x && /^(?:[A-Za-zÀ-ÖØ-öø-ÿŒœ]| ?[%°]|-[A-Za-zÀ-ÖØ-öø-ÿŒœ]|[/⁄.,]\d)/.test(s.slice(i, i + 3)) && !/demi/i.test(p.num)) return null;
    return out;
  }

  /* ---------- One ingredient line ---------- */
  const BULLET = /^(?:[\s\ufe0f\-–—•*·▢☐□☑✓✔✅◻◽▪▫●○◦‣∙➤►→+]|\[[ xX]?\]|\p{Extended_Pictographic}[\ufe0f\u200d]*)+/u;
  const tidy = s => flat(s).replace(/ {2,}/g, ' ').replace(BULLET, '').trim();
  const NOT_AMOUNT = /^(?:\d+(?:[.,]\d+)? ?%|0+(?![.,]\d)|(?:[457]|four|five|seven|quatre|cinq|sept)[ -](?:spices?|[ée]pices)(?![a-zà-öø-ÿœ])|half[- ](?:and|&|fat))/i;
  const OF = /^ ?(?:of |de la |de l['’] ?|du |des |de |d['’] ?)/i;
  /* a unit word that is part of the name: noix de coco, bouquet garni, filet de poulet */
  const PART_OF_NAME = [[/^noi(x|settes?)$/i, /^(?!beurre|margarine|saindoux|ghee|cr[eè]me)/i], [/^filets?$/i, /^(?!huile|vinaigre|citron|jus|miel|sauce|sirop|lait|cr[eè]me|eau|rhum|cognac)/i], [/^carr[eé]s?$/i, /^(?!choco)/i],
    [/^bouquets?$/i, /^garni/i], [/^pots?$/i, /^roast/i], [/^ribs?$/i, /^eye/i], [/^stems?$/i, /^ginger/i], [/^(cube|strip)s?$/i, /^steak/i], [/^bottles?$/i, /^gourd/i], [/^glass$/i, /^noodle/i]];
  function line(text) {
    let s = tidy(text).replace(/^\d{1,2}[.)] (?=\S)/, ''); if (!s) return null;
    if (NOT_AMOUNT.test(s)) return { q: '', t: s };
    const a = amount(s);
    if (a) {
      for (const end of [a.end, a.bare]) {
        if (!end || end !== a.end && a.parts[0]?.u && !a.parts[0].u.thing) continue;
        const rest = s.slice(end).replace(/^-/, ''), name = rest.replace(end === a.bare && end !== a.end ? /^ ?of /i : OF, '').trim();
        if (!/^["'«“(A-Za-zÀ-ÖØ-öø-ÿŒœ\d½¼¾⅓⅔]/.test(name) || end === a.end && a.unit && PART_OF_NAME.some(([u, n]) => u.test(a.unit) && n.test(name))) continue;
        return { q: s.slice(0, end).trim(), t: name };
      }
      return { q: '', t: s };
    }
    /* "flour: 200 g", "okra 400 g", "eggs x2" */
    if (s.length < 160) for (const m of s.matchAll(/( ?[:=,–—-] ?| ?[x×] ?| ?\(| )(?=[\d½¼¾⅓⅔])/g)) {
      if (!m.index || /\d$/.test(s.slice(0, m.index)) && m[0] !== ' ') continue;
      const from = m.index + m[0].length, b = amount(s, from), tail = b && s.slice(b.end), measured = b?.parts[0]?.u;
      if (b && (m[0].includes('(') ? tail === ')' : tail === '') && (measured || /[:=x×–—]|- /.test(m[0]))) return { q: s.slice(from, b.end), t: s.slice(0, m.index).trim() };
    }
    return { q: '', t: s };
  }

  /* ---------- Changing the servings ---------- */
  const FRACTIONS = [[0, ''], [1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, '']];
  const by = (v, n) => Math.max(Math.round(v / n + 1e-9) * n, n), METRIC = /^(g|ml|mg|kg|l|cl|dl|cm)$/;
  /* the number a cook can use: [value, text] */
  function round(v, key, dec, mark) {
    if (METRIC.test(key)) {
      const r = key === 'kg' || key === 'l' ? by(v, .05) : key === 'cl' || key === 'cm' ? by(v, v >= 20 ? 1 : v >= 5 ? .5 : v >= 1 ? .25 : .1) : key === 'dl' ? by(v, v >= 1 ? .25 : .05) : by(v, v >= 50 ? 5 : v >= 5 ? 1 : v >= 1 ? .5 : .1);
      return [r, String(+r.toFixed(2)).replace('.', mark)];
    }
    if (TINY.has(key)) { const r = Math.max(1, Math.round(v)); return [r, String(r)]; }
    if (v < .1875) return [.125, '⅛'];
    if (v >= 10) v = v >= 20 ? Math.round(v) : Math.round(v * 2) / 2;
    const n = Math.floor(v + 1e-6), f = v - n, [r, g] = FRACTIONS.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) - 1e-9 ? b : a), whole = r === 1 ? n + 1 : n;
    if (dec && g && near(r * 4 % 1, 0)) return [n + r, String(n + r).replace('.', mark)];
    if (dec && /oz|lb/.test(key) && !near(n + r, v)) return [v, String(+v.toFixed(1)).replace('.', mark)];
    return [n + r, (g && !whole ? '' : whole) + g];
  }
  /* tbsp <-> tsp in the user's own style of writing */
  const SWAP = { tsp: [[/tablespoon/i, 'teaspoon'], [/tb(?:ls?|sp|s)/i, 'tsp'], [/soupe/i, 'café'], [/table/i, 'thé'], [/([àa]\.? ?)s/i, '$1c'], [/^cs/, 'cc'], [/^CS/, 'CC'], [/^T/, 't']],
    tbsp: [[/teaspoon/i, 'tablespoon'], [/tsp/i, 'tbsp'], [/caf[eé]/i, 'soupe'], [/th[eé]/i, 'table'], [/([àa]\.? ?)c/i, '$1s'], [/^cc/, 'cs'], [/^CC/, 'CS'], [/^t/, 'T']] };
  const DEFAULT = { tsp: ['tsp', 'c. à café'], tbsp: ['tbsp', 'c. à soupe'], cup: ['cups', 'tasses'] };
  function swap(raw, from, to, fr) {
    if (from === 'tsp' && to === 'tbsp' || from === 'tbsp' && to === 'tsp') { const r = SWAP[to].find(([re]) => re.test(raw)); if (r) return raw.replace(r[0], r[1]); }
    return DEFAULT[to]?.[fr ? 1 : 0] || to;
  }
  /* a better unit for the new amount, only when nothing is lost */
  function better(key, lo, hi) {
    const whole = v => near(v, Math.round(v)) && v > .9;
    if (key === 'tsp' && whole(lo / 3) && whole(hi / 3)) return ['tbsp', 1 / 3];
    if (key === 'tbsp' && hi < .99 && !near(hi, .5)) return ['tsp', 3];
    if (key === 'cup' && hi < .249) return hi * 16 < .99 ? ['tsp', 48] : ['tbsp', 16];
    if (key === 'lb' && hi < .249) return ['oz', 16];
    if ((key === 'kg' || key === 'l') && hi < .999) return [key === 'kg' ? 'g' : 'ml', 1000];
    return [key, 1];
  }
  /* "belle" with "gousses" -> "belles", and back */
  const agree = (w, many) => /^(belle|petite?|grosse|bonne?|grande?|généreuse|épaisse|fine|rase|bombée|pleine|moyenne?)s?$/i.test(w) ? w.replace(/s$/, '') + (many ? 's' : '') : /^beaux?$/i.test(w) ? w.slice(0, 4) + (many ? 'x' : '') : w;
  /* the edits that turn part p into the amounts lo..hi: [from, to, text] */
  function rewrite(s, p, lo, hi) {
    const u = p.u, dec = /\d[.,]\d/.test(p.num + ' ' + p.num2), mark = /\d,\d/.test(p.num + ' ' + p.num2) ? ',' : dec ? '.' : u && (u.fr || /^[cd]l$/.test(u.key)) ? ',' : '.';
    const [key, f] = u ? better(u.key, lo, hi) : ['', 1], a = round(lo * f, key, dec, mark), b = round(hi * f, key, dec, mark), out = [];
    /* no fraction is close to 1.125 cups: "1 cup + 2 tbsp" */
    const base = Math.floor(lo * 4) / 4, spoons = Math.round((lo - base) * 32) / 2, both = key === 'cup' && lo === hi && base && spoons && Math.abs(a[0] - lo) > lo * .05;
    const same = !p.half && !both && (!u || key === u.key) && near(a[0], p.lo) && near(b[0], p.hi); if (same) return out;
    const text = a[1] === b[1] ? a[1] : a[1] + (p.sep || '-') + b[1];
    let from = p.at, to = p.numEnd, put = text;
    if (p.implied) put = b[0] === 1 && a[0] === 1 ? '' : text + ' x '; else if (p.none) return out;
    const elided = /d['’] ?$/i.exec(s.slice(Math.max(0, from - 3), from)); if (elided && !/^1(?!\d)/.test(text)) { from -= elided[0].length; put = 'de ' + text; }     // le jus d'un -> le jus de 2
    if (/demi/i.test(p.num) && s[to] === '-') { to++; put += ' '; }
    if (both) put = `${round(base, key)[1]} ${inflect(p.unit, base > 1)} + ${round(spoons, 'tbsp')[1]}`;
    out.push([from, to, put]);
    if (p.half) out.push([p.half[0], p.half[1], '']);
    if (u) {
      const many = u.fr ? b[0] >= 2 : b[0] > 1, was = u.fr ? p.hi >= 2 : p.hi > 1, raw = p.unit;
      let w = key === u.key ? raw : swap(raw, u.key, key, u.fr);
      const agreed = inflect(raw, was) === raw || p.half; if (key !== u.key || agreed && was !== many || agreed && p.half) w = inflect(w, many);
      if (both) w = DEFAULT.tbsp[u.fr ? 1 : 0];
      if (w !== raw) out.push([p.unitAt, p.unitAt + raw.length, w]);
      if (p.adj && u.fr && many !== was) out.push([p.adjAt, p.adjAt + p.adj.length, p.adj.replace(/\S+/g, x => agree(x, many))]);
      if (p.heap && u.fr && many !== was) out.push([...p.heap, s.slice(...p.heap).replace(/\S+/g, x => agree(x, many))]);
    }
    return out;
  }
  const apply = (s, edits) => { let out = '', i = 0; for (const [a, b, t] of edits.sort((x, y) => x[0] - y[0])) { out += s.slice(i, a) + t; i = b; } return out + s.slice(i); };
  function scale(q, k) {
    if (!q || k === 1 || !(k > 0) || !isFinite(k)) return q;
    const raw = String(q), s = flat(raw), edits = []; let i = 0;
    const NEXT = /[\d½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]/g;
    for (let a = amount(s); i < s.length;) {
      if (a?.parts.length) { for (const p of a.parts) edits.push(...rewrite(s, p, p.lo * k, p.hi * k)); i = Math.max(a.end, i + 1); }
      NEXT.lastIndex = i; const m = free(NEXT, s, /[a-zà-öø-ÿœ\d.,/]$/i); if (!m) break;
      a = amount(s, m.index); i = m.index + 1;
    }
    return edits.length ? apply(raw, edits) : q;
  }

  /* ---------- Times ---------- */
  const T_WORD = `(?:(?:twenty|thirty|forty|fifty)[- ](?:one|two|three|four|five|six|seven|eight|nine)|(?:vingt|trente|quarante|cinquante)[- ](?:deux|trois|quatre|cinq|six|sept|huit|neuf)|une (?:dizaine|douzaine|quinzaine|vingtaine|trentaine|quarantaine|cinquantaine|soixantaine) de|a couple(?: of)?|${NAMES}|an?|une?)`;
  const T_NUM = `(?:[123]\\/[234](?!\\d)|\\d{1,4}(?:[.,]\\d{1,2})?(?: ?${G}| [123]\\/[234](?!\\d))?|${G}|${T_WORD}(?= |-))`;
  const T_UNIT = '(?:(h(?:ours?|rs?|eures?)?)|(m(?:in(?:ute)?s?|n))|(s(?:ec(?:onde?)?s?)?))(?![\\p{L}])';
  const T = {
    set: at(`(half an hour|(?:a |one )?half[- ]hour|(?:une )?demi[- ]heure|1\\/2 (?:an )?h(?:our|eure))(?![\\p{L}])|((?:un )?quart d['’] ?heure|1\\/4 d['’] ?heure|(?:a )?quarter (?:of an )?hour)(?![\\p{L}])|((?:trois[- ]quarts|3\\/4) d['’] ?heure|(?:three[- ]quarters|3\\/4) of an hour)(?![\\p{L}])`),
    term: at(`(${T_NUM})(?: ?- ?| )?(?:(?:more|additional|extra|further|good|bonnes?|petites?|longues) )?${T_UNIT}`), prime: at("(\\d{1,3})(?: ?[-–à] ?(\\d{1,3}))?['’′](?![\\p{L}\\d'’′\"])"),
    low: at(`(${T_NUM})(?: ?[-–—] ?|-? (?:to|à|a|or|ou|and|et) |\\/)(?=${T_NUM})`), then: at(' ?[-–—] ?| (?:to|à|or|ou) '), ortwo: at(' (?:or two|ou deux)(?![\\p{L}])'),
    small: at(' ?([0-5]\\d)(?!\\d|[.,/]\\d| ?(?:[°%x]|(?:g|gr|kg|ml|cl|dl|l|cm|mm|oz|lbs?)(?![\\p{L}])))(?: ?(?:m(?:in(?:ute)?s?|n)?|s(?:ec(?:onde?)?s?)?)(?![\\p{L}]))?'), link: at('(?:,? and |,? et |, | )(?=[\\d½¼¾a-z])'), half: at(' (?:and a half|et demie?)(?![\\p{L}])'), quarter: at(' (?:and a quarter|et quart)(?![\\p{L}])'),
  };
  const TENS = { diz: 10, dou: 12, quinz: 15, vingt: 20, trent: 30, quarant: 40, cinquant: 50, soixant: 60 };
  function timeVal(raw) {
    const s = raw.toLowerCase(), m = /^une ([A-Za-zÀ-ÖØ-öø-ÿŒœ]+?)(?:ain|zain)e de$/.exec(s); if (m) return TENS[Object.keys(TENS).find(k => s.slice(4).startsWith(k))];
    const two = /^([A-Za-zÀ-ÖØ-öø-ÿŒœ]{3,})[- ]([A-Za-zÀ-ÖØ-öø-ÿŒœ]+)$/.exec(s); if (two && WORDS[two[1]] && WORDS[two[2]]) return WORDS[two[1]] + WORDS[two[2]];
    return /^\d+[.,]\d+$/.test(s) ? +s.replace(',', '.') : val(s);
  }
  /* the duration that starts exactly at i: { end, sec, max } or null */
  function durationAt(s, from) {
    let i = from, m; const eat = re => { re.lastIndex = i; const r = re.exec(s); if (r) i = re.lastIndex; return r; };
    const one = () => {
      if (m = eat(T.set)) return { sec: m[1] ? 1800 : m[2] ? 900 : 2700, by: 3600 };
      const j = i; m = eat(T.term); if (!m) return null;
      const by = m[2] ? 3600 : m[3] ? 60 : 1; let sec = timeVal(m[1]) * by;
      if (!(sec > 0) || by === 1 && /^(an?|une?|one|\d{4})$/i.test(m[1]) || /^ ?steaks?/i.test(s.slice(i, i + 7))) { i = j; return null; }     // "a second bowl", "minute steak"
      if (by > 1) {
        const k = i, x = eat(T.small);
        if (x) sec += x[1] * by / 60;
        else if (eat(T.half)) sec += by / 2; else if (eat(T.quarter)) sec += by / 4;
        else if (eat(T.link) && (m = eat(T.term)) && (m[3] ? 60 : m[4] ? 1 : by) < by) sec += timeVal(m[1]) * (m[3] ? 60 : 1); else i = k;
      }
      return { sec, by };
    };
    if ((m = eat(T.prime)) && !/["'’]/.test(s[from - 1] || '')) return { end: i, sec: m[1] * 60, max: (m[2] || m[1]) * 60 };
    i = from; const low = eat(T.low);
    if (low && !(/ (and|et) $/i.test(low[0]) && !/(?:between|entre) $/i.test(s.slice(Math.max(0, from - 8), from)))) { const lo = timeVal(low[1]), hi = one(); if (hi && !(low[0].endsWith('/') && (hi.by === 3600 || hi.sec === 120)) && lo * hi.by < hi.sec) return { end: i, sec: lo * hi.by, max: hi.sec }; }
    i = from; const a = one(); if (!a) return null;
    let end = i, max = a.sec;
    if (a.sec === a.by && eat(T.ortwo)) { end = i; max = 2 * a.sec; }
    else if (eat(T.then)) { const b = one(); if (b && b.sec > a.sec) { end = i; max = b.sec; } }
    return { end, sec: a.sec, max };
  }
  const T_START = rx(`(?:\\d|${G}|(?:${NAMES}|an?|une?|half|demi|quart|quarter)(?=[- ]))`, 'gi');
  function durations(text) {
    const s = flat(text), out = []; T_START.lastIndex = 0;
    for (let m; m = free(T_START, s, /[a-zà-öø-ÿœ\d]$|\d[.,/]$/i);) { const d = durationAt(s, m.index); if (d) { out.push({ at: m.index, len: d.end - m.index, sec: Math.round(d.sec), max: Math.round(d.max) }); T_START.lastIndex = d.end; } }
    return out;
  }
  const times = text => durations(text).filter(d => d.sec > 0 && d.max <= 86400);
  const iso = s => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+)[\d.]*S)?)?$/i.exec(String(s).trim()); return m ? (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0) + (+m[4] || 0) / 60 : 0; };
  /* a time field in minutes; a range counts as its longer end, several times are added unless one is the total */
  function minutes(text) {
    const s = flat(text).slice(0, 200).trim(); let m;
    if (!s) return null;
    if (iso(s)) return Math.round(iso(s));
    if (m = /^(\d{1,4})(?: ?m)?$/i.exec(s)) return +m[1] || null;
    if (m = /^(\d{1,2}):([0-5]\d)(?: ?h(?:ours?|rs?|eures?)?)?$/i.exec(s) || /^(\d{1,2}) ?h(?:ours?|rs?|eures?)? ?(\d{1,2}) ?(?:m(?:in(?:ute)?s?|n)?)?\.?$/i.exec(s)) return m[1] * 60 + +m[2] || null;
    const days = /(\d+) ?(?:days?|jours?)(?![a-zà-öø-ÿœ])/i.exec(s), D = durations(s), i = s.search(/total/i), T = i >= 0 && D.find(d => d.at > i), sec = T ? T.max : D.reduce((n, d) => n + d.max, 0) + (days ? days[1] * 86400 : 0);
    return sec ? Math.max(1, Math.round(sec / 60)) : null;
  }
  const clock = sec => { const n = Math.max(0, Math.round(+sec || 0)), h = Math.floor(n / 3600), two = x => String(x).padStart(2, '0'); return h ? `${h}:${two(Math.floor(n / 60) % 60)}:${two(n % 60)}` : `${Math.floor(n / 60)}:${two(n % 60)}`; };

  /* ---------- Which ingredients a step uses ---------- */
  const set = s => new Set(s.split(/\s+/));
  const plain = s => flat(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’‘]/g, "'");
  /* one spelling for words that are the same thing */
  const ALIAS = { yoghurt: 'yogurt', chilli: 'chili', chile: 'chili', courgette: 'zucchini', aubergine: 'eggplant', cilantro: 'coriander', prawn: 'shrimp', broth: 'stock', peppercorn: 'pepper', scallion: 'springonion', yaourt: 'yogourt',
    salez: 'sel', saler: 'sel', poivrez: 'poivre', poivrer: 'poivre', beurrez: 'beurre', beurrer: 'beurre', farinez: 'farine', fariner: 'farine', huilez: 'huile', huiler: 'huile', sucrez: 'sucre', sucrer: 'sucre' };
  function stem(w) {
    if (ALIAS[w]) return ALIAS[w];
    if (/(?:tomato|potato|mango|peach|radish|squash|relish|dish|box|bunch|sandwich)es$/.test(w)) w = w.slice(0, -2);
    else if (/ves$/.test(w) && /^(?:lea|loa|hal|cal)ves$/.test(w)) w = w.slice(0, -3) + 'f';
    else if (/(?:eau|ou|eu)x$/.test(w) || /[^su]s$/.test(w) && w.length > 3) w = w.slice(0, -1);
    if (/[^aeiou]ie$/.test(w) && w.length > 4) w = w.slice(0, -2) + 'y';
    return ALIAS[w] || w;
  }
  const SMALL = set("the of a an de d du des la le les l au aux some your");
  /* text -> words: { w: stem, raw, link: the small words before it, cut: punctuation before it } */
  function words(text) {
    const s = plain(text).replace(/\b(?:pommes? de terre)\b/g, 'pommeterre').replace(/\bnoix de (\w+)\b/g, 'noix$1').replace(/\b(?:spring|green) onions?\b/g, 'springonion').replace(/\blemon ?grass\b/g, 'lemongrass')
      .replace(/\bbread ?crumbs?\b/g, 'breadcrumb').replace(/\bcorn ?(starch|flour)\b/g, 'corn$1').replace(/\bbutter (beans?|lettuce|nut)\b/g, 'butter$1');
    const out = []; let link = '', cut = true;
    for (const [t] of s.matchAll(/[a-z]+|[^a-z\s'-]/g)) {
      if (/[a-z]/.test(t)) { if (SMALL.has(t)) link += t + ' '; else { out.push({ w: stem(t), raw: t, link: link.trim(), cut }); link = ''; cut = false; } } else if (!/\d|[%°½¼¾⅓⅔]/.test(t)) { cut = true; link = ''; }
    }
    return out;
  }
  const JOINED = /^(?:|of|of the|de|d|du|des|au|aux|a la|de la|de l)$/, joined = t => !t.cut && JOINED.test(t.link);
  /* words that describe and do not name */
  const DESC = set('fresh dried dry ground chopped minced sliced diced crushed grated peeled large small medium big whole finely freshly roughly thinly coarsely boneless skinless ripe raw cooked frozen canned tinned unsalted salted plain organic good quality extra toasted roasted shredded melted softened cold warm hot cubed halved quartered pitted seeded deseeded rinsed drained packed optional trimmed beaten lean all purpose picked torn cracked fine coarse thick thin new free range more taste frais fraiche fraiches gros grosse petit petite beau belle bon bonne moyen hache hachee emince emincee rape rapee coupe coupee pele pelee seche sechee moulu moulue cuit cru surgele entier bio fin mur jeune demi').add('grosses');
  /* the ingredient is the word next to these: chicken thighs, basil leaves, cuisses de poulet */
  const PIECE = set('thigh breast leg wing drumstick fillet filet steak chop mince shoulder loin tenderloin belly shank cheek bone carcass meat leaf clove sprig floret stalk stick stem bulb head pod slice wedge ring cube chunk piece strip ball tail kernel cheese pasta rice lardon rasher cuisse blanc haut aile escalope pave epaule gigot cote roti feuille gousse brin branche botte tige morceau tranche carre queue de pilon');
  const FAINT = set('extract essence flake powder seed zest rind peel juice yolk white crumb jus zeste poudre graine jaune extrait ecorce paste puree concentre');      // weaker: "lemon" may mean the lemon juice
  /* never enough alone to name an ingredient */
  const VAGUE = set('sauce powder paste juice mix extract piece slice cube stick strip poudre jus concentre morceau tranche head stem essence flake extrait feuille ball ring leaf mixture melange bunch');
  /* after an English word, or before a French one, they make another thing of it: fish sauce, huile d'olive */
  const TURNS = set('sauce stock oil paste powder vinegar milk cream butter sugar flour water mixture mix syrup noodle cheese starch flake seed bread bouillon'), TURNS_FR = set('sauce bouillon fond fumet huile concentre coulis puree poudre vinaigre lait creme beurre sucre farine eau sirop fromage graine nouille fecule pain confiture pate');
  /* words that never stand for the item on their own: "white" for white fish, "egg" for egg noodles */
  const HALF = set('egg rice glass red white black green yellow brown dark light sweet sour hot spicy spring baby double single heavy strong self sea wild half mixed ice blanc rouge noir vert jaune roux doux liquide sec plat rond pizza style kind'), MEATS = 'beef pork lamb veal chicken turkey duck goose rabbit venison mince sausage boeuf porc agneau veau poulet dinde canard lapin saucisse', FISH = 'salmon cod haddock tuna trout bass bream sole mackerel halibut monkfish snapper saumon cabillaud thon truite bar dorade lieu merlu lotte maquereau';
  const SPICE = /(?:ground|dried) coriander|coriander (?:seed|powder)|graines? de coriandre|coriandre (?:en|moulue)/i;
  /* names for a whole group -> what belongs to it */
  const KINDS = [['meat viande', MEATS], ['fish poisson', FISH], ['cheese fromage', 'parmesan cheddar feta mozzarella gruyere ricotta pecorino halloumi comte emmental manchego gouda'],
    ['pasta pates', 'spaghetti penne linguine rigatoni fusilli tagliatelle macaroni orzo lasagna orecchiette bucatini'],
    ['herb herbe', 'parsley basil coriander mint dill chive thyme rosemary tarragon sage oregano chervil persil basilic menthe aneth ciboulette thym romarin estragon coriandre sauge laurier cerfeuil origan'],
    ['spice epice', 'cumin paprika turmeric cinnamon cardamom coriander coriandre nutmeg allspice cayenne fennel fenugreek garam curry curcuma cannelle cardamome muscade piment badiane girofle ras'],
    ['vegetable veg veggy legume', 'onion shallot carrot celery bell zucchini eggplant leek cabbage broccoli cauliflower okra fennel turnip parsnip bean pea mushroom potato tomato spinach cassava yam squash pumpkin asparagus oignon echalote carotte celeri poivron poireau chou brocoli navet panais fenouil gombo champignon haricot pommeterre tomate epinard manioc igname courge patate'],
    ['seafood', 'shrimp mussel clam squid scallop crab moule crevette calamar palourde']].map(([names, list]) => ({ names: set(names), list: set(list) })), FLESH = set(MEATS + ' ' + FISH);
  const isFrench = t => (t.match(/\b(?:de|le|la|les|du|et|dans|avec|au|puis|une|un|des|pendant|sur)\b|[dl]['’]/gi) || []).length > (t.match(/\b(?:the|and|with|in|to|of|add|for|until|then|into|over|an?)\b/gi) || []).length;
  /* the ways a step can name an item: [{ words, faint, full }] */
  function namesOf(name, french) {
    const core = String(name || '').replace(/\([^)]*\)/g, ' ').split(/[,;:(]| [-–—] /)[0], extra = /,\s*(?:(?:freshly )?(?:ground )?(?:black )?pepper|poivre)/i.exec(name || ''), out = [];
    const cut = / (?:for|pour|to|with|avec|plus|such|in|en|from|as|if|si|about|environ|without|sans|cut|at|from|per|each) .*$/i;
    for (const side of [...core.split(/ (?:and|or|et|ou) |[&/+]/i), extra ? extra[0].slice(1) : '']) {
      let W = words(side.trim().replace(cut, '')); if (!W.length) continue;
      const fr = french || W.some((t, i) => i && /^(?:de|d|du|des|a la|au|aux|de la|de l)$/.test(t.link)), all = W, desc = t => DESC.has(t.raw) || DESC.has(t.w), named = W.filter(t => !desc(t)).length || 1;
      while (W.length > 1 && desc(W[0]) && fr) W = W.slice(1);
      while (W.length > 1 && desc(W[W.length - 1]) && !fr) W = W.slice(0, -1);
      const push = (list, faint) => { if (list.length > 1 || !VAGUE.has(list[0].w)) out.push({ words: list.map(t => t.w), faint, full: list.filter(t => !desc(t)).length >= named }); };
      let faint = 0;
      for (let L = W; L.length;) {
        for (let n = 1; n <= L.length; n++) push(fr ? L.slice(0, n) : L.slice(-n), faint);
        const head = fr ? L[0] : L[L.length - 1]; if (L.length < 2 || !PIECE.has(head.w) && !FAINT.has(head.w) && !L.some(t => /^(soy|soja|worcestershire|hoisin|balsamic)$/.test(t.w))) break;
        if (FAINT.has(head.w)) faint = 1; L = fr ? L.slice(1) : L.slice(0, -1); while (L.length > 1 && desc(fr ? L[0] : L[L.length - 1])) L = fr ? L.slice(1) : L.slice(0, -1);
      }
      if (all.length > W.length) push(all, 0);
      /* "pecorino" for pecorino romano, "beef" for beef chuck, but not "olive" for olive oil */
      const last = W[W.length - 1].w; if (W.length > 1 && !fr && !TURNS.has(last) || last === 'noodle' || fr && !TURNS_FR.has(W[0].w)) for (const t of W) if (FLESH.has(t.w)) push([t], 0); else if (!desc(t) && !HALF.has(t.w) && !/ing$/.test(t.raw)) push([t], 2);
    }
    return out;
  }
  const REST = /\b(?:the rest(?! of)|rest of (?:the |your )?ingredients|(?:remaining|other) ingredients|everything else|le reste(?! d)|reste des ingredients|autres ingredients|ingredients restants)\b/, ALL = /\b(?:everything|all (?:of )?(?:the |your )?ingredients|(?:tous|ensemble de) les ingredients|(?:melange|mixe)\w* (?:bien )?le tout)\b/, BUT = /\b(?:except|apart from|but not|sauf|hormis|excepte)\b/;
  function uses(steps, items) {
    const list = (items || []).map(i => (i && i.t) || ''), texts = (steps || []).map(s => String(s ?? '')), french = isFrench(texts.join(' ').slice(0, 5000) + ' ' + list.join(' ')), index = new Map(), used = new Set(), named = new Set();
    list.forEach((t, item) => { for (const n of namesOf(t, french)) { const k = n.words[0]; if (!index.has(k)) index.set(k, []); index.get(k).push({ ...n, item }); } });
    /* every mention, longest name first; when several items fit, the exact one */
    const blend = list.some(t => /seasoning|assaisonnement/i.test(t)); // "Italian seasoning" is an ingredient, not a call for salt
    const read = text => {
      const s = text.replace(/\bsalted (?=(?:boiling |simmering )?water)/gi, 'salt, ').replace(/(\beau (?:bouillante )?)sal[ée]e/gi, '$1, sel, ').replace(blend ? /\b(?:season(?:ed)?|assaisonn(?:ez|er))\b(?! (?:[a-zà-öø-ÿœ]+ ){0,3}(?:with|de|avec)\b)(?! d['’])/gi : /\b(?:season(?:ing|ed)?|assaisonn(?:ez|er|ement))\b(?! (?:[a-zà-öø-ÿœ]+ ){0,3}(?:with|de|avec)\b)(?! d['’])/gi, ', salt, pepper, sel, poivre, '), W = words(s), found = [];
      for (let i = 0; i < W.length;) {
        const fits = (index.get(W[i].w) || []).filter(n => n.words.every((w, j) => W[i + j]?.w === w && (!j || joined(W[i + j])))), size = Math.max(0, ...fits.map(n => n.words.length));
        const next = W[i + (size || 1)], prev = W[i - 1], alone = !size || TURNS.has(next?.w) && !next.cut && !next.link || french && TURNS_FR.has(prev?.w) && joined(W[i]) && !W[i].cut;
        if (alone || W[i].w === 'cream' && !W[i].link && /^the( |$)/.test(next?.link || '') && W[i].cut || /^(clove|gousse)$/.test(W[i].w) && /^(garlic|ail)$/.test(W[i + 1]?.w)) {
          const kind = !size && KINDS.find(k => k.names.has(W[i].w) || k.names.has(W[i].raw));
          if (kind && !(TURNS.has(next?.w) && !next.cut)) found.push({ kind });
          i++; continue;
        }
        let best = fits.filter(n => n.words.length === size);
        if (W[i].w === 'pepper' && size === 1 && best.length > 1) { const spice = n => !/bell|red|green|yellow|orange|sweet/i.test(list[n.item]), wanted = best.filter(n => spice(n) === (W[i].raw === 'pepper')); if (wanted.length) best = wanted; }
        for (const rule of [n => n.full, n => !n.faint, n => n.faint < 2]) if (best.some(rule)) best = best.filter(rule);
        found.push({ items: [...new Set(best.map(n => n.item))], sure: best.some(n => n.full) || size > 1 });
        i += size; if (W[i] && !W[i].cut && !W[i].link && PIECE.has(W[i].w) && !index.has(W[i].w)) i++;
      }
      return found;
    };
    /* in a recipe made of parts, "the butter" of the pastry step is the pastry's own */
    const parts = (items || []).map(i => (i && i.g) || ''), KEYS = [...new Set(parts)].filter(Boolean).map(g => [g, words(g).map(x => x.w).filter(x => x.length > 2 && !/^(?:for|the|pour|les|des|and|your)$/.test(x))]); let where = '';
    const partAt = (text, M1) => {
      if (!KEYS.length) return ''; const W = words(text).map(x => x.w); let first = 1e9, hit = '';
      for (const [g, k] of KEYS) for (const x of k) { const i = W.indexOf(x); if (i >= 0 && i < first) { first = i; hit = g; } }
      if (hit) return where = hit; const votes = {}; for (const m of M1) if (m.items?.length === 1) { const g = parts[m.items[0]]; votes['.' + g] = (votes['.' + g] || 0) + 1; }
      const top = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]; return top ? where = top[0].slice(1) : where;
    };
    const mentions = texts.map(read); for (const m of mentions.flat()) if (m.sure && m.items.length === 1) named.add(m.items[0]);
    /* what belongs to a group; once some of it is in the pan, the group means the others */
    const kindOf = kind => {
      const all = list.map((t, i) => i).filter(i => namesOf(list[i], french).some(n => !n.faint && n.words.some(w => kind.list.has(w) && (n.words.length < 2 || w === 'bell') && (!/^coriand/.test(w) || kind.names.has('spice') === SPICE.test(list[i])))));
      const left = all.filter(i => !used.has(i)); return left.length ? left : all;
    };
    return texts.map((text, n) => {
      const spot = partAt(text, mentions[n]), t = plain(text), got = new Set(), rest = REST.test(t), all = !rest && ALL.test(t), but = (rest || all) && BUT.exec(t);
      if (!but) for (const m of mentions[n]) {
        let L = m.kind ? kindOf(m.kind) : m.items;
        if (!m.kind && !m.sure && L.length > 1) { const free = L.filter(i => !named.has(i)); if (free.length) L = free; }      // "the oil" is the one that is not called by its full name elsewhere
        if (KEYS.length && L.length > 1) { const same = L.filter(i => parts[i] === spot); if (same.length) L = same; }
        L.forEach(i => got.add(i));
      }
      if (rest || all) { const out = new Set(but ? read(text.slice(but.index)).flatMap(m => m.items || []) : []); list.forEach((_, i) => { if ((all || !used.has(i)) && !out.has(i)) got.add(i); }); }
      got.forEach(i => used.add(i)); return [...got].sort((a, b) => a - b);
    });
  }

  /* where a text names the items it uses: [{at, len, item}]. mine: the numbers of the items to look for */
  function spots(text, items, mine) {
    const N = mine.map(i => [i, new Set(namesOf(items[i].t, false).flatMap(n => n.words))]), T = [...text.matchAll(/[a-zà-öø-ÿœ]+/gi)].map(m => ({ at: m.index, end: m.index + m[0].length, w: stem(plain(m[0])), raw: plain(m[0]) })), out = [], fits = (w, W) => W.has(w);
    for (let i = 0; i < T.length - 1; i++) { const two = words(text.slice(T[i].at, T[i + 1].end)); if (two.length === 1 && /^(springonion|lemongrass|breadcrumb|corn\w+|butter\w+)$/.test(two[0].w)) { T.splice(i, 2, { at: T[i].at, end: T[i + 1].end, w: two[0].w, raw: two[0].w }); } }
    const weak = t => DESC.has(t.raw) || DESC.has(t.w) || HALF.has(t.w) && t.w !== 'egg' && t.w !== 'rice' && t.w !== 'ice' || VAGUE.has(t.w) || FAINT.has(t.w) || PIECE.has(t.w) && !/^(cheese|pasta|rice|lardon|bean)$/.test(t.w);
    for (let i = 0; i < T.length;) {
      let best = 0, item = -1; for (const [k, W] of N) { let n = 0; while (T[i + n] && fits(T[i + n].w, W) && (!n || /^[ -]$/.test(text.slice(T[i + n - 1].end, T[i + n].at)))) n++; if (n > best && T.slice(i, i + n).some(t => !weak(t))) { best = n; item = k; } }
      if (best && !(TURNS.has(T[i + best]?.w) && text[T[i + best - 1].end] === ' ' && !N.find(x => x[0] === item)[1].has(T[i + best].w))) { while (best > 1 && weak(T[i]) && DESC.has(T[i].raw)) { i++; best--; } out.push({ at: T[i].at, len: T[i + best - 1].end - T[i].at, item }); i += best; } else i++;
    }
    return out;
  }

  return { line, scale, times, uses, spots, minutes, clock };
})();
