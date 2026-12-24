/* Splits a typed line such as "200 g de farine" into its amount and its name, in English and French.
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

  return { line };
})();
