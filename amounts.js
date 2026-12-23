/* Amounts, timers and pasted recipes: plain functions about recipe text, in English and French.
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

  /* ---------- Adding up for the shopping list ---------- */
  /* the parts of an amount that is understood to its last letter, or null */
  function whole(q) { const s = flat(q).replace(/ {2,}/g, ' ').trim(), a = amount(s); return a && !a.vague && a.parts.length && /^ ?(?:of|de|d['’])?$/i.test(s.slice(a.end)) ? { s, ...a } : null; }
  function sum(list) {
    const qs = (list || []).map(q => String(q ?? '').trim()).filter(Boolean), groups = new Map(); let comma = false;
    for (const q of qs) {
      const w = whole(q);
      if (!w) { const k = '~' + q.toLowerCase(); if (!groups.has(k)) groups.set(k, { text: q }); continue; }
      if (qs.length === 1 && !w.lead.trim() && w.parts.every(p => !p.num2 && (p.u || /^[\d½¼¾⅓⅔]/.test(p.num)))) return q;
      for (const p of w.parts) {
        if (p.alt) continue;
        const n = p.u && /^(dozen|ten)$/.test(p.u.key) ? p.u.key === 'dozen' ? 12 : 10 : 0, dim = n ? 'count' : p.u ? p.u.dim : 'count', k = dim + (p.size ? ':' + p.size.toLowerCase().replace(/[^A-Za-zÀ-ÖØ-öø-ÿŒœ\d.,]/g, '') : '');
        const g = groups.get(k) || { dim, total: 0, first: p, s: w.s, used: {}, tens: n }; groups.set(k, g);
        if (g.tens !== n) { g.total *= g.tens || 1; g.tens = 0; if (n) p.hi *= n; else g.first = p, g.s = w.s; }
        if ((p.adj || '') !== (g.first.adj || '')) g.mixed = true;
        g.total += p.hi * (p.u && !p.u.thing ? p.u.by : 1); if (p.u) { g.used[p.u.key] ||= p.unit.replace(/\.$/, ''); if (p.u.fr) g.fr = true; }
        if (/\d,\d/.test(p.num + p.num2) || p.u?.fr || p.u?.key === 'cl') comma = true;
      }
    }
    return [...groups.values()].map(g => g.text || total(g, comma ? ',' : '.')).filter(Boolean).join(' + ');
  }
  function total({ dim, total: n, first: p, s, used, fr, mixed }, mark) {
    const say = (v, key) => { const t = METRIC.test(key) ? String(+v.toFixed(/^(kg|[cd]?l)$/.test(key) ? 2 : v < 10 ? 1 : 0)).replace('.', mark) : round(v, key)[1]; return t + ' ' + inflect(used[key] || (DEFAULT[key]?.[fr ? 1 : 0] ?? { floz: 'fl oz' }[key] ?? key), fr ? v >= 2 : v > 1); };
    const only = Object.keys(used).length === 1 && Object.keys(used)[0], neat = v => FRACTIONS.some(f => near(v % 1, f[0]));
    if (dim === 'g') return n >= 1000 ? say(n / 1000, 'kg') : only === 'mg' && n < 1 ? say(n * 1000, 'mg') : say(n, 'g');
    if (dim === 'ml') return n >= 1000 ? say(n / 1000, 'l') : used.cl && !used.ml ? say(n / 10, 'cl') : only === 'dl' ? say(n / 100, 'dl') : say(n, 'ml');
    if (dim === 'oz') { if (!used.lb || n < 4) return say(n, 'oz'); if (neat(n / 16)) return say(n / 16, 'lb'); return (n > 16 ? say(Math.floor(n / 16), 'lb') + ' ' : '') + say(n % 16, 'oz'); }
    if (dim === 'floz') return only ? say(n / MEASURE[only][1], only) : say(n, 'floz');
    if (dim === 'tsp') {
      const out = [];
      if (used.cup && n >= 11.9) { if (neat(n / 48)) return say(n / 48, 'cup'); out.push(say(Math.floor(n / 12) / 4, 'cup')); n %= 12; }
      if (n >= 2.95 && (used.tbsp || used.cup || near(n % 3, 0) || near(n % 3, 3))) { const b = n / 3; if (near(b * 2 % 1, 0) || near(b * 2 % 1, 1)) { out.push(say(b, 'tbsp')); n = 0; } else { out.push(say(Math.floor(b), 'tbsp')); n %= 3; } }
      else if (only === 'tbsp') { out.push(say(n / 3, 'tbsp')); n = 0; }
      if (n > .05) out.push(say(n, 'tsp')); return out.join(' + ');
    }
    if (dim === 'cm' || dim === 'inch') return say(n, dim);
    /* counted things: the first one's own words with the new number */
    const from = p.none ? p.adjAt : p.at, end = p.unitEnd || p.numEnd + (p.size ? p.size.length : 0);
    if (p.none) return n === 1 ? s.slice(from, end) : round(n, p.u.key)[1] + ' ' + inflect(p.unit, n > 1);
    if (mixed && !p.size) return round(n, p.u.key)[1] + ' ' + inflect(p.unit, fr ? n >= 2 : n > 1);                 // a large bunch and a small one: 2 bunches
    const cut = s.slice(0, Math.max(end, p.numEnd)), was = { ...p, sep: '', num2: '', numEnd: p.numEnd, lo: -1, hi: p.num2 ? p.hi : p.lo };
    return apply(cut, rewrite(cut, was, n, n).map(e => e[0] < from ? [from, e[1], e[2].replace('de ', '')] : e)).slice(from).trim();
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

  /* ---------- Reading a whole pasted recipe ---------- */
  const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', frac12: '½', frac14: '¼', frac34: '¾', deg: '°', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', bull: '•', middot: '·', times: '×', eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', agrave: 'à', acirc: 'â', ccedil: 'ç', icirc: 'î', iuml: 'ï', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', oelig: 'œ', ntilde: 'ñ', Eacute: 'É', Agrave: 'À' };
  const decode = s => s.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]{2,8}\d{0,2}));/gi, (all, d, x, n) => { const c = d ? +d : x ? parseInt(x, 16) : 0; return n ? ENTITY[n] ?? ENTITY[n.toLowerCase()] ?? all : c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; });
  /* cuts everything between two marks, in one pass */
  function without(s, open, close) {
    let out = '', i = 0;
    while (true) { open.lastIndex = i; const a = open.exec(s); if (!a) break; close.lastIndex = open.lastIndex; const b = close.exec(s); if (!b) break; out += s.slice(i, a.index) + '\n'; i = close.lastIndex; }
    return out + s.slice(i);
  }
  function stripTags(h) {
    h = without(h, /<!--/g, /-->/g);
    for (const t of ['script', 'style', 'noscript', 'svg', 'nav', 'footer', 'head', 'button', 'select', 'iframe']) h = without(h, rx(`<${t}(?=[\\s>])`, 'gi'), rx(`</${t}\\s?>`, 'gi'));
    h = h.replace(/\s+/g, ' ').replace(/<li\b[^<>]*>/gi, '\n• ').replace(/<\/?(?:p|div|br|h[1-6]|ul|ol|li|dl|dt|dd|tr|table|section|article|header|main|aside|form|label|figure|figcaption|blockquote)\b[^<>]*>/gi, '\n').replace(/<\/t[dh]>/gi, ' ').replace(/<[a-z/!][^<>]*>/gi, '');
    return decode(decode(h));
  }
  const text = x => x == null || typeof x === 'object' ? '' : (/<[a-z/][^<>]*>|&[#a-z\d]+;/i.test(x) ? stripTags(String(x)) : String(x)).replace(/[^\S\n]+/g, ' ').trim();
  const flatText = x => text(x).replace(/\s+/g, ' ');

  /* schema.org data, alone or inside a page */
  function fromData(s) {
    if (!s.includes('"@type"') || !s.includes('Recipe')) return null;
    const blocks = []; let i = 0;
    while ((i = s.indexOf('ld+json', i)) >= 0) { const a = s.indexOf('>', i), b = s.indexOf('</script', i); if (a < 0) break; blocks.push(s.slice(a + 1, b < 0 ? undefined : b)); if (b < 0) break; i = b; }
    if (!blocks.length) for (const start of [s.search(/[[{]/), s.lastIndexOf('{', s.indexOf('"@type"'))]) if (start >= 0) blocks.push(balanced(s, start));
    for (const b of blocks) { const r = findRecipe(json(b), 0); if (r) return r; }
    return null;
  }
  function balanced(s, start) {
    let depth = 0, quoted = false;
    for (let i = start; i < s.length; i++) { const c = s[i]; if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true; else if (c === '{' || c === '[') depth++; else if ((c === '}' || c === ']') && !--depth) return s.slice(start, i + 1); }
    return s.slice(start);
  }
  function json(s) {
    s = s.replace(/<!\[CDATA\[|\]\]>|<!--|-->/g, '').trim();
    for (const t of [s, s.replace(/[\u0000-\u001f]+/g, ' ').replace(/, ?(?=[}\]])/g, '')]) try { return JSON.parse(t); } catch { /* next */ }
    return null;
  }
  function findRecipe(o, depth) {
    if (!o || typeof o !== 'object' || depth > 6) return null;
    if (!Array.isArray(o) && [].concat(o['@type'] || []).some(t => /(^|\/)Recipe$/.test(t))) return o;
    for (const v of Array.isArray(o) ? o : Object.values(o)) { const r = findRecipe(v, depth + 1); if (r) return r; }
    return null;
  }
  const spell = min => min < 60 ? `${Math.round(min)} min` : `${Math.floor(min / 60)} h${Math.round(min % 60) ? ' ' + String(Math.round(min % 60)).padStart(2, '0') : ''}`;
  function recipeOfData(r) {
    const all = x => x == null ? [] : Array.isArray(x) ? x.flatMap(all) : [x];
    const step = x => typeof x === 'string' ? stepsOf(text(x).split('\n').map(clean)).steps : x.itemListElement ? all(x.itemListElement).flatMap(step) : [flatText(x.text || x.name || x.description)];
    const how = all(r.recipeInstructions).flatMap(step).map(s => s.replace(STEP_NO, '').trim()).filter(Boolean), items = all(r.recipeIngredient || r.ingredients).flatMap(x => text(x).split('\n')).map(tidy).filter(Boolean);
    const total = iso(r.totalTime), parts = iso(r.prepTime) + iso(r.cookTime), url = [r.url, r['@id'], r.mainEntityOfPage?.['@id'], r.mainEntityOfPage].find(u => typeof u === 'string' && /^https?:/.test(u)) || '';
    return { title: flatText(r.name || r.headline), serves: people(flatText(all(r.recipeYield || r.yield).pop())), time: total || parts ? spell(total || parts) : '', items, steps: how.length === 1 ? sentences(how[0]) : how, notes: flatText(r.description), source: url.replace(/#.*$/, '') };
  }

  /* one pasted line without its decoration */
  const clean = s => (/^\s*\|/.test(s) ? s.split('|').map(x => x.trim()).filter(x => /[^-: ]/.test(x)).join(' ') : s).replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '').replace(/(\d)\ufe0f?\u20e3/g, '$1. ').replace(/^([^\t\d]{2,60}?) ?\t+(\d[^\t]{0,40})$/, '$1: $2').replace(/\s+/g, ' ').replace(/^ ?#{1,6} |^ ?> |\*\*|__/g, '').replace(/ ?(?:(?:\d{1,2}|½|1\/2) ?x ?){2,}$/i, '').trim();
  /* what sites leave around a recipe: a line made only of these is dropped */
  const JUNK = new RegExp('\\b(?:' + ("jump to (?:the )?(?:recipe|video)|(?:print|pin|save|share|rate|email|review|download|copy) (?:this |the )?recipe|print|pin(?: it)?|saved?|share|tweet|rate|email|facebook|pinterest|twitter|instagram|whatsapp|tiktok|youtube|reddit|copy link|copy|cook mode|prevent your screen from going dark|keep (?:your )?screen (?:awake|on)|" +
    "advertise?ments?|ads?|sponsored|publicite|us customary|us|metric|imperial|cups|deselect all|select all|scale|skip to (?:main )?content|aller au contenu|menu|search|rechercher|log ?in|sign (?:in|up)|se connecter|connexion|subscribe|s'abonner|newsletter|home|accueil|read more|continue reading|lire la suite|watch (?:the )?video|play video|video|voir la video|photos?|images?|" +
    "imprimer(?: la recette)?|enregistrer(?: la recette)?|sauvegarder|partager(?: la recette)?|envoyer|copier(?: le lien)?|epingler|noter(?: cette recette| la recette)?|je note|ajouter (?:a|aux) (?:mes |ma |la )?(?:favoris|carnets?|recettes?|liste(?: de courses)?|panier)|mode cuisine|donner (?:mon|votre) avis|voir (?:tous )?les avis|laisser un commentaire|" +
    "add to (?:my )?(?:shopping list|favou?rites|cart|collection|recipe box)|(?:view|see|read|write a|leave a) (?:all )?(?:reviews?|comments?)|shop ingredients|buy (?:now|ingredients)|(?:get|view|see) (?:the )?(?:recipe |full )?ingredients|(?:voir|afficher) (?:les |la |le )?(?:ustensiles|ingredients|recette|etapes|materiel)|this post may contain affiliate links|as an amazon associate i earn from qualifying purchases|tres facile|facile|bon marche|easy|note moyenne|votes?|reviews?|ratings?|avis|commentaires?|comments?|stars?|etoiles?|from|sur|out of|of|and|et|on") + ')\\b', 'g');
  const JUNK_START = /^(?:[\d½]+ ?x$|\d[.,]\d$|\(\d+\)$|jump to |i made it$|(?:(?:amount|quantity|qty|quantites?|ingredients?|unit|unites?)(?: |$)){2,4}$|original recipe \(1x\)|oops! something went wrong|this recipe was developed at its original yield|(?:#[^\s#]+ ?){1,30}$|.{2,30}'s photo$|(?:home|accueil) ?[»>/›]|(?:updated|published|modified|posted)(?: on| at)?:? .*\d{4}|(?:publie|mis a jour|modifie) le |photo(?:graphy)?(?: credit)?s? ?(?:by|:)|credits? photos?|did you make this|tag @|mention @|follow (?:me|us)|suivez[- ](?:moi|nous)|(?:keywords?|mots[- ]cles|course|cuisine|category|categorie|diet|difficulty|difficulte|cout|cost|budget|type de plat|niveau) ?: |click (?:here|on)|cliquez|rate this|notez cette|tap (?:the )?stars|(?:bon appetit|enjoy|regalez[- ]vous)[ !.]*$|(?:recipe |recette |written |words )?(?:by|par|author:?|auteur:?) (?:[a-z][a-z'.-]+ ?){1,4}$|please (?:rate|leave a )|this (?:post|page|site|article|recipe) (?:may )?contains? affiliate)/;
  const FOOD_FACTS = /\b(?:calories|kcal|kj|carbohydrates?|carbs|protein|proteines|glucides|lipides|matieres grasses|fat|saturated|polyunsaturated|monounsaturated|trans fat|cholesterol|sodium|potassium|fiber|fibre|fibres|sugars?|sucres|vitamin [abcdek]|calcium|iron)\b/g;
  /* a line of the nutrition table; "100 g sugar (or 50 g brown sugar)" is not one */
  const isFacts = t => /\d/.test(t) && (/^(?:per serving|par portion|calories|energie|kcal)\b.*\d|^serving(?: size)? ?:|^\d+ ?(?:kcal|calories|cal)$/.test(t) || new Set(t.match(FOOD_FACTS)).size > 1 && /kcal|calor|carb|glucides|lipides|saturated|sodium|cholesterol|protein/.test(t) && !amount(t));
  function isJunk(s) {
    const t = plain(s); if (!/[a-z\d½¼¾⅓⅔]/.test(t)) return true;
    if (JUNK_START.test(t)) return true;
    if (t.length > 160) return false;
    if (isFacts(t)) return true;
    const left = t.replace(JUNK, ' '); if (left === t) return /^(?:\d+(?:[.,]\d+)? ?\/ ?5\b.*|[★☆⭐ ]+.*\d.*)$/.test(t) && t.length < 40;
    return !/[a-z]/.test(left.replace(/\bx\b|\bk\b/g, '')) && !/^\d+ (?:cups)$/.test(t);
  }

  /* headings, matched on the plain lower-case text of a whole line or of what stands before a colon */
  const HEADS = [
    ['ing', /^(?:the |les |main )?(?:liste (?:des |d'))?ingredients?(?: list| quantites?| quantity| amounts?| needed| necessaires| you(?:'ll| will)? need)?(?:[ ,–-]+\(?((?:for|pour|serves|de|du) .{1,50}?)\)?| ?\((.{1,50})\))?$|^(?:what )?you(?:'ll| will)? need$|^(?:ce qu')?il (?:vous |te )?faut$|^what you'll need$|^shopping list$/],
    ['step', /^(?:the |la |les )?(?:method|methode|instructions?|directions?|preparation|steps|etapes|procedure|realisation|progression|deroule(?:ment)?|marche a suivre|mode operatoire|recipe instructions)(?: (?:steps|de (?:la )?(?:preparation|recette|realisation)))?$|^preparation (?:de |du |des |d').{2,40}$|^(?:cooking|preparation|step[ -]by[ -]step|recipe) (?:method|instructions|steps|directions)$|^how to (?:make|cook|prepare)(?: .{1,50})?$|^comment faire(?: .{1,50})?$|^(?:to make|make) (?:it|this|the recipe)$|^what to do$/],
    ['note', /^(?:recipe |chef'?s |cook'?s |my |mes |les |top |expert )?(?:notes?|tips?|hints?|astuces?|conseils?|remarques?|trucs?|le petit plus|petit plus|bon a savoir)(?: (?:&|and|et|for|de|du|des|pour|on) .{1,40})?$/],
    ['aside', /^(?:storage|storing|conservation|substitutions?|variations?|variantes?|make ahead|to store|(?:special )?(?:equipment|tools)(?: needed)?|equipement|materiel|ustensiles?|faq|why you'll love (?:it|this).*|serving suggestions?|accompagnements?|a servir avec|vins?(?: conseilles?)?|accord vin|wine pairing)$/],
    ['facts', /^(?:nutrition(?:al)?(?: (?:facts|information|info|values?).*)?|(?:valeurs?|informations?|apports?) nutrition.*)$/],
    ['bin', /^(?:\d+ )?(?:comments?|reviews?|commentaires?|avis)(?: ?\(\d+\))?$|^(?:leave a|laisser un|you (?:may|might) also|related|more .{0,30}recipes?|vous aimerez|recettes (?:similaires|associees)|a lire aussi|share this|filed under|about the author|a propos de l'auteur|join the conversation|(?:tags?|categories) ?:?$).{0,80}$/],
  ];
  const INLINE_NOTE = /^(?:note|nb|n\.b\.?|tip|astuce|conseil|remarque)$/;
  function heading(s) {
    if (s.length > 400 && !/^.{1,40}:/.test(s)) return null;
    const colon = s.search(/ ?[:：](?!\d)| • /), bare = colon > 0 ? s.slice(0, colon) : s, rest = colon > 0 ? s.slice(colon).replace(/^ ?[:：•] ?/, '') : ''; if (bare.length > 90) return null;
    const t = plain(bare).replace(/^((?:method|preparation|instructions?|etapes)[^()]{0,20}) \([^()]*\)$/, '$1').replace(/^[^a-z\d]+|[^a-z\d)]+$/g, '');
    for (const [kind, re] of HEADS) { const m = re.exec(t); if (m) return { kind, rest, extra: m[1] || m[2] ? bare.slice(-(m[1] || m[2]).length - 1).replace(/[()]/g, '').trim() : '', name: bare }; }
    return null;
  }

  /* servings and times */
  const PEOPLE = '(?:servings?|serves|people|persons?|personnes?|pers\\.?|portions?|convives|couverts|gourmands|parts?|adultes)(?![\\p{L}])';
  const COUNT_OF = rx(`^(?:serves |makes |pour )?(\\d+(?:[.,]\\d)?(?: ?(?:-|–|to|à|a) ?\\d+)?) ?(?:${PEOPLE})?\\.?$`, 'i'), people = s => { const m = COUNT_OF.exec(s.trim()); return m ? m[1] : s.trim().slice(0, 60); };
  const SERVES = [new RegExp(`^(?:recipe )?(?:serves|servings?(?: size)?|yields?|makes|feeds|portions?|nombre de (?:personnes|portions|parts)|rendement|quantité|couverts|donne)(?: ?[:–-])? ?((?:about |around |environ |approx\\.? )?\\d[^.]{0,45})\\.?$`, 'i'),
    rx(`^(?:for |pour |- ?)?(\\d+(?: ?(?:-|–|to|à|a|ou|or) ?\\d+)?) ?${PEOPLE}\\.?(?: ?\\+)?$`, 'i'), /^(?:recette )?pour ((?:environ )?\d+ (?!(?:g|kg|ml|cl|cups?|tbsp|tsp|min)\b)[^.:]{2,40})$/i];
  const servesIn = s => { for (const re of SERVES) { const m = re.exec(s); if (m) return people(m[1]); } return ''; };
  const LABEL = /(?:(total(?: time)?|temps total|dur[ée]e(?: totale)?|ready in|pr[êe]t en|time|temps(?! de| total)|takes)|((?:active |hands[- ]on )?pr[ée]p(?:aration|ping|\.)?(?: time)?|(?:temps de )?pr[ée]paration)|((?:cook(?:ing)?|bak(?:e|ing))(?: time)?|(?:temps de )?cuisson)|((?:rest(?:ing)?|chill(?:ing)?|marinat(?:e|ing)|soak(?:ing)?|proof(?:ing)?|rising|additional|inactive|cooling|freezing)(?: time)?|(?:temps de )?(?:repos|marinade|trempage|pousse|attente|r[ée]frig[ée]ration)))(?![a-zà-öø-ÿœ])(?: ?[:–-])? ?\(?/gi;
  const META_WORD = /^(?:min|mins|minutes?|h|hours?|hrs?|minutes? minutes?)$/i, KIND = ['total', 'prep', 'cook', 'rest'];

  /* cooking verbs that open a step, for texts without headings */
  const VERB = /^(?:(?:then|next|first|finally|meanwhile|once|when|while|after|puis|ensuite|pendant|enfin|dans un|dans une|in a|in the|using|a l'aide)\b|(?:add|bake|beat|blend|blitz|boil|bring|brown|brush|chop|coat|combine|cook|cover|cut|deglaze|dice|dissolve|divide|drain|drizzle|fill|flip|fold|fry|garnish|grate|grease|grill|heat|knead|ladle|layer|leave|let|line|make|marinate|mash|melt|mix|peel|place|poach|pour|preheat|prepare|press|put|reduce|remove|rinse|roast|roll|rub|saute|scatter|score|sear|season|serve|set|shape|sift|simmer|slice|soak|spoon|spread|sprinkle|steam|stir|strain|stuff|take|taste|tear|toast|top|toss|transfer|trim|turn|warm|wash|whip|whisk|wipe|wrap|separate|refrigerate|chill|freeze|allow|assemble|process|pulse|pat|dust|crush|grind|scrape|finish|gently|carefully|quickly)(?= )|(?!riz|assez|chez)[a-z-]{2,}ez\b|(?:ajout|coup|chauff|prechauff|melang|vers|laiss|couvr|egoutt|hach|emin[cs]|epluch|lav|rinc|incorpor|fouett|mix|pel|decor|saupoudr|enfourn|dress|dispos|repos|sal|poivr|port|reserv|remu|dor|etal|beurr|farin|parsem|arros|commenc|prepar|rap|press|nettoy|enlev|ecras|plong|demoul|assaisonn|form|roul|vid|gout|pass|separ|mont|delay|ecum|ecal|mouill|depos|pos|napp|parfum|taill|tranch|frott|huil|fonc|piqu|badigeonn|creus|flamb|deglac|color|marin|congel|poch|grill|brais|cisel|emiett)er\b|(?:ajoute|fais|mets|laisse|verse|prends|sers|coupe|melange(?! d))(?= )|(?:cuire|faire|mettre|battre|servir|bouillir|fondre|garnir|blanchir|rotir|saisir|retirer|detailler|farcir|refroidir|blondir|repartir|tremper)\b)/;
  const TIME_WORD = /^(?:min|mn|minutes?|hours?|hrs?|h|heures?|secondes?|seconds?|days?|jours?|weeks?|semaines?)(?![a-zà-öø-ÿœ])/i;
  const PERSON = rx(`^${PEOPLE}`, 'i'), asked = new Map();                       // each line is asked about several times
  const amountLine = s => { if (!asked.has(s)) { const l = s.length < 300 && line(s); asked.set(s, !!l && !!l.q && !TIME_WORD.test(l.t) && !PERSON.test(l.t)); } return asked.get(s); };
  const isVerb = s => VERB.test(plain(tidy(s))) && s.split(' ').length > 2 && !/^pour (?:la |le |les |l['’]|une? |\d|servir|accompagner|d[eé]corer|finir)/i.test(tidy(s));       // "pour" is also French
  const isProse = s => !amountLine(s) && (isVerb(s) || s.length > 120 || s.split(' ').length > 7 && /[.!?]$/.test(s));

  /* ---- ingredients ---- */
  const SUB = /^(?:for|pour) (?:the |la |le |les |l'|your )?[^.\d]{2,45}$/, PART = /^(?:the |la |le |les |l')?(?:sauce|dough|filling|marinade|dressing|toppings?|garnish|crust|glaze|icing|frosting|base|batter|vinaigrette|salad|broth|pate|garniture|glacage|appareil|farce|bouillon|crumble|decor|decoration|finitions?|montage|assemblage|cuisson|dressage|accompagnement|salade|assembly|to serve|to finish|servir|optional|facultatif)$/;
  const EITHER = /^(?:the |la |le |les |l')?(?:bouillon|broth|salade?|pate|base|vinaigrette|dressing|batter|crumble)$/;       // a heading or an ingredient: a heading only after a blank line or in capitals
  const headText = s => plain(s).replace(/^[^a-z\d]+| ?:$/g, ''), isPart = s => s.length < 60 && (SUB.test(headText(s)) && s.split(' ').length < 8 || PART.test(headText(s)));
  const solo = s => { const w = whole(s); return !!w || /^(?:quelques|a few|some)$/i.test(s); };
  const DETAIL = /^(?:(?:finely|roughly|thinly|freshly|coarsely|finement|grossièrement|bien) )?(?:[a-zà-öø-ÿœ]+(?:ed|é|ée|és|ées|cut|coupés?|cuite?s?|moulue?s?)(?![a-zà-öø-ÿœ])|to taste|for |plus |or |ou |pour |à |at |in |en |au |such |skin|deveined)/i;
  /* "2 onions, sliced, 3 carrots, salt" -> three lines */
  function splitList(s) {
    if (s.length > 3000) return [s];
    const out = [];
    for (const x of s.replace(/\([^()]*\)/g, m => m.replace(/,/g, '\u0001')).split(/ ?[;•·] ?|, (?!\d{3}\b)/)) { const t = x.replace(/\u0001/g, ',').trim(); if (!t) continue; if (out.length && !amountLine(t) && DETAIL.test(t)) out[out.length - 1] += ', ' + t; else out.push(t.replace(/^(?:and|et) (?=\d)/i, '').replace(/\.$/, '')); }
    return out;
  }
  const oneName = s => { s = s.replace(/^[^\p{L}\d]+| ?:$/gu, '').trim(); if (s === s.toUpperCase()) s = s.toLowerCase(); return s.replace(/^./, c => c.toUpperCase()).slice(0, 60); };
  /* the name of the part a line opens ("For the sauce"), and what follows on the same line */
  function partOf(lines, i) {
    const s = lines[i], next = lines.slice(i + 1, i + 4).find(Boolean) || '', m = /^([^:]{2,60}?) ?: ?(.*)$/.exec(s);
    if (m && !amountLine(m[1]) && (!m[2] || isPart(m[1]))) return { name: m[1], rest: m[2] };
    return isPart(s) && (SUB.test(headText(s)) || amountLine(next) || solo(next)) && !(EITHER.test(headText(s)) && lines[i - 1] && s !== s.toUpperCase()) ? { name: s, rest: '' } : null;
  }
  /* the ingredients of a list, and for each one the part of the dish it is for */
  function inParts(lines) {
    const items = [], parts = []; let name = '', L = [];
    const end = () => { if (L.some(Boolean)) { const X = itemsOf(L); items.push(...X); parts.push(...X.map(() => name)); } L = []; };
    lines.forEach((s, i) => { const h = s && partOf(lines, i); if (!h) return L.push(s); end(); name = oneName(h.name); if (h.rest) L.push(...splitList(h.rest)); }); end();
    return { items, parts };
  }
  function itemsOf(lines) {
    let L = [];
    lines.forEach((s, i) => {
      if (!s) return;
      const next = lines.slice(i + 1, i + 4).find(Boolean) || '', m = /^([^:]{2,60}?) ?: ?(.*)$/.exec(s);
      if (m && !amountLine(m[1]) && (!m[2] || isPart(m[1]))) { if (m[2]) L.push(...splitList(m[2])); return; }
      if (isPart(s) && (SUB.test(headText(s)) || amountLine(next) || solo(next)) && !(EITHER.test(headText(s)) && lines[i - 1] && s !== s.toUpperCase())) return;
      if (BULLET.test(s) || !/[•;]/.test(s)) L.push(tidy(s)); else L.push(...splitList(s));
    });
    L = L.filter(s => /[A-Za-zÀ-ÖØ-öø-ÿŒœ\d½¼¾⅓⅔]/.test(s));
    if (L.length && L.length < 3) L = L.flatMap(s => { const p = splitList(s); return p.length > 2 && p.filter(amountLine).length > 1 ? p : [s]; });
    /* names on one line and amounts on the next: "flour", "200 g" */
    const alone = L.map(solo), n = alone.filter(Boolean).length;
    if (n > 1 && !alone[0] && !amountLine(L[0]) && alone[1] && alone[L.length - 1]) { const out = []; L.forEach((s, i) => { if (alone[i] && out.length && !alone[i - 1]) out[out.length - 1] = s + ' ' + out[out.length - 1]; else out.push(s); }); return out; }
    const out = []; let hold = '';
    const glue = (a, b) => a + (/['’]$/.test(a) ? '' : ' ') + b;
    L.forEach((s, i) => {
      const unitAlone = hold && !whole(hold)?.parts[0].u && THING.has(s.toLowerCase()) || hold && /^\D/.test(s) && whole('1 ' + s) && !whole(hold)?.parts[0].u && unitOf(s.replace(/ (?:de|d['’]|of)$/, ''));
      if (unitAlone) { hold = glue(hold, s); return; }
      if (alone[i]) { if (hold) out.push(hold); hold = s; return; }
      if (hold) { if (amountLine(s) && whole(hold)?.parts[0].u) out.push(hold, s); else out.push(glue(hold, s)); hold = ''; return; }
      const last = out[out.length - 1];
      if (last && !amountLine(s) && /^[a-zà-öø-ÿœ]/.test(s) && (/(?:,| (?:and|or|et|ou|de|of|with|avec|in|into|for|to|the|a|en|à|la|le|les))$/i.test(last) || (last.match(/\(/g) || []).length > (last.match(/\)/g) || []).length)) out[out.length - 1] = glue(last, s); else out.push(s);
    });
    if (hold) out.push(hold); return out;
  }

  /* ---- steps ---- */
  const STEP_NO = /^(?:(?:step|[ée]tape|stage) ?(?:n°|#)? ?(\d{1,2})(?: ?(?:of|sur|\/) ?\d{1,2})?(?: ?[:.)–-]+ ?| |$)|(\d{1,2})(?: ?[.)] ?| ?[:–-] | ?\/ ?|° ?)(?=[^\d\s])|(\d{1,2})[.)]?$)/i;
  const SHORT_FORM = /(?:^|[ (])(?:c|cuil|st|dr|approx|env|tbsp|tsp|oz|lb|th|no|vs|etc|ex|p|e\.g|i\.e)\.$/i;
  /* one long paragraph -> its sentences */
  function sentences(s) {
    if (s.length < 160) return [s];
    const cutAt = re => { const out = []; for (const x of s.replace(re, '$1\n').split('\n')) { const last = out[out.length - 1]; if (last && (SHORT_FORM.test(last) || x.length < 8 || last.length < 8)) out[out.length - 1] += ' ' + x; else out.push(x); } return out; };
    const a = cutAt(/([A-Za-zÀ-ÖØ-öø-ÿŒœ\d)°%][.!?]) (?=[A-ZÀ-ÖØ-ÞŒ«"“])/g); return a.length > 1 ? a : cutAt(/([a-zà-öø-ÿœ]{3}[.!?]) (?=[a-zà-öø-ÿœ])/gi);
  }
  function stepsOf(lines) {
    let L = [], gap = false; const notes = [];
    for (const s of lines) if (s) { L.push({ s, gap }); gap = false; } else gap = L.length > 0;
    if (L.length === 1) { const p = L[0].s.split(/(?:^| )(?=\d{1,2}[.)] ?[A-Za-zÀ-ÖØ-öø-ÿŒœ])/); if (p.length > 2 && p.every((x, i) => !i || parseInt(x, 10) === parseInt(p[i - 1], 10) + 1)) L = p.map(s => ({ s, gap: false })); }
    let no = 0, count = 0, named = false;
    for (const l of L) { const s = l.s.replace(BULLET, ''), m = STEP_NO.exec(s) || (/^\d{1,2} [A-ZÀ-ÖØ-ÞŒ]/.test(s) && parseInt(s, 10) === no + 1 ? /^(\d{1,2}) /.exec(s) : null); l.bullet = s !== l.s; if (m) { l.no = no = +(m[1] || m[2] || m[3]); named ||= !!m[1] && /^[A-Za-zÀ-ÖØ-öø-ÿŒœ]/.test(s); count++; l.t = s.slice(m[0].length); } else l.t = s; }
    const numbered = count > 1 || named, last = numbered ? L.map(l => !!l.no).lastIndexOf(true) : -1, out = []; let before = '', open = false;
    if (!numbered) for (const l of L) if (l.no) l.t = l.s;
    const wrapped = !numbered && L.some((l, i) => i && l.gap) && L.some((l, i) => i && !l.gap && /^[a-zà-öø-ÿœ]/.test(l.t) && L[i - 1].t.length > 44 && !/[.!?:]$/.test(L[i - 1].t));
    const add = t => { if (t || numbered) out.push(before + t); before = ''; };
    L.forEach((l, i) => {
      const t = l.t, prev = out[out.length - 1];
      if (/:$/.test(t) && t.length < 60 && !(numbered && l.no)) { if (!isPart(t)) before = t + ' '; open = false; return; }
      if (numbered) {
        if (l.no) { add(t); open = true; }
        else if (!open) { if (isPart(t)) return; if (before || !out.length || isVerb(t)) add(t); else out.push(t); }
        else if (i > last && l.gap && prev) { if (isVerb(t)) add(t); else notes.push(t); }
        else if (notes.length) notes.push(t); else out[out.length - 1] = prev ? prev + ' ' + t : t;
        return;
      }
      if (isPart(t) && !/[.!?]$/.test(t)) return;
      const low = /^[a-zà-öø-ÿœ]/.test(t), run = prev && !l.gap && !l.bullet && !before && (/(?:,| (?:and|or|the|a|to|with|in|of|until|et|ou|le|la|les|de|du|des|à|avec|dans|un|une))$/i.test(prev) || wrapped || !/[.!?:…)]$/.test(prev) && (low ? L[i - 1].t.length > 44 || !isVerb(t) : L[i - 1].t.length > 59 && !isVerb(t)));
      if (run) out[out.length - 1] += ' ' + t; else add(t);
    });
    if (before) out.push(before.trim());
    /* "Love, Auntie May" is not a step */
    if (!numbered) while (out.length > 1 && out[out.length - 1].split(' ').length < 4 && !/[.:]$/.test(out[out.length - 1]) && !VERB.test(plain(out[out.length - 1]) + ' ') && /\.$/.test(out[out.length - 2])) notes.unshift(out.pop());
    const steps = out.map(s => s.trim()).filter(Boolean); return { steps: steps.length === 1 ? sentences(steps[0]) : steps, notes };
  }

  /* ---- the whole text ---- */
  const LINK = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/i, GREETING = /^(?:hi|hey|hello|dear|coucou|salut|bonjour|bonsoir|voici|voila|here(?:'s| is| you go)|ok|so|tiens|merci|thanks|by|par|from the kitchen of|author|auteur|posted by)\b(?! the book)/;
  function readText(lines, known) {
    const H = lines.map(s => s ? heading(s) : null), hasIng = known.heads && H.some(h => h?.kind === 'ing'), top = [], notes = [], ing = [], step = [], time = {}, r = { serves: '', source: known.source || '' }; let mode = 'top', cur = top;
    const go = (m, list) => { mode = m; cur = { at: ing.length + step.length, lines: [] }; list.push(cur); cur = cur.lines; }, nextOf = [], lastStep = H.map(h => h?.kind).lastIndexOf('step');
    for (let i = lines.length - 1, n = -1; i >= 0; i--) { nextOf[i] = n; if (lines[i]) n = i; }
    /* takes servings and times out of a line; returns what is left of it, or null when it held none */
    const facts = s => {
      let got = false; const left = [];
      for (const seg of s.split(/ ?[|·•] ?| [\/–-] (?=[a-zà-öø-ÿœ]|\d+ ?(?:min|h|pers|serv|port))/i)) {
        const v = servesIn(seg); if (v) { r.serves ||= v; got = true; continue; }
        if (mode === 'top' && /^\d/.test(seg) && durationAt(seg, 0)?.end >= seg.length - 1) { time.total ||= { text: seg, sec: 0 }; got = true; continue; }
        let rest = '', from = 0, first = -1; LABEL.lastIndex = 0;
        for (let m; m = free(LABEL, seg, AFTER_WORD);) {
          const d = durationAt(seg, LABEL.lastIndex), sure = /time|temps|[:(]/i.test(m[0]);
          if (d && (sure || mode === 'top' && !/[A-Za-zÀ-ÖØ-öø-ÿŒœ]/.test(rest + seg.slice(from, m.index)))) { time[KIND[m.slice(1).findIndex(Boolean)]] ||= { text: seg.slice(LABEL.lastIndex, d.end), sec: d.max }; rest += seg.slice(from, m.index); if (first < 0) first = m.index; from = LABEL.lastIndex = d.end; got = true; }
          else if (sure && /^ ?(?:-|–|0 ?[a-zà-öø-ÿœ]*|none|aucun)? ?$/i.test(seg.slice(LABEL.lastIndex)) && m.index === from) { from = seg.length; got = true; break; }
        }
        rest = (rest + seg.slice(from)).replace(/^[ ,;.!)(:–-]+|[ ,;(:–-]+$/g, ''); if (!/[A-Za-zÀ-ÖØ-öø-ÿŒœ]{2}/.test(rest) || META_WORD.test(rest) || isJunk(rest)) continue;
        const v2 = got && servesIn(rest); if (v2) r.serves ||= v2; else left.push(first > 3 && from === seg.length ? rest : seg);
      }
      return got ? left.join(' ') : null;
    };
    for (let i = 0; i < lines.length; i++) {
      let s = lines[i]; if (!s) { if (cur.length && cur[cur.length - 1]) cur.push(''); continue; }
      let h = H[i]; const j = nextOf[i], after = j < 0 ? '' : lines[j];
      if (mode === 'bin' && !/^(?:ing|step|note)$/.test(h?.kind)) continue;
      const url = LINK.exec(s);
      if (url) { r.source ||= url[0].replace(/[.,;:!?]+$/, '').replace(/^www/i, 'https://www'); const left = s.replace(url[0], '').trim(); if (/^(?:(?:the )?(?:source|from|via|lien|link|url|recette|recipe|original|vu sur|see|voir)(?: (?:recipe|originale?))?)?[\s:()<>.–-]*$/i.test(left)) { if (!r.source.includes(url[0].replace(/[.,;:!?]+$/, ''))) notes.push(url[0]); continue; } if (s.endsWith(url[0]) && mode !== 'step') s = left.replace(/[ :–-]+$/, ''); }
      /* "Prep time" alone, and its value on the next line */
      LABEL.lastIndex = 0; const lab = LABEL.exec(s), only = lab && lab.index === 0 && /^:?$/.test(s.slice(lab[0].length).trim());
      if (only && after) { const less = /^(?:(?:less than|under|about|environ|moins de|~) ?)?/i.exec(after)[0].length, d = durationAt(after, less); if (d && d.end >= after.length - 1) { time[KIND[lab.slice(1).findIndex(Boolean)]] ||= { text: after.slice(0, d.end), sec: d.max }; i = j; continue; } if (/time|temps/i.test(s) && !h) continue; }
      if (/^(?:serves|servings?|yields?|makes|portions?|nombre de personnes|personnes|rendement) ?:?$/i.test(s) && (/^\d.{0,24}$/.test(after) || servesIn(after))) { r.serves ||= people(after); i = j; continue; }
      if (mode === 'top' && /^(?:difficulty|difficult[ée]|niveau|course|cuisine|category|cat[ée]gorie|co[ûu]t|cost|budget|calories|diet|keywords?)$/i.test(s) && after.length < 30) { i = j; continue; }
      if (mode !== 'step' || /:|\btime\b|temps/i.test(s) || /^(?:serv|yield|makes|portions)/i.test(s) && servesIn(s)) { const left = s.length < 200 ? facts(s) : null; if (left === '' && !(h?.kind === 'step' && !h.rest)) continue; if (left) { (mode === 'top' ? top : notes).push(left); continue; } }
      if (mode !== 'top' && s.length > 5 && s === top.find(Boolean)) { mode = 'top'; cur = top; }         // the title again: the recipe card under a blog post
      if (h && /^(?:how to|comment faire)/i.test(s) && mode === 'top' && !top.some(Boolean)) h = null;
      if (h) {
        const { kind, rest, extra, name } = h; if (kind === 'bin' && !ing.length && !step.length) continue;      // "320 reviews" under the title
        if (kind === 'note' && rest && INLINE_NOTE.test(plain(name).trim())) { notes.push(rest); continue; }
        if (kind === 'ing') { go('ing', ing); if (extra && servesIn(extra)) r.serves ||= servesIn(extra); if (rest) { const v = servesIn(rest.replace(/^\(|\)$/g, '')); if (v) r.serves ||= v; else cur.push(...splitList(rest)); } }
        else if (kind === 'step') { go('step', step); if (rest) cur.push(rest); }
        else if (kind === 'note' || kind === 'aside') { mode = 'note'; cur = notes; if (kind === 'aside') cur.push(rest ? `${name}: ${rest}` : name); else if (rest) cur.push(rest); }
        else { mode = kind; cur = []; }
        continue;
      }
      if (isJunk(s)) continue;
      if (mode === 'facts') { if (s.length < 40 && !/[.!?]$/.test(s)) continue; mode = 'note'; cur = notes; }
      const numbered = STEP_NO.test(s) && !amountLine(s.replace(STEP_NO, '')) && !(mode === 'ing' && /^\d+$/.test(s) && !isProse(after)), later = lastStep >= i;
      if (mode === 'top' && !hasIng) {
        const first = !top.some(Boolean) && !known.title, named = first && (!lines[i + 1] || /^[A-Za-zÀ-ÖØ-öø-ÿŒœ]/.test(s));                 // "Two bean chili" is a title
        if (isPart(s) && amountLine(after)) { go('ing', ing); continue; }
        if (amountLine(s) && !numbered && !named && (!first || amountLine(after)) || !first && !later && (solo(after) && !amountLine(s) && s.length < 40 || solo(s) && after)) go('ing', ing);
        else if (!later && (numbered || isVerb(s) && top.some(Boolean))) go('step', step);
      } else if (mode === 'ing' && !isPart(s) && (numbered || isProse(s))) { if (later && !numbered) { notes.push(s); continue; } go('step', step); }
      else if (mode === 'step' && isPart(s) && amountLine(after) && !isVerb(after)) go('ing', ing);
      cur.push(s);
    }
    /* a blog post often holds the list twice, or an ingredient chat before the real list */
    let lists = ing.map(g => ({ at: g.at, ...inParts(g.lines) })).filter(g => g.items.length); const names = g => g.items.map(x => plain(line(x)?.t || x).split(',')[0]);
    if (lists.length > 1) lists = lists.filter((g, i) => {
      const N = names(g), twice = lists.slice(i + 1).some(o => { const O = names(o).join('|'); return N.filter(n => O.includes(n)).length >= N.length * .6; }), chat = !g.items.some(amountLine) && g.items.some(x => x.split(' ').length > 8) && lists.some(o => o.items.some(amountLine));
      if (chat) notes.push(...g.items); return !twice && !chat;
    });
    const ways = step.filter(g => g.lines.some(Boolean)), first = lists[0]?.at ?? -1, real = ways.some(g => g.at > first) ? ways.filter(g => g.at > first) : ways, steps = [];
    for (const g of ways) if (!real.includes(g)) notes.push(...g.lines);
    for (const g of real) { const c = stepsOf(g.lines); steps.push(...c.steps); notes.push(...c.notes); }
    const total = time.total || (['prep', 'cook', 'rest'].filter(k => time[k]).length === 1 ? time.prep || time.cook || time.rest : null), added = ['prep', 'cook', 'rest'].reduce((n, k) => n + (time[k]?.sec || 0), 0);
    return { ...r, ...titleOf(top, known), time: total ? total.text.trim() : added ? spell(added / 60) : '', items: lists.flatMap(g => g.items), parts: lists.flatMap(g => g.parts), steps, more: notes };
  }
  /* the title among the lines before the ingredients; the others become notes */
  function titleOf(top, known) {
    const L = top.map(s => s.trim()), ok = s => s && s.length < 100 && !GREETING.test(plain(s)) && !(/[.;,]$/.test(s) && s.split(' ').length > 3) && s.split(' ').length < 16, seen = new Set(), twice = L.find(s => s && (seen.has(s) ? ok(s) : void seen.add(s)));
    const pick = known.title || twice || L.find(ok) || L.find(s => s && s.length < 200 && !GREETING.test(plain(s)) && !/[.;,!?]$/.test(s)) || '', title = pick.replace(/^(?:title|titre|recipe|recette|nom) ?: ?/i, '').replace(/ ?:$/, '');
    const said = !title && /(?:recette (?:du |de la |de l['’]|des |de |d['’])|recipe for (?:the |my |a )?)([^:.!,]{3,50})/i.exec(L.join('\n'));             // "here is the recipe for ..."
    return { title: said ? said[1].trim().replace(/^./, c => c.toUpperCase()) : title, intro: L.filter(s => s !== pick) };
  }
  const paragraphs = L => L.map(s => s.replace(BULLET, m => /[•*▢☐-]/.test(m) ? '' : m)).join('\n').replace(/\n{2,}/g, '\n').trim();
  /* { title, serves, time, items, steps, notes, source } from any pasted recipe. Nothing is made up: what is missing stays empty. */
  function recipe(input) {
    asked.clear(); let s = String(input ?? '').replace(/\r\n?|[\u2028\u2029]/g, '\n').normalize('NFC'); const known = { title: '', source: '', heads: true }, data = fromData(s), found = data && recipeOfData(data);
    const page = /<(?:html|body|div|p|li|h[1-6]|ul|span|br)\b[^<>]*>/i.test(s);
    if (page) {
      known.source = (/<link\b[^<>]{0,300}rel=["']canonical["'][^<>]{0,500}>|<meta\b[^<>]{0,300}og:url[^<>]{0,500}>/i.exec(s)?.[0].match(/https?:[^"'<> ]+/) || [''])[0];
      const h1 = /<h1\b[^<>]*>([^]{1,400}?)<\/h1>/i.exec(s) || /<title\b[^<>]*>([^<]{1,300})<\/title>/i.exec(s); known.title = h1 ? flatText(h1[1]).replace(/ [|–—-] [^|–—-]*$/, '') : '';
    }
    if (found && (found.items.length || found.steps.length)) return { ...found, source: found.source || known.source };
    if (page) s = stripTags(s);
    /* two columns side by side, as copied from a PDF */
    const raw = s.split('\n').flatMap(x => x.length < 160 && !/[.!?] {3}/.test(x) ? x.trim().split(/ {3,}/) : [x]), lines = raw.map(clean); if (!known.title) { const i = raw.findIndex(x => /^ ?# \S/.test(x)); if (i >= 0 && !heading(lines[i])) known.title = lines[i]; }
    let r = readText(lines, known); if (!r.items.length) { const again = readText(lines, { ...known, heads: false }); if (again.items.length) r = again; }
    let { title, items, steps, serves } = r, rest = [...r.intro, ...r.more];
    const many = /[ ,–-]*\(?((?:serves|makes):? \d+(?:[-–]\d+)?|(?:for|pour) \d+(?:[-–]\d+)? (?:people|persons|personnes|pers\.?))\)?$/i.exec(title); if (many && many.index) { serves ||= servesIn(many[1]); title = title.slice(0, many.index); }
    /* a message in one line: "Lemon pasta: 400 g spaghetti, 2 lemons. Boil the pasta..." */
    if (!items.length && !steps.length) {
      const all = lines.filter(Boolean).join(' '), m = all.length < 4000 && /^([^:.\d]{3,60}) ?: (.+)$/.exec(all), cut = m ? m[2].replace(/([a-zà-öø-ÿœ]{2}[.!]) /gi, '$1\n').split('\n') : [], list = m ? splitList(cut[0]) : [], cut2 = all.length < 4000 ? all.replace(/([A-Za-zÀ-ÖØ-öø-ÿŒœ\d]{2}[.!]) (?=[A-ZÀ-ÖØ-ÞŒ])/g, '$1\n').split('\n') : [];
      if (list.filter(amountLine).length > 1) { title = m[1].trim(); items = list; steps = cut.slice(1); rest = []; }
      else if (cut2.length > 2 && cut2.slice(1).filter(isVerb).length > 1) { title = isVerb(cut2[0]) ? '' : cut2.shift().replace(/\.$/, ''); steps = cut2; rest = []; }
      else if (rest.length && isVerb(rest.find(Boolean) || '')) { steps = stepsOf(rest).steps; rest = []; }
      else if (title.split(' ').length > 8) { rest.unshift(title); title = ''; }                                                  // a thought, not a recipe
    }
    const aside = !serves && /(?:^|[^\wÀ-ÿ])(serves \d+(?: ?[-–] ?\d+)?|(?:for|pour) \d+(?: ?[-–à] ?\d+)? (?:people|personnes|pers))(?![\wÀ-ÿ])/i.exec(rest.join('\n')); if (aside) serves = servesIn(aside[1]);
    return { title, serves, time: r.time, items, parts: items === r.items ? r.parts : [], steps, notes: paragraphs(rest), source: r.source };
  }

  return { line, scale, sum, times, uses, minutes, recipe, clock };
})();
