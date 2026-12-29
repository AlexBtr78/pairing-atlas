/* The heart of the app: what goes with what. One screen to look an ingredient up, and to put any number of them together. */
'use strict';
let query = '', cst = {};
function pairView() {
  const n = picks.length, fresh = fused; fused = false; redraw = null;
  app.innerHTML = `<div class="screen pair"><h1>What goes with</h1>
  ${n ? `<div class="picks${fresh ? ' fresh' : ''}">${picks.map((p, j) => pill(p, `data-rm="${j}"`, 1)).join('')}</div>` : ''}
  <label class="ask1"><input id="q" type="search" placeholder="${n ? 'and what else?' : 'basil, canard, miso'}" aria-label="${n ? 'Add an ingredient' : 'Search an ingredient'}" autocomplete="off" autocapitalize="off" enterkeyhint="${n ? 'done' : 'search'}" value="${esc(query)}"><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg></label><div id="out"></div></div>`;
  const q = $('#q'); let tm; q.addEventListener('input', () => { query = q.value; clearTimeout(tm); tm = setTimeout(pairOut, 90); });
  q.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(tm); pairOut(); const b = $('#several') || $('#out .res button'); if (b && query.trim()) b.click(); else q.blur(); });
  q.addEventListener('focus', () => { const y = q.getBoundingClientRect().top; if (n && phone() && y > 90) setTimeout(() => scrollBy({ top: q.getBoundingClientRect().top - 12, behavior: smooth() }), 60); });
  $$('[data-rm]').forEach(b => b.onclick = () => dropPick(picks[+b.dataset.rm])); pairOut();
}
/* a tap puts it with the others and shows at once what goes with them. The arrow opens its own page */
const hitRow = ({ e, as }) => `<li><button data-e="${e.id}">${bloom(e)}<span><b>${esc(M.cap(e.label))}</b><small>${picks.includes(e) ? 'Already chosen' : esc([as, gname(e.group)].filter(Boolean).join(' · '))}</small></span></button><a class="round flat" href="#${e.slug}" aria-label="About ${esc(e.label)}">${chev}</a></li>`;
const chosen = E => { query = ''; document.activeElement?.blur?.(); setPicks([...new Set([...picks, ...E])], ''); scrollTo(0, 0); };
function pairOut() {
  const out = $('#out'), s = query.trim(); if (!out) return; redraw = null;
  if (s.length > 1) {
    const L = findHits(s, 12), many = findSeveral(query) || (L.length ? null : findSeveral(query, 1));
    out.innerHTML = `${many ? `<button class="card" id="several"><span class="balls">${many.slice(0, 4).map(e => ball(e.group)).join('')}</span><span><b>${esc(M.cap(listNames(many.map(e => e.label))))}</b><small>All of them</small></span>${chev}</button>` : ''}${L.length ? `<ul class="res">${L.map(hitRow).join('')}</ul>` : many ? '' : `<p class="none">Nothing by that name yet.</p><button class="main" id="kbnew">Add “${esc(s.slice(0, 40))}” yourself</button>`}`;
    $('#several')?.addEventListener('click', () => chosen(many)); $('#kbnew')?.addEventListener('click', () => Know.edit('food', '', { name: s })); $$('[data-e]', out).forEach(b => b.onclick = () => chosen([M.ents[+b.dataset.e]])); return;
  }
  if (picks.length) return together(out); const rec = recent.map(s => M.bySlug.get(s)).filter(Boolean).slice(0, 10), counts = countsOf(M.ents.filter(e => e.charts.length || e.x).map(e => ({ e })));
  out.innerHTML = `<div class="stage"></div>${rec.length ? `<div class="lately">${rec.map(e => `<button data-e="${e.id}">${bloom(e)}<span>${esc(e.label)}</span></button>`).join('')}</div>` : ''}`; $$('[data-e]', out).forEach(b => b.onclick = () => chosen([M.ents[+b.dataset.e]]));
  redraw = () => Flower.big($('.stage', out), { title: 'Families of ingredients', counts, heart: () => ['Pick', 'a family'], onGroup: g => g && go('f-' + g) }); redraw();
}

/* a chosen ingredient, in the colour of its family. The whole pill is a link when it is not to be removed at a tap */
const pill = (e, act, link) => link ? `<span class="pick" style="--c:var(--g-${e.group})"><a href="#${e.slug}">${esc(e.label)}</a><button ${act} aria-label="Remove ${esc(e.label)}">${cross}</button></span>` : `<button class="pick" style="--c:var(--g-${e.group})" ${act} aria-label="Remove ${esc(e.label)}"><span>${esc(e.label)}</span>${cross}</button>`;
const cross = '<svg viewBox="0 0 24 24" class="ico x"><path d="M7 7l10 10M17 7L7 17"/></svg>';
/* the two charts of a pair can disagree, so each one's mark is shown instead of the better of the two */
const marks = (a, b, q) => q.ai ? `<span class="both">${aiTag(q.ai)}${meter(q.lvl)}</span>` : q.a && q.b ? q.a.lvl === q.b.lvl ? strong(q.a.lvl) : `<span class="both"><small>${esc(a.label)} chart</small>${meter(q.a.lvl)}<small>${esc(b.label)} chart</small>${meter(q.b.lvl)}</span>` : `<span class="both"><small>only in the ${esc((q.a ? a : b).label)} chart</small>${meter((q.a || q.b).lvl)}</span>`;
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
  ${yes.map(([p, , q]) => `<div class="pairrow"><div class="prh"><b>With ${esc(p.label)}</b>${marks(p, x, q)}</div>${q.ai ? `<p class="fine">${BY[q.ai]}</p>` : lines(q)}</div>`).join('')}
  ${none.length ? `<p class="fine">Nothing known about it with ${esc(listNames(none.map(q => q[0].label)))}.</p>` : ''}
  <div class="act"><button class="main" data-plus>Add it</button><a class="btn" href="#${x.slug}">About ${esc(x.label)}</a></div>`, s => { $('[data-plus]', s).onclick = () => { closeSheet(); addPick(x); }; });
}
function pairSheet(a, b) { const q = M.rate(a, b), part = (e, r) => r ? `<h3>In the ${esc(e.label)} chart ${meter(r.lvl)}</h3>${r.lines.map(line).join('')}` : ''; openSheet(`<span class="balls">${ball(a.group)}${ball(b.group)}</span><h2>${esc(M.cap(a.label))} and ${esc(b.label)}</h2>${q.bad ? `<div class="warn"><b>The book advises against it</b>${q.bad.map(line).join('')}</div>` : ''}${q.ai ? `<p>${BY[q.ai]}</p><p class="mark">${strong(q.lvl)}</p>` : ''}${q.lvl || q.bad ? '' : '<p>Neither chart lists the other. That is not a warning: the book just does not mention them together.</p>'}${part(a, q.a)}${part(b, q.b)}`); }
/* how the ingredients of a list get on: warnings, pairs the book never mentions (gathered under the fewest names), and pairs it does */
function getOn(E) {
  const bad = [], none = [], yes = []; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const q = M.rate(E[i], E[j]); (q.bad ? bad : q.lvl ? yes : none).push([E[i], E[j], q]); }
  yes.sort((a, b) => b[2].s - a[2].s); const gaps = []; let rest = none.slice(); while (rest.length) { let who = null, most = 0; for (const e of E) { const c = rest.filter(p => p[0] === e || p[1] === e).length; if (c > most) { most = c; who = e; } } gaps.push([who, rest.filter(p => p[0] === who || p[1] === who).map(p => p[0] === who ? p[1] : p[0])]); rest = rest.filter(p => p[0] !== who && p[1] !== who); }
  return { bad, none, yes, gaps, ai: yes.filter(p => p[2].ai).length, all: bad.length + none.length + yes.length };
}
/* "7 of 10 pairs are in the book, and 2 more are AI suggestions" */
const sayPairs = G => {
  if (!G.all) return ''; const own = G.yes.filter(q => q[2].ai === 'you').length, ai = G.ai - own, book = G.yes.length - G.ai, is = (n, one, many) => n ? `${n} ${n === 1 ? one : many}` : '';
  if (G.all === 1) return book ? 'The book pairs them' : own ? 'Your own pairing, not in the book' : ai ? 'An AI suggestion, not in the book' : ''; if (book === G.all) return book === 2 ? 'Both pairs are in the book' : `All ${book} pairs are in the book`;
  const more = [is(ai, 'is an AI suggestion', 'are AI suggestions'), is(own, 'is yours', 'are yours')].filter(Boolean); return !G.yes.length ? '' : `${book || 'None'} of ${G.all} pairs ${book === 1 ? 'is' : 'are'} in the book${more.length ? (book ? ', ' : ', but ') + more.join(' and ') : ''}`;
};
const clashes = L => L.length ? `<div class="warn"><b>The book advises against</b>${L.map(([a, b]) => `<p><button class="lnk" data-pair="${a.id}|${b.id}">${esc(M.cap(a.label))} with ${esc(b.label)}</button></p>`).join('')}</div>` : '';
const gapBox = (G, n) => G.length ? `<div class="gaps"><b>Never together in the book</b>${G.map(([e, L]) => `<p class="gap1"><b>${esc(M.cap(e.label))}</b> ${n > 2 && L.length === n - 1 ? 'with any of the others' : `with ${L.map((x, i) => `<span class="nw"><button class="lnk" data-pair="${e.id}|${x.id}">${esc(x.label)}</button>${i < L.length - 1 ? ',' : ''}</span>`).join(' ')}`}</p>`).join('')}<p class="fine">Not a warning, the book just does not pair them.</p></div>` : '';
const bindPairs = root => $$('[data-pair]', root).forEach(b => b.onclick = () => pairSheet(...b.dataset.pair.split('|').map(i => M.ents[+i])));
/* the recipes that suit the mix, best first, to swipe through. The first time this is worked out takes a moment, so the page does not wait for it */
function mixRecipes(box) {
  const E = picks.filter(isFood), draw = () => {
    if (!box.isConnected || !E.length) return; const w = forMix(E); mixReady = true; if (!w.L.length) return; const one = w.of === 1;
    box.innerHTML = `<div class="lh"><h2>${one ? `Recipes with ${esc(E[0].label)}` : w.n > 1 ? 'Recipes for this mix' : 'Recipes with one of them'}</h2>${w.L.length > 3 ? `<a class="lnk" href="#${one ? 'with-' + E[0].slug : 'with-mix'}">All ${w.L.length}</a>` : ''}</div><ul class="strip rms">${w.L.slice(0, 12).map(x => Shelf.mini(x.r, one ? '' : useWords(x, E))).join('')}</ul>`;
  }; if (mixReady) draw(); else setTimeout(draw, 60);
}
let mixReady = false;
/* one ingredient: all of its matches, best first. More: what goes with all of them, or with as many as can be */
function together(out) {
  const n = picks.length, e = picks[0], one = n === 1; picks.forEach(p => { recent = [p.slug, ...recent.filter(s => s !== p.slug)].slice(0, 12); }); store.set('recent', recent);
  const R = one ? [] : M.combine(picks).filter(r => !barred(r.e)), ok = R.filter(r => !r.bad.length), warn = R.filter(r => r.bad.length), G = getOn(picks), aff = one ? [] : M.trios(picks).filter(a => a.miss.length);
  const asWord = r => ({ e: r.e, label: r.e.label, r, rank: r.n * 1e4 + (n - r.ai.length) * 100 + r.sum * 10 + r.min, lvl: Math.max(1, Math.round(r.sum / r.n)), sub: withWords(r.lv), lines: [], ai: r.ai.length ? r.ai.map(p => p.ai.get(r.e.id).by).find(b => b !== 'you') || 'you' : '' });
  /* with a big mix nothing may suit them all, so then the most of them */
  let m = n; while (m > 1 && !ok.some(r => r.n === m)) m--; const W = one ? wordsOf(e) : ok.filter(r => r.n === m).map(asWord), near = m > 2 ? ok.filter(r => r.n === m - 1).map(asWord) : [], top = G.yes[0], say = sayPairs(G);
  const goes = m === n ? `Goes with ${n === 2 ? 'both' : `all ${n}`}` : m > 1 ? `Goes with ${m} of your ${n}` : 'Goes with one of them', avoid = one ? e.charts.flatMap(c => c.avoid) : [], bad = one ? [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i))) : [], not = one ? [...e.bad.keys()].map(id => M.ents[id].label) : [];
  out.innerHTML = `<div class="act two"><button id="tobox" class="main">Make a recipe</button></div>
  ${one && (avoid.length || bad.length) ? `<button class="warn one" id="avoid"><b>${not.length ? `Not with ${esc(nameMany(not))}` : 'The book has a warning'}</b>${chev}</button>` : ''}
  ${clashes(G.bad)}${gapBox(G.gaps, n)}${say ? `<details class="pd"><summary><span><b>${say}</b>${n > 2 && top ? `<small>Best of all ${esc(top[0].label)} and ${esc(top[1].label)}</small>` : ''}</span></summary><ul class="pairs">${G.yes.map(([a, b, q]) => `<li><button data-pair="${a.id}|${b.id}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${marks(a, b, q)}</button></li>`).join('')}</ul></details>` : ''}
  <section id="mixrec"></section>
  <div id="cp"></div>${one && !e.x ? aiBox(e) : ''}
  ${near.length ? `<details class="plain"><summary>Goes with all but one <small>${near.length}</small></summary><div id="near"></div></details>` : ''}
  ${aff.length ? `<details class="plain"><summary>Groups printed in the book <small>${aff.length}</small></summary><div id="affs"></div></details>` : ''}
  ${warn.length ? `<details class="plain warned"><summary>Better left out <small>${warn.length}</small></summary>${warn.map(r => `<p class="print"><button class="lnk" data-bad="${r.e.id}">${esc(M.cap(r.e.label))}</button> with ${esc(listNames(r.bad.map(p => p.label)))}</p>`).join('')}</details>` : ''}
  <div class="act"><button id="empty" class="quiet">Start over</button></div>`;
  mixRecipes($('#mixrec'));
  bindPairs(out); $('#empty').onclick = () => { const was = picks; setPicks([], ''); scrollTo(0, 0); toast('Empty again.', ['Undo', () => setPicks(was, '')]); }; $('#tobox').onclick = toBox; $('#avoid')?.addEventListener('click', () => avoidSheet(e, avoid, bad)); $$('[data-bad]').forEach(b => b.onclick = () => comboSheet(R.find(r => r.e.id === +b.dataset.bad)));
  const onWord = w => one ? wordSheet(e, w) : comboSheet(w.r), first = L => { const T = best(worth(L), 8, 2); return [...T, ...ranked(L).filter(w => !T.includes(w))]; };
  if (!W.length) $('#cp').innerHTML = '<p class="none">Nothing is known to go with it yet.</p>';
  else flowerPane($('#cp'), W, cst, { title: 'What goes with ' + listNames(picks.map(x => x.label)), name: one ? firstName(e) : goes, what: one ? W.length === 1 ? 'match' : 'matches' : m === n ? n === 2 ? 'suit both' : `suit all ${n}` : `suit ${m} of ${n}`, heads: one, all: one ? ranked : first, onWord, onAdd: addPick });
  if (one) bindAi(e); if (near.length) { const p = $('#near'); rowsIn(p, first(near)); p.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-add]'); if (w) onWord(near.find(x => x.e.id === +w.dataset.w)); if (a) addPick(M.ents[+a.dataset.add]); }; } if (aff.length) moreCards($('#affs'), aff, 6);
}
