/* The recipes that come with the app. dishes.js holds them as plain text, one block each, so that they can be read and corrected by hand.
   This file turns that text into recipes and sorts them. It needs neither the PDF nor the page. */
const Cookbook = (() => {
  'use strict';
  /* what it is: [name, family whose colour and drawing it borrows, shelf] */
  const KINDS = {
    vegetables: ['Vegetables, beans, tofu', 'veg', 'Meals'], meat: ['Meat and poultry', 'meat', 'Meals'], fish: ['Fish and seafood', 'fish', 'Meals'], 'pasta-rice': ['Pasta, rice, noodles', 'grain', 'Meals'],
    soup: ['Soups', 'dish', 'Meals'], side: ['Salads and sides', 'root', 'Meals'], eggs: ['Eggs and breakfast', 'dairy', 'Meals'], bread: ['Breads and doughs', 'nut', 'Meals'], dessert: ['Desserts', 'sweet', 'Meals'],
    sauce: ['Sauces and dips', 'sauce', 'Basics'], broth: ['Broths and stocks', 'oil', 'Basics'], larder: ['Spice mixes, pickles, jams', 'spice', 'Basics'],
    cocktail: ['Cocktails', 'drink', 'Drinks'], soft: ['Without alcohol', 'fruit', 'Drinks']
  };
  /* where it comes from. A country that is not listed here is in none of them, and tools/check-recipes.js says so */
  const PLACES = {
    asia: ['Asian', 'China,Hong Kong,Macau,Taiwan,Japan,Korea,Mongolia,Thailand,Vietnam,Laos,Cambodia,Myanmar,Malaysia,Singapore,Indonesia,Philippines'],
    south: ['Indian and South Asian', 'India,Pakistan,Bangladesh,Nepal,Sri Lanka,Afghanistan'],
    east: ['Middle Eastern', 'Lebanon,Syria,Palestine,Israel,Jordan,Iraq,Iran,Turkey,Yemen,Saudi Arabia,Egypt'],
    africa: ['African', 'Morocco,Algeria,Tunisia,Libya,Senegal,Gambia,Ghana,Nigeria,Cameroon,Ethiopia,Kenya,Uganda,Tanzania,Rwanda,Zambia,South Africa'],
    italy: ['Italian', 'Italy'], france: ['French', 'France'], iberia: ['Spanish, Portuguese, Greek', 'Spain,Portugal,Greece'],
    europe: ['Rest of Europe', 'United Kingdom,Ireland,Germany,Austria,Switzerland,Belgium,Netherlands,Denmark,Sweden,Norway,Finland,Poland,Ukraine,Russia,Hungary,Czechia,Slovakia,Romania,Bulgaria,Serbia,Albania,Croatia,Georgia'],
    latin: ['Latin American and Caribbean', 'Mexico,Cuba,Jamaica,Puerto Rico,Dominican Republic,Haiti,Trinidad and Tobago,Brazil,Peru,Chile,Argentina,Uruguay,Colombia,Venezuela,Bermuda,Barbados'],
    north: ['American', 'United States,Canada'], pacific: ['Australian', 'Australia,New Zealand']
  };
  const placeOf = c => Object.keys(PLACES).find(k => PLACES[k][1].split(',').includes(c)) || '';
  const SOURCES = {
    W: ['Wikibooks Cookbook', r => 'https://en.wikibooks.org/wiki/Cookbook:' + r, 'CC BY-SA 4.0'], P: ['Public Domain Recipes', r => 'https://github.com/ronaldl29/public-domain-recipes/blob/master/content/' + r + '.md', 'public domain'],
    H: ['HowToCook', r => 'https://github.com/Anduin2017/HowToCook/blob/master/dishes/' + encodeURI(r) + '.md', 'public domain'], I: ['International Bartenders Association', () => 'https://iba-world.com/cocktails/all-cocktails/', 'measures only'], A: ['Written for this app', () => '', '']
  };

  const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, ' ').trim();
  const pair = s => { const i = s.indexOf('|'); return i < 0 ? ['', s.trim()] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; }, items = s => s.split(';').map(x => x.trim()).filter(Boolean);
  function one(block) {
    const r = { name: '', items: [], steps: [], tools: [], also: [] }, bad = []; let g = '', st = null;
    for (const line of block.split('\n').map(l => l.trim()).filter(Boolean)) {
      let m;
      if (line.startsWith('# ')) r.name = line.slice(2).trim();
      else if (line.startsWith('== ')) g = line.slice(3).trim();
      else if (line.startsWith('- ')) { const p = line.slice(2).split('|').map(x => x.trim()); if (p.length < 2 || p.length > 3 || !p[1]) bad.push('ingredient line: ' + line); r.items.push({ q: p[0], t: p[1] || '', how: p[2] || '', g }); }
      else if (m = /^(\d+)\. (.+)$/.exec(line)) { if (+m[1] !== r.steps.length + 1) bad.push('step number: ' + line.slice(0, 40)); st = { text: m[2], min: 0, wait: false, heat: '', done: '', b: [] }; r.steps.push(st); }
      else if (m = /^([a-z]+): (.+)$/.exec(line)) {
        const [, k, v] = m;
        if (['kind', 'from', 'diet', 'serves', 'level', 'about', 'keep', 'tip', 'veggie'].includes(k)) r[k] = v.trim();
        else if (k === 'total' || k === 'active') { r[k] = +v; if (!(r[k] > 0)) bad.push(line); }
        else if (k === 'tools' || k === 'also') r[k] = k === 'also' ? v.split(',').map(x => x.trim()).filter(Boolean) : items(v);
        else if (k === 'source') { const [a, b] = pair(v); r.src = [a, b]; if (!SOURCES[a]) bad.push(line); }
        else if (st && k === 'time') { const t = /^([\d.]+)( wait)?$/.exec(v.trim()); if (!t) bad.push(line); else { st.min = +t[1]; st.wait = !!t[2]; } }
        else if (st && (k === 'heat' || k === 'done')) st[k] = v.trim();
        else if (st && k === 'planb') { const p = pair(v); if (!p[0]) bad.push('plan B without a situation: ' + line); st.b.push(p); }
        else bad.push('unknown line: ' + line);
      } else bad.push('unknown line: ' + line);
    }
    r.id = 'd-' + flat(r.name).replace(/ /g, '-').slice(0, 70); r.place = placeOf(r.from); r.bad = bad; return r;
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

  /* ---------- tools that are not in kit.js ---------- */
  /* [name, drawing: a tool of kit.js or a family, what it is for, what can stand in]. The app's own kitchen knowledge */
  const GEAR = [
    [/kitchen scale/i, 'board', 'Weighing in grams. Baking depends on it.', 'Measuring cups: 240 ml of flour weighs about 125 g, of sugar about 200 g.'], [/jigger/i, 'drink', 'Measuring spirits.', 'A tablespoon: it holds 15 ml.'],
    [/shaker/i, 'sauce', 'Mixing a drink with ice until it is cold.', 'A jar with a tight lid.'], [/cocktail strainer/i, 'sieve', 'Holds back the ice.', 'A small sieve.'], [/bar spoon|long-handled spoon/i, 'slotted', 'Stirring a drink with ice.', 'A long teaspoon or a chopstick.'],
    [/mixing glass/i, 'drink', 'Stirring a drink with ice.', 'Any large, heavy glass or jug.'], [/muddler/i, 'pin', 'Crushing mint, fruit and sugar in the glass.', 'The end of a wooden spoon.'], [/kitchen paper/i, 'pin', 'Drying food and draining fat.', 'A clean tea towel to dry, a wire rack to drain.'],
    [/baking paper/i, 'sheet', 'Keeps dough and sugar from sticking.', 'A thin coat of butter and flour, or a silicone mat.'], [/foil/i, 'sheet', 'Covering food in the oven and while it rests.', 'A lid, or a second tray turned over.'], [/cling film/i, 'bowl', 'Keeps air off dough and sauces.', 'A plate on top, or a damp tea towel.'],
    [/ladle/i, 'slotted', 'Moving hot liquid.', 'A mug with a handle.'], [/wire rack/i, 'sheet', 'Air all round, so that the bottom stays crisp.', 'The cold shelf of the oven, or chopsticks laid over a plate.'], [/brush/i, 'spatula', 'Thin, even coats of egg, oil or glaze.', 'The back of a spoon.'],
    [/cheesecloth|filter bag/i, 'sieve', 'Straining until clear.', 'A clean, thin tea towel or a coffee filter.'], [/tea towel/i, 'board', 'Covering dough and squeezing out water.', 'Several layers of kitchen paper.'], [/hand mixer/i, 'whisk', 'Beating egg whites, cream and batter.', 'A whisk, and more patience.'],
    [/food processor/i, 'blender', 'Chopping and mixing in seconds.', 'A sharp knife, or a blender in short bursts.'], [/box grater/i, 'grater', 'Coarse shreds of cheese and vegetables.', 'A knife: thin slices, then thin strips.'], [/spice grinder/i, 'mortar', 'Turning whole spices into powder.', 'A mortar and pestle.'],
    [/string/i, 'pin', 'Tying meat and herbs.', 'Toothpicks for meat, a tea ball for herbs.'], [/wooden spoon/i, 'spatula', 'Stirring without scratching the pan.', 'A spatula.'], [/pressure cooker/i, 'dutch', 'Cooking under pressure, in about a third of the time.', 'A heavy pot with a lid, for about three times as long.'],
    [/slow cooker/i, 'dutch', 'Low, even heat for hours.', 'A heavy pot with a lid in the oven at 130 °C.'], [/skewers/i, 'tongs', 'Holding small pieces over the heat.', 'Cook the pieces loose in a hot pan.'], [/blowtorch/i, 'grill', 'Browning sugar in seconds.', 'The top heat of the oven at full power, watched closely.'],
    [/muffin|ramekin|paper case/i, 'dish', 'Small portions that bake evenly.', 'Ovenproof cups.'], [/\b(tin|dish)\b/i, 'dish', 'Its size matters: in a wider one the food is thinner and cooks faster.', 'Any ovenproof dish of about the same area.'], [/scissors|shears/i, 'tongs', 'Cutting herbs, string or bones.', 'A sharp knife and a board.'],
    [/oven gloves/i, 'roasting', 'Holding hot pans.', 'A thick, dry towel, folded.'], [/gloves/i, 'roasting', 'Keeps chilli and colour off your hands.', 'A small plastic bag over your hand.'], [/coffee|espresso/i, 'drink', 'Making the coffee.', 'Strong instant coffee.'], [/kettle|teapot/i, 'pot', 'Boiling and pouring water.', 'A saucepan.'],
    [/tortilla press/i, 'pin', 'Pressing dough flat and round.', 'A heavy pan pressed on the dough, between two sheets of plastic.'], [/pasta machine/i, 'pin', 'Rolling dough thin and even.', 'A rolling pin and some time.'], [/ice cream machine/i, 'bowl', 'Freezing and stirring at once.', 'A shallow box in the freezer, stirred every 30 minutes.'],
    [/waffle iron/i, 'grill', 'Waffles.', 'A ridged grill pan.'], [/salad spinner/i, 'colander', 'Drying leaves.', 'Shake them in a clean tea towel.'], [/dough scraper/i, 'spatula', 'Lifting and cutting sticky dough.', 'A wide spatula or a stiff card.'], [/masher/i, 'masher', '', ''], [/chopsticks|forks?\b/i, 'tongs', '', ''],
    [/bag\b/i, 'bowl', 'Marinating, freezing or crushing without a mess.', 'A bowl with a plate on top.'], [/jars?\b|bottles?\b|\bbox\b|\btub\b/i, 'sauce', 'Keeping it closed and clean.', 'Any clean container with a tight lid.'], [/jug/i, 'bowl', 'Measuring and pouring.', 'A large glass or a small bowl.'],
    [/saucepan|small pan|small deep pan/i, 'saucepan', '', ''], [/wok/i, 'wok', '', ''], [/frying pan|paella|crêpe|tava|wide.* pan|\bpan\b/i, 'frying', '', ''], [/\bpot\b|casserole/i, 'dutch', '', ''], [/bowl/i, 'bowl', 'Mixing, soaking and resting.', 'A clean pot.'],
    [/coupe|flute|glass|\bmugs?\b/i, 'drink', 'What it is usually served in.', 'Any glass of about that size.'], [/plate|platter|tray/i, 'sheet', '', ''], [/spoon/i, 'slotted', '', '']
  ];
  const gear = name => { const g = GEAR.find(x => x[0].test(name)); return g ? g.slice(1) : ['', '', '']; };

  /* minutes as a person says them: "15 s", "45 min", "2 h 30", "3 days" */
  const clock = m => m < 1 ? Math.round(m * 60) + ' s' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(Math.round(m % 60)).padStart(2, '0') : ''}` : `${Math.round(m / 1440 * 2) / 2} days`.replace(/^1 days/, '1 day').replace('.5', '½');
  let L = null; const byId = new Map();
  const all = () => { if (!L) { L = parse(typeof DISHES === 'string' ? DISHES : ''); for (const r of L) { r.key = ' ' + flat([r.name, r.from, PLACES[r.place]?.[0] || '', ...r.also, KINDS[r.kind]?.[0] || ''].join(' ')); r.foods = ' ' + flat(r.items.map(i => i.t).join(' ')); byId.set(r.id, r); } } return L; };
  const get = id => { all(); return byId.get(id) || null; };
  /* one line that says where a recipe of the app is from, for a shared text */
  const credit = id => { const r = get(id), S = r && SOURCES[r.src[0]]; return S ? [S[0], S[1](r.src[1]), S[2]].filter(Boolean).join(', ') : ''; };
  const veg = r => r.diet === 'vegetarian' || r.diet === 'vegan';
  /* every word typed has to start a word of the recipe. In the name counts most, then what it is, then what is in it */
  function search(q, more = () => '') {
    const w = flat(q).split(' ').filter(Boolean); if (!w.length) return [];
    return all().map(r => { const n = ' ' + flat(r.name); let s = 0; const food = r.foods + more(r); for (const x of w) { const f = ' ' + x, whole = t => (t + ' ').includes(f + ' ') ? .5 : 0; if (n.startsWith(f)) s += 6 + whole(n); else if (n.includes(f)) s += 5 + whole(n); else if (r.key.includes(f)) s += 3 + whole(r.key); else if (food.includes(f)) s += 1 + whole(food); else return null; } return [s, r]; }).filter(Boolean).sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).map(x => x[1]);
  }
  return { KINDS, PLACES, SOURCES, readSteps, writeSteps, gear, credit, all, get, parse, search, veg, clock, flat, placeOf };
})();
if (typeof module !== 'undefined') module.exports = Cookbook;
