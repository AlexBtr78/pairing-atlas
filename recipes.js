/* Recipes of your own, with their techniques and tools. */
'use strict';
/* ---------- techniques and tools ---------- */
const techTag = (t, x = '', c = '') => `<button class="tag${c}" data-tech="${t}" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}<span>${Kit.TECH[t][0]}${x}</span></button>`, toolTag = (o, x = '') => `<button class="tool" data-tool="${o}">${Kit.toolIcon(o)}<span><b>${Kit.TOOLS[o][0]}</b>${x ? `<small>${x}</small>` : ''}</span></button>`;
const cooks = (e, t) => !!e.has.Techniques?.has(t), OWN = '<p class="fine">Tools are the app’s own suggestion. The book does not list any.</p>';
/* what a recipe needs: read from its title, method and ingredients, then corrected by hand (yes and no lists) */
function kitOf(p) {
  const w = p.how || {}, z = p.tools || {}, m = Kit.read(p.steps || ''), auto = [...m.how, ...Kit.read(p.title || '').how], how = Kit.techOrder([...auto, ...(w.yes || [])].filter(t => !(w.no || []).includes(t))), E = recEnts(p), why = new Map(), add = (o, r) => { if ((z.no || []).includes(o)) return; if (!why.has(o)) why.set(o, []); if (r && !why.get(o).includes(r)) why.get(o).push(r); };
  for (const i of p.items || []) { const e = itemEnt(i); Kit.prep(e ? e.sub : '', e ? e.label : '', i.t).forEach(o => add(o, e ? e.label : i.t)); }
  const meat = E.some(e => e.group === 'meat'); for (const t of how) Kit.TECH[t][2].forEach(o => { if (o !== 'thermo' || meat || t === 'deepfry') add(o, t === 'raw' ? 'for what stays raw' : 'to ' + Kit.TECH[t][0].toLowerCase()); }); m.tools.forEach(o => add(o, 'in your method')); (z.yes || []).forEach(o => { if (Kit.TOOLS[o]) add(o, why.has(o) ? '' : 'added by you'); });
  const fit = Kit.T.map(t => [t, E.filter(e => cooks(e, t))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length), known = E.filter(e => e.has.Techniques?.size);
  return { how, tools: Kit.inOrder([...why.keys()]), why, fit, known, E };
}
/* flip one entry by hand: field is 'how' or 'tools' */
const setKit = (id, field, x, on) => putRec(id, o => { const k = o[field] || {}, yes = (k.yes || []).filter(y => y !== x), no = (k.no || []).filter(y => y !== x); (on ? yes : no).push(x); o[field] = { yes, no }; });
const because = L => esc(L.length > 2 ? L.slice(0, 2).join(', ') + ` and ${L.length - 2} more` : L.join(', '));
function paintKit(id) {
  const a = $('#ktech'), b = $('#ktools'); if (!a || !b) { if (here === to('r', id)) { const y = scrollY; recipeView(id); scrollTo(0, y); } return; } const p = getRec(id), k = kitOf(p), more = k.fit.filter(([t]) => !k.how.includes(t) && !(p.how?.no || []).includes(t)).slice(0, k.how.length ? 2 : 4), n = k.known.length;
  a.innerHTML = `${more.length || k.how.length ? '' : '<p class="fine">Name one in your method, or choose it here.</p>'}<div class="chips">${k.how.map(t => techTag(t)).join('')}${more.map(([t, L]) => techTag(t, n > 1 ? `<small>${L.length === n ? `suits all ${n}` : `suits ${L.length} of ${n}`}</small>` : `<small>suits ${esc(L[0].label)}</small>`, ' sug')).join('')}</div><button class="lnk" data-alltech>All techniques</button>`;
  b.innerHTML = `${k.tools.length ? `<div class="tools">${k.tools.map(o => toolTag(o, because(k.why.get(o)))).join('')}</div>` : '<p class="fine">They appear here as you add ingredients and steps.</p>'}<button id="addtool">Add a tool</button>${OWN}`;
  $$('[data-tech]', a).forEach(x => x.onclick = () => { const t = x.dataset.tech; if (x.classList.contains('sug')) { setKit(id, 'how', t, true); paintKit(id); } else techSheet(t, id); }); $('[data-alltech]', a).onclick = () => allTech(id);
  $$('[data-tool]', b).forEach(x => x.onclick = () => toolSheet(x.dataset.tool, id)); $('#addtool').onclick = () => allTools(id);
}
/* one technique: how it works, what to use, and what the book cooks this way */
function techSheet(t, id, e) {
  const [name, heat, tools, how] = Kit.TECH[t], k = id && kitOf(getRec(id)), on = k?.how.includes(t), mine = k ? k.E.filter(x => cooks(x, t)) : [], all = M.ents.filter(x => x.charts.length && cooks(x, t)).length;
  openSheet(`<p class="fam-of" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}${Kit.HEAT[heat][0]}</p><h2>${name}</h2><p>${how}</p>${mine.length ? `<p><b>From the book:</b> it suits ${esc(listNames(mine.map(x => x.label)))} in this recipe.</p>` : e && cooks(e, t) ? `<p><b>From the book:</b> it suits ${esc(e.label)}.</p>` : ''}<h3>What you need</h3><div class="tools">${tools.map(o => toolTag(o, esc(Kit.TOOLS[o][3]))).join('')}</div>${OWN}
  <div class="act">${id ? `<button class="${on ? '' : 'main'}" data-flip>${on ? 'Remove from the recipe' : 'Use in the recipe'}</button>` : ''}${all ? `<button data-see>See the ${fmt(all)} ingredients it suits</button>` : ''}</div>`, s => {
    $('[data-flip]', s)?.addEventListener('click', () => { setKit(id, 'how', t, !on); closeSheet(); paintKit(id); }); $('[data-see]', s)?.addEventListener('click', () => { filt = { Techniques: t }; query = ''; closeSheet(); if (here === 'find') findOut(); else go('find'); }); $$('[data-tool]', s).forEach(x => x.onclick = () => toolSheet(x.dataset.tool));
  });
}
function toolSheet(o, id) {
  const [name, shelf, , use, swap] = Kit.TOOLS[o], k = id && kitOf(getRec(id)), on = k?.why.get(o);
  openSheet(`<p class="fam-of" style="--c:var(--choc)">${Kit.toolIcon(o)}${shelf}</p><h2>${name}</h2><p>${use}</p>${on?.length ? `<p><b>Here:</b> ${esc(listNames(on))}.</p>` : ''}${swap ? `<h3>Do not have one?</h3><p>${swap}</p>` : ''}${OWN}${id ? `<div class="act"><button class="${on ? '' : 'main'}" data-flip>${on ? 'Remove from the recipe' : 'Add to the recipe'}</button></div>` : ''}`, s => { $('[data-flip]', s)?.addEventListener('click', () => { setKit(id, 'tools', o, !on); closeSheet(); paintKit(id); }); });
}
/* full lists, tapped on and off */
function allTech(id) {
  const k = () => kitOf(getRec(id)), F = new Map(k().fit), n = k().known.length, row = t => `<li><button data-tick="${t}" aria-pressed="${k().how.includes(t)}"><span class="who" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}<span>${Kit.TECH[t][0]}<small>${F.has(t) ? 'Book: ' + because(F.get(t).map(e => e.label)) : Kit.TECH[t][3]}</small></span></span><i class="tick"></i></button></li>`, rest = Kit.T.filter(t => !F.has(t));
  openSheet(`<h2>How is it cooked?</h2>${F.size ? `<h3>${n === 1 ? 'The book suggests' : 'The book suggests, best fit first'}</h3><ul class="rows">${[...F.keys()].map(row).join('')}</ul>${rest.length ? '<h3>Other techniques</h3>' : ''}` : ''}<ul class="rows">${rest.map(row).join('')}</ul><div class="act"><button class="main" data-x>Done</button></div>`, s => { $$('[data-tick]', s).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; setKit(id, 'how', b.dataset.tick, on); b.setAttribute('aria-pressed', on); }); }, () => paintKit(id));
}
function allTools(id) {
  const k = kitOf(getRec(id)), by = {}; Kit.O.forEach(o => (by[Kit.TOOLS[o][1]] ||= []).push(o));
  openSheet(`<h2>Tools</h2>${Object.entries(by).map(([shelf, L]) => `<h3>${shelf}</h3><ul class="rows">${L.map(o => `<li><button data-tick="${o}" aria-pressed="${k.why.has(o)}"><span class="who" style="--c:var(--choc)">${Kit.toolIcon(o)}<span>${Kit.TOOLS[o][0]}<small>${Kit.TOOLS[o][3]}</small></span></span><i class="tick"></i></button></li>`).join('')}</ul>`).join('')}<div class="act"><button class="main" data-x>Done</button></div>`, s => { $$('[data-tick]', s).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; setKit(id, 'tools', b.dataset.tick, on); b.setAttribute('aria-pressed', on); }); }, () => paintKit(id));
}
/* the same on an ingredient's own page */
function kitPart(e, printed) {
  const L = Kit.techOrder([...(e.has.Techniques || [])]), P = ['world', 'dish', 'idea'].includes(e.group) ? [] : Kit.inOrder(Kit.prep(e.sub, e.label)); if (!L.length && !P.length && !printed) return '';
  return `<section class="kit"><h2>${L.length || printed ? P.length ? 'Techniques and tools' : 'Techniques' : 'Tools'}</h2>${L.length ? `<div class="chips">${L.map(t => techTag(t)).join('')}</div>` : ''}${printed ? `<p class="fine">In the book: ${printed}</p>` : ''}${P.length ? `<div class="tools">${P.map(o => toolTag(o, 'to prepare it')).join('')}</div>${OWN}` : ''}</section>`;
}

/* ---------- My recipes ---------- */
const saveText = () => Notes.state === 'full' ? 'This device is full: the last changes are not saved. Make a backup, then free some space.' : Hub.state !== 'off' ? { syncing: 'Saving to your private repository…', ok: 'Saved here and in your private repository.', offline: 'Saved here. It will sync when you are back online.', error: 'Saved here. The sync needs a look, in Settings.' }[Hub.state] : { saved: 'Saved privately to your Claude account.', saving: 'Saving…', local: 'Saved on this device only.' }[Notes.state];
/* an ingredient typed by the cook, tied to the book. fr: the recipe is in French, so French names are tried first ("raisin" is a grape there) */
const VAGUE = new Set('water,juice,leaf,leave,powder,dish,ice,fresh,white,red,green,black,food,seed,piece,sauce,flavor,ground,sweet,hot,good,other'.split(','));
function linkTo(name, fr = French.is(name)) {
  const french = () => { const e = M.bySlug.get(French.slug(name) || ''); return e?.out && isFood(e) ? e : null; }; if (fr) { const e = french(); if (e) return e; }
  const w = K.norm(name.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/,| - /)[0]).split(' ').filter(Boolean);
  for (let n = w.length; n; n--) { let any = null; for (let i = w.length - n; i >= 0; i--) { const k = w.slice(i, i + n).join(' '), e = n === 1 && w.length > 1 && VAGUE.has(k) ? null : M.find(k) || brit(k); if (!e || !e.out || !isFood(e)) continue; if (e.charts.length) return e; any ||= e; } if (any) return any; } return fr ? null : french();
}
function parseLine(text, fr) { const m = Amt.line(text); if (!m) return null; const e = linkTo(m.t, fr ?? French.is(text)); return { s: e ? e.slug : '', t: m.t, q: m.q }; }
const itemEnt = i => { const e = i.s && M.bySlug.get(i.s); return e?.out ? e : null; }, recEnts = p => [...new Set((p.items || []).map(itemEnt).filter(e => e && e.slug !== 't-water'))];
const getRec = id => { const { wait, ...o } = Notes.get('pages', id) || {}; return { ...o, items: (o.items || []).map(i => ({ ...i })) }; }, putRec = (id, f) => { const o = getRec(id); f(o); Notes.save('pages', id, o); };
const newRec = (o = {}) => { const id = Notes.newId('r'); Notes.save('pages', id, { title: '', items: [], steps: '', notes: '', serves: '', time: '', made: Date.now(), ...o }); go(to('e', id)); return id; };
const stepsOf = p => (p.steps || '').split('\n').map(s => s.trim()).filter(Boolean), titleOf = p => p.title || 'Untitled recipe', isBlank = p => !(p.title || '').trim() && !(p.items || []).length && !(p.steps || '').trim() && !(p.notes || '').trim() && !p.pic;
const hasWord = (p, s) => (titleOf(p) + ' ' + (p.tags || []).join(' ') + ' ' + (p.items || []).map(i => i.t + ' ' + (itemEnt(i)?.label || '')).join(' ')).toLowerCase().includes(s);

/* ---------- what was cooked, and how it was ---------- */
const FACE = ['', 'M8.500 16.500c2-2 5-2 7 0', 'M8 14.500c2 2 6 2 8 0', 'M7 13.500c1 5.500 9 5.500 10 0z'], VERDICT = ['', 'Not again', 'Good', 'Loved it'];
const face = v => `<svg viewBox="0 0 24 24" class="ico face f${v}" role="img" aria-label="${VERDICT[v]}"><circle cx="12" cy="12" r="9.500"/><path d="M9 9v.800M15 9v.800"/><path d="${FACE[v]}"/></svg>`;
const byDay = (a, b) => b.d.localeCompare(a.d) || b.edited - a.edited, logs = id => Notes.live('log').filter(l => !id || l.r === id).sort(byDay);
/* one number to sort by: how it was liked, how often it comes back, and a heart */
function score(p, L = logs(p.id)) { const V = L.filter(l => l.v), like = V.length ? V.reduce((a, l) => a + l.v, 0) / V.length : 0; return (like ? (like - 1.5) * 2 : 0) + Math.log2(1 + L.length) + (p.fav ? 1.5 : 0); }
const bestDishes = () => { const by = {}; logs().forEach(l => (by[l.r] ||= []).push(l)); return Notes.live('pages').map(p => [score(p, by[p.id] || []), p]).filter(x => x[0] >= 1.5).sort((a, b) => b[0] - a[0]).map(x => x[1]); };
const cookedText = L => L.length ? L.length === 1 ? `Cooked ${dayName(L[0].d).replace(/^(Today|Yesterday)/, w => w.toLowerCase())}` : `Cooked ${L.length} times` : '';

/* ---------- pictures: the cook's own, or a cover drawn from the main ingredient ---------- */
const mainOf = p => { const E = recEnts(p); return E.find(e => e.group === 'meat' || e.group === 'fish') || E.find(e => !isBasic(e) && !['herb', 'spice', 'heat', 'oil', 'sauce'].includes(e.group)) || E[0]; };
function art(p, cls = '') {
  const e = mainOf(p), g = e ? e.group : 'dish', rest = [...new Set(recEnts(p).map(x => x.group))].filter(x => x !== g).slice(0, 2);
  return `<span class="art ${cls}" style="--c:var(--g-${g})"${p.pic ? ` data-pic="${esc(p.pic)}"` : ''}>${icon(g)}${rest.map(x => icon(x, 'sm')).join('')}</span>`;
}
const fillPics = root => $$('[data-pic]', root).forEach(async x => { const u = await Pics.url(x.dataset.pic); if (!u || !x.isConnected || $('img', x)) return; const im = new Image(); im.alt = ''; im.onload = () => x.classList.add('has'); im.src = u; x.append(im); });
const factsOf = (p, L = logs(p.id)) => [p.time, p.serves && (/^\d+$/.test(p.serves) ? 'for ' + p.serves : p.serves), cookedText(L)].filter(Boolean).join(' · ');
const recipeRows = L => `<ul class="rrows">${L.map(p => `<li><a href="#${to('r', p.id)}">${art(p)}<span><b>${esc(titleOf(p))}</b><small>${esc(factsOf(p) || count((p.items || []).length, 'ingredient'))}</small></span>${chev}</a></li>`).join('')}</ul>`;
const recipeCard = (p, L = logs(p.id)) => { const v = L.find(l => l.v)?.v; return `<a class="rcard" href="#${to('r', p.id)}">${art(p)}<b>${esc(titleOf(p))}</b><small>${esc([p.time, cookedText(L)].filter(Boolean).join(' · ') || count((p.items || []).length, 'ingredient'))}</small>${v === 3 ? face(3) : ''}${p.fav ? `<i class="fav">${HEART}</i>` : ''}</a>`; };

/* ---------- the recipe box ---------- */
const shelfOf = { q: '', sort: 'new', tag: '' }, SORT = [['new', 'Recent'], ['best', 'Best'], ['quick', 'Quick'], ['az', 'A to Z']];
function cookbookView() {
  const P = Notes.live('pages').filter(p => !isBlank(p)), all = logs(), week = Notes.live('plan').filter(x => daysTo(x.d) >= 0 && daysTo(x.d) < 7), tags = [...new Set(P.flatMap(p => p.tags || []))].sort(), by = {}; all.forEach(l => (by[l.r] ||= []).push(l)); if (shelfOf.tag && shelfOf.tag !== '♥' && !tags.includes(shelfOf.tag)) shelfOf.tag = '';
  app.innerHTML = `<div class="screen cook"><header class="top flat"><h1>My recipes</h1><span class="grow"></span><button data-new class="main">+ Add</button></header>
  ${P.length || all.length ? `<div class="duo"><a href="#week"><b>This week</b><small>${week.length ? count(week.length, 'meal') + ' planned' : 'Nothing planned yet'}</small></a><a href="#history"><b>History</b><small>${all.length ? count(all.length, 'dish', 'dishes') + ' cooked' : 'What you cook lands here'}</small></a></div>` : ''}
  ${P.length > 3 ? `<div class="sbar low"><label><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg><input id="rq" type="search" placeholder="A name or an ingredient" aria-label="Search my recipes" autocomplete="off" value="${esc(shelfOf.q)}"></label></div>${seg('sort', SORT, shelfOf.sort)}` : ''}
  ${tags.length || P.some(p => p.fav) ? `<div class="shelfs">${P.some(p => p.fav) ? `<button data-tag="♥" aria-pressed="${shelfOf.tag === '♥'}">Favourites</button>` : ''}${tags.map(t => `<button data-tag="${esc(t)}" aria-pressed="${shelfOf.tag === t}">${esc(t)}</button>`).join('')}</div>` : ''}
  <div id="shelf"></div>
  ${P.length ? '' : `<div class="pot empty">${icon('dish')}<h2>Your cookbook starts here</h2><p>Paste a recipe from any website, or write your own. The book then suggests what to add and warns about pairings it advises against.</p><button data-new class="main">Add a recipe</button><p class="or"><a href="#dishes">Or start from a chef’s dish in the book</a></p></div>`}</div>`;
  const draw = () => {
    const s = shelfOf.q.trim().toLowerCase(); let L = P.filter(p => (!s || s.split(/\s*,\s*|\s+/).every(w => hasWord(p, w)) || (p.items || []).some(i => i.s && i.s === French.slug(s))) && (!shelfOf.tag || (shelfOf.tag === '♥' ? p.fav : (p.tags || []).includes(shelfOf.tag))));
    if (shelfOf.sort === 'best') L = L.map(p => [score(p, by[p.id] || []), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]); else if (shelfOf.sort === 'quick') L = L.map(p => [Amt.minutes(p.time || '') ?? 1e9, p]).sort((a, b) => a[0] - b[0]).map(x => x[1]); else if (shelfOf.sort === 'az') L.sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
    $('#shelf').innerHTML = L.length ? `<div class="rgrid">${L.map(p => recipeCard(p, by[p.id] || [])).join('')}</div>` : P.length ? '<p>No recipe of yours fits.</p>' : ''; fillPics($('#shelf'));
  };
  $$('[data-new]').forEach(b => b.onclick = addRecipe); if ($('#rq')) $('#rq').oninput = e => { shelfOf.q = e.target.value; draw(); };
  $$('[data-sort]').forEach(b => b.onclick = () => { shelfOf.sort = b.dataset.sort; $$('[data-sort]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }); $$('[data-tag]').forEach(b => b.onclick = () => { shelfOf.tag = shelfOf.tag === b.dataset.tag ? '' : b.dataset.tag; $$('[data-tag]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tag === shelfOf.tag)); draw(); }); draw();
}
function addRecipe() {
  openSheet(`<h2>Add a recipe</h2><div class="picks"><button data-a="paste"><b>Paste a recipe</b><small>From a website, a note or a message. The app sorts it out.</small>${chev}</button><button data-a="write"><b>Write it yourself</b><small>Start with a blank page</small>${chev}</button>${picks.length > 1 ? `<button data-a="pot"><b>Use what is in the pot</b><small>${esc(nameMany(picks.map(p => p.label)))}</small>${chev}</button>` : ''}<button data-a="dish"><b>Start from a chef’s dish</b><small>${M.menu.length} dishes named in the book</small>${chev}</button></div>`, s => {
    $$('[data-a]', s).forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'paste') return pasteRecipe(); closeSheet(); if (a === 'write') newRec(); else if (a === 'dish') go('dishes'); else newRec({ title: M.cap(nameMany(picks.map(p => p.label))), items: picks.map(p => ({ s: p.slug, t: p.label, q: '' })) }); });
  });
}
function readRecipe(text) {
  const r = Amt.recipe(text), fr = French.is([r.title, ...r.items, ...r.steps].join('\n')); return { title: r.title, serves: r.serves, time: r.time, items: r.items.map(x => parseLine(x, fr)).filter(Boolean), steps: r.steps.map(s => s.replace(/\s*\n\s*/g, ' ')).join('\n'), notes: r.notes, src: r.source };
}
function pasteRecipe() {
  openSheet(`<div class="ask"><h2>Paste a recipe</h2></div><p class="fine">Copy the whole recipe, title included, then paste it here. English and French both work.</p>${navigator.clipboard?.readText ? '<button id="pget">Paste what I copied</button>' : ''}<textarea id="ptext2" rows="9" aria-label="The recipe" placeholder="Okra stew&#10;Serves 4&#10;400 g okra&#10;…"></textarea><p class="fine" id="pmsg" role="status"></p><div class="act"><button class="main" id="pgo">Read it</button></div>`, s => {
    const t = $('#ptext2', s); $('#pget', s)?.addEventListener('click', async () => { try { t.value = await navigator.clipboard.readText(); $('#pgo', s).click(); } catch { $('#pmsg', s).textContent = 'The browser did not allow it. Press and hold in the box, then choose Paste.'; t.focus(); } });
    $('#pgo', s).onclick = () => { if (!t.value.trim()) return t.focus(); const r = readRecipe(t.value); if (!r.items.length && !r.steps) { $('#pmsg', s).textContent = 'No ingredients or steps found in there. Check that the whole recipe was copied.'; return; } closeSheet(); sayThere(`${count(r.items.length, 'ingredient')} and ${count(stepsOf(r).length, 'step')} read. Check them over.`); newRec(r); };
  }, null, 'type');
}

/* ---------- one recipe, to read ---------- */
const portions = new Map(); // the number of people chosen on this visit
const baseOf = p => { const m = /\d+(?:[.,]\d+)?/.exec(p.serves || ''); return m ? Math.max(1, parseFloat(m[0].replace(',', '.'))) : 1; }, forNow = (id, p) => portions.get(id) || baseOf(p), scaleOf = (id, p) => forNow(id, p) / baseOf(p);
const amount = (i, k) => i.q ? `<b>${esc(Amt.scale(i.q, k))}</b> ` : '', lineText = (i, k = 1) => [i.q && Amt.scale(i.q, k), i.t].filter(Boolean).join(' ');
/* the times named in a step, as buttons that start a timer */
function timed(text) { let out = '', at = 0; for (const t of Amt.times(text)) { out += esc(text.slice(at, t.at)) + `<button class="time" data-sec="${t.sec}"${t.max > t.sec ? ` data-max="${t.max}"` : ''}>${esc(text.substr(t.at, t.len))}</button>`; at = t.at + t.len; } return out + esc(text.slice(at)); }
const bindTimes = (root, name) => $$('.time', root).forEach(b => b.onclick = () => Timers.add(+b.dataset.sec, name(b)));
function recipeView(id) {
  const p = Notes.get('pages', id); if (!p) return go('cookbook'); seen('recipe', here, titleOf(p), id);
  const L = logs(id), items = p.items || [], S = stepsOf(p), I = ideas(p), base = baseOf(p), k = kitOf(p), word = /[a-zà-ÿ]{3,}/i.exec((p.serves || '').replace(/\b(people|persons?|personnes?|servings?|portions?|serves|for|pour)\b/gi, ''))?.[0];
  app.innerHTML = `<article class="screen recipe view">${bar(`<button id="rfav" class="round" aria-pressed="${!!p.fav}" aria-label="Favourite">${HEART}</button><button id="rmore" class="round" aria-label="More"><svg viewBox="0 0 24 24" class="ico"><path d="M5 12h.010M12 12h.010M19 12h.010" stroke-width="3.500"/></svg></button>`)}
  ${art(p, 'hero2')}<h1>${esc(titleOf(p))}</h1><p class="facts1">${esc([p.time, count(items.length, 'ingredient'), cookedText(L)].filter(Boolean).join(' · '))}</p>${(p.tags || []).length ? `<div class="chips">${p.tags.map(t => `<span class="got">${esc(t)}</span>`).join('')}</div>` : ''}
  ${clashes(I ? I.bad : [])}
  <div class="rhead"><h2>Ingredients</h2>${items.some(i => i.q) ? `<div class="people" role="group" aria-label="${word ? esc(M.cap(word)) : p.serves ? 'People' : 'Quantity'}"><button data-less aria-label="Less">−</button><output id="ppl"></output><button data-moreq aria-label="More">+</button></div>` : ''}</div>
  <div id="ingr"></div>${items.length ? '<button id="shop" class="wide">Add to the shopping list</button>' : `<p class="fine">No ingredients yet. <a href="#${to('e', id)}">Add some</a></p>`}
  <h2>Method</h2>${S.length ? `<ol class="read">${S.map(s => `<li><p>${timed(s)}</p></li>`).join('')}</ol>` : `<p class="fine">No steps yet. <a href="#${to('e', id)}">Write them</a></p>`}
  ${p.notes ? `<h2>Notes</h2><p class="bnote plainnote">${esc(p.notes)}</p>` : ''}
  ${I ? `<a class="card go" href="#${to('i', id)}"><span><b>Ideas from the book</b><small>${I.mix.length ? esc(M.cap(listNames(mixed(worth(I.mix), 3, 1).map(w => w.label)))) + ' would fit' : 'How these ingredients get on'}</small></span>${chev}</a>` : ''}
  ${k.how.length || k.tools.length ? `<h2>Technique and tools</h2>${k.how.length ? `<div class="chips">${k.how.map(t => techTag(t)).join('')}</div>` : ''}${k.tools.length ? `<div class="chips kitc">${k.tools.map(o => `<button class="tag" data-tool="${o}" style="--c:var(--choc)">${Kit.toolIcon(o)}<span>${Kit.TOOLS[o][0]}</span></button>`).join('')}</div>` : ''}` : ''}
  ${L.length ? `<h2>Cooked before</h2><ul class="log">${L.slice(0, 5).map(l => logRow(l, 1)).join('')}</ul>${L.length > 5 ? '<a href="#history">All of them</a>' : ''}` : ''}
  ${p.src ? `<p class="fine src">${/^https:\/\/[^\s"<>]+$/i.test(p.src) ? `From <a href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${esc(p.src.replace(/^https:\/\/(www\.)?/i, '').split('/')[0])}</a>` : esc(p.src)}</p>` : ''}
  ${items.length || S.length ? `<div class="dock"><button id="plan">Plan it</button><a class="btn main" href="#${to('k', id)}">Start cooking</a></div>` : ''}</article>`;
  fillPics(app); bindPairs(app); bindTimes(app, b => titleOf(p)); bindLogs(app);
  const paint = () => {
    const n = forNow(id, p), r = n / base; if ($('#ppl')) $('#ppl').innerHTML = p.serves ? `<b>${String(+n.toFixed(1)).replace('.', '.')}</b> <small>${esc(word || (n === 1 ? 'person' : 'people'))}</small>` : `<b>×${+n.toFixed(2)}</b>`;
    $('#ingr').innerHTML = `<ul class="ing view">${items.map((i, x) => { const e = itemEnt(i); return `<li><button class="it" data-it="${x}">${e ? `<i style="--c:var(--g-${e.group})">${icon(e.group)}</i>` : '<i class="un"></i>'}<span>${amount(i, r)}${esc(i.t)}</span></button></li>`; }).join('')}</ul>`;
    $$('[data-it]').forEach(b => b.onclick = () => lookItem(items[+b.dataset.it], id));
  };
  const step = d => { const n = forNow(id, p), s = p.serves ? 1 : n + d < 1 || n < 1 ? .5 : 1; portions.set(id, Math.min(99, Math.max(p.serves ? 1 : .5, n + d * s))); paint(); }; $('[data-less]')?.addEventListener('click', () => step(-1)); $('[data-moreq]')?.addEventListener('click', () => step(1)); paint();
  $('#rfav').onclick = () => { const v = !Notes.get('pages', id).fav; Notes.patch('pages', id, { fav: v }); $('#rfav').setAttribute('aria-pressed', v); }; $('#rmore').onclick = () => moreSheet(id); $('#shop')?.addEventListener('click', () => shopSheet(id)); $('#plan')?.addEventListener('click', () => planSheet(id));
  $$('.recipe [data-tech]').forEach(b => b.onclick = () => techSheet(b.dataset.tech, id)); $$('.recipe [data-tool]').forEach(b => b.onclick = () => toolSheet(b.dataset.tool, id));
}
/* one line of a recipe: what the book says about it here */
function lookItem(i, id) {
  const e = itemEnt(i), E = recEnts(getRec(id)).filter(x => x !== e); if (!e) return openSheet(`<h2>${esc(M.cap(i.t))}</h2><p>The book has no entry tied to this line, so it gets no suggestions.</p><div class="act"><a class="btn main" href="#${to('e', id)}">Edit the recipe</a></div>`);
  const Q = E.map(x => [x, M.rate(e, x)]), good = Q.filter(q => q[1].lvl && !q[1].bad).sort((a, b) => b[1].s - a[1].s), bad = Q.filter(q => q[1].bad);
  openSheet(`<p class="fam-of" style="--c:var(--g-${e.group})">${icon(e.group)}${gname(e.group)}</p><h2>${esc(M.cap(i.t))}</h2>${bad.length ? clashes(bad.map(([x]) => [e, x])) : ''}${good.length ? `<h3>In this recipe it goes with</h3><ul class="rows">${good.slice(0, 6).map(([x, q]) => `<li><button data-pair="${e.id}|${x.id}"><span>${esc(M.cap(x.label))}</span>${stars(q.lvl)}</button></li>`).join('')}</ul>` : '<p>The book does not pair it with the rest of this recipe. That is not a warning.</p>'}<div class="act"><a class="btn main" href="#${e.slug}">Open ${esc(e.label)}</a></div>`, s => bindPairs(s));
}
function shareText(id) { const p = getRec(id), r = scaleOf(id, p); return [titleOf(p), [p.time, p.serves && `for ${forNow(id, p)}`].filter(Boolean).join(', '), '', ...p.items.map(i => '- ' + lineText(i, r)), '', ...stepsOf(p).map((s, n) => `${n + 1}. ${s}`), ...(p.notes ? ['', p.notes] : [])].join('\n').replace(/\n{3,}/g, '\n\n').trim(); }
async function share(title, text) { if (navigator.share) try { await navigator.share({ title, text }); return; } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it where you like.'); } catch { openSheet(`<h2>Copy this</h2><textarea rows="12" readonly>${esc(text)}</textarea>`); } }
function moreSheet(id) {
  openSheet(`<h2>${esc(titleOf(getRec(id)))}</h2><div class="picks"><button data-a="edit"><b>Edit</b>${chev}</button><button data-a="log"><b>I cooked this</b><small>Add it to the history</small>${chev}</button><button data-a="share"><b>Share as text</b>${chev}</button><button data-a="copy"><b>Make a copy</b><small>To try a variation</small>${chev}</button><button data-a="del" class="bad"><b>Delete</b>${chev}</button></div>`, s => {
    $$('[data-a]', s).forEach(b => b.onclick = () => { const a = b.dataset.a, p = getRec(id); closeSheet();
      if (a === 'edit') go(to('e', id)); else if (a === 'log') doneSheet(id); else if (a === 'share') share(titleOf(p), shareText(id)); else if (a === 'copy') { const { edited, ...o } = p; newRec({ ...o, title: titleOf(p) + ', variation', fav: false, made: Date.now() }); } else dropRec(id); });
  });
}
function dropRec(id) { const was = Notes.drop('pages', id), plans = Notes.live('plan').filter(x => x.r === id).map(x => [x.id, Notes.drop('plan', x.id)]); sayThere(`${titleOf(was)} is deleted.`, ['Undo', () => { Notes.restore('pages', id, was); plans.forEach(([k, v]) => Notes.restore('plan', k, v)); go(to('r', id)); }]); go('cookbook'); }

/* ---------- one recipe, to change ---------- */
const TAGS = ['Starter', 'Main', 'Side', 'Dessert', 'Breakfast', 'Snack', 'Drink', 'Sauce'];
function editView(id, keep) {
  const p = Notes.get('pages', id); if (!p) return go('cookbook'); const y = scrollY, items = p.items || [], again = () => { if (here === to('e', id)) editView(id, 1); }, own = (p.tags || []).filter(t => !TAGS.includes(t));
  app.innerHTML = `<div class="screen recipe edit">${bar('<button class="main" id="rdone">Done</button>')}<textarea id="rt" class="rtitle" rows="1" aria-label="Title" placeholder="Name this dish">${esc(p.title || '')}</textarea>
  <div class="facts"><label>Serves<input id="rserves" inputmode="text" maxlength="24" placeholder="4" value="${esc(p.serves || '')}"></label><label>Time<input id="rtime" maxlength="24" placeholder="45 min" value="${esc(p.time || '')}"></label></div>
  <div class="photo">${p.pic ? `${art(p, 'hero2')}<div class="act"><label class="btn">Change the photo<input id="rpic" type="file" accept="image/*"></label><button id="nopic">Remove it</button></div>` : `<label class="btn wide"><svg viewBox="0 0 24 24" class="ico"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>Add a photo<input id="rpic" type="file" accept="image/*"></label>`}</div>
  <h2>Ingredients</h2>${items.length ? `<ul class="ing">${items.map((i, k) => { const e = itemEnt(i); return `<li><button class="it" data-it="${k}">${e ? `<i style="--c:var(--g-${e.group})">${icon(e.group)}</i>` : '<i class="un"></i>'}<span>${i.q ? `<b>${esc(i.q)}</b> ` : ''}${esc(i.t)}</span></button><button data-k="${k}" aria-label="Remove ${esc(i.t)}">×</button></li>`; }).join('')}</ul>` : '<p class="fine">Add them one by one, or paste a whole list.</p>'}
  <button id="addi" class="wide">+ Add ingredients</button>
  <h2>Method</h2><ol class="steps"></ol><button id="addstep">+ Add a step</button>
  <h2>Notes</h2><textarea id="rn" rows="3" aria-label="Notes" placeholder="What worked, what to change">${esc(p.notes || '')}</textarea>
  <h2>Kind of dish</h2><div class="chips tagset">${TAGS.map(t => `<button data-tag="${t}" aria-pressed="${(p.tags || []).includes(t)}">${t}</button>`).join('')}${own.map(t => `<button data-tag="${esc(t)}" aria-pressed="true">${esc(t)}</button>`).join('')}<button id="owntag">+ Your own</button></div>
  <details class="plain" id="kitfold"><summary>Technique and tools <small>Found in your steps</small></summary><h3>Technique</h3><div id="ktech"></div><h3>Tools</h3><div id="ktools"></div></details>
  <label class="srcin">Where it comes from<input id="rsrc" maxlength="300" placeholder="A link, a book, a person" value="${esc(p.src || '')}"></label>
  <p class="fine savest">${saveText()}</p><div class="act"><button class="main" id="rdone2">Done</button><button id="del" class="quiet">Delete this recipe</button></div></div>`;
  fillPics(app); const auto = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }, title = $('#rt'); auto(title);
  title.oninput = () => { auto(title); putRec(id, o => o.title = title.value.replace(/\n/g, ' ')); }; title.onchange = () => paintKit(id); title.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); title.blur(); } };
  $('#rserves').oninput = e => { portions.delete(id); putRec(id, o => o.serves = e.target.value); }; $('#rtime').oninput = e => putRec(id, o => o.time = e.target.value); $('#rsrc').oninput = e => putRec(id, o => o.src = e.target.value.trim());
  const leave = () => { const q = Notes.get('pages', id); if (!q || isBlank(q)) goBack(); else upTo(to('r', id)); }; $('#rdone').onclick = $('#rdone2').onclick = leave;
  $('#rpic').onchange = async e => { const f = e.target.files[0]; if (!f) return; toast('Adding the photo…'); try { const n = await Pics.add(f), old = getRec(id).pic; putRec(id, o => o.pic = n); if (old) Pics.drop(old); toast('Photo added.'); again(); } catch (x) { toast(x.message); } };
  $('#nopic')?.addEventListener('click', () => { const old = p.pic; putRec(id, o => o.pic = ''); again(); let kept = false; toast('Photo removed.', ['Undo', () => { kept = true; putRec(id, o => o.pic = old); again(); }]); setTimeout(() => { if (!kept) Pics.drop(old); }, 6500); });
  $$('[data-it]').forEach(b => b.onclick = () => itemSheet(id, +b.dataset.it, again)); $$('[data-k]').forEach(b => b.onclick = () => { const x = +b.dataset.k, was = items[x]; putRec(id, o => o.items.splice(x, 1)); again(); toast(`${M.cap(was.t)} removed.`, ['Undo', () => { putRec(id, o => o.items.splice(x, 0, was)); again(); }]); });
  $('#addi').onclick = () => addSheet(id, again);
  $$('[data-tag]').forEach(b => b.onclick = () => { const t = b.dataset.tag, on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); putRec(id, o => o.tags = on ? [...new Set([...(o.tags || []), t])] : (o.tags || []).filter(x => x !== t)); });
  $('#owntag').onclick = () => openSheet(`<div class="ask"><h2>Your own label</h2><input id="pq" maxlength="24" placeholder="Sunday lunch" aria-label="Label" autocomplete="off" enterkeyhint="done"></div>${tagsInUse().length ? `<div class="chips">${tagsInUse().map(t => `<button data-t2="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}<div class="act"><button class="main" id="tgo">Add it</button></div>`, s => { const put = t => { t = t.trim(); closeSheet(); if (t) { putRec(id, o => o.tags = [...new Set([...(o.tags || []), t])]); again(); } }; $('#tgo', s).onclick = () => put($('#pq', s).value); $('#pq', s).onkeydown = e => { if (e.key === 'Enter') put(e.target.value); }; $$('[data-t2]', s).forEach(b => b.onclick = () => put(b.dataset.t2)); $('#pq', s).focus(); }, null, 'type');
  /* one box per step; Enter starts the next, Backspace in an empty one removes it */
  let kt; paintKit(id); const ol = $('.steps'), saveSteps = () => { putRec(id, o => o.steps = $$('textarea', ol).map(t => t.value.trim()).filter(Boolean).join('\n')); clearTimeout(kt); kt = setTimeout(() => { if (here === to('e', id)) paintKit(id); }, 500); };
  const step = (text, after) => { const li = document.createElement('li'), t = document.createElement('textarea'); t.rows = 1; t.value = text; t.placeholder = 'What happens in this step'; t.setAttribute('aria-label', 'Step'); li.append(t); after ? after.after(li) : ol.append(li); auto(t);
    t.oninput = () => { if (t.value.includes('\n')) { const [a, ...r] = t.value.split('\n'); t.value = a; auto(t); let last = li; r.forEach(x => last = step(x.trim(), last)); $('textarea', last).focus(); } auto(t); saveSteps(); };
    t.onkeydown = e => { if (e.key === 'Backspace' && !t.value && ol.children.length > 1) { e.preventDefault(); const q = li.previousElementSibling || li.nextElementSibling; li.remove(); $('textarea', q).focus(); saveSteps(); } }; return li; };
  const S = stepsOf(p); (S.length ? S : ['']).forEach(x => step(x)); $('#addstep').onclick = () => $('textarea', step('')).focus();
  $('#rn').oninput = e => putRec(id, o => o.notes = e.target.value); $('#del').onclick = () => dropRec(id); if (keep) scrollTo(0, y);
}
const tagsInUse = () => [...new Set(Notes.live('pages').flatMap(p => p.tags || []))].filter(t => !TAGS.includes(t)).sort();

/* ---------- ideas from the book for one recipe ---------- */
function ideas(p) {
  const E = recEnts(p); if (!E.length) return null; const R = M.combine(E).filter(r => isFood(r.e) && !barred(r.e)), ok = R.filter(r => !r.bad.length).map(r => ({ e: r.e, label: r.e.label, r, n: r.n, rank: r.n * 1e4 + r.sum * 10 + r.min, sub: suitText(r.lv, E), lvl: Math.max(1, Math.round(r.sum / r.n)) })).sort((a, b) => b.rank - a.rank || b.r.use - a.r.use);
  const on = getOn(E);
  const aff = E.length > 1 ? M.trios(E).filter(a => !a.miss.some(m => m.e && barred(m.e))) : [], MAIN = ['meat', 'fish'], hasMain = E.some(e => MAIN.includes(e.group)); return { E, ok, mix: hasMain ? ok.filter(w => !MAIN.includes(w.e.group)) : ok, bad: on.bad, strong: on.yes, on, aff }; // a dish with its meat or fish is not offered another in the mix
}
/* a mix of families, so the first ideas are not six vegetables */
function mixed(L, n, cap) { const c = {}, out = []; for (const w of L) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
const rec = { id: null, fam: null, more: 0 };
function ideaPane(box, id, I, add) {
  const n = I.E.length, G = {}; I.ok.forEach(w => (G[w.e.group] ||= []).push(w)); if (!G[rec.fam]) rec.fam = null; const L = rec.fam ? G[rec.fam].slice(0, 14) : mixed(worth(I.mix), 10, 2), best2 = I.strong.filter(x => x[2].lvl > 2).slice(0, 4), aff = I.aff.filter(a => a.miss.length), done = I.aff.filter(a => !a.miss.length);
  box.innerHTML = `<p class="cap">Based on ${esc(listNames(I.E.slice(0, 6).map(e => e.label)))}${n > 6 ? `, and ${n - 6} more` : ''}.</p>
  ${clashes(I.bad)}
  <h2>What to add</h2><div class="shelfs"><button data-g="" aria-pressed="${!rec.fam}">A mix</button>${Fam.order.filter(g => G[g]).map(g => `<button data-g="${g}" aria-pressed="${g === rec.fam}" style="--c:var(--g-${g})">${icon(g)}${Fam.GROUPS[g][2]}</button>`).join('')}</div>
  <ul class="rows adds">${L.map((w, i) => `<li><button data-why="${i}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(M.cap(w.label))}<small>${w.sub}</small></span></span>${n > 1 ? bars(w.r.lv, 1) : stars(w.lvl)}</button><button data-plus="${i}" aria-label="Add ${esc(w.label)}">+</button></li>`).join('')}</ul>
  ${n > 1 ? '<p class="fine">One bar for each of your ingredients, in your order. Taller is a stronger match, a dash is not in the book.</p>' : ''}<button id="wheelit">See ${n === 1 ? 'it' : 'them'} on the wheel</button>
  ${best2.length ? `<h2>Already strong together</h2><ul class="rows">${best2.map(([a, b, q], i) => `<li><button data-strong="${i}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${marks(a, b, q)}</button></li>`).join('')}</ul>` : ''}
  ${gapBox(I.on.gaps, n)}
  ${done.length ? `<h2>Affinities you already have</h2>${done.slice(0, 4).map(a => `<p class="print">${rich(K.blocks[a.i])}</p>`).join('')}` : ''}
  ${aff.length ? `<h2>Affinities within reach</h2><p class="cap">Groups the book prints together that use at least two of yours. Tap a missing part to add it.</p><div id="raff">${affCards(aff, rec.more ? 40 : 5)}</div>${aff.length > 5 && !rec.more ? `<button id="moreaff">Show more of ${aff.length}</button>` : ''}` : ''}`;
  const again = () => ideasView(id, 1); $$('[data-g]', box).forEach(b => b.onclick = () => { rec.fam = b.dataset.g || null; again(); }); $('.shelfs [aria-pressed=true]', box)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  $$('[data-plus]', box).forEach(b => b.onclick = () => add(L[+b.dataset.plus].e)); $$('[data-why]', box).forEach(b => b.onclick = () => comboSheet(L[+b.dataset.why].r, I.E, ['Add to the recipe', add])); bindPairs(box); $$('[data-strong]', box).forEach(b => b.onclick = () => pairSheet(...best2[+b.dataset.strong]));
  $('#wheelit').onclick = () => { keepPot(); setPicks(I.E.slice(), ''); cst = {}; go('combine'); }; if (aff.length) bindCards($('#raff'), aff, add); $('#moreaff')?.addEventListener('click', () => { rec.more = 1; again(); });
}
function ideasView(id, keep) {
  const p = Notes.get('pages', id); if (!p) return go('cookbook'); if (rec.id !== id) Object.assign(rec, { id, fam: null, more: 0 }); const I = ideas(p), y = scrollY;
  app.innerHTML = `<div class="screen recipe">${bar()}<h1>Ideas for ${esc(titleOf(p))}</h1><div id="rp"></div></div>`;
  if (!I) { $('#rp').innerHTML = `<p>None of its ingredients is tied to the book yet.</p><a class="btn main" href="#${to('e', id)}">Edit the recipe</a>`; return; }
  const add = e => { const item = { s: e.slug, t: e.label, q: '' }; putRec(id, o => o.items.push(item)); ideasView(id, 1); toast(`${M.cap(e.label)} is in the recipe.`, ['Undo', () => { putRec(id, o => { const k = o.items.map(i => i.s).lastIndexOf(e.slug); if (k >= 0) o.items.splice(k, 1); }); if (here === to('i', id)) ideasView(id, 1); }]); };
  ideaPane($('#rp'), id, I, add); if (keep) scrollTo(0, y);
}
/* the box stays at the top of the screen, above the keyboard, and stays open so several can be added in a row */
function addSheet(id, done) {
  let added = [], E = [], first = null; const p0 = getRec(id), fr = French.is([p0.title, ...p0.items.map(i => i.t), p0.steps].join('\n')), asItem = (e, m) => ({ s: e.slug, t: e.label, q: m.q }), parse = t => parseLine(t, fr || French.is(t));
  openSheet(`<div class="ask"><h2>Add ingredients</h2><input id="pq" type="text" placeholder="200 g okra" aria-label="Ingredient, with its amount" autocomplete="off" autocapitalize="off" enterkeyhint="done"></div><div id="pa" class="chips"></div><ul class="res" id="pr"></ul>`, s => {
    const q = $('#pq', s), put = i => { putRec(id, o => o.items.push(i)); added.push(i); q.value = ''; show(); q.focus(); };
    const show = () => {
      const m = q.value.trim() && parse(q.value), own = m && m.s ? M.bySlug.get(m.s) : null; E = m ? findEnts(m.t.split(',')[0], 12, isFood) : []; $('#pa', s).innerHTML = added.map(i => `<span class="got">✓ ${esc(lineText(i))}</span>`).join('');
      const mine = m ? `<li><button data-own style="--c:${own ? `var(--g-${own.group})` : 'var(--none)'}">${icon(own ? own.group : 'dish')}<span><b>Add “${esc(lineText(m))}”</b><small>${own ? own.label.toLowerCase() === m.t.toLowerCase() ? Fam.subName(own.sub) : `The book knows it as ${esc(own.label)}` : 'As typed. Not in the book, so it gets no suggestions'}</small></span></button></li>` : ''; E = E.filter(e => e !== own); first = own || !E.length ? null : E[0];
      $('#pr', s).innerHTML = m ? (own ? mine : '') + E.map(e => `<li><button data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${m.q ? esc(m.q) + ' ' : ''}${esc(m.q ? e.label : M.cap(e.label))}</b><small>${Fam.subName(e.sub)}</small></span></button></li>`).join('') + (own ? '' : mine) : `<li class="fine">Type an amount and a name, then press Enter. <button class="lnk" data-paste>Paste a whole list instead</button></li>`;
    };
    const paste = (text = '') => { $('.sbody', s).innerHTML = `<div class="ask"><h2>Paste your list</h2></div><textarea id="pl" rows="9" aria-label="Ingredient list, one per line" placeholder="400 g okra&#10;2 tomatoes&#10;1 onion, sliced">${esc(text)}</textarea><div class="act"><button class="main" id="pgo">Add these</button></div>`; const t = $('#pl', s); t.focus(); $('#pgo', s).onclick = () => { const f = fr || French.is(t.value), L = t.value.split('\n').map(x => x.trim() && parseLine(x, f)).filter(Boolean); putRec(id, o => o.items.push(...L)); closeSheet(); if (L.length) toast(`${count(L.length, 'ingredient')} added, ${L.filter(i => i.s).length} known to the book.`); }; };
    show(); q.addEventListener('input', show); q.addEventListener('paste', e => { const t = e.clipboardData?.getData('text') || ''; if (/\n/.test(t.trim())) { e.preventDefault(); paste(t.trim()); } }); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const m = q.value.trim() && parse(q.value); if (m) { show(); put(first ? asItem(first, m) : m); } } });
    $('#pr', s).onclick = e => { if (e.target.closest('[data-paste]')) return paste(); const b = e.target.closest('button'); if (!b) return; const m = parse(q.value); if (!m) return; put(b.dataset.e != null ? asItem(M.ents[+b.dataset.e], m) : m); }; q.focus();
  }, done, 'type');
}
function itemSheet(id, k, done) {
  const P = getRec(id), i = P.items[k], e = itemEnt(i), last = P.items.length - 1; if (!i) return;
  openSheet(`<div class="ask"><h2>${esc(M.cap(i.t))}</h2></div><div class="two"><label>Amount<input id="iq" autocomplete="off" value="${esc(i.q || '')}"></label><label>Name<input id="in" autocomplete="off" value="${esc(i.t)}"></label></div>
  <p class="mark" id="isay">${e ? `The book knows it as ${tag(e)}` : 'Not tied to the book, so it gets no suggestions.'}</p><div class="act"><button id="ilink">${e ? 'Tie to something else' : 'Tie to the book'}</button>${e ? '<button id="iun">Untie</button>' : ''}${k ? '<button data-mv="-1">Move up</button>' : ''}${k < last ? '<button data-mv="1">Move down</button>' : ''}</div><div class="act"><button class="main" data-x>Done</button></div>`, s => {
    const put = f => putRec(id, o => o.items[k] && f(o.items[k])); $('#iq', s).oninput = x => put(o => o.q = x.target.value.trim()); $('#in', s).oninput = x => { if (x.target.value.trim()) put(o => o.t = x.target.value.trim()); };
    $$('[data-mv]', s).forEach(b => b.onclick = () => { const j = k + +b.dataset.mv; putRec(id, o => { const [x] = o.items.splice(k, 1); o.items.splice(j, 0, x); }); done(); itemSheet(id, j, done); });
    $('#ilink', s).onclick = () => { picker('Tie to the book', x => { put(o => o.s = x.slug); done(); }, true); }; $('#iun', s)?.addEventListener('click', () => { put(o => o.s = ''); closeSheet(); });
  }, done, 'type');
}
/* put an ingredient into one of the recipes */
function toRecipe(e) {
  const P = Notes.live('pages'), item = { s: e.slug, t: e.label, q: '' }; if (!P.length) return newRec({ items: [item] }); const has = p => (p.items || []).some(i => i.s === e.slug), L = [...P.filter(p => !has(p)), ...P.filter(has)];
  openSheet(`<h2>Add ${esc(e.label)} to</h2><ul class="rows">${L.map((p, i) => `<li><button data-r="${i}"><span>${esc(titleOf(p))}${has(p) ? '<small>Already has it</small>' : ''}</span></button></li>`).join('')}</ul><div class="act"><button id="rnew">A new recipe</button></div>`, s => {
    $$('[data-r]', s).forEach(b => b.onclick = () => { const p = L[+b.dataset.r]; closeSheet(); if (has(p)) return go(to('r', p.id)); putRec(p.id, o => o.items.push(item)); if (state.e === e) mineOf(e); toast(`Added to ${titleOf(p)}.`, ['#' + to('r', p.id), 'Open it']); }); $('#rnew', s).onclick = () => { closeSheet(); newRec({ items: [item] }); };
  });
}
function mineOf(e) { const b = $('#inrec'); if (!b) return; const P = Notes.live('pages').filter(p => (p.items || []).some(i => i.s === e.slug)); b.innerHTML = P.length ? recipeRows(P) : `<p class="fine">No recipe of yours uses ${esc(e.label)} yet.</p>`; fillPics(b); }
