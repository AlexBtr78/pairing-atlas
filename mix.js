/* Mix: any number of ingredients, how they get on, and what else goes with all of them. */
'use strict';
let cst = {};
/* the box to add ingredients. It stays open, and a tap on an added name takes it out again */
function picker() {
  const got = [];
  openSheet(`<div class="ask"><h2>Add to the mix</h2><input id="pq" type="text" placeholder="Type an ingredient" aria-label="Type an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"></div><div id="pa" class="chips"></div><ul class="res" id="pr"></ul>`, s => {
    const q = $('#pq', s), rec = recent.map(x => M.bySlug.get(x)).filter(e => e && !picks.includes(e)).slice(0, 8).map(e => ({ e })), row = ({ e, as }) => `<li><button data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b>${as ? `<small>${esc(as)}</small>` : ''}</span></button></li>`; let several;
    const show = () => { several = findSeveral(q.value); $('#pr', s).innerHTML = (several ? `<li><button data-all style="--c:var(--cocoa)">${icon('dish')}<span><b>Add ${esc(listNames(several.map(e => e.label)))}</b></span></button></li>` : '') + (q.value.trim() ? findHits(q.value, 14, e => e.out && !picks.includes(e)) : rec).map(row).join(''); $('#pa', s).innerHTML = got.map(g => `<button class="got" data-un="${g.id}">✓ ${esc(g.label)} <small>×</small></button>`).join(''); };
    show(); q.addEventListener('input', show); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#pr button', s)?.click(); } });
    $('#pr', s).onclick = e => { const b = e.target.closest('button'); if (!b) return; const E = b.dataset.all != null ? several : [M.ents[+b.dataset.e]]; got.push(...E.filter(x => !picks.includes(x))); setPicks([...new Set([...picks, ...E])], ''); q.value = ''; show(); q.focus(); };
    $('#pa', s).onclick = e => { const b = e.target.closest('[data-un]'); if (!b) return; const x = M.ents[+b.dataset.un]; got.splice(got.indexOf(x), 1); setPicks(picks.filter(p => p !== x), ''); show(); q.focus(); }; q.focus();
  }, null, 'type');
}
/* one bar for each ingredient, in its order: taller is stronger, a dash is not in the book */
const bars = lv => Wheel.bars(lv, lv.length > 8), pc = (j, n) => n <= 8 ? `var(--p${j})` : 'var(--gold)';
/* the two charts of a pair can disagree, so each one's mark is shown instead of the better of the two */
const marks = (a, b, q) => q.a && q.b ? q.a.lvl === q.b.lvl ? stars(q.a.lvl) : `<span class="both"><small>${esc(a.label)} chart</small>${stars(q.a.lvl)}<small>${esc(b.label)} chart</small>${stars(q.b.lvl)}</span>` : `<span class="both"><small>only in the ${esc((q.a ? a : b).label)} chart</small>${stars((q.a || q.b).lvl)}</span>`;
/* "Great with duck, good with cherries", or who is left out when there are more */
function withWords(lv) {
  const n = picks.length, miss = picks.filter((_, j) => !lv[j]); if (n > 3) return miss.length ? `Not listed with ${esc(nameMany(miss.map(p => p.label), 2))}` : `Suits all ${n}`; const W = ['not listed', 'fine', 'good', 'great', 'perfect'], by = {}; lv.forEach((v, j) => (by[W[Math.ceil(v - .5)]] ||= []).push(picks[j].label));
  return M.cap(W.slice(1).reverse().concat(W[0]).filter(w => by[w]).map(w => by[w].length === n ? `${w} with ${n === 2 ? 'both' : 'all three'}` : `${w} with ${esc(listNames(by[w]))}`).join(', '));
}
/* why one more ingredient fits, pair by pair */
function comboSheet(r) {
  const x = r.e, n = picks.length, Q = picks.map((p, j) => [p, j, M.rate(p, x)]), bad = Q.filter(q => q[2].bad), yes = Q.filter(q => !q[2].bad && q[2].lvl).sort((a, b) => b[2].s - a[2].s), none = Q.filter(q => !q[2].bad && !q[2].lvl), dot = j => `<i class="dot" style="--c:${pc(j, n)}"></i>`, lines = q => [...new Set([...(q.bad || []), ...(q.a ? q.a.lines : []), ...(q.b ? q.b.lines : [])])].map(line).join('');
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}</p><h2>${esc(M.cap(x.label))}</h2>
  ${bad.length ? `<div class="warn"><b>The book advises against it with</b>${bad.map(([p, , q]) => `<p><b>${esc(M.cap(p.label))}</b></p>${lines(q)}`).join('')}</div>` : ''}
  ${yes.map(([p, j, q]) => `<div class="pairrow"><div class="prh"><span>${dot(j)}<b>${esc(M.cap(p.label))}</b></span>${marks(p, x, q)}</div>${lines(q)}</div>`).join('')}
  ${none.length ? `<p class="fine">Not in the book with ${esc(listNames(none.map(q => q[0].label)))}.</p>` : ''}
  <div class="act"><button class="main" data-plus>Add to the mix</button><a class="btn" href="#${x.slug}">What goes with ${esc(x.label)}</a></div>`, s => { $('[data-plus]', s).onclick = () => { closeSheet(); addPick(x); }; });
}
function pairSheet(a, b) { const q = M.rate(a, b), part = (e, r) => r ? `<h3>In the ${esc(e.label)} chart ${stars(r.lvl)}</h3>${r.lines.map(line).join('')}` : ''; openSheet(`<h2>${esc(M.cap(a.label))} and ${esc(b.label)}</h2>${q.bad ? `<div class="warn"><b>The book advises against it</b>${q.bad.map(line).join('')}</div>` : ''}${q.lvl || q.bad ? '' : '<p>Neither chart lists the other. That is not a warning: the book just does not mention them together.</p>'}${part(a, q.a)}${part(b, q.b)}`); }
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
    app.innerHTML = `<div class="screen mix"><h1>Mix</h1><div class="pot empty">${icon('dish')}<p>Put in as many ingredients as you like. The book then shows how they get on, and what else goes with them.</p><button class="main" id="add">Add ingredients</button></div>${L.length ? `<div class="chips">${L.map(e => `<button class="tag" data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}${esc(e.label)}<em>+</em></button>`).join('')}</div>` : ''}</div>`;
    $('#add').onclick = picker; $$('[data-e]').forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.e])); return;
  }
  const R = M.combine(picks).filter(r => !barred(r.e)), ok = R.filter(r => !r.bad.length), warn = R.filter(r => r.bad.length), G = getOn(picks), aff = n > 1 ? M.trios(picks).filter(a => a.miss.length) : [];
  const asWord = r => ({ e: r.e, label: r.e.label, r, rank: r.n * 1e4 + r.sum * 10 + r.min, lvl: Math.max(1, Math.round(r.sum / r.n)), bars: n > 1 ? r.lv : null, sub: n > 1 ? withWords(r.lv) : '', lines: [] });
  /* what goes with all of them; with a big mix nothing may, so then the most of them */
  let m = n; while (m > 1 && !ok.some(r => r.n === m)) m--; const W = ok.filter(r => r.n === m).map(asWord), near = m > 2 ? ok.filter(r => r.n === m - 1).map(asWord) : [], top = G.yes[0], wheel = W.length > 12;
  const say = G.yes.length === G.all && G.all ? `${n === 2 ? 'They go' : `All ${n} go`} together${n > 2 ? `, best of all ${esc(top[0].label)} and ${esc(top[1].label)}` : ''}` : G.yes.length ? `${G.yes.length} of ${G.all} pairs are in the book` : '';
  app.innerHTML = `<div class="screen mix"><header class="top flat"><h1>Mix</h1><span class="grow"></span><button id="empty" class="quiet">Empty</button></header>
  <div class="pot${fresh ? ' fresh' : ''}"><div class="in">${picks.map((p, j) => `<span class="pick" style="--c:${pc(j, n)}"><a href="#${p.slug}"><i class="dot"></i>${esc(p.label)}</a><button data-rm="${j}" aria-label="Remove ${esc(p.label)}">×</button></span>`).join('')}<button id="add">+ Add</button></div></div>
  ${clashes(G.bad)}${gapBox(G.gaps, n)}${say ? `<details class="pd"><summary><b>${say}</b></summary><ul class="rows">${G.yes.map(([a, b, q]) => `<li><button data-pair="${a.id}|${b.id}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${marks(a, b, q)}</button></li>`).join('')}</ul></details>` : ''}
  <div class="fhead"><h2>${n === 1 ? `Goes with ${esc(picks[0].label)}` : m === n ? `Goes with ${n === 2 ? 'both' : `all ${n}`}` : m > 1 ? `Goes with ${m} of your ${n}` : 'Goes with one of them'}</h2>${wheel ? viewSeg('m') : ''}</div><div id="cp"></div>
  ${near.length ? `<details class="plain"><summary>Goes with all but one <small>${near.length}</small></summary><div id="near"></div></details>` : ''}
  ${aff.length ? `<details class="plain"><summary>Groups printed in the book <small>${aff.length}</small></summary><div id="affs"></div></details>` : ''}
  ${warn.length ? `<details class="plain warned"><summary>Better left out <small>${warn.length}</small></summary>${warn.map(r => `<p class="print"><button class="lnk" data-bad="${r.e.id}">${esc(M.cap(r.e.label))}</button> with ${esc(listNames(r.bad.map(p => p.label)))}</p>`).join('')}</details>` : ''}
  <div class="dock"><button class="main" id="tobox">Put it all in the sandbox</button></div></div>`;
  $('#add').onclick = picker; bindPairs(app); $('#empty').onclick = () => setPicks([], 'The mix is empty.'); $('#tobox').onclick = toBox;
  $$('[data-rm]').forEach(b => b.onclick = () => dropPick(picks[+b.dataset.rm])); $$('[data-bad]').forEach(b => b.onclick = () => comboSheet(R.find(r => r.e.id === +b.dataset.bad)));
  const o = { title: 'What goes with ' + listNames(picks.map(x => x.label)), hub: n > 4 ? [String(n), 'ingredients'] : picks.map(x => M.cap(x.label)), key: n > 1 ? 'One bar for each of your ingredients. Taller is a stronger match.' : '', onWord: w => comboSheet(w.r), onAdd: e => addPick(e), moved: () => { const t = $('#cp').getBoundingClientRect().top; if (t < 60 || t > innerHeight * .5) scrollBy(0, t - 60); } };
  const pane = () => {
    const p = $('#cp'); redraw = null; if (wheel && views.m === 'wheel') { wheelPane(p, W, cst, o); if (fresh) $('.stage', p)?.classList.add('fuse'); return; }
    const L = ranked(W), T = best(worth(W), 8, 2), draw = all => { p.innerHTML = all ? '<div></div>' : `<ul class="rows">${T.map(wordRow).join('')}</ul>${W.length > T.length ? `<button class="lnk" id="allw">Show all ${W.length}</button>` : ''}`; if (all) rowsIn(p.firstChild, [...T, ...L.filter(w => !T.includes(w))], 30); $('#allw')?.addEventListener('click', () => draw(1)); }; draw(); bindRows(p, W, o);
  };
  bindViews('m', pane); pane(); if (near.length) { rowsIn($('#near'), [...new Set([...best(worth(near), 8, 2), ...ranked(near)])]); bindRows($('#near'), near, o); } if (aff.length) moreCards($('#affs'), aff, 6);
}
