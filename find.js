/* Find: search, filters, families, A to Z. Then the page of one ingredient. */
'use strict';
/* ---------- Find ---------- */
const OPT = { Season: ['spring', 'summer', 'autumn', 'winter'], Taste: ['sweet', 'sour', 'salty', 'bitter', 'hot', 'pungent', 'astringent'], Weight: Model.ORD.Weight, Volume: Model.ORD.Volume, Function: ['cooling', 'heating'] };
/* 24-unit drawings and a colour for each choice */
const PIC = {
  spring: ['M12 14v7M12 21c-4 0-6-2-7-5 4 0 6 1 7 5zM12 21c4 0 6-2 7-5-4 0-6 1-7 5zM12 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9.500 6a2.500 2.500 0 1 0 1 4.500M14.500 6a2.500 2.500 0 1 1-1 4.500M10.500 10.500a1.800 1.800 0 0 0 3 0', '#5f7a2c'], summer: ['M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19', '#94620d'],
  autumn: ['M5 21c2-5 5-9 9-12M8 16C4 9 9 4 20 4c1 10-4 16-12 12z', '#b4491f'], winter: ['M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M4 10.500L7 9.500 6.200 6.500M20 13.500l-3 1 .800 3M20 10.500l-3-1 .800-3M4 13.500l3 1-.800 3', '#2f7288'],
  sweet: ['M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM8 10L3 7v10l5-3M16 10l5-3v10l-5-3M12 10c1.500 0 2 1 2 2', '#a84a70'], sour: ['M3 8h18a9 9 0 0 1-18 0zM12 8v9M12 8l-6 6M12 8l6 6', '#7a6914'], salty: ['M8 8h8l1.500 13h-11zM8 8c0-6 8-6 8 0M10.500 5.500v.100M13.500 5.500v.100M12 4.500v.100', '#3f5a94'], bitter: ['M17 4c5 4 3 12-2 15S5 21 4 17 6 7 10 4s5-2 7 0zM17 4c-1 5-3 6-6 8s-6 4-6 7', '#6f4526'],
  hot: [Wheel.ICON.heat, '#9c2b20'], pungent: ['M12 3c0 4-7 5-7 11 0 4 3 7 7 7s7-3 7-7c0-6-7-7-7-11zM12 9c-2 4-2 8 0 12M12 9c2 4 2 8 0 12', '#7a4a78'], astringent: ['M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a2 2 0 0 1 0 5h-2M8 3c-1 1 1 2 0 3.500M12.500 3c-1 1 1 2 0 3.500', '#2f6d49'],
  cooling: ['M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14a3 3 0 0 0 3 3', '#2f7288'], heating: ['M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .500 1.500 1 2 2 2.500C11 9 10.500 6 12 3z', '#b4491f']
};
const pic = v => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PIC[v][0]}"/></svg>`, LEVEL = { light: 1, medium: 2, heavy: 3, quiet: 1, moderate: 2, loud: 3 };
const active = () => Object.entries(filt).filter(f => f[1]);
let query = '', texts = null;
const searchBox = hint => `<label><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg><input id="q" type="search" placeholder="${hint}" aria-label="Search ingredients, recipes, dishes and text" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(query)}"></label>`;
/* the field calls draw() as the cook types; Enter opens the first answer */
function bindSearch(draw) {
  const q = $('#q'); let tm; q.addEventListener('input', () => { query = q.value; clearTimeout(tm); tm = setTimeout(draw, 90); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); draw(); ($('#out .first') || $('#out .res a'))?.click(); q.blur(); } });
}
const hitRow = ({ e, as }) => `<li><a href="#${e.slug}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b><small>${as ? esc(as) + ', ' : ''}${Fam.subName(e.sub).toLowerCase()}${e.charts.length ? '' : ', named in ' + count(e.in.size, 'chart')}</small></span></a><button data-add="${e.id}" class="plusb" aria-pressed="${picks.includes(e)}" aria-label="${esc(M.cap(e.label))} in the pot"></button></li>`;
/* the round + that becomes a tick once the ingredient is in the pot */
const bindPlus = (root, after) => $$('[data-add]', root).forEach(b => b.onclick = () => { const e = M.ents[+b.dataset.add]; flipPick(e); b.setAttribute('aria-pressed', picks.includes(e)); after?.(); });
/* recipes, ingredients, dishes, then the text of the book. False when there is nothing to search for */
let hitsAll = '';
function searchOut(out, A = []) {
  const s = query.trim().toLowerCase(); if (s.length < 2) return false;
  const all = findHits(s, 40, e => !A.length || A.every(([k, v]) => e.has[k]?.has(v))), few = hitsAll === s ? all : all.slice(0, 5), pot = findSeveral(query) || (all.length ? null : findSeveral(query, 1)), own = Notes.live('pages').filter(p => hasWord(p, s)), mine = own.slice(0, 4), menu = s.length > 2 ? dishFind(s) : [];
  texts ??= K.blocks.filter(b => !['pair', 'aff', 'chart', 'label', 'dishhead'].includes(b.role)).map(b => [b, b.text.toLowerCase()]);
  const X = s.length > 2 ? texts.filter(t => t[1].includes(s)) : [], snip = b => { const i = b.text.toLowerCase().indexOf(s), a = Math.max(0, i - 36); return (a ? '…' : '') + esc(b.text.slice(a, i)) + '<b>' + esc(b.text.slice(i, i + s.length)) + '</b>' + esc(b.text.slice(i + s.length, i + s.length + 70)) + '…'; };
  out.innerHTML = `${pot ? `<button class="card go first" id="several"><span><b>${esc(M.cap(listNames(pot.map(e => e.label))))}</b><small>See how they get on and what else suits them</small></span>${chev}</button>` : ''}
  ${mine.length ? `<h2>Your recipes</h2>${recipeRows(mine)}${own.length > 4 ? `<button class="lnk" id="rmoreq">See all ${own.length}</button>` : ''}` : ''}
  ${few.length ? `${mine.length || pot ? '<h2>Ingredients</h2>' : ''}<ul class="res">${few.map(hitRow).join('')}</ul>${all.length > few.length ? `<button class="lnk" id="hmore">Show ${all.length - few.length} more</button>` : ''}` : pot || mine.length || menu.length ? '' : A.length ? '<p>No ingredient by that name fits your filters. <button class="lnk" id="nofilt">Search without them</button></p>' : `<p>Nothing by that name in the book. Try a shorter word${X.length ? ', or look in the text below' : ''}.</p>`}
  ${menu.length ? `<h2>Dishes in the book</h2><ul class="menu">${menu.slice(0, 3).map(dishRow).join('')}</ul>${menu.length > 3 ? `<a href="#dishes" id="dmore">See all ${menu.length}</a>` : ''}` : ''}
  ${X.length ? `<details class="plain"${all.length + menu.length + mine.length ? '' : ' open'}><summary>In the text <small>${count(X.length, 'passage')}</small></summary>${X.slice(0, 30).map(([b]) => `<a class="snip" href="#b-${b.id}">${snip(b)}<small>page ${b.p}</small></a>`).join('')}</details>` : ''}`;
  bindPlus(out); bindDishes(out); fillPics(out); const again = () => searchOut(out, A);
  $('#several')?.addEventListener('click', () => { setPicks(pot, ''); go('combine'); }); $('#hmore')?.addEventListener('click', () => { hitsAll = s; again(); }); $('#dmore')?.addEventListener('click', () => { dishQ = query; }); $('#rmoreq')?.addEventListener('click', () => { Object.assign(shelfOf, { q: query, tag: '' }); go('cookbook'); });
  $('#nofilt')?.addEventListener('click', () => { filt = {}; findOut(); }); return true;
}

function findView() {
  app.innerHTML = `<div class="screen find"><h1>Find an ingredient</h1><div class="sbar">${searchBox('Basil, canard, miso')}<button id="fbtn"></button></div><div id="fnow" class="now"></div><div id="out"></div></div>`;
  bindSearch(findOut); $('#fbtn').onclick = filterSheet; findOut();
}
function filterSheet() {
  OPT.Techniques = Kit.T.filter(t => M.ents.some(e => e.charts.length && cooks(e, t)));
  const fits = (k, v) => { const A = active().filter(f => f[0] !== k); return M.ents.some(e => e.charts.length && e.has[k]?.has(v) && A.every(([a, b]) => e.has[a]?.has(b))); };
  const opt = (k, v, inner, c) => `<button data-f="${k}" data-v="${v}" aria-pressed="false"${c ? ` style="--c:${c}"` : ''}>${inner}</button>`, bars = v => `<span class="lev" aria-hidden="true">${[1, 2, 3].map(i => `<i${i <= LEVEL[v] ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const row = (k, name, html) => `<section class="frow"><h3>${name}</h3>${html}</section>`, joined = k => `<div class="join" role="group" aria-label="${k}">${OPT[k].map(v => opt(k, v, bars(v) + M.cap(v))).join('')}</div>`;
  const paint = s => { $$('[data-f]', s).forEach(b => { const on = filt[b.dataset.f] === b.dataset.v; b.setAttribute('aria-pressed', on); b.disabled = !on && !fits(b.dataset.f, b.dataset.v); }); $('#ftech', s).value = filt.Techniques || ''; $('#ftech', s).classList.toggle('on', !!filt.Techniques); const n = matches().length; $('.done', s).textContent = active().length ? `Show ${n} ${n === 1 ? 'ingredient' : 'ingredients'}` : 'Show everything'; $('[data-clear]', s).hidden = !active().length; };
  openSheet(`<div class="fhead"><h2>Filter ingredients</h2><button data-clear hidden>Clear all</button></div>
  ${row('Season', 'In season', `<div class="pics four">${OPT.Season.map(v => opt('Season', v, pic(v) + `<b>${M.cap(v)}</b>`, PIC[v][1])).join('')}</div>`)}
  ${row('Taste', 'Tastes', `<div class="pics four">${OPT.Taste.map(v => opt('Taste', v, pic(v) + `<b>${M.cap(v)}</b>`, PIC[v][1])).join('')}</div>`)}
  <div class="fpair">${row('Weight', 'How heavy it is', joined('Weight'))}${row('Volume', 'How loud it tastes', joined('Volume'))}</div>
  <div class="fpair">${row('Function', 'Effect', `<div class="join" role="group" aria-label="Effect">${OPT.Function.map(v => opt('Function', v, pic(v) + M.cap(v))).join('')}</div>`)}${row('Techniques', 'How to cook it', `<select id="ftech" aria-label="Cooking method"><option value="">Any method</option>${OPT.Techniques.map(t => `<option value="${t}">${Kit.TECH[t][0]}</option>`).join('')}</select>`)}</div>
  <div class="act"><button class="main done" data-x></button></div>`, s => {
    paint(s); s.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filt[b.dataset.f] = filt[b.dataset.f] === b.dataset.v ? '' : b.dataset.v; paint(s); } if (e.target.closest('[data-clear]')) { filt = {}; paint(s); } }; $('#ftech', s).onchange = e => { filt.Techniques = e.target.value; paint(s); };
  }, () => { $('#sheet').onclick = null; if (here !== 'find') return; if (active().length && query) { query = ''; $('#q').value = ''; } findOut(); });
}
const matches = () => { const A = active(); return M.ents.filter(e => e.charts.length && A.every(([k, v]) => e.has[k]?.has(v))); };
const entRow = w => `<li><a href="#${w.e.slug}">${esc(M.cap(w.label))}</a></li>`, asW = e => ({ e, label: e.label, lvl: 0 });
/* what has this season and at most one other */
const peak = s => M.ents.filter(e => e.charts.length && isFood(e) && !barred(e) && e.has.Season?.has(s) && e.has.Season.size === 1).sort((a, b) => b.in.size - a.in.size);
const seasonTiles = () => `<div class="seasons">${OPT.Season.map(s => `<button data-s="${s}" style="--c:${PIC[s][1]}"${s === seasonNow() ? ' class="now1"' : ''}>${pic(s)}${M.cap(s)}</button>`).join('')}</div>`;
function findOut() {
  const A = active(), out = $('#out'); if (!out || here !== 'find') return; $('#fbtn').innerHTML = `<svg viewBox="0 0 24 24" class="fi"><path d="M3 7h11M18 7h3M3 17h3M10 17h11M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/></svg>${A.length ? `<em>${A.length}</em>` : 'Filter'}`;
  $('#fnow').innerHTML = A.map(([k, v]) => `<button data-off="${k}">${k === 'Techniques' ? Kit.TECH[v][0] : esc(v)} ×</button>`).join(''); $$('[data-off]').forEach(b => b.onclick = () => { filt[b.dataset.off] = ''; findOut(); });
  if (searchOut(out, A)) return;
  if (A.length) {
    const L = matches(), s = A.length === 1 && filt.Season, top = s ? peak(s) : [];
    out.innerHTML = `${top.length ? `<h2>At its best only in ${s}</h2><div class="chips">${top.map(e => tag(e)).join('')}</div><h2>Also good in ${s}</h2><p class="cap">The book names a season for ${M.ents.filter(e => e.charts.length && e.has.Season?.size).length} ingredients. The others are not out of season, only not marked.</p>` : `<p class="lead">${count(L.length, 'ingredient fits', 'ingredients fit')}.</p>`}${folds(L.filter(e => !top.includes(e)).map(asW), entRow, L.length < 26)}`; return;
  }
  const mine = Notes.live('marks').filter(m => m.star).map(m => M.bySlug.get(m.id)).filter(e => e?.out), rec = recent.map(s => M.bySlug.get(s)).filter(e => e && !mine.includes(e)), n = {}; M.ents.forEach(e => { if (e.charts.length) n[e.group] = (n[e.group] || 0) + 1; });
  out.innerHTML = `${mine.length ? `<h2>Favourites</h2><div class="strip">${mine.map(e => tag(e)).join('')}</div>` : ''}${rec.length ? `<h2>Looked at lately</h2><div class="strip">${rec.map(e => tag(e)).join('')}</div>` : ''}
  <h2>By family</h2><div class="tiles">${Fam.order.map(g => `<a href="#f-${g}" style="--c:var(--g-${g})">${icon(g)}<b>${gname(g)}</b><small>${n[g]}</small></a>`).join('')}</div>
  <h2>By season</h2>${seasonTiles()}<div class="links"><a href="#dishes">Dishes in the book<small>${M.menu.length} from chefs’ menus</small>${chev}</a><a href="#az">Every ingredient, A to Z${chev}</a><a href="#book">Read the book${chev}</a></div>`;
  bindSeasons(out);
}
const bindSeasons = root => $$('[data-s]', root).forEach(b => b.onclick = () => { filt = { Season: b.dataset.s }; query = ''; if (here === 'find') { findOut(); scrollTo(0, 0); } else { go('find'); } });

/* ---------- dishes from the book: titles off chefs' menus ---------- */
let dishQ = '', dishN = 20, dishS = false;
const dishRow = d => `<li><button data-dish="${d.id}"><b>${esc(d.title)}</b><small>${esc(d.by)}</small></button></li>`;
const bindDishes = root => $$('[data-dish]', root).forEach(b => b.onclick = () => dishSheet(M.menu[+b.dataset.dish]));
/* by ingredient, in English or French, or by any word of the title or the chef */
function dishFind(q) {
  const s = q.trim().toLowerCase(); if (!s) return M.menu; const P = s.split(/\s*(?:,|\+|&| and | et )\s*/).filter(Boolean), E = P.map(p => brit(p) || M.find(K.norm(p)) || M.bySlug.get(French.slug(p) || ''));
  return M.menu.filter(d => P.every((p, i) => E[i] && d.ents.includes(E[i]) || (d.title + ' ' + d.by).toLowerCase().includes(p)));
}
/* something in it is at its best now, and nothing is out of season */
const inSeason = (d, s) => { const L = d.ents.filter(e => e.has.Season?.size && e.has.Season.size < 4); return L.some(e => e.has.Season.has(s) && e.has.Season.size < 3) && L.every(e => e.has.Season.has(s)); };
function dishesView() {
  app.innerHTML = `<div class="screen dishes">${bar()}<h1>Dishes in the book</h1><p class="fine">Titles from the menus of the chefs in the book, with what goes in them. The book gives no recipe for them.</p><div class="sbar low"><label><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg><input id="dq" type="search" placeholder="An ingredient or a chef" aria-label="Search dishes" autocomplete="off" value="${esc(dishQ)}"></label></div><div class="chips"><button id="dseason" aria-pressed="${dishS}">${pic(seasonNow())}Right for ${seasonNow()}</button></div><div id="dout"></div></div>`;
  const draw = () => {
    const L = dishFind(dishQ).filter(d => !dishS || inSeason(d, seasonNow())), out = $('#dout');
    out.innerHTML = `<p class="cap">${count(L.length, 'dish', 'dishes')}</p><ul class="menu">${L.slice(0, dishN).map(dishRow).join('')}</ul>${L.length > dishN ? '<button id="dm">Show more</button>' : L.length ? '' : '<p>No dish title fits. Try one ingredient at a time.</p>'}`;
    bindDishes(out); $('#dm')?.addEventListener('click', () => { dishN += 30; draw(); });
  };
  $('#dq').oninput = e => { dishQ = e.target.value; dishN = 20; draw(); }; $('#dseason').onclick = e => { dishS = !dishS; dishN = 20; e.currentTarget.setAttribute('aria-pressed', dishS); draw(); }; draw();
}
function dishSheet(d) {
  seen('dish', 'dishes', d.title, d.id);
  openSheet(`<p class="fam-of">A dish in the book</p><h2 class="serif">${esc(d.title)}</h2><p>${esc(d.by)} <small><a href="#b-${d.i}">page ${d.p}</a></small></p>${d.ents.length ? `<h3>What its name tells</h3><div class="chips">${d.ents.map(e => tag(e)).join('')}</div>` : ''}
  <div class="act"><button class="main" data-mine>Start my version</button>${d.ents.length ? '<button data-pot>Put in the pot</button>' : ''}</div>`, s => {
    $('[data-mine]', s).onclick = () => { closeSheet(); newRec({ title: M.cap(d.title), src: 'After ' + d.by, items: d.ents.map(e => ({ s: e.slug, t: e.label, q: '' })) }); };
    $('[data-pot]', s)?.addEventListener('click', () => { closeSheet(); setPicks([...new Set([...picks, ...d.ents])], ''); go('combine'); });
  });
}

function familyView(g) {
  const L = M.ents.filter(e => e.group === g), C = L.filter(e => e.charts.length), T = L.filter(e => !e.charts.length).sort((a, b) => b.in.size - a.in.size), S = shelf(C.map(asW)); seen('family', 'f-' + g, gname(g), g);
  app.innerHTML = `<div class="screen fam" style="--c:var(--g-${g})">${bar()}<h1>${icon(g)}${gname(g)}</h1>${S.length > 2 ? `<div class="shelfs">${S.map(([s, W], i) => `<button data-to="${i}">${Fam.subName(s)} <small>${W.length}</small></button>`).join('')}</div>` : ''}
  ${S.map(([s, W], i) => `<h3 id="sh-${i}">${Fam.subName(s)}</h3><ul class="rows two">${W.sort((a, b) => a.label.localeCompare(b.label)).map(entRow).join('')}</ul>`).join('')}
  ${T.length ? `<details class="plain"><summary>Smaller mentions <small>${T.length}, named in other charts only</small></summary>${shelf(T.map(asW)).map(([s, W]) => `<h4>${Fam.subName(s)}</h4><ul class="rows two">${W.map(entRow).join('')}</ul>`).join('')}</details>` : ''}</div>`;
  $$('[data-to]').forEach(b => b.onclick = () => $('#sh-' + b.dataset.to).scrollIntoView({ behavior: smooth() }));
}
function azView() {
  const L = K.charts.map(c => ({ s: M.ofChartSlug[c.id], n: c.name, note: c.ref ? c.note : '' })), by = {}; L.forEach(x => (by[x.n[0]] ||= []).push(x)); const A = Object.keys(by).sort();
  app.innerHTML = `<div class="screen az">${bar()}<h1>A to Z</h1><p class="fine">Chart names as the PDF prints them.</p><nav class="letters" aria-label="Letters">${A.map(a => `<button data-l="${a}">${a}</button>`).join('')}</nav>${A.map(a => `<h2 id="l-${a}">${a}</h2><ul class="rows">${by[a].map(x => `<li><a href="#${x.s}">${esc(x.n)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</a></li>`).join('')}</ul>`).join('')}</div>`;
  $$('[data-l]').forEach(b => b.onclick = () => document.getElementById('l-' + b.dataset.l).scrollIntoView());
}

/* ---------- one ingredient ---------- */
const GAUGE = { Season: OPT.Season, Weight: Model.ORD.Weight, Volume: Model.ORD.Volume };
const wordsOf = e => e.words.length ? e.words : [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], back: 1 }));
/* what to show first: the strongest, with no family taking over */
function best(W, n, cap = 4) { const c = {}, S = ranked(W), out = []; for (const w of S) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
/* the same, for a cook who already knows about salt and oil: foods only, without the unwanted ones. An everyday basic stays when the match is great */
const isStaple = e => e.group === 'oil' || e.slug === 't-butter' || /\b(salt|salts|sugar)$|^salt|^(black |white )?pepper$|^pepper, /i.test(e.label), isVague = e => /\bdishes$|^(meats?|sauces?|fish|cheese|vegetables|poultry)$/i.test(e.label);
const worth = (W, great = 3) => { const F = W.filter(w => isFood(w.e) && !barred(w.e)), L = F.filter(w => !isStaple(w.e) && !isVague(w.e) && (!isBasic(w.e) || w.lvl >= great)); return L.length > 2 ? L : F; };
let state = {}; const states = new Map(); // one per ingredient, so going back finds the same tab and family
function photosFor(c) {
  const f = K.blocks[c.from], n = K.blocks[c.to + 1], l = K.blocks[c.to], o = []; for (let p = c.p; p <= l.pEnd; p++) K.pages[p - 1].g.forEach(g => { if (g[2] > 40 && (p > f.p || g[1] < f.y) && (!n || p < n.p || g[1] > n.y)) o.push([p, g]); }); return o;
}
/* the wheel in two steps: every family first, then one family opened. st holds {focus, sub} */
const ranked = L => L.slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.lvl - a.lvl || b.e.in.size - a.e.in.size);
function wheelPane(p, W, st, o) {
  const counts = {}; W.forEach(w => counts[w.e.group] = (counts[w.e.group] || 0) + 1); const F = counts[st.focus] ? st.focus : null, go = (g, s = null) => { st.focus = g; st.sub = s; wheelPane(p, W, st, o); if (document.activeElement === document.body) $(g ? '.hub' : '.slice[role]', p)?.focus({ preventScroll: true }); o.moved?.(); };
  const row = w => `<li${o.onAdd ? ' class="plus"' : ''}><button data-w="${w.e.id}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(M.cap(w.label))}${w.sub ? `<small>${w.sub}</small>` : ''}</span></span>${w.bars ? bars(w.bars, w.bars.length > 8) : stars(w.lvl)}</button>${o.onAdd ? `<button data-plus="${w.e.id}" aria-label="Add ${esc(w.label)}">+</button>` : ''}</li>`;
  const bind = () => { $$('[data-w]', p).forEach(b => b.onclick = () => o.onWord(W.find(w => w.e.id === +b.dataset.w))); $$('[data-plus]', p).forEach(b => b.onclick = () => o.onAdd(M.ents[+b.dataset.plus])); };
  if (W.length <= 12) { redraw = null; p.innerHTML = `<ul class="rows wide">${ranked(W).map(row).join('')}</ul>${o.key || key()}`; return bind(); } // too few for a wheel
  if (!F) {
    const T = o.bestTitle ? best(worth(W), 8, 2) : [], g = Object.keys(counts).length;
    p.innerHTML = `<div class="stage"></div><p class="cap mid">${g < Fam.order.length ? 'Tap a family to open it. Grey ones have nothing here.' : 'Tap a family to open it.'}</p>${T.length ? `<h2>${o.bestTitle}</h2><ul class="rows">${T.map(row).join('')}</ul>` : ''}${o.key || key()}`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.ring(b, { title: o.title, hub: o.hub, counts, onGroup: g => go(g) }); };
  } else {
    const A = ranked(W.filter(w => w.e.group === F)), S = shelf(A), sub = S.some(s => s[0] === st.sub) ? st.sub : null, L = sub ? A.filter(w => w.e.sub === sub) : A, cap = phone() ? 12 : 16, show = L.slice(0, cap), rest = L.slice(cap), c = `--c:var(--g-${F})`;
    p.innerHTML = `<div class="shelfs" style="${c}"><button data-all>‹ All families</button>${S.length > 1 ? `<button data-s="" aria-pressed="${!sub}">Everything <small>${A.length}</small></button>${S.map(([s, X]) => `<button data-s="${s}" aria-pressed="${s === sub}">${Fam.subName(s)} <small>${X.length}</small></button>`).join('')}` : ''}</div>
    <div class="stage"></div><p class="cap mid">${show.length > 1 ? 'Best at the top, then clockwise. ' : ''}${show.length > 1 ? 'A thicker line is a stronger match.' : ''}</p>${rest.length ? `<h3>${rest.length} more in ${sub ? Fam.subName(sub).toLowerCase() : gname(F).toLowerCase()}</h3><ul class="rows wide">${rest.map(row).join('')}</ul>` : ''}${o.key || key()}`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.open(b, { title: `${gname(F)}: ${o.title}`, group: F, words: show.map(w => ({ id: w.e.id, label: w.label, lvl: w.lvl || 1, bars: w.bars })), onWord: id => o.onWord(W.find(w => w.e.id === id)), onBack: () => go(null) }); };
    $('[data-all]', p).onclick = () => go(null); $$('[data-s]', p).forEach(b => b.onclick = () => go(F, b.dataset.s || null)); $('.shelfs [aria-pressed=true]', p)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  redraw(); bind();
}

function wordSheet(e, w) {
  const x = w.e, r = M.rate(e, x), own = w.lines.length ? w.lines : r.a ? r.a.lines : [], S = [...new Set(own)], rev = (r.b ? r.b.lines : []).filter(i => !S.includes(i)), both = picks.includes(e) && picks.includes(x);
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}, ${Fam.subName(x.sub).toLowerCase()}</p><h2>${esc(M.cap(w.label))}</h2>
  ${r.bad ? `<div class="warn"><b>The book says avoid</b>${r.bad.map(line).join('')}</div>` : ''}
  ${w.lvl ? grade(w.lvl) : ''}
  ${S.length ? `<h3>In the ${esc(e.label)} chart</h3>${S.map(line).join('')}` : ''}${rev.length ? `<h3>In the ${esc(x.label)} chart ${stars(r.b.lvl)}</h3>${rev.map(line).join('')}` : ''}
  <div class="act"><button class="main" data-both>${both ? 'Both are in the pot. Open it' : `Put both in the pot`}</button><a class="btn" href="#${x.slug}">Open ${esc(x.label)}</a></div>`, s => { $('[data-both]', s).onclick = () => { closeSheet(); if (both) { go('combine'); return; } setPicks([...new Set([...picks, e, x])], ''); toast(picks.length > 2 ? `${count(picks.length, 'ingredient')} in the pot.` : `${M.cap(e.label)} and ${x.label} are in the pot.`, ['#combine', 'Open']); potButton(); }; });
}
const potButton = () => { const b = $('#addp'); if (b && state.e) b.textContent = picks.includes(state.e) ? 'In the pot ✓' : 'Add to pot'; };
/* everything the book prints against pairing something with e */
function avoidSheet(e, avoid, bad) {
  openSheet(`<h2>Not with ${esc(e.label)}</h2>${avoid.length ? `<h3>In its own chart</h3>${avoid.map(line).join('')}` : ''}${bad.map(([id, r]) => `<h3>In the ${esc(M.ents[id].label)} chart</h3>${r.lines.map(line).join('')}`).join('')}<div class="act"><button class="main" data-x>Close</button></div>`);
}
function entView(e, back) {
  const kept = states.get(e.slug); if (!kept || !back) { state = { e, tab: kept?.tab || null, focus: null, view: kept?.view || 'strong', aff: null, sub: null }; states.set(e.slug, state); } else state = kept;
  recent = [e.slug, ...recent.filter(s => s !== e.slug)].slice(0, 12); store.set('recent', recent); seen('food', e.slug, M.cap(e.label), e.group);
  const B = K.blocks, C = e.charts, W = wordsOf(e), pairs = C.flatMap(c => c.pairs), avoid = C.flatMap(c => c.avoid), aff = C.flatMap(c => c.aff), prose = C.flatMap(c => B.slice(c.from, c.to + 1).filter(b => ['prose', 'by', 'side'].includes(b.role))), dish = M.menu.filter(d => d.ents.includes(e)), loose = C.flatMap(c => c.dishes).filter(i => !M.menu.some(d => d.i === i));
  const notes = C.flatMap(c => c.notes), had = new Set(), fields = C.flatMap(c => c.fields).filter(f => { const k = f.k + f.v; if (had.has(k)) return false; had.add(k); return true; }), G = fields.filter(f => GAUGE[f.k]), rest = fields.filter(f => !GAUGE[f.k]), ph = C.flatMap(photosFor), also = [...new Set(C.flatMap(c => c.targets).map(t => M.ofChart[t]).filter(x => x && x !== e))], m = starOf(e), bad = [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i)));
  const tabs = [W.length && ['wheel', W.length > 12 ? 'Wheel' : 'Goes with'], W.length > 12 && ['list', 'List'], aff.length && ['aff', 'Groups', aff.length], dish.length + loose.length && ['menu', 'Dishes', dish.length + loose.length], prose.length && ['chefs', 'Chefs']].filter(Boolean); if (!tabs.some(t => t[0] === state.tab)) state.tab = tabs[0]?.[0];
  const val = f => rich({ runs: tail(B[f.b].runs, f.k.length) }), top = W.length > 12 ? best(worth(W), 8, 3) : [], not = [...e.bad.keys()].map(id => M.ents[id].label), facts = G.map(f => esc(f.v.toLowerCase())).join(' · ');
  const tech = rest.filter(f => /^Tech/.test(f.k)), others = rest.filter(f => !/^Tech/.test(f.k));
  app.innerHTML = `<article class="screen ent" style="--c:var(--g-${e.group})">${bar(`<button id="star" aria-pressed="${!!m.star}" aria-label="Favourite ${esc(e.label)}">${HEART}</button><button id="addp" class="main"></button>`)}
  <div class="title"><div><p class="fam-of">${icon(e.group)}<a href="#f-${e.group}">${gname(e.group)}</a></p><h1>${esc(M.cap(e.label))}</h1>${facts ? `<p class="facts1">${facts}</p>` : ''}${C.map(c => c.note && !/^\(see also/i.test(c.note) ? `<p class="note">${esc(c.note)}</p>` : '').join('')}</div>${ph.length ? figure(ph[0], 'hero') : ''}</div>
  ${also.length ? `<div class="strip">${also.map(x => tag(x)).join('')}</div>` : ''}
  ${top.length ? `<h2>Best with ${esc(e.label)}</h2><div class="chips best">${top.map(w => `<button class="tag" data-best="${w.e.id}" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(w.label)}</span>${stars(w.lvl)}</button>`).join('')}</div>` : ''}
  ${avoid.length || bad.length ? `<button class="warn one" id="avoid"><b>${not.length ? `Not with ${esc(nameMany(not))}` : 'The book has a warning'}</b>${chev}</button>` : ''}
  ${tabs.length ? `<section>${tabs.length > 1 ? `<div class="tabs">${seg('tab', tabs, state.tab)}</div>` : W.length ? `<h2>Goes with ${esc(e.label)}</h2>` : ''}<div id="pane"></div></section>` : ''}
  <section class="mine about"><h2>About ${esc(e.label)}</h2>
  ${G.length ? `<div class="gauges">${G.map(f => `<div><b>${f.k}</b><span class="g${GAUGE[f.k].length}" aria-hidden="true">${GAUGE[f.k].map(o => `<i class="${Model.ORD[f.k] && [...e.has[f.k]].includes(o) ? 'on' : ''}"></i>`).join('')}</span><small>${val(f)}</small></div>`).join('')}</div>` : ''}
  ${others.length ? `<dl>${others.map(f => `<div><dt>${esc(f.k)}</dt><dd>${val(f)}</dd></div>`).join('')}</dl>` : ''}
  ${notes.map(i => `<p class="bnote">${rich(B[i])}</p>`).join('')}
  ${kitPart(e, tech.map(val).join('; '))}
  ${C.map(c => `<p class="fine">${C.length > 1 || e.label.toLowerCase() !== c.name.toLowerCase() ? `Printed as ${esc(c.name)}, ` : 'Its chart: '}<a href="#b-${c.from}">page ${c.p}</a></p>`).join('') || `<p class="fine">No chart of its own. Built from the ${count(e.in.size, 'chart')} that ${e.in.size === 1 ? 'lists' : 'list'} it.</p>`}</section>
  <section class="mine">${isFood(e) ? `<h2>In my recipes</h2><div id="inrec"></div><div class="act"><button id="torec">Use in a recipe</button><button id="tolist">Add to shopping list</button></div>` : ''}<details class="plain"${m.note ? ' open' : ''}><summary>My note <small>${m.note ? '' : 'Add one'}</small></summary><textarea id="mynote" rows="3" aria-label="My note on ${esc(e.label)}" placeholder="Where to buy it, how it behaved">${esc(m.note || '')}</textarea><p class="fine savest">${saveText()}</p></details>
  ${isFood(e) ? `<label class="switch"><input type="checkbox" id="nosug"${m.no ? ' checked' : ''}><span><b>Never suggest ${esc(e.label)}</b><small>For allergies and dislikes. It stays in the book’s own lists.</small></span></label>` : ''}</section></article>`;
  const mark = o => Notes.patch('marks', e.slug, o); potButton();
  $('#star').onclick = () => { const v = !starOf(e).star; mark({ star: v }); $('#star').setAttribute('aria-pressed', v); };
  $('#nosug')?.addEventListener('change', x => mark({ no: x.target.checked })); $('#mynote').addEventListener('input', x => mark({ note: x.target.value }));
  mineOf(e); $('#torec')?.addEventListener('click', () => toRecipe(e)); $('#tolist')?.addEventListener('click', () => { addShop([{ s: e.slug, t: e.label, q: '' }]); toast(`${M.cap(e.label)} is on the list.`, ['#list', 'Open']); }); $$('.kit [data-tech]').forEach(b => b.onclick = () => techSheet(b.dataset.tech, null, e));
  $('#addp').onclick = () => { flipPick(e); potButton(); }; $('#avoid')?.addEventListener('click', () => avoidSheet(e, avoid, bad)); $$('[data-best]').forEach(b => b.onclick = () => wordSheet(e, W.find(w => w.e.id === +b.dataset.best)));
  $$('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); pane(); toPane(); });
  const toPane = () => { const t = $('#pane').getBoundingClientRect().top; if (t < 118 || t > innerHeight * .6) scrollBy(0, t - 126); };
  function pane() {
    const p = $('#pane'); if (!p) return; redraw = null;
    if (state.tab === 'wheel') wheelPane(p, W, state, { title: 'Pairings of ' + e.label, hub: [M.cap(e.label)], onWord: w => wordSheet(e, w), moved: toPane });
    else if (state.tab === 'list') {
      const row = w => `<li><button data-w="${w.e.id}">${esc(M.cap(w.label))}${stars(w.lvl)}</button></li>`, inn = [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], back: 1 }));
      const V = [['strong', 'Strongest'], ['family', 'By family'], pairs.length && ['print', 'As printed'], e.words.length && inn.length && ['listed', 'Named by', inn.length]].filter(Boolean); let h = '';
      if (state.view === 'family') h = folds(W, row);
      else if (state.view === 'strong') h = [4, 3, 2, 1].map(l => [l, W.filter(w => w.lvl === l)]).filter(x => x[1].length).map(([l, X], i) => l === 1 && i ? `<details class="plain"><summary>${stars(l)} ${GRADE[l]} <small>${X.length}</small></summary>${folds(X, row)}</details>` : `<h3>${stars(l)} ${GRADE[l]} <small>${X.length}</small></h3>${X.length > 40 ? folds(X, row) : `<div class="chips">${byGroup(X).flatMap(g => g[1]).map(w => `<button class="tag" data-w="${w.e.id}" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}${esc(w.label)}</button>`).join('')}</div>`}`).join('');
      else if (state.view === 'print') h = C.filter(c => c.pairs.length).map(c => { const lab = B.slice(c.from, c.to + 1).filter(b => b.role === 'label' && !/^(Flavor Affinities|AVOID)$/i.test(b.text.trim())); let last = ''; return `${C.length > 1 ? `<h3>${esc(c.name)}, page ${c.p}</h3>` : ''}${lab.map(l => `<p class="fine">Includes the group “${esc(l.text.trim())}”.</p>`).join('')}<ul class="printed">${c.pairs.map(i => { const a = (K.norm(B[i].text)[0] || '').toUpperCase(), n = a !== last; last = a; return `<li${n ? ` data-a="${a}"` : ''}><button data-i="${i}">${rich(B[i])}</button></li>`; }).join('')}</ul>`; }).join('');
      else h = `<p class="cap">Other charts that name ${esc(e.label)}, with the strength they give it.</p>${folds(inn, row)}`;
      p.innerHTML = `<div class="views">${seg('view', V, state.view)}</div>${h}`;
      $$('[data-view]', p).forEach(b => b.onclick = () => { state.view = b.dataset.view; hold(pane); });
      $$('[data-w]', p).forEach(b => b.onclick = () => wordSheet(e, (state.view === 'listed' ? inn : W).find(w => w.e.id === +b.dataset.w)));
      $$('[data-i]', p).forEach(b => b.onclick = () => { const w = W.find(w => w.lines.includes(+b.dataset.i)); if (w) wordSheet(e, w); });
    } else if (state.tab === 'aff') {
      const A = M.aff.filter(a => a.e === e), n = new Map(); A.forEach(a => new Set(a.parts.map(x => x.e)).forEach(x => { if (x && x !== e) n.set(x, (n.get(x) || 0) + 1); })); const F = [...n].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 12), L = state.aff != null ? A.filter(a => a.parts.some(x => x.e && x.e.id === state.aff)) : A;
      p.innerHTML = `<p class="cap">Groups the book prints together.${F.length ? ' Narrow them by one partner.' : ''}</p>${F.length ? `<div class="strip">${F.map(([x, c]) => `<button class="tag" data-a="${x.id}" aria-pressed="${state.aff === x.id}" style="--c:var(--g-${x.group})">${icon(x.group)}${esc(x.label)} <small>${c}</small></button>`).join('')}</div>` : ''}<div id="acards"></div>`;
      $$('[data-a]', p).forEach(b => b.onclick = () => { state.aff = state.aff === +b.dataset.a ? null : +b.dataset.a; state.affs = 0; hold(pane); }); moreCards($('#acards'), L, null, state.affs || 8, n => { state.affs = n; });
    } else if (state.tab === 'menu') {
      p.innerHTML = `<p class="cap">From chefs’ menus in the book. Tap one to start your own version.</p><ul class="menu">${dish.slice(0, state.more ? 200 : 12).map(dishRow).join('')}</ul>${dish.length > 12 && !state.more ? `<button id="dmoreb">Show all ${dish.length}</button>` : ''}${loose.length ? `<ul class="dish">${loose.flatMap(i => dishes(B[i].runs)).map(r => `<li>${rich({ runs: r })}</li>`).join('')}</ul>` : ''}`;
      bindDishes(p); $('#dmoreb')?.addEventListener('click', () => { state.more = 1; pane(); });
    } else if (state.tab === 'chefs') {
      p.innerHTML = `<div class="chefs">${prose.map(b => b.role === 'side' ? `<h3>${rich(b)}</h3>` : `<p${b.role === 'by' ? ' class="by"' : ''}>${rich(b)}</p>`).join('')}</div>${ph.slice(1).map(x => figure(x)).join('')}`; paintPhotos(p);
    }
  }
  pane(); paintPhotos($('.title'));
}
const affCards = (L, n = 1e9) => `<ul class="cards">${L.slice(0, n).map((a, i) => `<li><p>${rich(K.blocks[a.i])}</p>${a.on ? `<div class="miss">${a.miss.map((x, j) => x.e ? `<button data-m="${i}|${j}">+ ${esc(x.t)}</button>` : `<span>${esc(x.t)}</span>`).join('') || '<span>You have it all</span>'}<small>${a.e ? `<a href="#${a.e.slug}">${esc(a.e.label)}</a>` : ''}</small></div>` : `<button data-use="${i}">Combine these</button>`}</li>`).join('')}</ul>`;
/* cards a handful at a time, so that a long list is never dumped */
function moreCards(box, L, add, n, kept) { box.innerHTML = affCards(L, n) + (L.length > n ? `<button data-morec>Show ${Math.min(8, L.length - n)} more of ${L.length}</button>` : ''); bindCards(box, L, add); $('[data-morec]', box)?.addEventListener('click', () => { kept?.(n + 8); moreCards(box, L, add, n + 8, kept); }); }
function bindCards(root, L, add) {
  $$('[data-use]', root).forEach(b => b.onclick = () => { const E = [...new Set(L[+b.dataset.use].parts.map(x => x.e).filter(Boolean))]; const had = picks; setPicks(E, ''); go('combine'); if (had.some(x => !E.includes(x))) setTimeout(() => toast('This group replaced what was in the pot.', ['Undo', () => setPicks(had, '', false)]), 350); });
  $$('[data-m]', root).forEach(b => b.onclick = () => { const [i, j] = b.dataset.m.split('|'); const x = L[+i].miss[+j].e; if (add) return add(x); addPick(x); scrollTo({ top: 0, behavior: smooth() }); });
}
const refView = r => { app.innerHTML = `<div class="screen">${bar()}<h1>${esc(r.ref.name)}</h1><p class="note">${esc(r.ref.note)}</p><p class="fine">${pageLink(r.ref.p, r.ref.from)}</p><div class="chips">${r.targets.map(x => tag(x)).join('')}</div></div>`; };
