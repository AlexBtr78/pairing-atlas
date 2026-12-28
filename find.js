/* Search: a question, and the flower of all families. Then the page of one ingredient, with everything the book pairs it with. */
'use strict';
let query = '';
function findView() {
  app.innerHTML = `<div class="screen find"><h1>What goes with</h1><label class="ask1"><input id="q" type="search" placeholder="basil, canard, miso" aria-label="Search an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(query)}"><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg></label><div id="out"></div></div>`;
  const q = $('#q'); let tm; q.addEventListener('input', () => { query = q.value; clearTimeout(tm); tm = setTimeout(findOut, 90); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); findOut(); ($('#several') || $('#out .res a'))?.click(); q.blur(); } }); findOut();
}
const hitRow = ({ e, as }) => `<li><a href="#${e.slug}">${bloom(e)}<span><b>${esc(M.cap(e.label))}</b>${as ? `<small>${esc(as)}</small>` : ''}</span></a>${plus(e)}</li>`;
function findOut() {
  const out = $('#out'), s = query.trim(); if (!out) return; redraw = null;
  if (s.length > 1) {
    const L = findHits(s, 12), many = findSeveral(query) || (L.length ? null : findSeveral(query, 1));
    out.innerHTML = `${many ? `<button class="card" id="several"><span class="balls">${many.map(e => ball(e.group)).join('')}</span><span><b>${esc(M.cap(listNames(many.map(e => e.label))))}</b><small>Mix them</small></span>${chev}</button>` : ''}${L.length ? `<ul class="res">${L.map(hitRow).join('')}</ul>` : many ? '' : '<p class="none">Nothing by that name in the book. Try a shorter word.</p>'}`;
    $('#several')?.addEventListener('click', () => { setPicks([...new Set([...picks, ...many])], ''); go('mix'); }); $$('[data-add]', out).forEach(b => b.onclick = () => { flipPick(M.ents[+b.dataset.add]); tickPlus(out); }); return;
  }
  const rec = recent.map(s => M.bySlug.get(s)).filter(Boolean).slice(0, 10), counts = countsOf(M.ents.filter(e => e.charts.length).map(e => ({ e })));
  out.innerHTML = `<div class="stage"></div>${rec.length ? `<div class="lately">${rec.map(e => `<a href="#${e.slug}">${bloom(e)}<span>${esc(e.label)}</span></a>`).join('')}</div>` : ''}`;
  redraw = () => Flower.big($('.stage', out), { title: 'Families of ingredients', counts, heart: () => ['Pick', 'a family'], onGroup: g => g && go('f-' + g) }); redraw();
}
const entRow = e => `<li><a href="#${e.slug}">${esc(M.cap(e.label))}</a></li>`;
function familyView(g) {
  const byName = (a, b) => a.label.localeCompare(b.label), L = M.ents.filter(e => e.group === g), T = L.filter(e => !e.charts.length), list = E => shelf(E.map(e => ({ e }))).map(([s, W]) => `<h2>${Fam.subName(s)}</h2><ul class="names">${W.map(w => w.e).sort(byName).map(entRow).join('')}</ul>`).join('');
  app.innerHTML = `<div class="screen fam tint" style="--c:var(--g-${g})">${bar()}<h1>${gname(g)}</h1>${list(L.filter(e => e.charts.length))}${T.length ? `<details class="plain"><summary>Smaller mentions <small>${T.length}</small></summary><p class="fine">Named only in the charts of others.</p>${list(T)}</details>` : ''}</div>`;
}

/* ---------- what to show first ---------- */
const ranked = L => L.slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.lvl - a.lvl || b.e.in.size - a.e.in.size);
/* the strongest, with no family taking over */
function best(W, n, cap = 4) { const c = {}, out = []; for (const w of ranked(W)) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
/* the same, for a cook who already knows about salt and oil. An everyday basic stays when the match is great */
const isStaple = e => e.group === 'oil' || e.slug === 't-butter' || /\b(salt|salts|sugar)$|^salt|^(black |white )?pepper$|^pepper, /i.test(e.label), isVague = e => /\bdishes$|^(meats?|sauces?|fish|cheese|vegetables|poultry)$/i.test(e.label);
const worth = W => { const F = W.filter(w => isFood(w.e) && !barred(w.e)), L = F.filter(w => !isStaple(w.e) && !isVague(w.e) && (!isBasic(w.e) || w.lvl >= 3)); return L.length > 2 ? L : F; };

/* ---------- a flower and the list under it. A tap on a petal keeps only that family. st holds {focus} ---------- */
const wordRow = w => `<li class="w l${w.sub ? 2 : w.lvl || 1}"><button data-w="${w.e.id}">${ball(w.e.group)}<span><b>${esc(M.cap(w.label))}</b>${w.sub ? `<small>${w.sub}</small>` : ''}</span></button>${plus(w.e)}</li>`;
/* a list, some rows at a time. heads: a heading for each strength */
function rowsIn(box, L, n = 12, heads) {
  let at = 0; const html = L.slice(0, n).map(w => { const h = heads && w.lvl !== at ? `<li class="lv">${meter(at = w.lvl)}${GRADE[w.lvl]}</li>` : ''; return h + wordRow(w); }).join('');
  box.innerHTML = `<ul class="words">${html}</ul>${L.length > n ? `<button class="more" data-morer>Show ${Math.min(24, L.length - n)} more</button>` : ''}`; $('[data-morer]', box)?.addEventListener('click', () => rowsIn(box, L, n + 24, heads));
}
/* o: title, what (under the number in the heart), all(L) => the list in its first order, heads, onWord(w), onAdd(e) */
function flowerPane(p, W, st, o) {
  const counts = countsOf(W), few = W.length < 9; if (!counts[st.focus]) st.focus = null;
  p.innerHTML = `${few ? '' : '<div class="stage"></div>'}<div class="under"><div class="lh"><h2></h2><button class="lnk" data-all hidden>Show all</button></div><div class="list"></div></div>`;
  const list = () => { const g = st.focus; $('.lh h2', p).textContent = g ? gname(g) : o.name; $('[data-all]', p).hidden = !g; rowsIn($('.list', p), g ? ranked(W.filter(w => w.e.group === g)) : o.all(W), g ? 16 : 12, o.heads); };
  const pick = g => { st.focus = g === st.focus ? null : g; Flower.focus($('.stage', p), st.focus); list(); const y = $('.lh', p).getBoundingClientRect().top; if (st.focus && y > innerHeight * .62) scrollBy({ top: y - innerHeight * .56, behavior: smooth() }); };
  $('[data-all]', p).onclick = () => pick(null); list();
  p.onclick = e => { const w = e.target.closest('[data-w]'), a = e.target.closest('[data-add]'); if (w) o.onWord(W.find(x => x.e.id === +w.dataset.w)); if (a) { o.onAdd(M.ents[+a.dataset.add]); tickPlus(p); } };
  redraw = few ? null : () => { const b = $('.stage', p); if (b) Flower.big(b, { title: o.title, counts, focus: st.focus, heart: g => [fmt(g ? counts[g] : W.length), g ? Fam.GROUPS[g][2].toLowerCase() : o.what], onGroup: pick }); }; redraw?.();
}

/* ---------- one ingredient ---------- */
const GAUGE = ['Season', 'Weight', 'Volume'];
const wordsOf = e => e.words.length ? e.words : [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [] }));
let state = {}; const states = new Map(); // one per ingredient, so going back finds the same petal chosen
/* an association goes into the mix as a pair: the ingredient on show and the one tapped */
const join = (e, x) => picks.includes(x) ? dropPick(x) : setPicks([...new Set([...picks, e, x])], picks.includes(e) ? `Added ${x.label} to the mix.` : `${M.cap(e.label)} and ${x.label} are in the mix.`, false);
const paintAdd = () => { const b = $('#addp'); if (b && state.e) { const on = picks.includes(state.e); b.textContent = on ? 'In the mix' : 'Add to mix'; b.setAttribute('aria-pressed', on); } };
function wordSheet(e, w) {
  const x = w.e, r = M.rate(e, x), own = [...new Set(w.lines.length ? w.lines : r.a ? r.a.lines : [])], rev = (r.b ? r.b.lines : []).filter(i => !own.includes(i)), on = picks.includes(x);
  openSheet(`<span class="balls">${ball(e.group)}${ball(x.group)}</span><h2>${esc(M.cap(e.label))} and ${esc(w.label)}</h2>${r.bad ? `<div class="warn"><b>The book says avoid</b>${r.bad.map(line).join('')}</div>` : ''}${w.lvl ? grade(w.lvl) : ''}
  ${own.length ? `<h3>In the ${esc(e.label)} chart</h3>${own.map(line).join('')}` : ''}${rev.length ? `<h3>In the ${esc(x.label)} chart ${meter(r.b.lvl)}</h3>${rev.map(line).join('')}` : ''}
  <div class="act"><button class="main" data-both>${on ? 'Take out of the mix' : 'Add to the mix'}</button><a class="btn" href="#${x.slug}">What goes with ${esc(x.label)}</a></div>`, s => { $('[data-both]', s).onclick = () => { closeSheet(); join(e, x); tickPlus(app); paintAdd(); }; });
}
/* everything the book prints against pairing something with e */
const avoidSheet = (e, avoid, bad) => openSheet(`<h2>Not with ${esc(e.label)}</h2>${avoid.map(line).join('')}${bad.map(([id, r]) => `<h3>In the ${esc(M.ents[id].label)} chart</h3>${r.lines.map(line).join('')}`).join('')}`);
function photosFor(c) {
  const f = K.blocks[c.from], n = K.blocks[c.to + 1], l = K.blocks[c.to], o = []; for (let p = c.p; p <= l.pEnd; p++) K.pages[p - 1].g.forEach(g => { if (g[2] > 40 && (p > f.p || g[1] < f.y) && (!n || p < n.p || g[1] > n.y)) o.push([p, g]); }); return o;
}
function entView(e, back) {
  const kept = states.get(e.slug); if (kept && back) state = kept; else { state = { e, focus: null }; states.set(e.slug, state); } recent = [e.slug, ...recent.filter(s => s !== e.slug)].slice(0, 12); store.set('recent', recent);
  const C = e.charts, W = wordsOf(e), avoid = C.flatMap(c => c.avoid), ph = C.flatMap(photosFor), also = [...new Set(C.flatMap(c => c.targets).map(t => M.ofChart[t]).filter(x => x && x !== e))], bad = [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i))), not = [...e.bad.keys()].map(id => M.ents[id].label);
  const had = new Set(), fields = C.flatMap(c => c.fields).filter(f => { const k = f.k + f.v; return !had.has(k) && had.add(k); }), mine = Notes.get('marks', e.slug)?.note; // written in an earlier version of the app
  app.innerHTML = `<article class="screen ent tint" style="--c:var(--g-${e.group})">${bar('<button id="addp" class="main"></button>')}
  <div class="who1"><h1>${esc(M.cap(e.label))}</h1><p class="facts1">${[`<a href="#f-${e.group}">${gname(e.group)}</a>`, ...fields.filter(f => GAUGE.includes(f.k)).map(f => `<span class="nw">${esc(f.v.toLowerCase())}</span>`)].join(' · ')}</p>
  ${C.map(c => c.note && !/^\(see also/i.test(c.note) ? `<p class="note">${esc(c.note)}</p>` : '').join('')}${mine ? `<p class="mynote"><b>Your note:</b> ${esc(mine)}</p>` : ''}
  ${avoid.length || bad.length ? `<button class="warn one" id="avoid"><b>${not.length ? `Not with ${esc(nameMany(not))}` : 'The book has a warning'}</b>${chev}</button>` : ''}
  ${also.length ? `<div class="strip">${also.map(x => tag(x)).join('')}</div>` : ''}</div>
  <div id="pane"></div><div id="dishes"></div>
  <details class="plain" id="more"><summary>More from the book</summary><div></div></details></article>`;
  flowerPane($('#pane'), W, state, { title: 'What goes with ' + e.label, name: 'Best first', what: W.length === 1 ? 'match' : 'matches', heads: 1, all: ranked, onWord: w => wordSheet(e, w), onAdd: x => { join(e, x); paintAdd(); } });
  paintAdd(); $('#addp').onclick = () => { flipPick(e); paintAdd(); }; $('#avoid')?.addEventListener('click', () => avoidSheet(e, avoid, bad));
  setTimeout(() => { const n = here === e.slug && isFood(e) ? withEnt(e).length : 0, b = $('#dishes'); if (n && b) b.innerHTML = `<a class="card" href="#with-${e.slug}"><span><b>Recipes with ${esc(e.label)}</b><small>${count(n, 'recipe')}</small></span>${chev}</a>`; }, 60);
  $('#more').addEventListener('toggle', () => { const box = $('#more > div'); if (!box.firstChild) moreOf(e, box, fields, ph); });
}
/* the rest of what the book says: groups, dishes, chefs, facts. Built when it is opened */
function moreOf(e, box, fields, ph) {
  const B = K.blocks, C = e.charts, aff = M.aff.filter(a => a.e === e), dish = M.menu.filter(d => d.ents.includes(e)), loose = C.flatMap(c => c.dishes).filter(i => !M.menu.some(d => d.i === i)), prose = C.flatMap(c => B.slice(c.from, c.to + 1).filter(b => ['prose', 'by', 'side'].includes(b.role))), val = f => rich({ runs: tail(B[f.b].runs, f.k.length) });
  const part = (name, n, html) => `<details class="plain sub"><summary>${name}${n ? ` <small>${n}</small>` : ''}</summary>${html}</details>`;
  box.innerHTML = `${ph.map(x => figure(x)).join('')}${aff.length ? part('Groups that work together', aff.length, '<div id="acards"></div>') : ''}
  ${dish.length + loose.length ? part('Chefs’ dishes', dish.length + loose.length, `<ul class="menu">${dish.map(dishRow).join('')}</ul>${loose.length ? `<ul class="dish">${loose.flatMap(i => dishes(B[i].runs)).map(r => `<li>${rich({ runs: r })}</li>`).join('')}</ul>` : ''}`) : ''}
  ${prose.length ? part('What the chefs say', 0, `<div class="chefs">${prose.map(b => b.role === 'side' ? `<h3>${rich(b)}</h3>` : `<p${b.role === 'by' ? ' class="by"' : ''}>${rich(b)}</p>`).join('')}</div>`) : ''}
  ${fields.length ? `<dl>${fields.map(f => `<div><dt>${esc(f.k)}</dt><dd>${val(f)}</dd></div>`).join('')}</dl>` : ''}${C.flatMap(c => c.notes).map(i => `<p class="bnote">${rich(B[i])}</p>`).join('')}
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
