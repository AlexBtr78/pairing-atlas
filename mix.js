/* Mix: any number of ingredients, how they get on, and what else goes with all of them. */
'use strict';
let cst = {};
/* the box to add ingredients. It stays open, and a tap on an added name takes it out again */
function picker() {
  const got = [];
  openSheet(`<div class="ask"><h2>Add to the mix</h2><input id="pq" type="text" placeholder="Type an ingredient" aria-label="Type an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"></div><div id="pa" class="chips"></div><ul class="res" id="pr"></ul>`, s => {
    const q = $('#pq', s), rec = recent.map(x => M.bySlug.get(x)).filter(e => e && !picks.includes(e)).slice(0, 8).map(e => ({ e })), row = ({ e, as }) => `<li><button data-e="${e.id}">${bloom(e)}<span><b>${esc(M.cap(e.label))}</b>${as ? `<small>${esc(as)}</small>` : ''}</span></button></li>`; let several;
    const show = () => { several = findSeveral(q.value); $('#pr', s).innerHTML = (several ? `<li><button data-all><span class="balls">${several.map(e => ball(e.group)).join('')}</span><span><b>Add ${esc(listNames(several.map(e => e.label)))}</b></span></button></li>` : '') + (q.value.trim() ? findHits(q.value, 14, e => e.out && !picks.includes(e)) : rec).map(row).join(''); $('#pa', s).innerHTML = got.map(g => pill(g, `data-un="${g.id}"`)).join(''); };
    show(); q.addEventListener('input', show); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#pr button', s)?.click(); } });
    $('#pr', s).onclick = e => { const b = e.target.closest('button'); if (!b) return; const E = b.dataset.all != null ? several : [M.ents[+b.dataset.e]]; got.push(...E.filter(x => !picks.includes(x))); setPicks([...new Set([...picks, ...E])], ''); q.value = ''; show(); q.focus(); };
    $('#pa', s).onclick = e => { const b = e.target.closest('[data-un]'); if (!b) return; const x = M.ents[+b.dataset.un]; got.splice(got.indexOf(x), 1); setPicks(picks.filter(p => p !== x), ''); show(); q.focus(); }; q.focus();
  }, null, 'type');
}
/* a chosen ingredient, in the colour of its family. The whole pill is a link when it is not to be removed at a tap */
const pill = (e, act, link) => link ? `<span class="pick" style="--c:var(--g-${e.group})"><a href="#${e.slug}">${esc(e.label)}</a><button ${act} aria-label="Remove ${esc(e.label)}">${cross}</button></span>` : `<button class="pick" style="--c:var(--g-${e.group})" ${act} aria-label="Remove ${esc(e.label)}"><span>${esc(e.label)}</span>${cross}</button>`;
const cross = '<svg viewBox="0 0 24 24" class="ico x"><path d="M7 7l10 10M17 7L7 17"/></svg>';
/* the two charts of a pair can disagree, so each one's mark is shown instead of the better of the two */
const marks = (a, b, q) => q.a && q.b ? q.a.lvl === q.b.lvl ? strong(q.a.lvl) : `<span class="both"><small>${esc(a.label)} chart</small>${meter(q.a.lvl)}<small>${esc(b.label)} chart</small>${meter(q.b.lvl)}</span>` : `<span class="both"><small>only in the ${esc((q.a ? a : b).label)} chart</small>${meter((q.a || q.b).lvl)}</span>`;
/* "Great with duck, good with cherries", or who is left out when there are more */
function withWords(lv) {
  const n = picks.length, miss = picks.filter((_, j) => !lv[j]); if (n > 3) return miss.length ? `Not listed with ${esc(nameMany(miss.map(p => p.label), 2))}` : `Suits all ${n}`; const W = ['not listed', 'fine', 'good', 'great', 'perfect'], by = {}; lv.forEach((v, j) => (by[W[Math.ceil(v - .5)]] ||= []).push(picks[j].label));
  return M.cap(W.slice(1).reverse().concat(W[0]).filter(w => by[w]).map(w => by[w].length === n ? `${w} with ${n === 2 ? 'both' : 'all three'}` : `${w} with ${esc(listNames(by[w]))}`).join(', '));
}
/* why one more ingredient fits, pair by pair */
function comboSheet(r) {
  const x = r.e, Q = picks.map((p, j) => [p, j, M.rate(p, x)]), bad = Q.filter(q => q[2].bad), yes = Q.filter(q => !q[2].bad && q[2].lvl).sort((a, b) => b[2].s - a[2].s), none = Q.filter(q => !q[2].bad && !q[2].lvl), lines = q => [...new Set([...(q.bad || []), ...(q.a ? q.a.lines : []), ...(q.b ? q.b.lines : [])])].map(line).join('');
  openSheet(`<span class="balls">${ball(x.group)}</span><h2>${esc(M.cap(x.label))}</h2>
  ${bad.length ? `<div class="warn"><b>The book advises against it with</b>${bad.map(([p, , q]) => `<p><b>${esc(M.cap(p.label))}</b></p>${lines(q)}`).join('')}</div>` : ''}
  ${yes.map(([p, , q]) => `<div class="pairrow"><div class="prh"><b>With ${esc(p.label)}</b>${marks(p, x, q)}</div>${lines(q)}</div>`).join('')}
  ${none.length ? `<p class="fine">Not in the book with ${esc(listNames(none.map(q => q[0].label)))}.</p>` : ''}
  <div class="act"><button class="main" data-plus>Add to the mix</button><a class="btn" href="#${x.slug}">What goes with ${esc(x.label)}</a></div>`, s => { $('[data-plus]', s).onclick = () => { closeSheet(); addPick(x); }; });
}
function pairSheet(a, b) { const q = M.rate(a, b), part = (e, r) => r ? `<h3>In the ${esc(e.label)} chart ${meter(r.lvl)}</h3>${r.lines.map(line).join('')}` : ''; openSheet(`<span class="balls">${ball(a.group)}${ball(b.group)}</span><h2>${esc(M.cap(a.label))} and ${esc(b.label)}</h2>${q.bad ? `<div class="warn"><b>The book advises against it</b>${q.bad.map(line).join('')}</div>` : ''}${q.lvl || q.bad ? '' : '<p>Neither chart lists the other. That is not a warning: the book just does not mention them together.</p>'}${part(a, q.a)}${part(b, q.b)}`); }
/* how the ingredients of a list get on: warnings, pairs the book never mentions (gathered under the fewest names), and pairs it does */
function getOn(E) {
  const bad = [], none = [], yes = []; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const q = M.rate(E[i], E[j]); (q.bad ? bad : q.lvl ? yes : none).push([E[i], E[j], q]); }
  yes.sort((a, b) => b[2].s - a[2].s); const gaps = []; let rest = none.slice(); while (rest.length) { let who = null, most = 0; for (const e of E) { const c = rest.filter(p => p[0] === e || p[1] === e).length; if (c > most) { most = c; who = e; } } gaps.push([who, rest.filter(p => p[0] === who || p[1] === who).map(p => p[0] === who ? p[1] : p[0])]); rest = rest.filter(p => p[0] !== who && p[1] !== who); }
  return { bad, none, yes, gaps, all: bad.length + none.length + yes.length };
}
const clashes = L => L.length ? `<div class="warn"><b>The book advises against</b>${L.map(([a, b]) => `<p><button class="lnk" data-pair="${a.id}|${b.id}">${esc(M.cap(a.label))} with ${esc(b.label)}</button></p>`).join('')}</div>` : '';
const gapBox = (G, n) => G.length ? `<div class="gaps"><b>Never together in the book</b>${G.map(([e, L]) => `<p class="gap1"><b>${esc(M.cap(e.label))}</b> ${n > 2 && L.length === n - 1 ? 'with any of the others' : `with ${L.map((x, i) => `<span class="nw"><button class="lnk" data-pair="${e.id}|${x.id}">${esc(x.label)}</button>${i < L.length - 1 ? ',' : ''}</span>`).join(' ')}`}</p>`).join('')}<p class="fine">Not a warning, the book just does not pair them.</p></div>` : '';
const bindPairs = root => $$('[data-pair]', root).forEach(b => b.onclick = () => pairSheet(...b.dataset.pair.split('|').map(i => M.ents[+i])));
function mixView() {
  const n = picks.length, fresh = fused; fused = false; redraw = null;
  if (!n) {
    const L = recent.map(s => M.bySlug.get(s)).filter(e => e && isFood(e)).slice(0, 8);
    app.innerHTML = `<div class="screen mix"><h1>Mix</h1><p class="lead">Put in as many ingredients as you like. The book shows how they get on, and what else goes with them.</p><button class="main big1" id="add">Add ingredients</button>${L.length ? `<h2>Looked at lately</h2><div class="chips">${L.map(e => `<button class="tag" data-e="${e.id}">${ball(e.group)}${esc(e.label)}</button>`).join('')}</div>` : ''}</div>`;
    $('#add').onclick = picker; $$('[data-e]').forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.e])); return;
  }
  const R = M.combine(picks).filter(r => !barred(r.e)), ok = R.filter(r => !r.bad.length), warn = R.filter(r => r.bad.length), G = getOn(picks), aff = n > 1 ? M.trios(picks).filter(a => a.miss.length) : [];
  const asWord = r => ({ e: r.e, label: r.e.label, r, rank: r.n * 1e4 + r.sum * 10 + r.min, lvl: Math.max(1, Math.round(r.sum / r.n)), sub: n > 1 ? withWords(r.lv) : '', lines: [] });
  /* what goes with all of them; with a big mix nothing may, so then the most of them */
  let m = n; while (m > 1 && !ok.some(r => r.n === m)) m--; const W = ok.filter(r => r.n === m).map(asWord), near = m > 2 ? ok.filter(r => r.n === m - 1).map(asWord) : [], top = G.yes[0];
  const say = G.yes.length === G.all && G.all ? `${n === 2 ? 'They go' : `All ${n} go`} together${n > 2 ? `, best of all ${esc(top[0].label)} and ${esc(top[1].label)}` : ''}` : G.yes.length ? `${G.yes.length} of ${G.all} pairs are in the book` : '';
  const goes = n === 1 ? `Goes with ${picks[0].label}` : m === n ? `Goes with ${n === 2 ? 'both' : `all ${n}`}` : m > 1 ? `Goes with ${m} of your ${n}` : 'Goes with one of them';
  app.innerHTML = `<div class="screen mix"><header class="head"><h1>Mix</h1><button id="empty" class="quiet">Empty</button></header>
  <div class="picks${fresh ? ' fresh' : ''}">${picks.map((p, j) => pill(p, `data-rm="${j}"`, 1)).join('')}<button id="add" class="main">Add</button></div>
  <button id="tobox" class="card"><span class="balls">${picks.slice(0, 4).map(p => ball(p.group)).join('')}</span><b>Put it all in the sandbox</b>${chev}</button><div id="dishes"></div>
  ${clashes(G.bad)}${gapBox(G.gaps, n)}${say ? `<details class="pd"><summary><b>${say}</b></summary><ul class="pairs">${G.yes.map(([a, b, q]) => `<li><button data-pair="${a.id}|${b.id}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${marks(a, b, q)}</button></li>`).join('')}</ul></details>` : ''}
  <div id="cp"></div>
  ${near.length ? `<details class="plain"><summary>Goes with all but one <small>${near.length}</small></summary><div id="near"></div></details>` : ''}
  ${aff.length ? `<details class="plain"><summary>Groups printed in the book <small>${aff.length}</small></summary><div id="affs"></div></details>` : ''}
  ${warn.length ? `<details class="plain warned"><summary>Better left out <small>${warn.length}</small></summary>${warn.map(r => `<p class="print"><button class="lnk" data-bad="${r.e.id}">${esc(M.cap(r.e.label))}</button> with ${esc(listNames(r.bad.map(p => p.label)))}</p>`).join('')}</details>` : ''}</div>`;
  setTimeout(() => { const b = $('#dishes'), w = here === 'mix' && b && withMix(picks); if (w?.n) b.innerHTML = `<a class="card" href="#with-mix"><span><b>${w.of === 1 ? `Recipes with ${esc(picks.find(isFood).label)}` : w.n === w.of ? w.n === 2 ? 'Recipes with both' : `Recipes with all ${w.n}` : w.n > 1 ? `Recipes with ${w.n} of your ${w.of}` : 'Recipes with one of them'}</b><small>${count(w.L.length, 'recipe')}</small></span>${chev}</a>`; }, 60);
  $('#add').onclick = picker; bindPairs(app); $('#empty').onclick = () => setPicks([], 'The mix is empty.'); $('#tobox').onclick = toBox;
  $$('[data-rm]').forEach(b => b.onclick = () => dropPick(picks[+b.dataset.rm])); $$('[data-bad]').forEach(b => b.onclick = () => comboSheet(R.find(r => r.e.id === +b.dataset.bad)));
  const onWord = w => comboSheet(w.r), first = L => { const T = best(worth(L), 8, 2); return [...T, ...ranked(L).filter(w => !T.includes(w))]; };
  flowerPane($('#cp'), W, cst, { title: 'What goes with ' + listNames(picks.map(x => x.label)), name: goes, what: n === 1 ? 'matches' : m === n ? n === 2 ? 'suit both' : `suit all ${n}` : `suit ${m} of ${n}`, all: first, onWord, onAdd: addPick });
  if (near.length) { const p = $('#near'); rowsIn(p, first(near)); p.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-add]'); if (w) onWord(near.find(x => x.e.id === +w.dataset.w)); if (a) addPick(M.ents[+a.dataset.add]); }; } if (aff.length) moreCards($('#affs'), aff, 6);
}
