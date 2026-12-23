/* Combine: any number of ingredients in one pot, how they get on, and what else suits them. */
'use strict';
/* ---------- Combine ---------- */
let must = null, tier = null, cst = {}, cview = 'wheel', moreAff = false;
/* the box to add ingredients. many: it stays open, and a tap on an added name takes it out again */
function picker(title, done, free, many) {
  const got = [];
  openSheet(`<div class="ask"><h2>${title}</h2><input id="pq" type="text" placeholder="Type an ingredient" aria-label="Type an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"></div>${many ? '<div id="pa" class="chips"></div>' : ''}<ul class="res" id="pr"></ul>`, s => {
    const q = $('#pq', s), rec = recent.map(x => M.bySlug.get(x)).filter(e => e && (free || !picks.includes(e))).slice(0, 8).map(e => ({ e })), row = ({ e, as }) => `<li><button data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b><small>${as ? esc(as) + ', ' : ''}${Fam.subName(e.sub).toLowerCase()}</small></span></button></li>`;
    const show = () => { const several = many && findSeveral(q.value); $('#pr', s).innerHTML = (several ? `<li><button data-all style="--c:var(--cocoa)">${icon('dish')}<span><b>Add ${esc(listNames(several.map(e => e.label)))}</b></span></button></li>` : '') + (q.value.trim() ? findHits(q.value, 14, e => e.out && (free || !picks.includes(e))) : rec).map(row).join(''); s.all = several; if (many) $('#pa', s).innerHTML = got.map(g => `<button class="got" data-un="${g.id}">✓ ${esc(g.label)} <small>×</small></button>`).join(''); };
    const take = E => { if (!many) { closeSheet(); return done(E[0]); } E.forEach(x => { done(x); got.push(x); }); q.value = ''; show(); q.focus(); };
    show(); q.addEventListener('input', show); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#pr button', s)?.click(); } });
    $('#pr', s).onclick = e => { const b = e.target.closest('button'); if (b) take(b.dataset.all != null ? s.all : [M.ents[+b.dataset.e]]); };
    if (many) $('#pa', s).onclick = e => { const b = e.target.closest('[data-un]'); if (!b) return; const x = M.ents[+b.dataset.un]; got.splice(got.indexOf(x), 1); dropPick(x, 1); show(); q.focus(); }; q.focus();
  }, null, 'type');
}
const listNames = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const nameMany = (L, n = 3) => L.length > n + 1 ? listNames([...L.slice(0, n), `${L.length - n} more`]) : listNames(L);
/* one bar for each ingredient in the pot, in its order: taller is stronger, a dash is not in the book */
const bars = (lv, one) => Wheel.bars(lv, one), pc = (j, n) => n <= 8 ? `var(--p${j})` : 'var(--gold)';
/* the two charts of a pair can disagree, so each one's mark is shown instead of the better of the two */
const marks = (a, b, q) => q.a && q.b ? q.a.lvl === q.b.lvl ? stars(q.a.lvl) : `<span class="both"><small>${esc(a.label)} chart</small>${stars(q.a.lvl)}<small>${esc(b.label)} chart</small>${stars(q.b.lvl)}</span>` : `<span class="both"><small>only in the ${esc((q.a ? a : b).label)} chart</small>${stars((q.a || q.b).lvl)}</span>`;
/* who a suggestion leaves out, by name when that is short */
function suitText(lv, P) { const miss = P.filter((_, j) => !lv[j]), n = P.length; return n === 1 ? '' : !miss.length ? n === 2 ? 'Suits both' : `Suits all ${n}` : n > 3 && miss.length <= 2 || n === 3 && miss.length === 1 ? `Not with ${esc(listNames(miss.map(p => p.label)))}` : `Suits ${n - miss.length} of ${n}`; }
function comboSheet(r, P = picks, act = null) {
  const x = r.e, Q = P.map((p, j) => [p, j, M.rate(p, x)]), bad = Q.filter(q => q[2].bad), yes = Q.filter(q => !q[2].bad && q[2].lvl).sort((a, b) => b[2].s - a[2].s), none = Q.filter(q => !q[2].bad && !q[2].lvl), dot = j => `<i class="dot" style="--c:${pc(j, P.length)}"></i>`;
  const lines = q => [...new Set([...(q.bad || []), ...(q.a ? q.a.lines : []), ...(q.b ? q.b.lines : [])])].map(line).join('');
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}, ${Fam.subName(x.sub).toLowerCase()}</p><h2>${esc(M.cap(x.label))}</h2>
  ${P.length > 1 ? `<p class="mark">${bars(r.lv, P.length > 8)} <b>Suits ${yes.length} of your ${P.length}</b></p>` : ''}
  ${bad.length ? `<div class="warn"><b>The book advises against it with</b>${bad.map(([p, , q]) => `<p><b>${esc(M.cap(p.label))}</b></p>${lines(q)}`).join('')}</div>` : ''}
  ${none.length ? `<div class="gaps"><b>Not in the book with</b><p>${none.map(([p, j]) => `${dot(j)}${esc(p.label)}`).join(', ')}</p></div>` : ''}
  ${yes.length ? `${P.length > 1 ? '<h3>Goes with</h3>' : ''}${yes.map(([p, j, q]) => `<div class="pairrow"><div class="prh"><span>${dot(j)}<b>${esc(M.cap(p.label))}</b></span>${marks(p, x, q)}</div>${lines(q)}</div>`).join('')}` : ''}
  <div class="act"><button class="main" data-plus>${act ? act[0] : 'Add to the pot'}</button><a class="btn" href="#${x.slug}">Open ${esc(x.label)}</a></div>`, s => { $('[data-plus]', s).onclick = () => { closeSheet(); if (act) return act[1](x); addPick(x); scrollTo({ top: 0, behavior: 'smooth' }); }; });
}
function pairSheet(a, b) { const q = M.rate(a, b), part = (e, r) => r ? `<h3>In the ${esc(e.label)} chart</h3><p class="mark">${stars(r.lvl)} <b>${GRADE[r.lvl]}</b></p>${r.lines.map(line).join('')}` : ''; openSheet(`<h2>${esc(M.cap(a.label))} and ${esc(b.label)}</h2>${q.bad ? `<div class="warn"><b>The book advises against it</b>${q.bad.map(line).join('')}</div>` : ''}${q.lvl || q.bad ? '' : '<p>Neither chart lists the other. That is not a warning: the book just does not mention them together.</p>'}${part(a, q.a)}${part(b, q.b)}<div class="act"><a class="btn" href="#${a.slug}">Open ${esc(a.label)}</a><a class="btn" href="#${b.slug}">Open ${esc(b.label)}</a></div>`); }
/* how the ingredients of a list get on: warnings, pairs the book never mentions (gathered under the fewest names), and pairs it does */
function getOn(E) {
  const bad = [], none = [], yes = []; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const q = M.rate(E[i], E[j]); (q.bad ? bad : q.lvl ? yes : none).push([E[i], E[j], q]); }
  yes.sort((a, b) => b[2].s - a[2].s); const gaps = []; let left_ = none.slice(); while (left_.length) { let top_ = null, most = 0; for (const e of E) { const c = left_.filter(p => p[0] === e || p[1] === e).length; if (c > most) { most = c; top_ = e; } } gaps.push([top_, left_.filter(p => p[0] === top_ || p[1] === top_).map(p => p[0] === top_ ? p[1] : p[0])]); left_ = left_.filter(p => p[0] !== top_ && p[1] !== top_); }
  return { bad, none, yes, gaps, all: bad.length + none.length + yes.length };
}
const clashes = L => L.length ? `<div class="warn"><b>The book advises against</b>${L.map(([a, b]) => `<p><button class="lnk" data-pair="${a.id}|${b.id}">${esc(M.cap(a.label))} with ${esc(b.label)}</button></p>`).join('')}</div>` : '';
const gapBox = (G, n) => G.length ? `<div class="gaps"><b>Not together in the book</b><p class="fine">Not a warning. The book just never pairs them.</p>${G.map(([e, L]) => `<p class="gap1"><b>${esc(M.cap(e.label))}</b> ${n > 2 && L.length === n - 1 ? 'with any of the others' : `with ${L.map((x, i) => `<span class="nw"><button class="lnk" data-pair="${e.id}|${x.id}">${esc(x.label)}</button>${i < L.length - 1 ? ',' : ''}</span>`).join(' ')}`}</p>`).join('')}</div>` : '';
const bindPairs = root => $$('[data-pair]', root).forEach(b => b.onclick = () => pairSheet(...b.dataset.pair.split('|').map(i => M.ents[+i])));
/* a pot worth keeping: the last ten, so that one can be brought back */
function keepPot() {
  if (picks.length < 2) return; const S = picks.map(p => p.slug), same = L => L.length === S.length && L.every(s => S.includes(s));
  store.set('pots', [S, ...store.get('pots', []).filter(L => !same(L))].slice(0, 10)); seen('pot', 'combine', M.cap(nameMany(picks.map(p => p.label))), S.join());
}
const oldPots = () => store.get('pots', []).map(L => L.map(s => M.bySlug.get(s)).filter(e => e?.out)).filter(L => L.length > 1);
/* one sentence on how a pot gets on */
function verdict(G) {
  const n = picks.length, top = G.yes[0], pair = p => `${esc(p[0].label)} and ${esc(p[1].label)}`; if (G.bad.length) return '';
  return G.yes.length === G.all ? `${n === 2 ? 'They go' : n === 3 ? 'All three go' : `All ${n} go`} together.${n > 2 ? ` Strongest: ${pair(top)}.` : ''}` : G.yes.length ? `${G.yes.length} of ${G.all} pairs are in the book. Strongest: ${pair(top)}.` : 'The book pairs none of these.';
}
/* in words, for a few ingredients: "Great with duck, good with cherries" */
function withWords(r) {
  if (picks.length > 3) return suitText(r.lv, picks); const W = ['', 'fine', 'good', 'great', 'perfect'], by = {}; r.lv.forEach((v, j) => { const w = v ? W[Math.ceil(v - .5)] : 'not listed'; (by[w] ||= []).push(picks[j].label); });
  return M.cap(['perfect', 'great', 'good', 'fine', 'not listed'].filter(w => by[w]).map(w => by[w].length === picks.length && picks.length > 1 ? `${w} with ${picks.length === 2 ? 'both' : 'all three'}` : `${w} with ${esc(listNames(by[w]))}`).join(', '));
}
function combineView() {
  const n = picks.length, fresh = fused; fused = false; redraw = null; const more = () => picker('Add ingredients', e => addPick(e, 1), false, true);
  if (!n) {
    const start = recent.map(s => M.bySlug.get(s)).filter(e => e && isFood(e)).slice(0, 8), P = oldPots();
    app.innerHTML = `<div class="screen combine"><h1>Combine</h1><div class="pot empty">${icon('dish')}<p>Put in as many ingredients as you like. The book then shows how they get on, and what else suits them.</p><button class="main" id="add">Add ingredients</button></div>${start.length ? `<h2>Looked at lately</h2><div class="chips">${start.map(e => `<button class="tag" data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}${esc(e.label)}<em>+</em></button>`).join('')}</div>` : ''}${P.length ? `<h2>Earlier pots</h2><ul class="rows">${P.map((L, i) => `<li><button data-pot="${i}"><span>${esc(M.cap(listNames(L.map(e => e.label))))}</span>${chev}</button></li>`).join('')}</ul>` : ''}</div>`;
    $('#add').onclick = more; $$('[data-e]').forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.e])); $$('[data-pot]').forEach(b => b.onclick = () => setPicks(P[+b.dataset.pot], '')); return;
  }
  const R = M.combine(picks).filter(r => !barred(r.e)), ok = R.filter(r => !r.bad.length), warn = R.filter(r => r.bad.length), G = getOn(picks), aff = n > 1 ? M.trios(picks) : [];
  /* tabs from "all" downwards; the long tail shares one tab */
  let T = Array.from({ length: n }, (_, i) => n - i).map(k => [k, ok.filter(r => r.n === k).length]).filter(t => t[0] === n || t[1]); let few = 0; if (T.length > 4) { few = T[3][0]; T = [...T.slice(0, 3), ['few', T.slice(3).reduce((a, t) => a + t[1], 0)]]; }
  if (must && (must.size === n || !must.size)) must = null; if (tier == null || !T.some(t => t[0] === tier)) tier = (T.find(t => t[1]) || [n])[0];
  const L = must ? ok.filter(r => [...must].every(j => r.lv[j])) : ok.filter(r => tier === 'few' ? r.n <= few : r.n === tier), asWord = r => ({ e: r.e, label: r.e.label, r, rank: r.n * 1e4 + r.sum * 10 + r.min, lvl: Math.max(1, Math.round(r.sum / r.n)), bars: n > 1 ? r.lv : null, sub: n > 1 && r.n < n ? suitText(r.lv, picks) : '', lines: [] }), W = L.map(asWord);
  const one = L.length === 1 ? 's' : '', say = must ? `suit${one} ${nameMany([...must].map(j => picks[j].label))}` : n === 1 ? `go${one && 'es'} with ${picks[0].label}` : tier === n ? `suit${one} all ${n}` : tier === 'few' ? `suit${one} ${few} or fewer` : `suit${one} ${tier} of your ${n}`;
  /* ideas first: foods that suit all or nearly all, the everyday basics kept to one line */
  const near = ok.filter(r => r.n >= Math.max(1, n - 1) && isFood(r.e)).map(asWord), new1 = best(near.filter(w => !isBasic(w.e)), 6, 2), base = ranked(near.filter(w => isBasic(w.e))).slice(0, 7), menu = n > 1 ? M.menu.map(d => [d, picks.filter(p => d.ents.includes(p)).length]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1] || a[0].ents.length - b[0].ents.length).map(x => x[0]) : [];
  const mine = n > 1 ? Notes.live('pages').map(p => [p, picks.filter(e => (p.items || []).some(i => i.s === e.slug)).length]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) : [];
  const yesRows = G.yes.map(([a, b, q]) => `<li><button data-pair="${a.id}|${b.id}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${marks(a, b, q)}</button></li>`).join(''), v = n > 1 ? verdict(G) : '';
  app.innerHTML = `<div class="screen combine"><header class="top flat"><h1>Combine</h1><span class="grow"></span><button id="save" class="main">Start a recipe</button></header>
  <div class="pot${fresh ? ' fresh' : ''}"><div class="in">${picks.map((p, j) => `<span class="pick" style="--c:${pc(j, n)}"><button data-in="${j}" aria-pressed="${!must || must.has(j)}"><i class="dot"></i>${esc(p.label)}</button><button data-rm="${j}" aria-label="Remove ${esc(p.label)}">×</button></span>`).join('')}<button id="add">+ Add</button></div>${n > 2 ? `<p class="fine">Tap a name to leave it out of the match.</p>` : n === 1 ? '<p class="fine">Add a second one, or tap an idea below.</p>' : ''}${n > 1 ? '<button class="lnk" id="empty">Empty the pot</button>' : ''}</div>
  ${v ? `<p class="lead">${v}</p>` : ''}${clashes(G.bad)}
  ${new1.length ? `<h2>Worth adding</h2><ul class="rows">${new1.map((w, i) => `<li class="plus"><button data-idea="${i}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(M.cap(w.label))}${n > 1 ? `<small>${withWords(w.r)}</small>` : ''}</span></span>${n > 1 ? '' : stars(w.lvl)}</button><button data-ideaplus="${w.e.id}" aria-label="Add ${esc(w.label)}">+</button></li>`).join('')}</ul>` : ''}
  ${base.length ? `<div class="basics"><b>Basics that fit</b> <div class="chips">${base.map(w => `<button class="tag" data-ideaplus="${w.e.id}" style="--c:var(--g-${w.e.group})">${esc(w.label)}<em>+</em></button>`).join('')}</div></div>` : ''}
  ${mine.length ? `<h2>Your recipes with these</h2>${recipeRows(mine)}` : ''}
  ${menu.length ? `<h2>Chefs who put these together</h2><ul class="menu">${menu.slice(0, 3).map(dishRow).join('')}</ul>` : ''}
  ${n > 1 ? `<h2>Pair by pair</h2>${G.yes.length ? n === 2 ? `<ul class="rows">${yesRows}</ul>` : `<details class="pd"><summary><span><b>${G.yes.length === G.all ? G.all === 3 ? 'All three pairs' : `All ${G.all} pairs` : `${G.yes.length} of ${G.all} pairs`}</b> are in the book</span></summary><ul class="rows">${yesRows}</ul></details>` : ''}${G.gaps.length > 3 ? `<details class="pd"><summary><span>The book says nothing about <b>${count(G.none.length, 'pair')}</b></span></summary>${gapBox(G.gaps, n)}</details>` : gapBox(G.gaps, n)}` : ''}
  <h2>Everything that fits</h2>${must ? `<div class="now"><button id="allin">Match all ${n} again</button></div>` : n > 1 ? seg('tier', T.map(([k, c]) => [k, k === n ? `All ${n}` : k === 'few' ? 'Fewer' : k === 1 ? 'Just 1' : `${k} of ${n}`, c]), tier) : ''}
  <div class="capline"><p class="cap"><b>${fmt(L.length)}</b> ${esc(say)}.</p>${W.length > 12 ? seg('cv', [['wheel', 'Wheel'], ['list', 'List']], cview) : ''}</div>
  <div id="cp"></div>
  ${warn.length ? `<details class="plain warned"><summary>Better left out <small>${warn.length}, the book advises against ${warn.length === 1 ? 'it' : 'them'}</small></summary>${warn.map(r => `<p class="print"><button class="lnk" data-bad="${r.e.id}">${esc(M.cap(r.e.label))}</button> with ${esc(listNames(r.bad.map(p => p.label)))}</p>`).join('')}</details>` : ''}
  ${aff.length ? `<h2>Groups that use ${n > 2 ? 'at least two' : 'both'}</h2><p class="cap">Printed together in the book. Tap a missing part to add it.</p><div id="affs">${affCards(aff, moreAff ? 1e9 : 6)}</div>${aff.length > 6 && !moreAff ? `<p><button id="more">Show all ${aff.length}</button></p>` : ''}` : ''}</div>`;
  $('#add').onclick = more; bindPairs(app); bindDishes(app); fillPics(app); const again = () => { const y = scrollY; combineView(); scrollTo(0, y); };
  $$('[data-idea]').forEach(b => b.onclick = () => comboSheet(new1[+b.dataset.idea].r)); $$('[data-ideaplus]').forEach(b => b.onclick = () => { addPick(M.ents[+b.dataset.ideaplus], 1); toast(`${M.cap(M.ents[+b.dataset.ideaplus].label)} is in the pot.`, ['Undo', () => dropPick(M.ents[+b.dataset.ideaplus], 1)]); });
  $$('[data-rm]').forEach(b => b.onclick = () => dropPick(picks[+b.dataset.rm])); $('#empty')?.addEventListener('click', () => { keepPot(); setPicks([], 'The pot is empty.'); });
  $$('.pot [data-in]').forEach(b => b.onclick = () => { if (n < 2) return; const s = must || new Set(picks.map((_, i) => i)), j = +b.dataset.in; if (s.has(j)) { if (s.size > 1) must = new Set([...s].filter(x => x !== j)); } else must = new Set([...s, j]); cst = {}; again(); });
  $('#allin')?.addEventListener('click', () => { must = null; cst = {}; again(); });
  $$('[data-tier]').forEach(b => b.onclick = () => { tier = b.dataset.tier === 'few' ? 'few' : +b.dataset.tier; cst = {}; again(); });
  $$('[data-cv]').forEach(b => b.onclick = () => { cview = b.dataset.cv; again(); });
  $$('[data-bad]').forEach(b => b.onclick = () => comboSheet(R.find(r => r.e.id === +b.dataset.bad)));
  $('#more')?.addEventListener('click', () => { moreAff = true; again(); moreAff = false; }); if (aff.length) bindCards($('#affs'), aff);
  $('#save').onclick = () => { // the same pot opens the recipe it already started
    const S = picks.map(p => p.slug), old = Notes.live('pages').find(p => !(p.steps || '').trim() && (p.items || []).length === S.length && p.items.every(i => S.includes(i.s))); if (old) { go(to('e', old.id)); return; }
    newRec({ title: M.cap(nameMany(picks.map(p => p.label))), items: picks.map(p => ({ s: p.slug, t: p.label, q: '' })) });
  };
  const toCap = () => { const t = $('.capline').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .4) scrollBy(0, t - 8); }, barKey = `<p class="legend one"><span>${bars(n > 8 ? [4, 2, 0, 3] : picks.map((_, j) => [4, 2, 3, 1][j % 4]), n > 8)}</span><span>Each bar is one of your ingredients, in the order of the pot. The taller it is, the stronger the match. A dash means the book does not pair them.</span></p>`;
  const pane = () => {
    const p = $('#cp'); if (!W.length) { p.innerHTML = '<p>Nothing in the book fits this match. Try a looser one.</p>'; return; }
    if (cview === 'list' && W.length > 12) { p.innerHTML = folds(W, w => `<li class="plus"><button data-w="${w.e.id}"><span>${esc(M.cap(w.label))}${w.sub ? `<small>${w.sub}</small>` : ''}</span>${w.bars ? bars(w.bars, n > 8) : stars(w.lvl)}</button><button data-q="${w.e.id}" aria-label="Add ${esc(w.label)}">+</button></li>`) + (n > 1 ? barKey : key()); $$('[data-w]', p).forEach(b => b.onclick = () => comboSheet(W.find(w => w.e.id === +b.dataset.w).r)); $$('[data-q]', p).forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.q])); return; }
    wheelPane(p, W, cst, { title: 'What suits ' + listNames(picks.map(x => x.label)), hub: n > 4 ? [String(n), 'ingredients'] : picks.map(x => M.cap(x.label)), key: n > 1 ? barKey : null, onWord: w => comboSheet(w.r), onAdd: e => addPick(e), moved: toCap }); if (fresh) $('.stage', p)?.classList.add('fuse');
  }; pane();
}
