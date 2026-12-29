/* Ingredients: the families, and the page of one ingredient with everything it goes with. */
'use strict';
const entRow = e => `<li><a href="#${e.slug}">${esc(M.cap(e.label))}</a></li>`;
function familyView(g) {
  const byName = (a, b) => a.label.localeCompare(b.label), L = M.ents.filter(e => e.group === g), X = L.filter(e => e.x), T = L.filter(e => !e.charts.length && !e.x), list = E => shelf(E.map(e => ({ e }))).map(([s, W]) => `<h2>${Fam.subName(s)}</h2><ul class="names">${W.map(w => w.e).sort(byName).map(entRow).join('')}</ul>`).join('');
  app.innerHTML = `<div class="screen fam tint" style="--c:var(--g-${g})">${bar()}${crumbs(['know', 'know-food'])}<h1>${gname(g)}</h1>${list(L.filter(e => e.charts.length))}${X.length ? `<h2>Not in the book</h2><p class="fine">Added by Claude or by you.</p><ul class="names">${X.sort(byName).map(entRow).join('')}</ul>` : ''}${T.length ? `<details class="plain"><summary>Smaller mentions <small>${T.length}</small></summary><p class="fine">Named only in the charts of others.</p>${list(T)}</details>` : ''}</div>`;
}

/* ---------- what to show first ---------- */
const ranked = L => L.slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.lvl - a.lvl || b.e.in.size - a.e.in.size);
/* the strongest, with no family taking over */
function best(W, n, cap = 4) { const c = {}, out = []; for (const w of ranked(W)) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
/* the same, for a cook who already knows about salt and oil. An everyday basic stays when the match is great */
const isStaple = e => e.group === 'oil' || e.slug === 't-butter' || /\b(salt|salts|sugar)$|^salt|^(black |white )?pepper$|^pepper, /i.test(e.label), isVague = e => /\bdishes$|^(meats?|sauces?|fish|cheese|vegetables|poultry)$/i.test(e.label);
const worth = W => { const F = W.filter(w => isFood(w.e) && !barred(w.e)), L = F.filter(w => !isStaple(w.e) && !isVague(w.e) && (!isBasic(w.e) || w.lvl >= 3)); return L.length > 2 ? L : F; };

/* ---------- a flower and the list under it. A tap on a petal keeps only that family. st holds {focus} ---------- */
const wordRow = w => `<li class="w l${w.sub ? 2 : w.lvl || 1}"><button data-w="${w.e.id}">${ball(w.e.group)}<span><b>${esc(M.cap(w.label))}</b>${w.sub ? `<small>${w.sub}</small>` : ''}</span>${aiTag(w.ai)}</button>${plus(w.e)}</li>`;
/* a list, some rows at a time. heads: a heading for each strength */
function rowsIn(box, L, n = 12, heads) {
  let at = 0; const html = L.slice(0, n).map(w => { const h = heads && !w.ai && w.lvl !== at ? `<li class="lv">${meter(at = w.lvl)}${GRADE[w.lvl]}</li>` : ''; return h + wordRow(w); }).join('');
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
const join = (e, x) => picks.includes(x) ? dropPick(x) : setPicks([...new Set([...picks, e, x])], picks.includes(e) ? `Added ${x.label}.` : `${M.cap(e.label)} and ${x.label} are together now.`, false);
const paintAdd = () => { const b = $('#addp'); if (b && state.e) { const on = picks.includes(state.e); b.textContent = on ? 'Added' : 'Add'; b.setAttribute('aria-pressed', on); } };
function wordSheet(e, w) {
  const x = w.e, r = M.rate(e, x), own = [...new Set(w.lines.length ? w.lines : r.a ? r.a.lines : [])], rev = (r.b ? r.b.lines : []).filter(i => !own.includes(i)), on = picks.includes(x);
  openSheet(`<span class="balls">${ball(e.group)}${ball(x.group)}</span><h2>${esc(M.cap(e.label))} and ${esc(w.label)}</h2>${r.bad ? `<div class="warn"><b>The book says avoid</b>${r.bad.map(line).join('')}</div>` : ''}${r.ai ? `<p>${BY[r.ai]}</p><p class="mark">${strong(r.lvl)}</p>` : w.lvl ? grade(w.lvl) : ''}
  ${own.length ? `<h3>In the ${esc(e.label)} chart</h3>${own.map(line).join('')}` : ''}${rev.length ? `<h3>In the ${esc(x.label)} chart ${meter(r.b.lvl)}</h3>${rev.map(line).join('')}` : ''}
  <div class="act"><button class="main" data-both>${on ? 'Take it out' : 'Add it'}</button><a class="btn" href="#${x.slug}">About ${esc(x.label)}</a></div>`, s => { $('[data-both]', s).onclick = () => { closeSheet(); join(e, x); tickPlus(app); paintAdd(); }; });
}
/* what Claude or the cook wrote about it. The book's own ingredients have this only once the cook adds something */
const factsOf = e => { const i = e.info; if (!i) return ''; const R = [['How to use it', i.use], ['Keeping it', i.keep], ['Instead of it', i.swap], ['Your note', i.note]].filter(x => x[1]);
  return `${i.about ? `<p class="lead">${esc(i.about)}</p>` : ''}${R.length ? `<details class="plain facts"${e.x ? '' : ' open'}><summary>Using, keeping, swapping</summary><dl>${R.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></details>` : ''}${e.x === 1 ? '<p class="fine">Not in the book. Written by Claude.</p>' : ''}`; };
/* the heading over its matches */
const firstName = e => !e.x ? 'Best first' : e.x === 1 ? 'AI suggestions' : 'Goes with';
/* pairings beyond the book, always apart from the book's own */
const aiWords = e => [...e.ai].filter(([id]) => !e.out.has(id) && !e.in.has(id) && !e.bad.has(id)).map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], ai: r.by })).sort((a, b) => (b.ai === 'you') - (a.ai === 'you') || b.lvl - a.lvl || b.e.in.size - a.e.in.size);
const aiBox = e => { const n = aiWords(e).length; return n ? `<details class="plain aibox"><summary>Beyond the book ${aiTag('claude')}<small>${n}</small></summary><p class="fine">Suggestions that are not in the book.</p><div id="aiw"></div></details>` : ''; };
const bindAi = e => { const p = $('#aiw'), L = p && aiWords(e); if (!p) return; rowsIn(p, L, 10); p.onclick = ev => { const w = ev.target.closest('[data-w]'), a = ev.target.closest('[data-add]'); if (w) wordSheet(e, L.find(x => x.e.id === +w.dataset.w)); if (a) { join(e, M.ents[+a.dataset.add]); tickPlus(app); paintAdd(); } }; };
/* everything the book prints against pairing something with e */
const avoidSheet = (e, avoid, bad) => openSheet(`<h2>Not with ${esc(e.label)}</h2>${avoid.map(line).join('')}${bad.map(([id, r]) => `<h3>In the ${esc(M.ents[id].label)} chart</h3>${r.lines.map(line).join('')}`).join('')}`);
function photosFor(c) {
  const f = K.blocks[c.from], n = K.blocks[c.to + 1], l = K.blocks[c.to], o = []; for (let p = c.p; p <= l.pEnd; p++) K.pages[p - 1].g.forEach(g => { if (g[2] > 40 && (p > f.p || g[1] < f.y) && (!n || p < n.p || g[1] > n.y)) o.push([p, g]); }); return o;
}
function entView(e, back) {
  const kept = states.get(e.slug); if (kept && back) state = kept; else { state = { e, focus: null }; states.set(e.slug, state); } recent = [e.slug, ...recent.filter(s => s !== e.slug)].slice(0, 12); store.set('recent', recent);
  const C = e.charts, W = wordsOf(e), avoid = C.flatMap(c => c.avoid), ph = C.flatMap(photosFor), also = [...new Set(C.flatMap(c => c.targets).map(t => M.ofChart[t]).filter(x => x && x !== e))], bad = [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i))), not = [...e.bad.keys()].map(id => M.ents[id].label);
  const had = new Set(), fields = C.flatMap(c => c.fields).filter(f => { const k = f.k + f.v; return !had.has(k) && had.add(k); }), mine = Notes.get('marks', e.slug)?.note; // written in an earlier version of the app
  app.innerHTML = `<article class="screen ent tint" style="--c:var(--g-${e.group})">${bar(`<span class="grow"></span><button id="eedit" class="round" aria-label="Edit">${pencil}</button><button id="addp" class="main"></button>`)}${tabNow === 'know' ? crumbs(['know', 'know-food', 'f-' + e.group]) : ''}
  <div class="who1"><h1>${esc(M.cap(e.label))}</h1><p class="facts1">${[`<a href="#f-${e.group}">${gname(e.group)}</a>`, ...fields.filter(f => GAUGE.includes(f.k)).map(f => `<span class="nw">${esc(f.v.toLowerCase())}</span>`)].join(' · ')}</p>
  ${C.map(c => c.note && !/^\(see also/i.test(c.note) ? `<p class="note">${esc(c.note)}</p>` : '').join('')}${factsOf(e)}${mine ? `<p class="mynote"><b>Your note:</b> ${esc(mine)}</p>` : ''}
  ${avoid.length || bad.length ? `<button class="warn one" id="avoid"><b>${not.length ? `Not with ${esc(nameMany(not))}` : 'The book has a warning'}</b>${chev}</button>` : ''}
  ${also.length ? `<div class="strip">${also.map(x => tag(x)).join('')}</div>` : ''}</div>
  <div id="pane"></div>${e.x ? '' : aiBox(e)}<div id="dishes"></div>
  ${e.x === 2 || e.x && !e.in.size ? '' : '<details class="plain" id="more"><summary>More from the book</summary><div></div></details>'}</article>`;
  if (!W.length) $('#pane').innerHTML = '<div class="under"><p class="fine">Nothing is paired with it yet. Tap the pencil to add what goes well.</p></div>'; else flowerPane($('#pane'), W, state, { title: 'What goes with ' + e.label, name: firstName(e), what: W.length === 1 ? 'match' : 'matches', heads: 1, all: ranked, onWord: w => wordSheet(e, w), onAdd: x => { join(e, x); paintAdd(); } });
  paintAdd(); $('#addp').onclick = () => { flipPick(e); paintAdd(); }; $('#avoid')?.addEventListener('click', () => avoidSheet(e, avoid, bad)); $('#eedit').onclick = () => Know.edit('food', e.slug); bindAi(e);
  setTimeout(() => { const n = here === e.slug && isFood(e) ? withEnt(e).length : 0, b = $('#dishes'), base = Cookbook.named(e.label); if (b && base) b.innerHTML = `<a class="card" href="#${base.id}"><span><b>Make your own ${esc(e.label)}</b><small>${esc([twoNames(base.name)[0], timeOf(base)].filter(Boolean).join(', '))}</small></span>${chev}</a>`; if (n && b) b.innerHTML += `<a class="card" href="#with-${e.slug}"><span><b>Recipes with ${esc(e.label)}</b><small>${count(n, 'recipe')}</small></span>${chev}</a>`; }, 60);
  $('#more')?.addEventListener('toggle', () => { const box = $('#more > div'); if (!box.firstChild) moreOf(e, box, fields, ph); });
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
  box.innerHTML = `<ul class="cards">${L.slice(0, n).map((a, i) => { const E = a.parts.map(x => x.e).filter(Boolean); return `<li><p>${rich(K.blocks[a.i])}</p>${E.every(x => picks.includes(x)) ? '<span class="fine">All added</span>' : `<button data-use="${i}">Add them</button>`}</li>`; }).join('')}</ul>${L.length > n ? `<button class="lnk" data-morec>Show ${Math.min(12, L.length - n)} more of ${L.length}</button>` : ''}`;
  $$('[data-use]', box).forEach(b => b.onclick = () => { setPicks([...new Set([...picks, ...L[+b.dataset.use].parts.map(x => x.e).filter(Boolean)])], 'Added the whole group.', false); if (box.isConnected) { moreCards(box, L, n); tickPlus(app); paintAdd(); } }); $('[data-morec]', box)?.addEventListener('click', () => moreCards(box, L, n + 12));
}
const refView = r => { app.innerHTML = `<div class="screen">${bar()}<h1>${esc(r.ref.name)}</h1><p class="note">${esc(r.ref.note)}</p><p class="fine">${pageLink(r.ref.p, r.ref.from)}</p><div class="chips">${r.targets.map(x => tag(x)).join('')}</div></div>`; };
