/* The kitchen around the recipes: shopping list, meals of the week, history, settings. */
'use strict';

/* ---------- shopping list ---------- */
const CART = '<svg viewBox="0 0 24 24" class="ico"><path d="M6 8h12l1.500 13h-15zM9 10V7a3 3 0 0 1 6 0v3"/></svg>';
const AISLE = [['Fruit and vegetables', ['veg', 'root', 'fruit', 'herb'], 'veg'], ['Meat and fish', ['meat', 'fish'], 'meat'], ['Dairy and eggs', ['dairy'], 'dairy'], ['Bread, pasta and grains', ['grain'], 'grain'], ['Cupboard', ['oil', 'sauce', 'nut', 'spice', 'heat', 'sweet'], 'oil'], ['Drinks', ['drink'], 'drink'], ['Everything else', [], 'dish']];
const aisleOf = e => { const i = e ? AISLE.findIndex(a => a[1].includes(e.group)) : -1; return i < 0 ? AISLE.length - 1 : i; };
/* the whole name must say so: water chestnuts are not water, salt cod is not salt */
const isWater = i => /^(?:(?:hot|cold|warm|boiling|lukewarm|tap|iced?|filtered|cooking) )*water$|^eau(?: (?:chaude|froide|tiède|bouillante|glacée|du robinet))?$/i.test(coreOf(i.t));
/* what most kitchens already have: left unticked when a recipe goes on the list */
const HOME = /^(?:(?:extra|virgin|extra-virgin|fine|coarse|flaky|sea|kosher|table|freshly|ground|cracked|black|white|neutral|gros|fin) )*(?:(?:salt|pepper|peppercorns?)(?: (?:and|&) (?:(?:freshly|ground|black) )*pepper)?|(?:olive |vegetable |sunflower |cooking )?oil|sel(?: fin| de mer)?(?: et poivre(?: noir)?)?|poivre(?: noir)?(?: moulu| du moulin)?|huile(?: d['’]olive| neutre| végétale| de tournesol)?(?: (?:extra[- ])?vierge(?: extra)?)?)(?: to taste)?$/i, atHome = i => HOME.test(coreOf(i.t));
const addShop = (L, r = '') => Notes.batch(() => L.forEach(i => Notes.save('shop', Notes.newId('s'), { s: i.s, t: i.t, q: i.q, r, done: false, at: Date.now() })));
/* what a name says beyond the ingredient itself: thighs are not breasts, but ripe tomatoes are tomatoes */
const DESC = new Set('large small medium big ripe fresh freshly chopped sliced diced minced whole piece of a the boneless skinless firm good organic gros grosse petit petite moyen moyenne beau belle mur mure frais fraiche bio de du des d la le les en coupe hache emince'.split(' '));
const cutOf = (name, e) => { const own = new Set([K.norm(e.label), ...(e.name ? [K.norm(e.name)] : []), French.norm(French.name(e.slug) || '')].join(' ').split(' ')); return [...new Set(K.norm(name).split(/[ ’'-]+/).filter(w => w && !own.has(w) && !own.has(w.replace(/s$/, '')) && !DESC.has(w)))].sort().join(' '); };
/* lines for the same thing become one: 2 onions for the stew and 1 for the soup are 3 onions */
function shopRows() {
  const G = new Map(); for (const x of Notes.live('shop').sort((a, b) => a.at - b.at)) { const name = coreOf(x.t), e = itemEnt(x), k = (e ? x.s + '|' + cutOf(name, e) : K.norm(name)) + (x.done ? '|d' : ''); if (!G.has(k)) G.set(k, { k, L: [], names: new Set(), e, done: x.done }); const g = G.get(k); g.L.push(x); g.names.add(name); }
  return [...G.values()].map(g => ({ ...g, name: [...g.names].sort((a, b) => a.length - b.length)[0], q: Amt.sum(g.L.map(x => x.q)), from: [...new Set(g.L.map(x => x.r).filter(Boolean))].map(r => Notes.get('pages', r)).filter(Boolean).map(titleOf) }));
}
function listView() {
  const R = shopRows(), open = R.filter(r => !r.done), done = R.filter(r => r.done), A = AISLE.map((a, i) => [a, open.filter(r => aisleOf(r.e) === i)]).filter(x => x[1].length);
  const row = r => `<li><button class="shopb" data-row="${esc(r.k)}" aria-pressed="${r.done}"><i class="tick"></i><span><b>${esc(M.cap(r.name))}</b>${r.from.length ? `<small>${esc(listNames(r.from))}</small>` : ''}</span>${r.q ? `<em>${esc(r.q)}</em>` : ''}</button></li>`;
  app.innerHTML = `<div class="screen shop"><header class="top flat"><h1>Shopping list</h1><span class="grow"></span>${open.length ? '<button id="sshare">Share</button>' : ''}</header>
  <form class="sadd" id="sadd"><input id="sq" placeholder="2 lemons" aria-label="Add to the list" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="main" aria-label="Add">+</button></form>
  ${A.map(([a, L]) => `<section style="--c:var(--g-${a[2]})"><h2 class="aisle">${icon(a[2])}${a[0]}</h2><ul class="srows">${L.map(row).join('')}</ul></section>`).join('')}
  ${done.length ? `<section><div class="fhead"><h2>In the basket</h2><button id="sclear">Clear these</button></div><ul class="srows">${done.map(row).join('')}</ul></section>` : ''}
  ${R.length ? '' : `<div class="pot empty">${CART}<p>Type what you need, or open a recipe and tap “Add to the shopping list”. Things are sorted the way a shop is laid out, and the same thing from two recipes is added up.</p>${Notes.live('plan').some(x => x.r && daysTo(x.d) >= 0) ? '<button class="main" id="sweek">Add this week’s meals</button>' : '<a class="btn" href="#cookbook">Go to my recipes</a>'}</div>`}</div>`;
  $('#sadd').onsubmit = e => { e.preventDefault(); const v = $('#sq').value.trim(); if (!v) return; const L = v.replace(/(\d),(?=\d)/g, '$1\u0001').split(/[,;\n]/).map(x => x.trim() && parseLine(x.replace(/\u0001/g, ','))).filter(Boolean); addShop(L); listView(); $('#sq').focus(); };
  $$('[data-row]').forEach(b => b.onclick = () => { const r = R.find(x => x.k === b.dataset.row); Notes.batch(() => r.L.forEach(x => Notes.patch('shop', x.id, { done: !r.done }))); b.setAttribute('aria-pressed', !r.done); const y = scrollY; setTimeout(() => { if (here === 'list' && !document.body.classList.contains('typing')) { hold(listView); scrollTo(0, y); } }, 320); });
  $('#sclear')?.addEventListener('click', () => { const was = done.flatMap(r => r.L); Notes.batch(() => was.forEach(x => Notes.drop('shop', x.id))); listView(); toast(`${count(was.length, 'line')} cleared.`, ['Undo', () => { Notes.batch(() => was.forEach(({ id, edited, ...v }) => Notes.restore('shop', id, v))); if (here === 'list') listView(); }]); });
  $('#sshare')?.addEventListener('click', () => share('Shopping list', A.map(([a, L]) => a[0] + '\n' + L.map(r => '- ' + [M.cap(r.name), r.q].filter(Boolean).join(', ')).join('\n')).join('\n\n'))); $('#sweek')?.addEventListener('click', weekToList);
}
const shopBadge = () => { const n = shopRows().filter(r => !r.done).length, b = $('#nshop'); b.textContent = n; b.hidden = !n; };
/* choose what to buy for one recipe */
function shopSheet(id) {
  const p = getRec(id), k = scaleOf(id, p), L = p.items.filter(i => !isWater(i)).map(i => ({ ...i, q: i.q && Amt.scale(i.q, k), on: !atHome(i) })), twice = Notes.live('shop').some(x => x.r === id && !x.done);
  openSheet(`<h2>What do you need?</h2>${peopleIn(p.serves) ? `<p class="fine">For ${+forNow(id, p).toFixed(1)}. Change it on the recipe.</p>` : ''}${twice ? '<p class="bnote plainnote">This recipe is already on your list. Adding it again adds the amounts up.</p>' : ''}<ul class="ticks buy">${L.map((i, x) => `<li><button data-b="${x}" aria-pressed="${i.on}"><i class="tick"></i><span>${esc(M.cap(i.t))}</span>${i.q ? `<em>${esc(i.q)}</em>` : ''}</button></li>`).join('')}</ul><div class="act"><button class="main" id="bgo"></button></div>`, s => {
    const say = () => { const n = L.filter(i => i.on).length; $('#bgo', s).textContent = n ? `Add ${count(n, 'thing')}` : 'Nothing to add'; $('#bgo', s).disabled = !n; }; say();
    $$('[data-b]', s).forEach(b => b.onclick = () => { const i = L[+b.dataset.b]; i.on = !i.on; b.setAttribute('aria-pressed', i.on); say(); }); $('#bgo', s).onclick = () => { const N = L.filter(i => i.on); addShop(N, id); closeSheet(); toast(`${count(N.length, 'thing')} on your list.`, ['#list', 'Open']); };
  });
}

/* ---------- meals of the week ---------- */
const plansOn = d => Notes.live('plan').filter(x => x.d === d).sort((a, b) => a.edited - b.edited), planName = x => { const p = x.r && Notes.get('pages', x.r); return p ? titleOf(p) : x.t; };
function weekView() {
  const D = Array.from({ length: 7 }, (_, i) => inDays(i)), any = D.some(d => plansOn(d).some(x => x.r)), cooked = logs();
  app.innerHTML = `<div class="screen week">${bar()}<h1>This week</h1>${D.map(d => { const L = plansOn(d); return `<section class="day"><div class="fhead"><h2>${daysTo(d) < 2 ? dayName(d) : say(d, { weekday: 'long' })} <small>${say(d, { day: 'numeric', month: 'short' })}</small></h2><button data-on="${d}" aria-label="Plan something for ${dayName(d)}">+</button></div>${L.length ? `<ul class="rrows">${L.map(x => { const p = x.r && Notes.get('pages', x.r), eaten = x.r && cooked.some(l => l.r === x.r && l.d === d); return `<li><${p ? `a href="#${to('r', x.r)}" data-for="${x.id}"` : 'div'}>${p ? art(p) : `<span class="art" style="--c:var(--g-dish)">${icon('dish')}</span>`}<span><b>${esc(planName(x))}</b><small>${eaten ? 'Cooked' : p ? esc([p.time, peopleIn(x.serves) && `for ${x.serves}`].filter(Boolean).join(' · ') || factsOf(p, [])) : ''}</small></span></${p ? 'a' : 'div'}><button class="lnkx" data-un="${x.id}" aria-label="Take ${esc(planName(x))} off">×</button></li>`; }).join('')}</ul>` : ''}</section>`; }).join('')}${any ? '<div class="act"><button class="main" id="wlist">Put the week on my shopping list</button></div>' : ''}</div>`;
  fillPics(app); bindFor(app); $$('[data-on]').forEach(b => b.onclick = () => pickMeal(b.dataset.on)); $('#wlist')?.addEventListener('click', weekToList);
  $$('[data-un]').forEach(b => b.onclick = () => { const was = Notes.drop('plan', b.dataset.un); weekView(); toast('Taken off the week.', ['Undo', () => { Notes.restore('plan', b.dataset.un, was); if (here === 'week') weekView(); }]); });
}
/* a planned meal opens for the number of people it was planned for */
const bindFor = root => $$('[data-for]', root).forEach(a => a.addEventListener('click', () => { const x = Notes.get('plan', a.dataset.for); if (peopleIn(x?.serves)) portions.set(x.r, peopleIn(x.serves)); }));
function pickMeal(d) {
  const by = logsBy(), P = Notes.live('pages').filter(p => !isBlank(p)).map(p => [score(p, by[p.id] || []), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  openSheet(`<div class="ask"><h2>${dayName(d)}</h2><input id="pq" placeholder="Search, or type a meal" aria-label="Search my recipes or type a meal" autocomplete="off" enterkeyhint="done"></div><ul class="res" id="pr"></ul>`, s => {
    let hits = []; const q = $('#pq', s), put = (r, t) => { Notes.save('plan', Notes.newId('m'), { d, r, t, serves: '' }); closeSheet(); if (here === 'week') weekView(); else if (here === 'home') homeView(); }, show = () => { const t = q.value.trim(), L = P.filter(p => !t || hasWord(p, t)); hits = L; $('#pr', s).innerHTML = (t ? `<li><button data-free style="--c:var(--g-dish)">${icon('dish')}<span><b>Write “${esc(q.value.trim())}”</b><small>Without a recipe</small></span></button></li>` : '') + L.slice(0, 30).map(p => `<li><button data-r="${p.id}" style="--c:var(--g-${mainOf(p)?.group || 'dish'})">${icon(mainOf(p)?.group || 'dish')}<span><b>${esc(titleOf(p))}</b><small>${esc(factsOf(p))}</small></span></button></li>`).join('') + (L.length || t ? '' : '<li class="fine">No recipes yet. Type a meal, such as leftovers.</li>'); };
    show(); q.oninput = show; q.onkeydown = e => { if (e.key !== 'Enter' || !q.value.trim()) return; const same = hits.find(p => plainOf(titleOf(p)) === plainOf(q.value.trim())) || hits.length === 1 && hits[0]; same ? put(same.id, titleOf(same)) : put('', q.value.trim()); }; $('#pr', s).onclick = e => { const b = e.target.closest('button'); if (b) b.dataset.r ? put(b.dataset.r, titleOf(Notes.get('pages', b.dataset.r))) : put('', q.value.trim()); };
  }, null, 'type');
}
function planSheet(id) {
  const p = getRec(id), draw = s => { $('#days', s).innerHTML = Array.from({ length: 7 }, (_, i) => inDays(i)).map(d => { const L = plansOn(d), on = L.some(x => x.r === id), other = L.filter(x => x.r !== id).map(planName); return `<button data-d="${d}" aria-pressed="${on}"><i class="tick"></i><span><b>${dayName(d)}</b>${other.length ? `<small>${esc(listNames(other))}</small>` : ''}</span></button>`; }).join(''); $$('[data-d]', s).forEach(b => b.onclick = () => { const d = b.dataset.d, x = plansOn(d).find(x => x.r === id); if (x) Notes.drop('plan', x.id); else Notes.save('plan', Notes.newId('m'), { d, r: id, t: titleOf(p), serves: String(+forNow(id, p).toFixed(1)) }); draw(s); }); };
  openSheet(`<h2>When will you cook it?</h2><div class="days" id="days"></div><div class="act"><button class="main" data-x>Done</button><a class="btn" href="#week">See the week</a></div>`, draw);
}
/* each planned meal goes on the list once, even when its lines were bought and cleared since */
function weekToList() {
  const had = new Set(store.get('bought', [])), on = new Set(Notes.live('shop').map(x => x.r)), L = Notes.live('plan').filter(x => x.r && daysTo(x.d) >= 0 && daysTo(x.d) < 7 && Notes.get('pages', x.r)), fresh = L.filter(x => !had.has(x.id) && !on.has(x.r));
  const put = M1 => { Notes.batch(() => M1.forEach(x => { const p = getRec(x.r), k = (peopleIn(x.serves) || baseOf(p)) / baseOf(p); addShop(p.items.filter(i => !isWater(i) && !atHome(i)).map(i => ({ ...i, q: i.q && Amt.scale(i.q, k) })), x.r); })); store.set('bought', [...new Set([...had, ...M1.map(x => x.id)])].slice(-200)); };
  put(fresh); sayThere(...(fresh.length ? [`${count(fresh.length, 'meal')} added. Salt, pepper and oil are left out.`] : ['Those meals have been on your list already.', ['Add again', () => { put(L); if (here === 'list') listView(); }]])); go('list');
}

/* ---------- history: what was cooked, and what was looked at ---------- */
let histTab = 'cooked';
const logRow = (l, bare) => { const p = l.r && Notes.get('pages', l.r); return `<li><button data-log="${l.id}">${bare ? '' : l.pic ? `<span class="art" data-pic="${esc(l.pic)}" style="--c:var(--g-dish)">${icon('dish')}</span>` : art(p || {})}<span><b>${bare ? esc(M.cap(dayName(l.d))) : esc(p ? titleOf(p) : l.t)}</b><small>${esc([bare ? '' : dayName(l.d), l.n].filter(Boolean).join(' · '))}</small></span>${l.v ? face(l.v) : ''}</button></li>`; };
const bindLogs = root => $$('[data-log]', root).forEach(b => b.onclick = () => logSheet(b.dataset.log));
function logSheet(lid) {
  const l = Notes.get('log', lid), p = l.r && Notes.get('pages', l.r), draw = () => here === 'history' ? historyView() : /^r-/.test(here) ? route() : null;
  openSheet(`<h2>${esc(p ? titleOf(p) : l.t)}</h2>${logForm(p || {}, l)}<div class="act"><button class="main" id="lgo">Save</button>${p && here !== to('r', l.r) ? `<a class="btn" href="#${to('r', l.r)}">Open the recipe</a>` : ''}<button class="quiet" id="ldel">Remove from history</button></div>`, s => {
    bindLogForm(s); $('#lgo', s).onclick = () => { saveLog(s, { ...(p || { title: l.t }), id: l.r }, lid); closeSheet(); draw(); }; $('#ldel', s).onclick = () => { const was = Notes.drop('log', lid); closeSheet(); draw(); toast('Removed from your history.', ['Undo', () => { Notes.restore('log', lid, was); draw(); }]); setTimeout(() => freePic(was?.pic), 6500); };
  });
}
function historyView() {
  const L = logs(), S = store.get('seen', []); app.innerHTML = `<div class="screen hist">${bar()}<h1>History</h1>${seg('ht', [['cooked', 'Cooked', L.length], ['seen', 'Looked at']], histTab)}<div id="hp"></div></div>`; const p = $('#hp');
  if (histTab === 'cooked') {
    const by = Object.create(null); L.forEach(l => (by[l.d.slice(0, 7)] ||= []).push(l)); p.innerHTML = L.length ? Object.entries(by).map(([m, X]) => `<h2>${say(m + '-15', { month: 'long', ...(m.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) })} <small>${count(X.length, 'dish', 'dishes')}</small></h2><ul class="log">${X.map(l => logRow(l)).join('')}</ul>`).join('') : `<div class="pot empty">${face(3)}<p>When you finish cooking a recipe, say how it was. It lands here, and the dishes you love rise to the top of your recipes.</p><a class="btn main" href="#cookbook">My recipes</a></div>`; fillPics(p); bindLogs(p);
  } else {
    const by = {}; S.forEach(x => (by[dayOf(x.at)] ||= []).push(x)); const KIND = { food: 'Ingredient', recipe: 'Your recipe', dish: 'Dish in the book', pot: 'A pot', family: 'Family', page: 'The book' }, G = x => x.kind === 'food' || x.kind === 'family' ? x.c : 'dish';
    p.innerHTML = S.length ? Object.entries(by).slice(0, 14).map(([d, X]) => `<h2>${dayName(d)}</h2><ul class="log">${X.slice(0, 30).map(x => `<li><button data-s1="${S.indexOf(x)}"><span class="art" style="--c:var(--g-${G(x)})">${icon(G(x))}</span><span><b>${esc(x.t)}</b><small>${KIND[x.kind] || ''}</small></span>${chev}</button></li>`).join('')}</ul>`).join('') + '<div class="act"><button class="quiet" id="sforget">Forget what I looked at</button></div><p class="fine">Kept on this device only.</p>' : '<p>Nothing yet.</p>';
    $$('[data-s1]', p).forEach(b => b.onclick = () => { const x = S[+b.dataset.s1]; if (x.kind === 'dish') return M.menu[x.c] && M.menu[x.c].title === x.t ? dishSheet(M.menu[x.c]) : go('dishes'); if (x.kind === 'pot') { const E = x.c.split(',').map(s => M.bySlug.get(s)).filter(e => e?.out); keepPot(); setPicks(E, ''); return go('combine'); } if (x.kind === 'recipe' && !Notes.get('pages', x.c)) return toast('That recipe is deleted.'); go(x.h); }); $('#sforget')?.addEventListener('click', () => { store.set('seen', []); recent = []; store.set('recent', []); historyView(); });
  }
  $$('[data-ht]').forEach(b => b.onclick = () => { histTab = b.dataset.ht; historyView(); });
}

/* ---------- settings ---------- */
const setTheme = v => { store.set('theme', v); if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v; $$('meta[name=theme-color]').forEach(m => m.content = '#43240f'); }; setTheme(store.get('theme', 'auto'));
function settingsView() {
  const gone = bin(), no = Notes.live('marks').filter(m => m.no).map(m => M.bySlug.get(m.id)).filter(Boolean), st = Hub.state, when = Hub.at ? new Date(Hub.at).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  app.innerHTML = `<div class="screen sets">${bar()}<h1>Settings</h1>
  <section><h2>Your recipes on every device</h2>${!Hub.available ? `<p>${saveText()} This copy of the app syncs by itself through your Claude account.</p>` : st === 'off' ? `<p>Right now your recipes live in this browser only. Free sync keeps them in a private GitHub repository that only you can open.</p><button class="main" id="hubgo">Set up free sync</button>` : `<p id="hubst"><b>${{ ok: 'In sync', syncing: 'Syncing…', offline: 'Waiting for a connection', error: 'Needs a look' }[st]}</b>${when ? `, last at ${when}` : ''}</p>${Hub.message ? `<p class="bnote plainnote">${esc(Hub.message)}</p>` : ''}<p class="fine">Repository: ${esc(Hub.repo)}</p><div class="act"><button id="hubnow">Sync now</button><button id="hubnew">Change the key</button><button class="quiet" id="huboff">Stop syncing on this device</button></div>`}</section>
  <section><h2>Backup</h2><p class="fine">One file with your recipes, history, lists, notes and favourites. Photos are not in it.</p><div class="act"><button id="bkup">Save a backup</button><label class="btn">Restore a backup<input id="rest" type="file" accept="application/json,.json"></label></div></section>
  ${gone.length ? `<section><h2>Recently deleted</h2><ul class="rows">${gone.map(x => `<li><button data-un="${x.id}"><span>${esc(titleOf(x.v))}<small>Deleted ${esc(dayName(dayOf(x.at)).replace(/^(Today|Yesterday)$/, w => w.toLowerCase()))}</small></span><b>Bring back</b></button></li>`).join('')}</ul><p class="fine">Kept 30 days on this device.</p></section>` : ''}
  <section><h2>Never suggested</h2>${no.length ? `<div class="chips">${no.map(e => `<button class="got" data-yes="${e.slug}">${esc(e.label)} ×</button>`).join('')}</div>` : '<p class="fine">Allergies and dislikes. The app will not suggest them, though the book’s own lists still show them.</p>'}<button id="noadd">Add an ingredient</button></section>
  <section><h2>Look</h2>${seg('th', [['auto', 'Like the phone'], ['light', 'Light'], ['dark', 'Dark']], store.get('theme', 'auto'))}</section>
  <section><h2>The book</h2><div class="links"><a href="#check">Check the app against the PDF${chev}</a></div></section></div>`;
  bindBackup(); $$('[data-un]').forEach(b => b.onclick = () => { unbin(b.dataset.un); settingsView(); toast('It is back in your recipes.', ['#' + to('r', b.dataset.un), 'Open']); }); $$('[data-th]').forEach(b => b.onclick = () => { setTheme(b.dataset.th); settingsView(); }); $('#noadd').onclick = () => picker('Never suggest', e => { Notes.patch('marks', e.slug, { no: true }); settingsView(); }, true); $$('[data-yes]').forEach(b => b.onclick = () => { Notes.patch('marks', b.dataset.yes, { no: false }); settingsView(); });
  $('#hubgo')?.addEventListener('click', hubSheet); $('#hubnew')?.addEventListener('click', hubSheet); $('#hubnow')?.addEventListener('click', () => Hub.sync()); $('#huboff')?.addEventListener('click', () => { Hub.disconnect(); settingsView(); toast('This device no longer syncs. Your recipes are still here.'); });
}
/* three steps, two of them on GitHub */
function hubSheet() {
  const user = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1] || '', name = 'pairing-atlas-recipes', q = o => new URLSearchParams(o).toString();
  openSheet(`<h2>Free sync</h2><ol class="read setup"><li><p><b>Make a private repository.</b> The page opens filled in: check that it says Private, then tap Create.</p><a class="btn" target="_blank" rel="noopener" href="https://github.com/new?${q({ name, visibility: 'private', description: 'My recipes, kept by Pairing atlas' })}">Open GitHub</a></li>
  <li><p><b>Make a key for it.</b> Under “Repository access” choose “Only select repositories” and pick ${name}. Check that “Contents” says Read and write, then tap Generate and copy the key.</p><a class="btn" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?${q({ name: 'Pairing atlas', description: 'Lets the app save recipes in one private repository', contents: 'write', expires_in: 366 })}">Open GitHub</a></li>
  <li><p><b>Bring them here.</b></p><label class="col">Repository<input id="hrepo" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(Hub.repo || (user ? user + '/' : '') + name)}"></label><label class="col">Key<input id="hkey" type="password" autocomplete="off" autocapitalize="off" placeholder="github_pat_…"></label></li></ol><p class="fine">The key stays on this device. It opens that one repository and nothing else. Do the last step again on your other devices.</p><p class="warnt" id="hmsg" role="alert"></p><div class="act"><button class="main" id="hgo">Connect</button></div>`, s => {
    $('#hgo', s).onclick = async () => { const b = $('#hgo', s); b.disabled = true; b.textContent = 'Checking…'; try { await Hub.connect({ repo: $('#hrepo', s).value, token: $('#hkey', s).value }); closeSheet(); settingsView(); toast('Connected. Your recipes are on their way.'); } catch (e) { $('#hmsg', s).textContent = e.message; b.disabled = false; b.textContent = 'Connect'; } };
  }, null, 'type');
}
function bindBackup() {
  $('#bkup').onclick = async () => {
    const name = `pairing-atlas-${today()}.json`, data = Notes.dump();
    if (window.claude?.use) { try { const d = await claude.use('downloads'); if (!d) throw Error(); await d.save({ filename: name, data }); } catch { toast('The backup was not saved.'); } return; } // inside claude.ai the page cannot start a download itself
    const f = new File([data], name, { type: 'application/json' });
    if (phone() && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#rest').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const text = await f.text(), { n, older } = Notes.load(text), said = x => `${count(x, 'entry', 'entries')} restored.`; settingsView(); e.target.value = '';
    if (!older) return toast(n ? said(n) : 'Everything in that backup is already here.');
    openSheet(`<h2>${n ? said(n) : 'Nothing was missing'}</h2><p>${count(older, 'entry', 'entries')} changed here since that backup. The newer version was kept.</p><div class="act"><button class="main" data-x>Keep the newer ones</button><button id="old1">Go back to the backup’s</button></div>`, s => { $('#old1', s).onclick = () => { const r = Notes.load(text, true); closeSheet(); settingsView(); toast(said(r.n)); }; }); } catch { toast('That file is not a Pairing atlas backup.'); } };
}
Hub.on(() => { if (here === 'settings' && !$('#sheet').open) settingsView(); $$('.savest').forEach(x => x.textContent = saveText()); });
