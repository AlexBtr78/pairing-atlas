/* Search: a field and the families. Then the page of one ingredient, with everything the book pairs it with. */
'use strict';
let query = '';
function findView() {
  app.innerHTML = `<div class="screen find"><h1>What goes with…</h1><div class="sbar"><label><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg><input id="q" type="search" placeholder="Basil, canard, miso" aria-label="Search an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(query)}"></label></div><div id="out"></div></div>`;
  const q = $('#q'); let tm; q.addEventListener('input', () => { query = q.value; clearTimeout(tm); tm = setTimeout(findOut, 90); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); findOut(); ($('#several') || $('#out .res a'))?.click(); q.blur(); } }); findOut();
}
const hitRow = ({ e, as }) => `<li><a href="#${e.slug}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b>${as ? `<small>${esc(as)}</small>` : ''}</span></a>${plus(e)}</li>`;
function findOut() {
  const out = $('#out'), s = query.trim(); if (!out) return;
  if (s.length > 1) {
    const L = findHits(s, 12), many = findSeveral(query) || (L.length ? null : findSeveral(query, 1));
    out.innerHTML = `${many ? `<button class="card go" id="several"><span><b>${esc(M.cap(listNames(many.map(e => e.label))))}</b><small>Mix them</small></span>${chev}</button>` : ''}${L.length ? `<ul class="res">${L.map(hitRow).join('')}</ul>` : many ? '' : '<p>Nothing by that name in the book. Try a shorter word.</p>'}`;
    $('#several')?.addEventListener('click', () => { setPicks([...new Set([...picks, ...many])], ''); go('mix'); }); $$('[data-add]', out).forEach(b => b.onclick = () => { flipPick(M.ents[+b.dataset.add]); tickPlus(out); }); return;
  }
  const rec = recent.map(s => M.bySlug.get(s)).filter(Boolean).slice(0, 8);
  out.innerHTML = `${rec.length ? `<div class="strip">${rec.map(e => tag(e)).join('')}</div>` : ''}<div class="tiles">${Fam.order.map(g => `<a href="#f-${g}" style="--c:var(--g-${g})">${icon(g)}<b>${Fam.GROUPS[g][2]}</b></a>`).join('')}</div>`;
}
const entRow = e => `<li><a href="#${e.slug}">${esc(M.cap(e.label))}</a></li>`;
function familyView(g) {
  const byName = (a, b) => a.label.localeCompare(b.label), L = M.ents.filter(e => e.group === g), T = L.filter(e => !e.charts.length), list = (E, h) => shelf(E.map(e => ({ e }))).map(([s, W]) => `<${h}>${Fam.subName(s)}</${h}><ul class="rows two">${W.map(w => w.e).sort(byName).map(entRow).join('')}</ul>`).join('');
  app.innerHTML = `<div class="screen fam" style="--c:var(--g-${g})">${bar()}<h1>${icon(g)}${gname(g)}</h1>${list(L.filter(e => e.charts.length), 'h3')}${T.length ? `<details class="plain"><summary>Smaller mentions <small>${T.length}, named in other charts only</small></summary>${list(T, 'h4')}</details>` : ''}</div>`;
}

/* ---------- what to show first ---------- */
const ranked = L => L.slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.lvl - a.lvl || b.e.in.size - a.e.in.size);
/* the strongest, with no family taking over */
function best(W, n, cap = 4) { const c = {}, out = []; for (const w of ranked(W)) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
/* the same, for a cook who already knows about salt and oil. An everyday basic stays when the match is great */
const isStaple = e => e.group === 'oil' || e.slug === 't-butter' || /\b(salt|salts|sugar)$|^salt|^(black |white )?pepper$|^pepper, /i.test(e.label), isVague = e => /\bdishes$|^(meats?|sauces?|fish|cheese|vegetables|poultry)$/i.test(e.label);
const worth = W => { const F = W.filter(w => isFood(w.e) && !barred(w.e)), L = F.filter(w => !isStaple(w.e) && !isVague(w.e) && (!isBasic(w.e) || w.lvl >= 3)); return L.length > 2 ? L : F; };

/* ---------- the wheel: every family first, then one family opened. st holds {focus, sub} ---------- */
/* o: title, hub, onWord(w), onAdd(e), moved(), key */
const wordRow = w => `<li class="plus"><button data-w="${w.e.id}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(M.cap(w.label))}${w.sub ? `<small>${w.sub}</small>` : ''}</span></span>${w.sub ? '' : stars(w.lvl)}</button>${plus(w.e)}</li>`;
/* taps on the rows of a pane, however often its lists are redrawn */
const bindRows = (p, W, o) => { p.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-add]'); if (w) o.onWord(W.find(x => x.e.id === +w.dataset.w)); if (a) { o.onAdd(M.ents[+a.dataset.add]); tickPlus(p); } }; };
function wheelPane(p, W, st, o) {
  const counts = {}; W.forEach(w => counts[w.e.group] = (counts[w.e.group] || 0) + 1); const F = counts[st.focus] ? st.focus : null, go = (g, s = null) => { st.focus = g; st.sub = s; wheelPane(p, W, st, o); if (document.activeElement === document.body) $(g ? '.hub' : '.slice[role]', p)?.focus({ preventScroll: true }); o.moved?.(); };
  if (!F) {
    p.innerHTML = `<div class="stage"></div><p class="cap mid">Tap a family to open it.</p>`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.ring(b, { title: o.title, hub: o.hub, counts, onGroup: g => go(g) }); };
  } else {
    const A = ranked(W.filter(w => w.e.group === F)), S = shelf(A), sub = S.some(s => s[0] === st.sub) ? st.sub : null, L = sub ? A.filter(w => w.e.sub === sub) : A, cap = phone() ? 12 : 16, show = L.slice(0, cap), rest = L.slice(cap);
    p.innerHTML = `<div class="shelfs" style="--c:var(--g-${F})"><button data-all>‹ All families</button>${S.length > 1 ? `<button data-s="" aria-pressed="${!sub}">Everything</button>${S.map(([s]) => `<button data-s="${s}" aria-pressed="${s === sub}">${Fam.subName(s)}</button>`).join('')}` : ''}</div>
    <div class="stage"></div><p class="cap mid">${o.key || 'Best at the top, then clockwise.'}</p>${rest.length ? `<ul class="rows wide">${rest.map(wordRow).join('')}</ul>` : ''}`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.open(b, { title: `${gname(F)}: ${o.title}`, group: F, words: show.map(w => ({ id: w.e.id, label: w.label, lvl: w.lvl || 1, bars: w.bars })), onWord: id => o.onWord(W.find(w => w.e.id === id)), onBack: () => go(null) }); };
    $('[data-all]', p).onclick = () => go(null); $$('[data-s]', p).forEach(b => b.onclick = () => go(F, b.dataset.s || null)); $('.shelfs [aria-pressed=true]', p)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  bindRows(p, W, o); redraw();
}
/* a long list, a dozen rows at a time */
function rowsIn(box, L, n = 12) { box.innerHTML = `<ul class="rows">${L.slice(0, n).map(wordRow).join('')}</ul>${L.length > n ? `<button class="lnk" data-morer>Show ${Math.min(24, L.length - n)} more of ${L.length}</button>` : ''}`; $('[data-morer]', box)?.addEventListener('click', () => rowsIn(box, L, n + 24)); }

/* ---------- one ingredient ---------- */
const GAUGE = ['Season', 'Weight', 'Volume'];
const wordsOf = e => e.words.length ? e.words : [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [] }));
let state = {}; const states = new Map(); // one per ingredient, so going back finds the same family open
/* an association goes into the mix as a pair: the ingredient on show and the one tapped */
const join = (e, x) => picks.includes(x) ? dropPick(x) : setPicks([...new Set([...picks, e, x])], picks.includes(e) ? `Added ${x.label} to the mix.` : `${M.cap(e.label)} and ${x.label} are in the mix.`, false);
const paintAdd = () => { const b = $('#addp'); if (b && state.e) { const on = picks.includes(state.e); b.textContent = on ? 'In the mix ✓' : 'Add to the mix'; b.setAttribute('aria-pressed', on); } };
function wordSheet(e, w) {
  const x = w.e, r = M.rate(e, x), own = [...new Set(w.lines.length ? w.lines : r.a ? r.a.lines : [])], rev = (r.b ? r.b.lines : []).filter(i => !own.includes(i)), on = picks.includes(x);
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}</p><h2>${esc(M.cap(e.label))} and ${esc(w.label)}</h2>${r.bad ? `<div class="warn"><b>The book says avoid</b>${r.bad.map(line).join('')}</div>` : ''}${w.lvl ? grade(w.lvl) : ''}
  ${own.length ? `<h3>In the ${esc(e.label)} chart</h3>${own.map(line).join('')}` : ''}${rev.length ? `<h3>In the ${esc(x.label)} chart ${stars(r.b.lvl)}</h3>${rev.map(line).join('')}` : ''}
  <div class="act"><button class="main" data-both>${on ? 'Take out of the mix' : 'Add to the mix'}</button><a class="btn" href="#${x.slug}">What goes with ${esc(x.label)}</a></div>`, s => { $('[data-both]', s).onclick = () => { closeSheet(); join(e, x); tickPlus(app); paintAdd(); }; });
}
/* everything the book prints against pairing something with e */
const avoidSheet = (e, avoid, bad) => openSheet(`<h2>Not with ${esc(e.label)}</h2>${avoid.map(line).join('')}${bad.map(([id, r]) => `<h3>In the ${esc(M.ents[id].label)} chart</h3>${r.lines.map(line).join('')}`).join('')}`);
function photosFor(c) {
  const f = K.blocks[c.from], n = K.blocks[c.to + 1], l = K.blocks[c.to], o = []; for (let p = c.p; p <= l.pEnd; p++) K.pages[p - 1].g.forEach(g => { if (g[2] > 40 && (p > f.p || g[1] < f.y) && (!n || p < n.p || g[1] > n.y)) o.push([p, g]); }); return o;
}
function entView(e, back) {
  const kept = states.get(e.slug); if (kept && back) state = kept; else { state = { e, focus: null, sub: null }; states.set(e.slug, state); } recent = [e.slug, ...recent.filter(s => s !== e.slug)].slice(0, 12); store.set('recent', recent);
  const C = e.charts, W = wordsOf(e), avoid = C.flatMap(c => c.avoid), ph = C.flatMap(photosFor), also = [...new Set(C.flatMap(c => c.targets).map(t => M.ofChart[t]).filter(x => x && x !== e))], bad = [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i))), not = [...e.bad.keys()].map(id => M.ents[id].label);
  const had = new Set(), fields = C.flatMap(c => c.fields).filter(f => { const k = f.k + f.v; return !had.has(k) && had.add(k); }), wheel = W.length > 12, mine = Notes.get('marks', e.slug)?.note; // written in an earlier version of the app
  app.innerHTML = `<article class="screen ent" style="--c:var(--g-${e.group})">${bar('<button id="addp" class="main"></button>')}
  <div class="title"><div><p class="fam-of">${icon(e.group)}<a href="#f-${e.group}">${gname(e.group)}</a></p><h1>${esc(M.cap(e.label))}</h1>${fields.some(f => GAUGE.includes(f.k)) ? `<p class="facts1">${fields.filter(f => GAUGE.includes(f.k)).map(f => esc(f.v.toLowerCase())).join(' · ')}</p>` : ''}${C.map(c => c.note && !/^\(see also/i.test(c.note) ? `<p class="note">${esc(c.note)}</p>` : '').join('')}</div>${ph.length ? figure(ph[0], 'hero') : ''}</div>
  ${also.length ? `<div class="strip">${also.map(x => tag(x)).join('')}</div>` : ''}
  ${avoid.length || bad.length ? `<button class="warn one" id="avoid"><b>${not.length ? `Not with ${esc(nameMany(not))}` : 'The book has a warning'}</b>${chev}</button>` : ''}
  ${mine ? `<p class="mynote"><b>Your note:</b> ${esc(mine)}</p>` : ''}
  <div class="fhead"><h2>Goes with</h2>${wheel ? viewSeg('e') : ''}</div><div id="pane"></div>
  <details class="plain" id="more"><summary>More from the book</summary><div></div></details></article>`;
  const o = { title: 'Pairings of ' + e.label, hub: [M.cap(e.label)], onWord: w => wordSheet(e, w), onAdd: x => { join(e, x); paintAdd(); }, moved: () => { const t = $('#pane').getBoundingClientRect().top; if (t < 60 || t > innerHeight * .6) scrollBy(0, t - 70); } };
  const pane = () => {
    const p = $('#pane'); redraw = null; if (wheel && views.e === 'wheel') return wheelPane(p, W, state, o);
    const S = [4, 3, 2, 1].map(l => [l, ranked(W.filter(w => w.lvl === l))]).filter(x => x[1].length); let shown = 0; // sections stay open until there is enough to choose from
    p.innerHTML = S.map(([l, X]) => { const on = shown < 8; shown += X.length; return `<details class="plain"${on ? ' open' : ''}><summary>${stars(l)} ${GRADE[l]} <small>${X.length}</small></summary><div data-l="${l}"></div></details>`; }).join(''); S.forEach(([l, X]) => rowsIn($(`[data-l="${l}"]`, p), X)); bindRows(p, W, o);
  };
  bindViews('e', pane); pane(); paintAdd(); paintPhotos($('.title')); $('#addp').onclick = () => { flipPick(e); paintAdd(); }; $('#avoid')?.addEventListener('click', () => avoidSheet(e, avoid, bad));
  $('#more').addEventListener('toggle', () => { const box = $('#more > div'); if (!box.firstChild) moreOf(e, box, fields, ph); });
}
/* the rest of what the book says: groups, dishes, chefs, facts. Built when it is opened */
function moreOf(e, box, fields, ph) {
  const B = K.blocks, C = e.charts, aff = M.aff.filter(a => a.e === e), dish = M.menu.filter(d => d.ents.includes(e)), loose = C.flatMap(c => c.dishes).filter(i => !M.menu.some(d => d.i === i)), prose = C.flatMap(c => B.slice(c.from, c.to + 1).filter(b => ['prose', 'by', 'side'].includes(b.role))), val = f => rich({ runs: tail(B[f.b].runs, f.k.length) }), note = (Notes.get('marks', e.slug) || {}).note;
  const part = (name, n, html) => `<details class="plain sub"><summary>${name}${n ? ` <small>${n}</small>` : ''}</summary>${html}</details>`;
  box.innerHTML = `${aff.length ? part('Groups that work together', aff.length, '<div id="acards"></div>') : ''}
  ${dish.length + loose.length ? part('Chefs’ dishes', dish.length + loose.length, `<ul class="menu">${dish.map(dishRow).join('')}</ul>${loose.length ? `<ul class="dish">${loose.flatMap(i => dishes(B[i].runs)).map(r => `<li>${rich({ runs: r })}</li>`).join('')}</ul>` : ''}`) : ''}
  ${prose.length ? part('What the chefs say', 0, `<div class="chefs">${prose.map(b => b.role === 'side' ? `<h3>${rich(b)}</h3>` : `<p${b.role === 'by' ? ' class="by"' : ''}>${rich(b)}</p>`).join('')}</div>${ph.slice(1).map(x => figure(x)).join('')}`) : ''}
  ${fields.length ? `<dl>${fields.map(f => `<div><dt>${esc(f.k)}</dt><dd>${val(f)}</dd></div>`).join('')}</dl>` : ''}${C.flatMap(c => c.notes).map(i => `<p class="bnote">${rich(B[i])}</p>`).join('')}${note ? `<p class="bnote plainnote"><b>My note:</b> ${esc(note)}</p>` : ''}
  <p class="fine">${C.map(c => `<a href="#b-${c.from}">Read it as printed, page ${c.p}</a>`).join('<br>') || `No chart of its own. Built from the ${count(e.in.size, 'chart')} that ${e.in.size === 1 ? 'lists' : 'list'} it.`}</p>`;
  if (aff.length) moreCards($('#acards'), aff, 6); paintPhotos(box);
}
const dishRow = d => `<li><a href="#b-${d.i}"><b>${esc(d.title)}</b><small>${esc(d.by)}</small></a></li>`;
/* groups the book prints together, a handful at a time */
function moreCards(box, L, n) {
  box.innerHTML = `<ul class="cards">${L.slice(0, n).map((a, i) => { const E = a.parts.map(x => x.e).filter(Boolean); return `<li><p>${rich(K.blocks[a.i])}</p>${E.every(x => picks.includes(x)) ? '<span class="fine">All in the mix</span>' : `<button data-use="${i}">Add to the mix</button>`}</li>`; }).join('')}</ul>${L.length > n ? `<button class="lnk" data-morec>Show ${Math.min(12, L.length - n)} more of ${L.length}</button>` : ''}`;
  $$('[data-use]', box).forEach(b => b.onclick = () => { setPicks([...new Set([...picks, ...L[+b.dataset.use].parts.map(x => x.e).filter(Boolean)])], 'Added the group to the mix.', false); if (box.isConnected) { moreCards(box, L, n); tickPlus(app); paintAdd(); } }); $('[data-morec]', box)?.addEventListener('click', () => moreCards(box, L, n + 12));
}
const refView = r => { app.innerHTML = `<div class="screen">${bar()}<h1>${esc(r.ref.name)}</h1><p class="note">${esc(r.ref.note)}</p><p class="fine">${pageLink(r.ref.p, r.ref.from)}</p><div class="chips">${r.targets.map(x => tag(x)).join('')}</div></div>`; };
