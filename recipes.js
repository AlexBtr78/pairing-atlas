/* Recipes: the ones that come with the app and the cook's own, found by kind, by kitchen, by diet or by what is in them, and all shown on the same page. */
'use strict';
/* ---------- one shape for both ---------- */
/* an address: d-… for a recipe of the app, r-… for one of the cook's */
const toR = id => id.startsWith('d-') ? id : 'r-' + id.slice(1), idOf = h => h.startsWith('d-') ? h : 'r' + h.slice(2);
/* "Eggplant Parmesan (Melanzane alla parmigiana)" is a name and a second name */
const twoNames = n => { const m = /^(.+?) \(([^()]+)\)$/.exec(n); return m ? [m[1], m[2]] : [n, '']; };
/* the ingredients of a recipe, tied to the book the first time they are needed */
const tie = r => { if (!r.tied) { r.tied = true; r.items.forEach(i => { i.s = linkTo(i.t, false)?.slug || ''; }); } return r; };
/* "eggplant, in cubes": the name, and how it is cut */
const nameAndHow = t => { const k = t.indexOf(', '); return k > 0 ? [t.slice(0, k), t.slice(k + 2)] : [t, '']; };
const ownItems = p => p.items.map(i => { const [t, how] = nameAndHow(i.t); return { ...i, t, ...Cookbook.note(how) }; });
/* A recipe by its address. One that the cook changed keeps its address and shows the changes: they are kept apart, as a page with "of". plain: the way it came */
function dish(id, plain) {
  if (id.startsWith('d-')) {
    const r = Cookbook.get(id); if (!r) return null; tie(r); const v = !plain && versionOf(id), p = v && Notes.get('pages', v); if (!p) return r;
    return { ...r, page: v, changed: true, orig: r, name: p.title || r.name, about: p.about || '', kind: p.kind || r.kind, kinds: [...new Set([p.kind || r.kind, ...r.kinds.slice(1)])], from: p.from || r.from, place: Cookbook.placeOf(p.from || r.from), diet: p.diet || r.diet, serves: p.serves || '', total: Amt.minutes(p.time || ''), active: 0, items: ownItems(p), tied: true, steps: Cookbook.readSteps(p.steps), tools: p.kit || r.tools, notes: p.notes || '', veggie: '', tip: '', keep: '', pic: p.pic, edited: p.edited, needs: null, mains: null, fit: null, kins: null };
  }
  const p = Notes.get('pages', id); if (!p) return null; if (p.of && Cookbook.get(p.of)) return dish(p.of);
  return { id, own: true, page: id, name: titleOf(p), about: p.about || '', taste: '', feel: [], kind: p.kind || '', kinds: p.kind ? [p.kind] : [], from: p.from || '', place: Cookbook.placeOf(p.from), diet: p.diet || '', serves: p.serves || '', total: Amt.minutes(p.time || ''), items: ownItems(p), tied: true, steps: Cookbook.readSteps(p.steps), tools: p.kit || toolsFor(p), guess: !p.kit, notes: p.notes || '', pic: p.pic, link: /^https?:/.test(p.src || '') ? p.src : '', edited: p.edited };
}
/* yours: written by the cook. A changed recipe of the app is not one of these */
const isYours = p => !isBlank(p) && !(p.of && Cookbook.get(p.of)), yours = () => Notes.live('pages').filter(isYours).map(p => p.id), versionOf = id => Notes.live('pages').find(p => p.of === id && !isBlank(p))?.id || '';
/* comments, newest first. on: the step one belongs to. Those written on a changed copy in an earlier version of the app are here too */
const said = id => { const v = id.startsWith('d-') ? versionOf(id) : ''; return Notes.live('log').filter(l => (l.r === id || v && l.r === v) && l.n).sort((a, b) => b.d.localeCompare(a.d) || b.edited - a.edited); }, kept = id => !!Notes.get('marks', id)?.star, stepKey = t => Cookbook.flat(t).slice(0, 60);
/* the cook's own, and the ones changed, commented on or given a heart. Newest first */
function shelfOfYours() {
  const H = hiddenIds(), at = new Map(), put = (id, t) => { if (id && (at.get(id) || 0) < t) at.set(id, t); }; for (const p of Notes.live('pages')) if (!isBlank(p)) put(p.of && Cookbook.get(p.of) ? p.of : p.id, p.edited);
  Notes.live('marks').forEach(m => { if (m.star && Cookbook.get(m.id)) put(m.id, m.edited); }); Notes.live('log').forEach(l => { if (l.n && Cookbook.get(l.r)) put(l.r, l.edited); }); return [...at].sort((a, b) => b[1] - a[1]).map(x => dish(x[0])).filter(r => r && !H.has(r.id));
}

/* ---------- which recipes have this in them ---------- */
/* "tomatoes" is also in a recipe with "tomatoes, cherry" */
const holds = (r, e) => tie(r).items.some(i => { const x = i.s && M.bySlug.get(i.s); return x && (x === e || x.label.startsWith(e.label + ',')); });
const withEnt = e => Shelf.all().filter(r => holds(r, e));
/* The recipes that suit a mix, best first: those that use the most of it, its telling ingredients before salt and onions, and that need little besides.
   {L: [{r, use, n}], n: the most that one recipe uses, of} */
const foodsOf = r => r.kins ||= new Set(recEnts(tie(r)).flatMap(e => [e, kinOf(e)]));
function forMix(E) {
  E = E.filter(isFood); const Q = E.map(e => [e, kinOf(e), isMain(e) && e.sub !== 'allium' ? 1 : .6]), all = Q.reduce((s, q) => s + q[2], 0), solid = E.some(e => /^(meat|fish|veg|roots?|grains?|legumes?)/.test(e.group)), L = [];
  for (const r of Shelf.all()) {
    const has = foodsOf(r), U1 = Q.filter(([e, k]) => has.has(e) || has.has(k) || holds(r, e)); if (!U1.length) continue; const mine = x => U1.some(u => u[0] === x || u[1] === x), A = mainsOf(r).filter(isMain).slice(0, 6).map(kinOf), n = ' ' + Cookbook.flat(r.name) + ' ';
    L.push({ r, use: U1.map(u => u[0]), n: U1.length, s: U1.reduce((s, u) => s + u[2], 0) / all * 20 - (r.kind === 'cocktail' && solid ? 8 : 0) + (A.length ? A.filter(mine).length / A.length * 3 + (mine(A[0]) ? 1.5 : 0) : 0) + U1.filter(u => n.includes(' ' + Cookbook.flat(u[0].label.split(',')[0]).replace(/(?:es|s)$/, ''))).length });
  }
  const two = L.filter(x => x.n > 1), B = E.length > 1 && two.length ? two : L; return { of: E.length, n: Math.max(0, ...B.map(x => x.n)), L: B.sort((a, b) => b.s - a.s || a.r.name.localeCompare(b.r.name)) };
}
/* "Uses duck and orange, no thyme" */
const useWords = (x, E) => { E = E.filter(isFood); const no = E.filter(e => !x.use.includes(e)), N = L => L.map(e => e.label); return E.length > 3 ? `Uses ${x.n} of ${E.length}: ${nameMany(N(x.use), 4)}` : `Uses ${listNames(N(x.use))}${no.length ? `, no ${listNames(N(no))}` : ''}`; };

/* ---------- small parts ---------- */
/* how hard a recipe is, in the same three words everywhere, and what they mean */
const LEVELS = { easy: ['Easy', 'Simple moves. A small mistake does not spoil it.'], medium: ['Medium', 'One or two moments need care: the heat, the timing, or two things at once.'], hard: ['Hard', 'Takes precision or practice, and a mistake is hard to repair.'] };
const dots = v => `<span class="dots" aria-hidden="true">${['easy', 'medium', 'hard'].map((k, i) => `<i${i <= ['easy', 'medium', 'hard'].indexOf(v) ? ' class="on"' : ''}></i>`).join('')}</span>`;
/* what the level means for this recipe: its own steps, work and techniques */
function levelSheet(r) {
  const T = [...new Set(r.steps.flatMap(s => Hows.inText(s.text).map(x => x.id)))].map(Hows.get).filter(Boolean), waits = r.steps.filter(s => s.wait).length;
  openSheet(`<h2>${LEVELS[r.level][0]}</h2>${dots(r.level)}<p class="lead">${LEVELS[r.level][1]}</p><h3>In this recipe</h3><ul class="plainlist"><li>${count(r.steps.length, 'step')}${waits ? `, ${waits} of them hands free` : ''}</li>${r.active ? `<li>${Cookbook.clock(r.active)} of your own work</li>` : ''}<li>${count(r.items.length, 'ingredient')}</li></ul>${T.length ? `<h3>Techniques it uses</h3><div class="chips">${T.map(h => `<a class="tag plaintag" href="#how-${h.id}">${esc(h.name)}</a>`).join('')}</div>` : ''}<h3>The three levels</h3><ul class="lvls still1">${Object.entries(LEVELS).map(([k, [a, b]]) => `<li><div>${dots(k)}<span><b>${a}</b><small>${b}</small></span></div></li>`).join('')}</ul>`);
}
const hueOf = r => { const e = mainsOf(r)[0]; return e ? e.group : Cookbook.KINDS[r.kind]?.[1] || 'dish'; }, kindHue = r => `--c:var(--g-${hueOf(r)})`;
/* what a dish is about, the telling ingredients first: the one in its name, then meat and fish, then what fills, then what flavours */
const PLAIN = new Set(['flour', 'helper', 'stock']), isMain = e => isFood(e) && !isStaple(e) && !isVague(e) && !PLAIN.has(e.sub) && !/^(oils?|sugar|eggs?|milk|water)$/i.test(e.label);
function mainsOf(r) {
  if (r.mains) return r.mains; const n = ' ' + Cookbook.flat(r.name), E = recEnts(tie(r)), first = e => { const w = Cookbook.flat(e.label).split(' ')[0].replace(/(?:es|s)$/, ''); return w.length > 2 && n.includes(' ' + w); };
  const W = { meat: 6, fish: 6, grain: 4, veg: 4, fruit: 4, root: 3, dairy: 3, nut: 3, sweet: 3, drink: 3, sauce: 2, herb: 1.5, spice: 1, heat: 1, oil: 0 }, s = e => (first(e) ? 8 : 0) + (W[e.group] ?? 1) - (e.sub === 'allium' ? 2 : 0) - (isMain(e) ? 0 : 6); return r.mains = E.map((e, i) => [s(e) - i * .05, e]).filter(x => x[0] > -2).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
/* "plum tomatoes" has no chart of its own in the book, so it counts as tomatoes */
const kinOf = e => e.kin ||= (() => { if (e.charts.length || e.x) return e; const w = K.norm(e.label.split(',')[0]).split(' '); for (let i = 1; i < w.length; i++) { const k = M.find(w.slice(i).join(' ')); if (k?.charts.length && isFood(k)) return k; } const k = M.find(w[0]); return w.length > 1 && k?.charts.length && k.group === e.group ? k : e; })();
/* how the main ingredients of a recipe get on. The eight most telling ones: more would say little about more */
const fitOf = r => { if (r.fit) return r.fit; const E = [...new Set(mainsOf(r).filter(isMain).map(kinOf))].slice(0, 8); return r.fit = { E, ...getOn(E) }; };
const tasteOf = r => r.taste || r.about || '', timeOf = r => r.total ? Cookbook.clock(r.total) : '';
const recRow = (r, more) => { const [a, b] = twoNames(r.name), t = tasteOf(r); return `<li data-rid="${r.id}"><a href="#${toR(r.id)}"><i class="ball" style="${kindHue(r)}">${kindIcon(r.kind)}</i><span><b>${esc(a)}</b>${t ? `<span class="tl">${esc(t)}</span>` : b ? `<span class="tl">${esc(b)}</span>` : ''}<small>${esc([timeOf(r), r.own ? 'yours' : r.changed ? 'changed by you' : '', ...(more ? [more] : [nameMany(mainsOf(r).slice(0, 3).map(e => e.label), 3)])].filter(Boolean).join(' · '))}</small></span></a></li>`; };
/* a few rows and a way to see the rest */
function recRows(box, L, n = 6, more) { box.innerHTML = `<ul class="res recs">${L.slice(0, n).map(r => recRow(r, more?.(r))).join('')}</ul>${L.length > n ? `<button class="more">Show ${L.length - n > 30 ? '30 more' : `all ${L.length}`}</button>` : ''}`; $('.more', box)?.addEventListener('click', () => recRows(box, L, L.length - n > 30 ? n + 30 : L.length, more)); }
const writeOwn = () => { setBox(''); go('box'); };

/* drawings for the shelves that no family of ingredients stands for */
const DRAWN = { bread: 'M4 10.500A4.500 4.500 0 0 1 8 6h8a4.500 4.500 0 0 1 4 4.500c0 1.500-1 2-1 3V19H5v-5.500c0-1-1-1.500-1-3zM10 10v3M14 10v3', eggs: 'M12 3c4 0 7 6 7 10.500a7 7 0 0 1-14 0C5 9 8 3 12 3z', soup: 'M3 11h18c0 5-4 8-9 8s-9-3-9-8zM9 8c-1-1.500 1-2 0-4M14 8c-1-1.500 1-2 0-4', soft: 'M6 8h12l-1.500 13h-9zM12 8l2-6h3.500M6.800 13h10.400' };
const kindIcon = k => !Cookbook.KINDS[k] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${UT}"/></svg>` : k === 'broth' ? Kit.toolIcon('pot') : DRAWN[k] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${DRAWN[k]}"/></svg>` : icon(Cookbook.KINDS[k][1]);

/* ---------- the first screen ---------- */
let rq = '';
function recipesView() {
  tidy(); app.innerHTML = `<div class="screen recipes"><header class="head"><h1${Week.picking ? ' class="long"' : ''}>${Week.picking ? 'Pick recipes' : 'Recipes'}</h1><button id="rnew" class="main">New</button></header><label class="ask1"><input id="rq" type="search" placeholder="curry, smoky, tofu" aria-label="Search the recipes" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(rq)}"><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg></label><div id="rout"></div></div>`;
  const q = $('#rq'); let tm; q.addEventListener('input', () => { rq = q.value; clearTimeout(tm); tm = setTimeout(recipesOut, 120); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); recipesOut(); q.blur(); } }); $('#rnew').onclick = writeOwn; recipesOut();
}
function recipesOut() {
  const out = $('#rout'); if (!out) return; const s = rq.trim();
  if (s.length > 1) return found(out, Shelf.search(s));
  const L = Shelf.all(), mine = shelfOfYours(), n = {}; for (const r of L) for (const k of r.kinds) n[k] = (n[k] || 0) + 1;
  const tiles = shelf => Object.entries(Cookbook.KINDS).filter(([, k]) => k[2] === shelf).map(([id, [name, g]]) => `<a class="tile${n[id] ? '' : ' none'}" style="--c:var(--g-${g})" ${n[id] ? `href="#kind-${id}"` : 'aria-disabled="true"'}>${kindIcon(id)}<b>${name}</b><small>${n[id] || 'none'}</small></a>`).join('');
  out.innerHTML = `${Week.picking ? '<section id="ideas"></section>' : Week.small()}<a class="maptile" href="#map">${Atlas.small()}<b>Around the world</b><small>${count(Atlas.size(), 'country', 'countries')}</small></a>${mine.length ? `<div class="lh gap"><h2>Yours</h2></div><div id="mine"></div>` : ''}
  ${['Meals', 'Basics', 'Drinks'].map(s => `<h2>${s}</h2><div class="tiles">${tiles(s)}</div>`).join('')}
  <p class="fine foot"><a href="#all">All ${count(L.length, 'recipe')}</a>. <button class="lnk" id="rsrc">Where they come from</button></p>`;
  Week.ideasBox(); $('#rsrc').onclick = sourceSheet;
  if (mine.length) recRows($('#mine'), mine, 3);
}
/* what a search finds. The categories it falls into stand above it, to keep only the soups, say */
let rkind = ''; function found(out, L, n = 18) {
  const line = Week.picking && rq.trim() ? `<button class="card" id="wline"><span><b>Just write “${esc(rq.trim())}”</b><small>${esc(Week.aimText())}, without a recipe</small></span>${chev}</button>` : ''; setTimeout(() => $('#wline')?.addEventListener('click', () => Week.addText(M.cap(rq.trim()))));
  if (!L.length) { out.innerHTML = line + '<p class="none">No recipe by that name yet. Try one ingredient, a country or a taste, or write your own.</p><button class="main" id="rown">Write your own</button>'; $('#rown').onclick = writeOwn; return; }
  const N = {}; L.forEach(r => r.kinds.forEach(k => { N[k] = (N[k] || 0) + 1; })); const V = Object.keys(N).filter(k => Cookbook.KINDS[k]).sort((a, b) => N[b] - N[a]); if (!N[rkind]) rkind = ''; const R = rkind ? L.filter(r => r.kinds.includes(rkind)) : L;
  out.innerHTML = `${V.length > 1 ? `<div class="strip kinds1">${V.map(k => `<button class="tag" data-rk="${k}" aria-pressed="${k === rkind}"><i class="ball" style="--c:var(--g-${Cookbook.KINDS[k][1]})">${kindIcon(k)}</i>${Cookbook.KINDS[k][0]} <small>${N[k]}</small></button>`).join('')}</div>` : ''}<p class="cnt">${count(R.length, 'recipe')}</p>${Shelf.stack(R.slice(0, n))}${R.length > n ? `<button class="more">Show ${Math.min(30, R.length - n)} more</button>` : ''}${line}`;
  $$('[data-rk]', out).forEach(b => b.onclick = () => { const x = $('.kinds1', out).scrollLeft; rkind = rkind === b.dataset.rk ? '' : b.dataset.rk; found(out, L); $('.kinds1', out).scrollLeft = x; }); $('.more', out)?.addEventListener('click', () => found(out, L, n + 30));
}
const binIcon = '<svg viewBox="0 0 24 24" class="ico"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/></svg>';
const sourceSheet = () => { const n = {}; Cookbook.all().forEach(r => { n[r.src[0]] = (n[r.src[0]] || 0) + 1; }); openSheet(`<h2>Where they come from</h2><ul class="menu">${[['W', 'Written by many cooks. Shared under CC BY-SA 4.0, which also covers the changed versions here.', 'https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents'], ['P', 'Given away by their authors, free of any rights.', 'https://github.com/ronaldl29/public-domain-recipes'], ['H', 'Home cooking from China, translated from Chinese. Free of any rights.', 'https://github.com/Anduin2017/HowToCook'], ['I', 'The official measures of the classic cocktails. The steps are written for this app.', 'https://iba-world.com/cocktails/all-cocktails/'], ['A', 'Written by Claude and compared with other recipes for the same dish. Each one says with which.', '']].filter(x => n[x[0]]).map(([k, t, u]) => `<li><${u ? `a href="${u}" target="_blank" rel="noopener"` : 'div'}><b>${Cookbook.SOURCES[k][0]}, ${n[k]}</b><small>${t}</small></${u ? 'a' : 'div'}></li>`).join('')}</ul>
  <p>They were put into metric and into one form, and mistakes in the originals were corrected. Where a source gave no tools, times, signs or plan B, they were added for this app. None of it was cooked again to check it, so trust your eyes and your thermometer.</p><p><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">The CC BY-SA 4.0 licence</a></p>`); };

/* ---------- one recipe ---------- */
const portions = new Map(), FR = [[/(^|\D)1\/2(?!\d)/g, '$1½'], [/(^|\D)1\/4(?!\d)/g, '$1¼'], [/(^|\D)3\/4(?!\d)/g, '$1¾'], [/(^|\D)1\/3(?!\d)/g, '$1⅓'], [/(^|\D)2\/3(?!\d)/g, '$1⅔'], [/(^|\D)1\/8(?!\d)/g, '$1⅛'], [/(\d) (?=[½¼¾⅓⅔⅛])/g, '$1']];
const neat = q => FR.reduce((s, [a, b]) => s.replace(a, b), q || ''), amountOf = (i, k) => neat(k === 1 ? i.q : Amt.scale(i.q, k));
/* a weight in the note of an ingredient. "2, about 500 g" is all of it and grows with the rest; "1, about 300 g" is the weight of one */
const howOf = (i, k) => { const one = k > 1 && /^1(?! ?(?:tsp|tbsp|g|kg|ml|l)\b)(?![\d/.])/.test(i.q); const W = (i.how || '').match(/\d (g|kg|ml|l)\b/g) || []; return k === 1 ? i.how : (i.how || '').replace(/(^|\babout |\bor )(\d[\d.]*) (g|kg|ml|l)\b(?! (?:each|per|a day))/g, (m, a, n, u) => !a && W.length > 1 ? m : one && /about/.test(a) ? m + ' each' : a + Amt.scale(`${n} ${u}`, k)); };
/* for how many it is written, and for how many it is shown. What "makes 24" changes by whole batches */
const batch = r => /^makes /i.test(r.serves), baseOf = r => batch(r) ? 1 : parseInt(r.serves, 10) || 0, nowFor = r => portions.get(r.id) || baseOf(r), factor = r => baseOf(r) ? nowFor(r) / baseOf(r) : 1;
const forWhom = r => batch(r) ? 'makes ' + neat(Amt.scale(r.serves.slice(6), factor(r))) : 'for ' + nowFor(r), nextFor = (r, d) => { const n = nowFor(r); return batch(r) ? Math.min(6, Math.max(.5, d < 0 && n <= 1 ? .5 : d > 0 && n < 1 ? 1 : n + d)) : Math.min(60, Math.max(1, n + d)); };
const writtenFor = r => batch(r) ? 'for one batch' : 'for ' + baseOf(r), heatText = h => /^oven/i.test(h) ? M.cap(h) : /heat/i.test(h) ? h : h + ' heat', timeText = s => Cookbook.clock(s.min) + (s.wait ? ', hands free' : '');
const UT = 'M7 3v5a3 3 0 0 0 6 0V3M10 3v18M18 21V3c-3 2-3 9 0 11', toolName = t => Kit.TOOLS[t] ? Kit.TOOLS[t][0] : t, toolPic = t => { const g = Kit.toolOf(t); return g ? Kit.toolIcon(g) : `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${UT}"/></svg>`; };
/* what to get out, by kind of tool: knives with knives, pans with pans */
const toolShelves = L => { const m = new Map(Kit.SHELVES.map(s => [s, []])); m.set('Also', []); L.forEach((t, i) => m.get(Kit.TOOLS[Kit.toolOf(t)]?.[1] || 'Also').push([t, i])); return [...m].filter(x => x[1].length); };
const toolBox = r => `<dl class="gear">${toolShelves(r.tools).map(([s, L]) => `<div><dt>${s}</dt><dd class="chips">${L.map(([t, i]) => `<button class="tag" data-tool="${i}"><i class="ball">${toolPic(t)}</i>${esc(toolName(t))}</button>`).join('')}</dd></div>`).join('')}</dl>`;
/* the tools of this recipe that are not among the cook's own, once they have said which those are, and what does the job instead */
const lackLine = r => { const L = Own.set() ? Own.lacks(r) : []; return L.length ? `<small class="lack">Not in your kitchen: ${esc(nameMany(L.map(o => Kit.TOOLS[o][0].toLowerCase())))}</small>` : ''; };
const lackBox = r => { const L = Own.set() ? Own.lacks(r) : []; return L.length ? `<ul class="lacks">${L.map(o => `<li><i class="ball">${Kit.toolIcon(o)}</i><span><b>No ${esc(Kit.TOOLS[o][0].toLowerCase())}?</b><small>${esc(Kit.TOOLS[o][4] || 'The recipe needs one.')}</small></span></li>`).join('')}</ul>` : ''; };
const planB = s => s.b.map(([a, b]) => `<details class="pb"><summary><b>Plan B</b><span>${esc(a || 'If that does not work')}</span></summary><p>${esc(b)}</p></details>`).join('');
const signs = s => `${s.min || s.heat ? `<p class="sig">${s.min ? `<span>${timeText(s)}</span>` : ''}${s.heat ? `<span>${esc(heatText(s.heat))}</span>` : ''}</p>` : ''}${s.done ? `<p class="done"><b>Ready when</b> ${esc(s.done.charAt(0).toLowerCase() + s.done.slice(1))}</p>` : ''}`;
/* one ingredient. One that has its own recipe leads there, any other to its page. still: no link. bare: without the drawing of its family */
const itemRow = (i, q, still, bare, base) => { const e = itemEnt(i), to = !still && (base ? base.id : e?.slug), how = [bare && i.g, i.how].filter(Boolean).join(' · '); return `<li><${to ? `a href="#${to}"` : 'span'} class="it">${bare ? '' : e ? ball(e.group) : '<i class="ball un"></i>'}<span>${esc(i.t)}${base ? '<em class="own">Recipe</em>' : ''}${how ? `<small>${esc(how)}</small>` : ''}</span></${to ? 'a' : 'span'}>${q ? `<b class="q">${esc(q)}</b>` : ''}</li>`; };
/* the whole list, by family of ingredients: what fills first, then what flavours. The part of the recipe an ingredient is for is in its small print */
const FILLS = ['meat', 'fish', 'veg', 'root', 'fruit', 'grain', 'dairy', 'nut', 'herb', 'spice', 'heat', 'sauce', 'oil', 'sweet', 'drink'];
function byFamily(r, k, still) {
  const m = new Map(), at = g => { const n = FILLS.indexOf(g); return !g ? 99 : n < 0 ? 50 : n; }; for (const i of r.items) { const e = itemEnt(i), g = e && e.slug !== 't-water' ? e.group : ''; if (!m.has(g)) m.set(g, []); m.get(g).push(i); }
  return `<ul class="ing fam">${[...m].sort((a, b) => at(a[0]) - at(b[0])).map(([g, L]) => `<li class="part">${g ? ball(g) + gname(g) : '<i class="ball un"></i>Other'}</li>${L.map(i => itemRow({ ...i, how: howOf(i, k) }, amountOf(i, k), still, 1, Cookbook.behind(r, i))).join('')}`).join('')}</ul>`;
}
/* A part of the page that stays small until it is tapped. What was opened stays open for when the cook comes back to the recipe */
const folds = new Map(), fold = (r, k, title, say, inner, open) => { const f = r.id + '/' + k; return `<details class="fold" data-fold="${f}"${folds.get(f) ?? open ? ' open' : ''}><summary><span><b>${title}</b>${say}</span></summary><div id="fold-${k}">${inner}</div></details>`; };
const weekIcon = '<svg viewBox="0 0 24 24" class="ico"><path d="M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7M12 13v4M10 15h4"/></svg>';
const heart = '<svg viewBox="0 0 24 24" class="ico"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20z"/></svg>';
/* what is in it, at a glance: its telling ingredients, as the recipe writes them */
const gist = r => { const E = mainsOf(r).filter(isMain), L = [...new Set([...E.map(e => r.items.find(i => itemEnt(i) === e)), ...r.items.filter(i => itemEnt(i) && Cookbook.behind(r, i))])].filter(Boolean).slice(0, 5), n = r.items.length - L.length; return L.length ? `<span class="bits">${L.map(i => `<span>${ball(itemEnt(i).group)}${esc(i.t)}</span>`).join('')}${n > 0 ? `<span class="fine">+${n}</span>` : ''}</span>` : ''; };
/* ---------- how well its ingredients go together ---------- */
/* a line for each main ingredient, with a bar for each of the others: taller for a stronger match, hollow for a suggestion, a dot for nothing known */
const fitBars = (e, E) => E.filter(x => x !== e).map(x => { const q = M.rate(e, x); return `<i class="${q.bad ? 'no' : !q.lvl ? 'nil' : q.ai ? 'hol' : ''}" style="--c:var(--g-${x.group});--h:${q.bad ? 4 : q.lvl}"></i>`; }).join('');
function fitBox(r) {
  const F = fitOf(r), E = F.E; if (E.length < 2) return ''; const top = F.yes[0], lone = E.filter(e => !F.yes.some(p => p[0] === e || p[1] === e));
  return fold(r, 'fit', 'How they match', `<small${F.bad.length ? ' class="bad"' : ''}>${F.bad.length ? `The book advises against ${esc(F.bad[0][0].label)} with ${esc(F.bad[0][1].label)}` : sayPairs(F) || 'The book says nothing about these together'}</small>`, `<p class="fitsay">${F.bad.length ? `${sayPairs(F)}.` : ''}${top && F.all > 1 ? ` Best of all: ${esc(top[0].label)} and ${esc(top[1].label)}.` : ''}${lone.length && F.yes.length ? ` Nothing is known about ${esc(nameMany(lone.map(e => e.label)))} here.` : ''}</p>${clashes(F.bad)}
  <ul class="fits">${E.map(e => `<li><button data-fit="${e.id}">${ball(e.group)}<b>${esc(M.cap(e.label))}</b><span class="bars" aria-hidden="true">${fitBars(e, E)}</span></button></li>`).join('')}</ul><p class="fine">One bar for each of the others, in its colour. Taller is a better match, hollow is an AI suggestion, a dot means nothing is known. Tap one for the names.</p>`);
}
function fitSheet(e, E) {
  const Q = E.filter(x => x !== e).map(x => [x, M.rate(e, x)]).sort((a, b) => (b[1].bad ? 9 : b[1].s) - (a[1].bad ? 9 : a[1].s));
  openSheet(`<span class="balls">${ball(e.group)}</span><h2>${esc(M.cap(e.label))}</h2><ul class="pairs">${Q.map(([x, q]) => `<li><button data-pair="${e.id}|${x.id}"><span>with ${esc(x.label)}</span>${q.bad ? '<b class="bad">Advised against</b>' : q.lvl ? marks(e, x, q) : '<small>nothing known</small>'}</button></li>`).join('')}</ul><div class="act"><a class="btn" href="#${e.slug}">About ${esc(e.label)}</a></div>`, bindPairs);
}
/* ---------- where it comes from ---------- */
function originBox(r) {
  const o = r.orig || r; if (o.own) return r.link ? `<h2>Where it comes from</h2><p><a href="${esc(r.link)}" target="_blank" rel="noopener">${esc(new URL(r.link).hostname.replace(/^www\./, ''))}</a></p>` : ''; const [k, ref] = o.src || [], S = Cookbook.SOURCES[k]; if (!S) return '';
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t), base = k === 'A' ? (o.refs ? 'Written by Claude for this app, after comparing other recipes for the same dish.' : '<b>Not checked yet.</b> Written by Claude from general cooking knowledge, without a published recipe behind it.') : k === 'I' ? `The measures are those of the ${link(S[1](), S[0])}. The steps were written by Claude.` : `Adapted from ${link(S[1](ref), S[0])}${S[2] === 'CC BY-SA 4.0' ? ', shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>' : ', ' + S[2]}. Rewritten by Claude into one form and into metric.`;
  return `<h2>Where it comes from</h2><p>${base}</p>${o.refs ? `<h3>${k === 'A' ? 'Compared with' : 'Also compared with'}</h3><ul class="refs">${o.refs.map(x => `<li>${link(x.u, x.t)}</li>`).join('')}</ul>` : ''}${o.made ? `<h3>How it was made</h3><ul class="refs">${o.made.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p class="fine">Nobody cooked this version again to check it, so trust your eyes and your thermometer.</p>`;
}
/* what the cook changed, in a few words */
function changesOf(r) {
  const o = r.orig; if (!o) return ''; const key = i => Cookbook.flat(i.t), A = new Map(tie(o).items.map(i => [key(i), i])), B = new Map(r.items.map(i => [key(i), i])), news = r.items.filter(i => !A.has(key(i))).map(i => i.t), gone = o.items.filter(i => !B.has(key(i))).map(i => i.t), other = r.items.filter(i => A.has(key(i)) && neat(A.get(key(i)).q) !== (i.q || '')).length;
  const T = new Set(o.steps.map(s => s.text)), U1 = new Set(r.steps.map(s => s.text)), st = Math.max(r.steps.filter(s => !T.has(s.text)).length, o.steps.filter(s => !U1.has(s.text)).length); return [news.length && 'with ' + nameMany(news, 2), gone.length && 'without ' + nameMany(gone, 2), other && count(other, 'other amount'), st && count(st, 'step') + ' changed'].filter(Boolean).join(', ');
}
/* a restaurant's dish, the classic behind it, and the other versions of the same dish */
function eatLine(r) {
  const o = r.orig || r, link = x => `<a class="card" href="#${toR(x.id)}"><span><b>${esc(twoNames(x.name)[0])}</b><small>${esc(x.spot ? `${x.spot.name}, ${x.spot.city}` : 'The classic')}</small></span>${chev}</a>`, same = n => Cookbook.flat(n || ''), base = o.of && Shelf.all().find(x => same(x.name) === same(o.of) || same(twoNames(x.name)[0]) === same(o.of)), root = same(base ? base.name : o.name), also = Shelf.all().filter(x => x.id !== r.id && x.of && (same(x.of) === root || same(x.of) === same(twoNames(base ? base.name : o.name)[0])));
  return `${o.spot ? `<p class="eat"><i></i><span>As at <b>${esc(o.spot.name)}</b>, ${esc(o.spot.city)}</span></p>` : ''}${base || also.length ? `<h3>Other versions</h3>${[base, ...also].filter(Boolean).map(link).join('')}` : ''}`;
}
/* ---------- the page ---------- */
let plainOne = ''; // the changed recipe whose original is on show
function recipeView(id) {
  tidy(id); const own0 = Notes.get('pages', id); if (own0?.of && Cookbook.get(own0.of)) return go(own0.of, 1); if (plainOne !== id) plainOne = ''; const r = dish(id, plainOne === id); if (!r) return go('recipes', 1); const [name, second] = twoNames(r.name), on = Cooking.at(id), mine = r.changed || plainOne === id;
  const nums = [r.total && [Cookbook.clock(r.total), 'in all'], r.active && r.active < r.total && [Cookbook.clock(r.active), 'of work'], r.level && [`<button class="lvl" id="rlevel">${LEVELS[r.level][0]}</button>`, dots(r.level)]].filter(Boolean), use = Cooking.usesOf(r), seen = new Set(), text = r.steps.map((s, n) => Marks.html(r, n, use[n], seen));
  app.innerHTML = `<article class="screen rec tint" style="${kindHue(r)}">${bar(`<button class="round" id="rweek" aria-label="Put it in the week">${weekIcon}</button>` + (r.own ? '' : `<button class="round" id="rheart" aria-pressed="${kept(id)}" aria-label="Keep it under Yours">${heart}</button>`))}
  <h1${name.length > 26 ? ' class="long"' : ''}>${esc(name)}</h1>${second ? `<p class="second">${esc(second)}</p>` : ''}${r.taste ? `<p class="taste">${esc(r.taste)}</p>` : ''}${r.about ? `<p class="lead">${esc(r.about)}</p>` : ''}
  ${r.pic ? `<span class="photo" data-pic="${esc(r.pic)}"></span>` : ''}
  ${nums.length ? `<dl class="nums">${nums.map(([a, b]) => `<div><dd>${a}</dd><dt>${b}</dt></div>`).join('')}</dl>` : ''}
  ${baseOf(r) ? '<div class="step1 forn" id="rfor"></div>' : ''}
  <p class="facts1">${[r.own ? 'Yours' : '', Cookbook.veg(r) ? M.cap(r.diet) : '', r.place ? `<a href="#${Atlas.to(r.from)}">${esc(r.from)}</a>${r.region ? `, ${esc(r.region)}` : ''}` : esc(r.from), ...r.kinds.filter(k => Cookbook.KINDS[k]).map(k => `<a href="#kind-${k}">${Cookbook.KINDS[k][0]}</a>`), ...(r.feel || []).map(esc)].filter(Boolean).join(' · ')}</p>
  <div class="act">${r.steps.length ? `<button class="main" id="rcook">${on ? `Carry on at step ${on + 1}` : 'Start cooking'}</button>` : ''}<button id="rchange">Change it</button><button id="rsay">Comment</button></div>
  ${mine ? `<div class="card chg"><span><b>${plainOne === id ? 'This is the original' : 'Changed by you'}</b><small>${plainOne === id ? 'Your changes are kept.' : esc(M.cap(changesOf(r)) || 'In small things')}</small></span><button id="rorig">${plainOne === id ? 'Back to yours' : 'See the original'}</button></div>` : ''}
  ${eatLine(r)}<section id="says"></section>
  <div class="under">${r.items.length ? fold(r, 'in', 'Ingredients', `<small>${r.items.length}${baseOf(r) ? `, <span id="fwhom">${esc(forWhom(r))}</span>` : ''}</small>${gist(r)}`, '<section id="rin"></section>') : ''}
  ${r.tools.length ? fold(r, 'kit', 'To get out', lackLine(r) || `<small class="cut1">${esc(M.cap(r.tools.map(t => toolName(t).toLowerCase()).join(', ')))}</small>`, lackBox(r) + toolBox(r) + (r.guess ? '<p class="fine">A guess from the steps. You can set them yourself with “Change it”.</p>' : '')) : ''}
  ${fitBox(r)}
  ${r.steps.length ? `<h2>Steps</h2><p class="fine">Tap a marked word: an ingredient for its amount, a tool, or an underlined technique.</p><ol class="steps">${r.steps.map((s, n) => `<li><p class="mk">${text[n]}</p>${signs(s)}${planB(s)}<div class="sn" data-sn="${n}"></div></li>`).join('')}</ol>` : `<p class="fine">No steps yet.</p>`}
  ${[['To make it vegetarian', r.veggie], ['Tip', r.tip], ['Keeps', r.keep]].filter(x => x[1]).map(([a, b]) => `<p class="bnote"><b>${a}.</b> ${esc(b)}</p>`).join('')}${r.notes ? `<p class="bnote plainnote">${esc(r.notes)}</p>` : ''}
  ${originBox(r)}<div class="act">${r.changed ? '<button id="rundo">Take all my changes back</button>' : ''}<button id="rdel">${binIcon}Delete this recipe</button></div></div></article>`;
  const list = () => { const k = factor(r); if (!$('#rin')) return; if ($('#fwhom')) $('#fwhom').textContent = forWhom(r); if ($('#rfor')) $('#rfor').innerHTML = `<button data-n="-1" aria-label="Less">−</button><b aria-live="polite">${esc(M.cap(forWhom(r)))}</b><button data-n="1" aria-label="More">+</button>`; $('#rin').innerHTML = r.items.length ? `${byFamily(r, k)}${k !== 1 ? `<p class="bnote">The list is adapted. Amounts and times inside the steps are still written ${writtenFor(r)}.</p>` : ''}` : ''; $$('[data-n]').forEach(b => b.onclick = () => { portions.set(id, nextFor(r, +b.dataset.n)); hold(list); }); };
  /* comments: on the whole dish at the top, on a step right under it */
  const note = l => `<li><p>${esc(l.n)}</p><small>${esc(dayText(l.d))}</small><button data-unsay="${l.id}" aria-label="Delete this comment">${cross}</button></li>`;
  const says = () => {
    if (here !== toR(id)) return; const L = said(id), keys = r.steps.map(s => stepKey(s.text)), at = l => l.on ? keys.indexOf(l.on) : -1, top = L.filter(l => at(l) < 0); $('#says').innerHTML = top.length ? `<ul class="says">${top.map(note).join('')}</ul>` : '';
    $$('[data-sn]').forEach(x => { const n = +x.dataset.sn, S = L.filter(l => at(l) === n); x.innerHTML = `${S.length ? `<ul class="says">${S.map(note).join('')}</ul>` : ''}<button class="cm" data-say="${n}" aria-label="Comment on step ${n + 1}">${bubble}</button>`; });
    $$('[data-say]').forEach(b => b.onclick = () => saySheet(id, r, +b.dataset.say, says)); $$('[data-unsay]').forEach(b => b.onclick = () => { const x = b.dataset.unsay, was = Notes.get('log', x); if (was?.pic || was?.v) Notes.patch('log', x, { n: '' }); else Notes.drop('log', x); says(); toast('Comment deleted.', ['Undo', () => { Notes.restore('log', x, was); says(); }]); });
  };
  $$('[data-fold]').forEach(d => d.addEventListener('toggle', () => folds.set(d.dataset.fold, d.open))); list(); says(); showPics(app); bindPairs(app); if ($('.mk')) Marks.bind($('.steps'), r, () => factor(r)); $$('[data-tool]').forEach(b => b.onclick = () => { const t = r.tools[+b.dataset.tool]; Know.toolSheet(t, toolName(t)); }); $$('[data-fit]').forEach(b => b.onclick = () => fitSheet(M.ents[+b.dataset.fit], fitOf(r).E));
  $('#rlevel')?.addEventListener('click', () => levelSheet(r)); $('#rcook')?.addEventListener('click', () => go('cook-' + toR(id))); $('#rchange').onclick = () => { plainOne = ''; changeIt(id); }; $('#rsay').onclick = () => saySheet(id, r, -1, says); $('#rdel')?.addEventListener('click', () => dropRecipe(id, () => goBack()));
  $('#rweek').onclick = () => Week.daySheet(id); $('#rheart')?.addEventListener('click', e => { const v = !kept(id); Notes.patch('marks', id, { star: v }); e.currentTarget.setAttribute('aria-pressed', v); toast(v ? 'Kept under Yours.' : 'No longer under Yours.'); });
  $('#rorig')?.addEventListener('click', () => { plainOne = plainOne === id ? '' : id; recipeView(id); scrollTo(0, 0); }); $('#rundo')?.addEventListener('click', () => { const v = r.page, was = Notes.drop('pages', v); Shelf.forget(); recipeView(id); scrollTo(0, 0); toast('It is as it was.', ['Undo', () => { Notes.restore('pages', v, was); if (here === toR(id)) recipeView(id); }]); });
}
const bubble = '<svg viewBox="0 0 24 24" class="ico"><path d="M4 5h16v11H11l-4 4v-4H4z"/></svg>';
/* the box for a comment, on the dish or on one step */
function saySheet(id, r, n, after) {
  openSheet(`<div class="ask"><h2>${n < 0 ? 'Your comment' : `On step ${n + 1}`}</h2></div>${n < 0 ? '' : `<p class="fine">${esc(r.steps[n].text)}</p>`}<form id="cform"><textarea id="ctext" rows="4" aria-label="Your comment" placeholder="Less salt, five minutes more"></textarea><div class="act"><button class="main">Keep it</button></div></form>`, s => { const t = $('#ctext', s); $('#cform', s).onsubmit = e => { e.preventDefault(); if (!t.value.trim()) return t.focus(); comment(id, t.value, n < 0 ? '' : stepKey(r.steps[n].text)); closeSheet(); after(); }; t.focus(); }, null, 'type');
}
const comment = (id, n, on = '') => { if (n.trim()) Notes.save('log', Notes.newId('l'), { r: id, t: dish(id)?.name || '', d: today(), n: n.trim(), on }); };
const dayText = d => { const x = new Date(d + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

/* ---------- making it your own ---------- */
/* The changes to a recipe of the app start as a copy of it, which then shows in its place. The original can always be seen and brought back */
const copyOf = r => ({ title: twoNames(r.name)[0], items: r.items.map(i => ({ s: i.s, t: i.how ? `${i.t}, ${i.how}` : i.t, q: neat(i.q), g: i.g })), steps: Cookbook.writeSteps(r.steps), notes: [r.veggie && 'To make it vegetarian: ' + r.veggie, r.tip && 'Tip: ' + r.tip, r.keep && 'Keeps: ' + r.keep].filter(Boolean).join('\n'), serves: r.serves, time: Cookbook.clock(r.total), about: r.about, of: r.id, kind: r.kind, from: r.from, diet: r.diet, kit: r.tools });
function changeIt(id) { let v = id; if (id.startsWith('d-')) { v = versionOf(id); if (!v) { v = Notes.newId('r'); Notes.save('pages', v, copyOf(dish(id, 1))); } } setBox(v); go('box'); }
/* a copy that was opened and left as it was is taken away again */
function tidy(but) { for (const p of Notes.live('pages')) { const r = p.of && p.id !== but && Cookbook.get(p.of); if (!r) continue; const c = copyOf(tie(r)); if (['title', 'steps', 'notes', 'serves', 'time', 'kind', 'from'].every(k => p[k] === c[k]) && (p.diet || 'none') === c.diet && p.items.length === c.items.length && p.items.every((i, n) => i.t === c.items[n].t && i.q === c.items[n].q) && String(p.kit) === String(c.kit)) { if (boxNow() === p.id) setBox(''); Notes.drop('pages', p.id); } } }
