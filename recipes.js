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
function dish(id) {
  if (id.startsWith('d-')) { const r = Cookbook.get(id); return r && tie(r); } const p = Notes.get('pages', id); if (!p) return null;
  const items = p.items.map(i => { const [t, how] = nameAndHow(i.t); return { ...i, t, how }; });
  return { id, own: true, of: Cookbook.get(p.of || '') ? p.of : '', name: titleOf(p), about: p.about || '', kind: p.kind || '', from: p.from || '', place: Cookbook.placeOf(p.from), diet: p.diet || '', serves: p.serves || '', total: Amt.minutes(p.time || ''), items, steps: Cookbook.readSteps(p.steps), tools: p.kit || toolsFor(p), guess: !p.kit, notes: p.notes || '', pic: p.pic, link: /^https?:/.test(p.src || '') ? p.src : '', edited: p.edited };
}
const yours = () => Notes.live('pages').filter(p => !isBlank(p)).map(p => p.id), versionOf = id => Notes.live('pages').find(p => p.of === id)?.id || '';
const said = id => Notes.live('log').filter(l => l.r === id && l.n).sort((a, b) => b.d.localeCompare(a.d) || b.edited - a.edited), kept = id => !!Notes.get('marks', id)?.star;
/* the cook's own first, then the ones with a heart or a comment */
function shelfOfYours() { const L = yours().map(id => [Notes.get('pages', id).edited, id]), seen = new Set(); Notes.live('marks').forEach(m => { if (m.star && Cookbook.get(m.id)) { seen.add(m.id); L.push([m.edited, m.id]); } }); Notes.live('log').forEach(l => { if (l.n && Cookbook.get(l.r) && !seen.has(l.r)) { seen.add(l.r); L.push([l.edited, l.r]); } }); return L.sort((a, b) => b[0] - a[0]).map(x => dish(x[1])).filter(Boolean); }

/* ---------- which recipes have this in them ---------- */
/* "tomatoes" is also in a recipe with "tomatoes, cherry" */
const holds = (r, e) => tie(r).items.some(i => { const x = i.s && M.bySlug.get(i.s); return x && (x === e || x.label.startsWith(e.label + ',')); });
const withEnt = e => Cookbook.all().filter(r => holds(r, e));
/* the recipes that use the most of a mix: {n, L} */
function withMix(E) { let n = 0, L = []; E = E.filter(isFood); for (const r of Cookbook.all()) { const c = E.filter(e => holds(r, e)).length; if (c > n) { n = c; L = [r]; } else if (c && c === n) L.push(r); } return { n, of: E.length, L }; }

/* ---------- small parts ---------- */
const sift = { diet: '', fast: false }, sifted = L => L.filter(r => (!sift.diet || r.diet === 'vegan' || r.diet === sift.diet) && (!sift.fast || r.total && r.total <= 30));
const siftBar = L => `<div class="strip sift">${[['vegetarian', 'Vegetarian'], ['vegan', 'Vegan'], ['fast', 'In 30 min']].filter(([k]) => !L || k === 'fast' ? (L || [0]).some(r => !r || r.total <= 30) : L.some(r => r.diet === 'vegan' || r.diet === k) && !L.every(r => r.diet === k)).map(([k, n]) => `<button class="tag" data-sift="${k}" aria-pressed="${k === 'fast' ? sift.fast : sift.diet === k}">${n}</button>`).join('')}</div>`;
const bindSift = draw => $$('[data-sift]').forEach(b => b.onclick = () => { const k = b.dataset.sift; if (k === 'fast') sift.fast = !sift.fast; else sift.diet = sift.diet === k ? '' : k; $$('[data-sift]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sift === 'fast' ? sift.fast : sift.diet === x.dataset.sift)); draw(); });
const LEVEL = { easy: 'easy', medium: 'some practice', hard: 'takes practice' }, kindHue = r => `--c:var(--g-${Cookbook.KINDS[r.kind]?.[1] || 'dish'})`;
const recRow = (r, more) => { const [a, b] = twoNames(r.name), f = more || [r.total && Cookbook.clock(r.total), r.own ? (r.of ? 'your version' : 'yours') : LEVEL[r.level], Cookbook.veg(r) ? r.diet : ''].filter(Boolean).join(' · '); return `<li><a href="#${toR(r.id)}">${flag(r.own ? r : tie(r), 6) || '<span class="flag small"><i></i></span>'}<span><b>${esc(a)}</b><small>${b ? esc(b) + '<br>' : ''}${esc(f)}</small></span></a></li>`; };
/* a few rows and a way to see the rest */
function recRows(box, L, n = 6, more) { box.innerHTML = `<ul class="res recs">${L.slice(0, n).map(r => recRow(r, more?.(r))).join('')}</ul>${L.length > n ? `<button class="more">Show ${L.length - n > 30 ? '30 more' : `all ${L.length}`}</button>` : ''}`; $('.more', box)?.addEventListener('click', () => recRows(box, L, L.length - n > 30 ? n + 30 : L.length, more)); }
const writeOwn = () => { setBox(''); go('box'); };

/* drawings for the shelves that no family of ingredients stands for */
const DRAWN = { bread: 'M4 10.500A4.500 4.500 0 0 1 8 6h8a4.500 4.500 0 0 1 4 4.500c0 1.500-1 2-1 3V19H5v-5.500c0-1-1-1.500-1-3zM10 10v3M14 10v3', eggs: 'M12 3c4 0 7 6 7 10.500a7 7 0 0 1-14 0C5 9 8 3 12 3z', soup: 'M3 11h18c0 5-4 8-9 8s-9-3-9-8zM9 8c-1-1.500 1-2 0-4M14 8c-1-1.500 1-2 0-4', soft: 'M6 8h12l-1.500 13h-9zM12 8l2-6h3.500M6.800 13h10.400' };
const kindIcon = k => k === 'broth' ? Kit.toolIcon('pot') : DRAWN[k] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${DRAWN[k]}"/></svg>` : icon(Cookbook.KINDS[k][1]);

/* ---------- the first screen ---------- */
let rq = '';
function recipesView() {
  tidy(); app.innerHTML = `<div class="screen recipes"><h1>Recipes</h1><label class="ask1"><input id="rq" type="search" placeholder="curry, broth, eggplant" aria-label="Search the recipes" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(rq)}"><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg></label>${siftBar()}<div id="rout"></div></div>`;
  const q = $('#rq'); let tm; q.addEventListener('input', () => { rq = q.value; clearTimeout(tm); tm = setTimeout(recipesOut, 120); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); recipesOut(); q.blur(); } }); bindSift(recipesOut); recipesOut();
}
function recipesOut() {
  const out = $('#rout'); if (!out) return; const s = rq.trim();
  if (s.length > 1) {
    const w = Cookbook.flat(s).split(' '), mine = yours().map(dish).filter(r => { const t = ' ' + Cookbook.flat([r.name, r.from, ...r.items.map(i => i.t)].join(' ')); return w.every(x => t.includes(' ' + x)); }), L = Cookbook.search(s), hit = s.length > 2 && findHits(s, 1, e => isFood(e))[0], also = hit && (hit.as || Cookbook.flat(hit.e.label).includes(w[0])) ? withEnt(hit.e).filter(r => !L.includes(r)) : [];
    const R = sifted([...mine, ...L, ...also]); out.innerHTML = '<div></div>'; if (R.length) recRows(out.firstChild, R, 12); else out.innerHTML = `<p class="none">${sift.diet || sift.fast ? 'Nothing with these limits. Tap one above to lift it.' : 'No recipe by that name yet. Try one ingredient, or write your own.'}</p><button class="main" id="rnew">Write your own</button>`; $('#rnew')?.addEventListener('click', writeOwn); return;
  }
  const L = sifted(Cookbook.all()), mine = shelfOfYours(), n = {}, p = {}; for (const r of L) { n[r.kind] = (n[r.kind] || 0) + 1; p[r.place] = (p[r.place] || 0) + 1; }
  const tiles = shelf => Object.entries(Cookbook.KINDS).filter(([, k]) => k[2] === shelf).map(([id, [name, g]]) => `<a class="tile${n[id] ? '' : ' none'}" style="--c:var(--g-${g})" ${n[id] ? `href="#kind-${id}"` : 'aria-disabled="true"'}>${kindIcon(id)}<b>${name}</b><small>${n[id] || 'none'}</small></a>`).join('');
  out.innerHTML = `<div class="lh"><h2>Yours</h2><button class="lnk" id="rnew">Write one</button></div><div id="mine">${mine.length ? '' : '<p class="fine">Recipes you write, change, comment on or give a heart are kept here.</p>'}</div>
  ${['Meals', 'Basics', 'Drinks'].map(s => `<h2>${s}</h2><div class="tiles">${tiles(s)}</div>`).join('')}
  <h2>By kitchen</h2><ul class="names kitchens">${Object.entries(Cookbook.PLACES).filter(([k]) => p[k] > 2).map(([k, [name]]) => `<li><a href="#from-${k}"><span>${name}</span><small>${p[k]}</small></a></li>`).join('')}</ul>
  <p class="fine foot">${fmt(Cookbook.all().length)} recipes from open collections, put into one clear form. <button class="lnk" id="rsrc">Where they come from</button></p>`;
  if (mine.length) recRows($('#mine'), mine, 3); $('#rnew').onclick = writeOwn; $('#rsrc').onclick = sourceSheet;
}
const sourceSheet = () => { const n = {}; Cookbook.all().forEach(r => { n[r.src[0]] = (n[r.src[0]] || 0) + 1; }); openSheet(`<h2>Where they come from</h2><ul class="menu">${[['W', 'Written by many cooks. Shared under CC BY-SA 4.0, which also covers the changed versions here.', 'https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents'], ['P', 'Given away by their authors, free of any rights.', 'https://github.com/ronaldl29/public-domain-recipes'], ['H', 'Home cooking from China, translated from Chinese. Free of any rights.', 'https://github.com/Anduin2017/HowToCook'], ['I', 'The official measures of the classic cocktails. The steps are written for this app.', 'https://iba-world.com/cocktails/all-cocktails/'], ['A', 'Two broths for which no free source was good enough.', '']].filter(x => n[x[0]]).map(([k, t, u]) => `<li><${u ? `a href="${u}" target="_blank" rel="noopener"` : 'div'}><b>${Cookbook.SOURCES[k][0]}, ${n[k]}</b><small>${t}</small></${u ? 'a' : 'div'}></li>`).join('')}</ul>
  <p>They were put into metric and into one form, and mistakes in the originals were corrected. Where a source gave no tools, times, signs or plan B, they were added for this app. None of it was cooked again to check it, so trust your eyes and your thermometer.</p><p><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">The CC BY-SA 4.0 licence</a></p>`); };

/* ---------- one shelf ---------- */
const has = (r, re) => r.items.some(i => re.test(i.t));
const BASE = [['Gin', /\bgin\b/i], ['Vodka', /\bvodka\b/i], ['Rum and cachaça', /\brum\b|cacha/i], ['Tequila and mezcal', /tequila|mezcal/i], ['Whiskey', /whisk|bourbon|\brye\b/i], ['Brandy and cognac', /brandy|cognac|calvados|pisco/i], ['Wine and bubbles', /wine|champagne|prosecco|vermouth/i]];
const MEATY = [['Chicken and other birds', /chicken|duck|turkey|goose/i], ['Beef', /beef|veal|steak|brisket|oxtail/i], ['Pork', /pork|bacon|ham\b|sausage/i], ['Lamb', /lamb|mutton/i]], STARCH = [['Rice and grains', /\brice\b(?! (vinegar|wine|noodle|flour))|polenta|cornmeal|couscous|bulgur|quinoa/i], ['Noodles', /noodle|udon|soba|ramen|vermicelli/i], ['Pasta', /pasta|spaghetti|penne|lasagn|macaroni|tagliatelle|gnocchi|bucatini|rigatoni|linguine|fettuccine|orzo/i]];
/* in which part of its page a recipe goes: by what it is made of, by country, or by kind */
function partOf(h) {
  const by = (T, or) => r => (T.find(([, re]) => re.test(r.name)) || T.find(([, re]) => has(r, re)) || [or])[0], place = r => Cookbook.PLACES[r.place]?.[0] || 'Elsewhere';
  if (h === 'kind-cocktail') return by(BASE, 'Others'); if (h === 'kind-meat') return by(MEATY, 'Others'); if (h === 'kind-pasta-rice') return by(STARCH, 'Others'); if (h.startsWith('kind-')) return place;
  return h === 'from-france' || h === 'from-italy' || h === 'from-north' || !h.startsWith('from-') ? r => Cookbook.KINDS[r.kind][0] : r => r.from;
}
function shelfView(h) {
  const k = h.slice(5), kind = h.startsWith('kind-') && Cookbook.KINDS[k], place = h.startsWith('from-') && Cookbook.PLACES[k], e = h.startsWith('with-') && h !== 'with-mix' ? M.bySlug.get(k) : null, mix = h === 'with-mix' && picks.length ? withMix(picks) : null; if (!kind && !place && !e?.out && !mix) return go('recipes', 1);
  const all = mix ? mix.L : e ? withEnt(e) : Cookbook.all().filter(r => kind ? r.kind === k : r.place === k), g = kind ? kind[1] : e ? e.group : '';
  app.innerHTML = `<div class="screen recipes${g ? ' tint' : ''}"${g ? ` style="--c:var(--g-${g})"` : ''}>${bar()}<h1>${mix ? 'With your mix' : e ? 'With ' + esc(e.label) : (kind || place)[0]}</h1>${mix ? `<p class="lead">${mix.n < 2 && mix.of > 1 ? 'No recipe here uses two of them, so these use one.' : mix.n === mix.of ? mix.of > 1 ? `These use all ${mix.of}.` : '' : `These use ${mix.n} of your ${mix.of}.`}</p>` : ''}${siftBar(all)}<div class="under" id="rl"></div></div>`;
  const draw = () => {
    const L = sifted(all), box = $('#rl'), part = partOf(h), m = new Map(); L.forEach(r => { const p = part(r); if (!m.has(p)) m.set(p, []); m.get(p).push(r); });
    const G = [...m].sort((a, b) => (a[0] === 'Others') - (b[0] === 'Others') || b[1].length - a[1].length || a[0].localeCompare(b[0])), small = L.length < 9 || G.length < 2, byName = (a, b) => a.name.localeCompare(b.name);
    if (!L.length) { box.innerHTML = '<p class="none">Nothing with these limits. Tap one above to lift it.</p>'; return; }
    if (small) return recRows(box, L.sort(byName), 30); box.innerHTML = G.map(([n, R]) => `<section><h2>${esc(n)}</h2><div></div></section>`).join(''); G.forEach(([, R], i) => recRows(box.children[i].lastChild, R.sort(byName), R.length < 9 ? 8 : 6));
  }; bindSift(draw); draw();
}

/* ---------- one recipe ---------- */
const portions = new Map(), FR = [[/(^|\D)1\/2(?!\d)/g, '$1½'], [/(^|\D)1\/4(?!\d)/g, '$1¼'], [/(^|\D)3\/4(?!\d)/g, '$1¾'], [/(^|\D)1\/3(?!\d)/g, '$1⅓'], [/(^|\D)2\/3(?!\d)/g, '$1⅔'], [/(^|\D)1\/8(?!\d)/g, '$1⅛'], [/(\d) (?=[½¼¾⅓⅔⅛])/g, '$1']];
const neat = q => FR.reduce((s, [a, b]) => s.replace(a, b), q || ''), amountOf = (i, k) => neat(k === 1 ? i.q : Amt.scale(i.q, k));
/* a weight in the note of an ingredient. "2, about 500 g" is all of it and grows with the rest; "1, about 300 g" is the weight of one */
const howOf = (i, k) => { const one = k > 1 && /^1(?! ?(?:tsp|tbsp|g|kg|ml|l)\b)(?![\d/.])/.test(i.q); const W = (i.how || '').match(/\d (g|kg|ml|l)\b/g) || []; return k === 1 ? i.how : (i.how || '').replace(/(^|\babout |\bor )(\d[\d.]*) (g|kg|ml|l)\b(?! (?:each|per|a day))/g, (m, a, n, u) => !a && W.length > 1 ? m : one && /about/.test(a) ? m + ' each' : a + Amt.scale(`${n} ${u}`, k)); };
/* for how many it is written, and for how many it is shown. What "makes 24" changes by whole batches */
const batch = r => /^makes /i.test(r.serves), baseOf = r => batch(r) ? 1 : parseInt(r.serves, 10) || 0, nowFor = r => portions.get(r.id) || baseOf(r), factor = r => baseOf(r) ? nowFor(r) / baseOf(r) : 1;
const forWhom = r => batch(r) ? 'makes ' + neat(Amt.scale(r.serves.slice(6), factor(r))) : 'for ' + nowFor(r), nextFor = (r, d) => { const n = nowFor(r); return batch(r) ? Math.min(6, Math.max(.5, d < 0 && n <= 1 ? .5 : d > 0 && n < 1 ? 1 : n + d)) : Math.min(60, Math.max(1, n + d)); };
const writtenFor = r => batch(r) ? 'for one batch' : 'for ' + baseOf(r), heatText = h => /^oven/i.test(h) ? M.cap(h) : /heat/i.test(h) ? h : h + ' heat', timeText = s => Cookbook.clock(s.min) + (s.wait ? ', hands free' : '');
const toolName = t => Kit.TOOLS[t] ? Kit.TOOLS[t][0] : t, UT = 'M7 3v5a3 3 0 0 0 6 0V3M10 3v18M18 21V3c-3 2-3 9 0 11', toolPic = t => { const g = Kit.TOOLS[t] ? t : Cookbook.gear(t)[0]; return Kit.TOOLS[g] ? Kit.toolIcon(g) : g ? icon(g) : `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${UT}"/></svg>`; };
const toolTag = (t, i) => `<button class="tag" data-tool="${i}"><i class="ball">${toolPic(t)}</i>${esc(toolName(t))}</button>`;
function toolSheet(t) { const g = Cookbook.gear(t), k = Kit.TOOLS[Kit.TOOLS[t] ? t : g[0]], what = Kit.TOOLS[t] ? k[3] : g[1] || k?.[3], or = Kit.TOOLS[t] ? k[4] : g[1] ? g[2] : k?.[4]; openSheet(`<span class="balls"><i class="ball">${toolPic(t)}</i></span><h2>${esc(toolName(t))}</h2>${what ? `<p>${esc(what)}</p>` : ''}${or ? `<h3>If you do not have one</h3><p>${esc(or)}</p>` : ''}`); }
const planB = s => s.b.map(([a, b]) => `<details class="pb"><summary><b>Plan B</b><span>${esc(a || 'If that does not work')}</span></summary><p>${esc(b)}</p></details>`).join('');
const signs = s => `${s.min || s.heat ? `<p class="sig">${s.min ? `<span>${timeText(s)}</span>` : ''}${s.heat ? `<span>${esc(heatText(s.heat))}</span>` : ''}</p>` : ''}${s.done ? `<p class="done"><b>Ready when</b> ${esc(s.done.charAt(0).toLowerCase() + s.done.slice(1))}</p>` : ''}`;
const itemRow = (i, q, still) => { const e = itemEnt(i), a = e && !still; return `<li><${a ? `a href="#${e.slug}"` : 'span'} class="it">${e ? ball(e.group) : '<i class="ball un"></i>'}<span>${esc(i.t)}${i.how ? `<small>${esc(i.how)}</small>` : ''}</span></${a ? 'a' : 'span'}>${q ? `<b class="q">${esc(q)}</b>` : ''}</li>`; };
const inParts = (L, k) => L.map((i, n) => (i.g || '') !== (L[n - 1]?.g || '') ? `<li class="part">${esc(i.g || 'And')}</li>` + itemRow({ ...i, how: howOf(i, k) }, amountOf(i, k)) : itemRow({ ...i, how: howOf(i, k) }, amountOf(i, k))).join('');
const heart = '<svg viewBox="0 0 24 24" class="ico"><path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20z"/></svg>';
function recipeView(id) {
  tidy(id); const r = dish(id); if (!r) return go('recipes', 1); const [name, second] = twoNames(r.name), mine = r.own ? '' : versionOf(id), on = Cooking.at(id), [sn, su, sl] = r.src ? Cookbook.SOURCES[r.src[0]] : [];
  const nums = [r.total && [Cookbook.clock(r.total), 'in all'], r.active && r.active < r.total && [Cookbook.clock(r.active), 'of work'], r.level && [M.cap(r.level), 'level']].filter(Boolean);
  app.innerHTML = `<article class="screen rec tint" style="${kindHue(r)}">${bar(r.own ? '' : `<button class="round" id="rheart" aria-pressed="${kept(id)}" aria-label="Keep it under Yours">${heart}</button>`)}
  <h1${name.length > 26 ? ' class="long"' : ''}>${esc(name)}</h1>${second ? `<p class="second">${esc(second)}</p>` : ''}${r.about ? `<p class="lead">${esc(r.about)}</p>` : ''}
  ${r.pic ? `<span class="photo" data-pic="${esc(r.pic)}"></span>` : flag(r)}
  ${nums.length ? `<dl class="nums">${nums.map(([a, b]) => `<div><dd>${a}</dd><dt>${b}</dt></div>`).join('')}</dl>` : ''}
  <p class="facts1">${[r.own ? (r.of ? `Your version of <a href="#${r.of}">${esc(twoNames(Cookbook.get(r.of).name)[0])}</a>` : 'Yours') : '', Cookbook.veg(r) ? M.cap(r.diet) : '', r.place ? `<a href="#from-${r.place}">${esc(r.from)}</a>` : esc(r.from), Cookbook.KINDS[r.kind] ? `<a href="#kind-${r.kind}">${Cookbook.KINDS[r.kind][0]}</a>` : ''].filter(Boolean).join(' · ')}</p>
  <div class="act">${r.steps.length ? `<button class="main" id="rcook">${on ? `Carry on at step ${on + 1}` : 'Start cooking'}</button>` : ''}<button id="rchange">Change it</button></div>
  ${mine ? `<a class="card" href="#${toR(mine)}">${flag(dish(mine), 6)}<span><b>You have your own version</b><small>${esc(titleOf(Notes.get('pages', mine)))}</small></span>${chev}</a>` : ''}
  <div class="under"><section id="rin"></section>
  ${r.tools.length ? `<h2>To get out</h2><div class="strip">${r.tools.map(toolTag).join('')}</div>${r.guess ? '<p class="fine">A guess from the steps. You can set them yourself with “Change it”.</p>' : ''}` : ''}
  ${r.steps.length ? `<h2>Steps</h2><ol class="steps">${r.steps.map(s => `<li><p>${esc(s.text)}</p>${signs(s)}${planB(s)}</li>`).join('')}</ol>` : `<p class="fine">No steps yet.</p>`}
  ${[['To make it vegetarian', r.veggie], ['Tip', r.tip], ['Keeps', r.keep]].filter(x => x[1]).map(([a, b]) => `<p class="bnote"><b>${a}.</b> ${esc(b)}</p>`).join('')}${r.notes ? `<p class="bnote plainnote">${esc(r.notes)}</p>` : ''}
  <h2>Your comments</h2><form id="rsay"><textarea rows="1" aria-label="Your comment" placeholder="Less salt, five minutes more"></textarea><button class="main" hidden>Keep it</button></form><ul class="says" id="says"></ul>
  ${r.src ? `<p class="fine foot">${r.src[0] === 'A' ? 'Written for this app.' : r.src[0] === 'I' ? `Measures of the <a href="${su()}" target="_blank" rel="noopener">${sn}</a>. Steps written for this app.` : `Adapted from <a href="${esc(su(r.src[1]))}" target="_blank" rel="noopener">${sn}</a>, ${sl === 'CC BY-SA 4.0' ? '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>' : sl}. Rewritten, with what was missing added.`}</p>` : r.link ? `<p class="fine foot"><a href="${esc(r.link)}" target="_blank" rel="noopener">Where it comes from</a></p>` : ''}</div></article>`;
  const list = () => { const k = factor(r); $('#rin').innerHTML = r.items.length ? `<div class="lh"><h2>Ingredients</h2>${baseOf(r) ? `<div class="step1"><button data-n="-1" aria-label="Less">−</button><b aria-live="polite">${esc(forWhom(r))}</b><button data-n="1" aria-label="More">+</button></div>` : ''}</div><ul class="ing">${inParts(r.items, k)}</ul>${k !== 1 ? `<p class="bnote">The list is adapted. Amounts and times inside the steps are still written ${writtenFor(r)}.</p>` : ''}` : ''; $$('[data-n]').forEach(b => b.onclick = () => { portions.set(id, nextFor(r, +b.dataset.n)); hold(list); }); };
  const says = () => { $('#says').innerHTML = said(id).map(l => `<li><p>${esc(l.n)}</p><small>${esc(dayText(l.d))}</small><button data-unsay="${l.id}" aria-label="Delete this comment">${cross}</button></li>`).join(''); $$('[data-unsay]').forEach(b => b.onclick = () => { const x = b.dataset.unsay, was = Notes.get('log', x); if (was?.pic || was?.v) Notes.patch('log', x, { n: '' }); else Notes.drop('log', x); if (here === toR(id)) says(); toast('Comment deleted.', ['Undo', () => { Notes.restore('log', x, was); if (here === toR(id)) says(); }]); }); };
  list(); says(); showPics(app); $$('[data-tool]').forEach(b => b.onclick = () => toolSheet(r.tools[+b.dataset.tool]));
  $('#rcook')?.addEventListener('click', () => go('cook-' + toR(id))); $('#rchange').onclick = () => changeIt(id); $('#rheart')?.addEventListener('click', e => { const v = !kept(id); Notes.patch('marks', id, { star: v }); e.currentTarget.setAttribute('aria-pressed', v); toast(v ? 'Kept under Yours.' : 'No longer under Yours.'); });
  const say = $('#rsay textarea'), ok = $('#rsay button'); say.oninput = () => { ok.hidden = !say.value.trim(); say.style.height = 'auto'; say.style.height = say.scrollHeight + 4 + 'px'; }; $('#rsay').onsubmit = e => { e.preventDefault(); comment(id, say.value); say.value = ''; say.oninput(); say.blur(); says(); };
}
const comment = (id, n) => { if (n.trim()) Notes.save('log', Notes.newId('l'), { r: id, t: dish(id)?.name || '', d: today(), n: n.trim() }); };
const dayText = d => { const x = new Date(d + 'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

/* ---------- making it your own ---------- */
/* a recipe of the app as one of the cook's, ready to be changed. The original stays as it is */
const copyOf = r => ({ title: twoNames(r.name)[0], items: r.items.map(i => ({ s: i.s, t: i.how ? `${i.t}, ${i.how}` : i.t, q: neat(i.q), g: i.g })), steps: Cookbook.writeSteps(r.steps), notes: [r.veggie && 'To make it vegetarian: ' + r.veggie, r.tip && 'Tip: ' + r.tip, r.keep && 'Keeps: ' + r.keep].filter(Boolean).join('\n'), serves: r.serves, time: Cookbook.clock(r.total), about: r.about, of: r.id, kind: r.kind, from: r.from, diet: r.diet, kit: r.tools });
function changeIt(id) { let v = id; if (id.startsWith('d-')) { v = versionOf(id); if (!v) { v = Notes.newId('r'); Notes.save('pages', v, copyOf(dish(id))); sayThere('This copy is yours. The original stays as it was.'); } } setBox(v); go('box'); }
/* a copy that was opened and left as it was is taken away again */
function tidy(but) { for (const p of Notes.live('pages')) { const r = p.of && p.id !== but && Cookbook.get(p.of); if (!r) continue; const c = copyOf(tie(r)); if (['title', 'steps', 'notes', 'serves', 'time', 'kind', 'from'].every(k => p[k] === c[k]) && (p.diet || 'none') === c.diet && p.items.length === c.items.length && p.items.every((i, n) => i.t === c.items[n].t && i.q === c.items[n].q) && String(p.kit) === String(c.kit)) { if (boxNow() === p.id) setBox(''); Notes.drop('pages', p.id); } } }
