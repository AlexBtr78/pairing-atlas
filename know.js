/* The knowledge base: everything the app knows, in folders. Ingredients, techniques, tools, the book, what the cook added, and the settings.
   Any entry can be changed or added by hand. Only what was changed is kept (Notes, kind kb), laid over the app's own text, so it can always be put back. */
'use strict';
const pencil = '<svg viewBox="0 0 24 24" class="ico"><path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/></svg>';
/* ---------- techniques ---------- */
const Hows = (() => {
  let L = null, by = new Map(), RE = null, word = new Map(), rev = -1;
  const SHELVES = ['Preparing', 'Cutting', 'In water and steam', 'In the pan', 'In the oven', 'In hot oil', 'Over fire', 'Eggs, cream and sugar', 'Dough and baking', 'Sauces and binding', 'Serving and judging', 'Preserving'];
  let B = null; const base = () => B ||= Larder.blocks(TECHNIQUES).map(b => ({ id: Larder.slugOf(b.name), ...b.f, name: b.name, steps: b.steps.join('\n'), avoid: (b.many.avoid || []).join('\n'), planb: (b.many.planb || []).join('\n') }));
  function all() {
    if (L && rev === Notes.rev) return L; rev = Notes.rev; const ed = new Map(Notes.live('kb').filter(x => x.k === 'how').map(x => [x.id.slice(2), x]));
    L = base().map(h => ed.has(h.id) ? { ...h, ...ed.get(h.id).f, edited: true } : h); for (const [id, x] of ed) if (x.own) L.push({ id, shelf: 'Preparing', ...x.f, name: x.f.name || 'Unnamed', own: true });
    by = new Map(L.map(h => [h.id, h])); word = new Map(); for (const h of L) for (const w of Larder.names(h.words || h.name)) if (!word.has(w.toLowerCase())) word.set(w.toLowerCase(), h.id);
    const W = [...word.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); RE = new RegExp(`(^|[^\\p{L}-])(${W.join('|')})(?![\\p{L}-])`, 'giu'); return L;
  }
  /* a technique by its name or by one of the words for it */
  const named = s => { all(); const k = s.trim().toLowerCase(); return by.get(Larder.slugOf(k)) || by.get(word.get(k)) || null; };
  /* {at, len, id} for each one a text mentions. "chop the" counts as "chop" */
  function inText(text) { all(); const out = []; for (const m of text.matchAll(RE)) out.push({ at: m.index + m[1].length, len: m[2].replace(/ (?:the|a|an|it|them|in|into|of)$/i, '').length, id: word.get(m[2].toLowerCase()) }); return out; }
  return { SHELVES, all, named, inText, base: id => base().find(h => h.id === id), get: id => { all(); return by.get(id) || null; } };
})();
/* ---------- tools ---------- */
/* the cook's own go into the same table as the app's, so that every list of tools has them */
const Gear = (() => {
  const base = Object.fromEntries(Object.entries(Kit.TOOLS).map(([k, v]) => [k, [...v]]));
  function apply() {
    for (const k in Kit.TOOLS) if (!base[k]) delete Kit.TOOLS[k]; else Kit.TOOLS[k] = [...base[k]];
    for (const x of Notes.live('kb')) if (x.k === 'tool') { const id = x.id.slice(2), b = base[id], f = x.f; if (!b && !x.own) continue; const v = b ? [...b] : ['Unnamed', 'Handling', '=board', '', '']; if (f.name) v[0] = f.name; if (Kit.SHELVES.includes(f.shelf)) v[1] = f.shelf; if (f.what != null) v[3] = f.what; if (f.or != null) v[4] = f.or; Kit.TOOLS[id] = v; }
    Kit.O.splice(0, Kit.O.length, ...Object.keys(Kit.TOOLS));
  }
  return { apply, base };
})();
/* The tools the cook owns. Until they say so, only what nearly every kitchen has. Small things never stand in the way of a recipe: its page says what to use instead */
const Own = (() => {
  const USUAL = 'chef paring board peeler boxgrater bowl whisk colander sieve pot saucepan frying lid dish sheet oven spatula woodspoon slotted ladle scissors plate cutlery glass jug towels teatowel foil paper cling bag jar kettle'.split(' ');
  const SMALL = new Set('paring bread boning fillet carving board peeler juicer bowl whisk masher colander sieve cracker slotted tongs spatula thermo scissors cutter mallet cloth spinner funnel lid rack paper foil skewers scale jug ladle woodspoon brush scraper chopsticks string gloves piping towels teatowel weight jar bag cling shaker jigger strainer barspoon mixglass muddler glass kettle plate cutlery grater boxgrater pin'.split(' '));
  const at = () => Notes.get('kb', 's-tools'), set = () => at() !== null, list = () => new Set(at()?.f.have?.split(' ').filter(o => Kit.TOOLS[o]) || (set() ? [] : USUAL)), save = L => Notes.save('kb', 's-tools', { k: 'sift', f: { have: [...L].join(' ') } });
  const flip = o => { const L = list(); save(L.has(o) ? [...L].filter(x => x !== o) : [...L, o]); };
  /* what a recipe needs, the oven included, and what of it is not there. big: only what decides whether it can be made */
  const needs = r => r.needs ||= [...new Set([...r.tools.map(t => Kit.toolOf(t)), r.steps.some(s => /^oven/i.test(s.heat)) && 'oven'].filter(Boolean))], lacks = (r, big, L = list()) => needs(r).filter(o => !L.has(o) && !(big && SMALL.has(o)));
  return { set, list, flip, needs, lacks, isSmall: o => SMALL.has(o) };
})();
/* after a change: ingredients, tools and techniques are put together again */
function relearn() { const P = picks.map(p => p.slug); Gear.apply(); M = window.BOOK = Larder.apply(M); picks = P.map(s => M.bySlug.get(s)).filter(e => e?.out); states.clear(); badge(); Shelf.forget(); }

/* where a page is, like the path of a file. Each part is a link */
const CRUMB = { know: 'Knowledge', 'know-mytools': 'My tools', 'know-food': 'Ingredients', 'know-how': 'Techniques', 'know-tool': 'Tools', 'know-book': 'The book', 'know-mine': 'Yours' };
const crumbs = L => `<nav class="crumbs" aria-label="Where this is">${L.map(h => `<a href="#${h}">${esc(CRUMB[h] || (h.startsWith('f-') ? gname(h.slice(2)) : h.startsWith('know-how-') ? Hows.SHELVES.find(s => Larder.slugOf(s) === h.slice(9)) : ''))}</a>`).join('')}</nav>`;

const Know = (() => {
  let kq = '';
  const folder = (h, pic, name, n, sub, hue) => `<li><a href="#${h}">${pic ? `<i class="ball"${hue ? ` style="--c:${hue}"` : ''}>${pic}</i>` : ''}<span><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${n != null ? `<em>${fmt(n)}</em>` : ''}${chev}</a></li>`;
  const svg = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, PIC = { how: svg('M4 20l9-9M13 11c-1-3 0-6 4-8 1 4 0 7-4 8zM5 9l3-3M9 5l1-1M4 13l1-1'), book: svg('M12 7c-2-1.700-4.500-2-8-2v13c3.500 0 6 .300 8 2 2-1.700 4.500-2 8-2V5c-3.500 0-6 .300-8 2zM12 7v13'), mine: svg('M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20z'), sync: svg('M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5'), src: svg('M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'), rec: svg('M6 3h12v18H6zM9 8h6M9 12h6M9 16h3') };
  const screen = (html, tint = '') => { app.innerHTML = `<div class="screen know${tint ? ' tint' : ''}"${tint ? ` style="--c:${tint}"` : ''}>${html}</div>`; }, more = (k, words) => `<button class="more" data-new="${k}">${words}</button>`;
  const bindNew = () => $$('[data-new]').forEach(b => b.onclick = () => edit(b.dataset.new));
  const foods = () => M.ents.filter(e => e.charts.length || e.x || e.in.size), count1 = L => L.length;

  /* ---------- the first page: a search in everything, and the folders ---------- */
  function home() {
    screen(`<h1>Knowledge</h1><label class="ask1"><input id="kq" type="search" placeholder="blanch, kombu, wok" aria-label="Search everything" autocomplete="off" autocapitalize="off" enterkeyhint="search" value="${esc(kq)}"><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg></label><div id="kout"></div>`);
    const q = $('#kq'); let tm; q.addEventListener('input', () => { kq = q.value; clearTimeout(tm); tm = setTimeout(out, 100); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); out();
  }
  function out() {
    const box = $('#kout'), s = kq.trim(); if (!box) return;
    if (s.length > 1) {
      const k = Cookbook.flat(s), hit = t => { const x = ' ' + Cookbook.flat(t); return x.includes(' ' + k); }, H = Hows.all().filter(h => hit(h.name + ' ' + (h.words || ''))).slice(0, 8), T = Kit.O.filter(o => hit(Kit.TOOLS[o][0])).slice(0, 8), F = findHits(s, 8), R = Shelf.search(s).slice(0, 5);
      const part = (n, L) => L.length ? `<h2>${n}</h2><ul class="folders">${L.join('')}</ul>` : '';
      box.innerHTML = part('Techniques', H.map(h => folder('how-' + h.id, '', h.name, null, h.about))) + part('Ingredients', F.map(({ e, as }) => folder(e.slug, icon(e.group), M.cap(e.label), null, [as, gname(e.group)].filter(Boolean).join(' · '), `var(--g-${e.group})`))) + part('Tools', T.map(o => folder('tool-' + o, Kit.toolIcon(o), Kit.TOOLS[o][0], null, Kit.TOOLS[o][1]))) + part('Recipes', R.map(r => folder(toR(r.id), kindIcon(r.kind || 'larder'), twoNames(r.name)[0], null, r.taste || ''))) || '<p class="none">Nothing by that name. Try a shorter word.</p>'; return;
    }
    const mine = Notes.live('kb').filter(x => x.k !== 'sift').length + Notes.live('log').filter(l => l.n).length;
    box.innerHTML = `<ul class="folders lg">${folder('know-food', icon('herb'), 'Ingredients', count1(foods()), 'The book’s, and the ones it does not have', 'var(--g-herb)')}${folder('know-how', PIC.how, 'Techniques', Hows.all().length, 'How to do it, step by step', 'var(--g-sauce)')}${folder('know-tool', Kit.toolIcon('chef'), 'Tools', Kit.O.length, 'What for, and what else would do', 'var(--g-drink)')}${folder('know-book', PIC.book, 'The book', null, 'The Flavor Bible, page by page', 'var(--g-sweet)')}${folder('recipes', PIC.rec, 'Recipes', Cookbook.all().length + yours().length, 'By kind, by kitchen, by taste', 'var(--g-grain)')}</ul>
    <h2>Your side</h2><ul class="folders">${folder('know-mine', PIC.mine, 'Yours', mine || null, 'What you added, changed and noted')}${folder('keep', PIC.sync, 'Backup and sync', null, Hub.state === 'off' ? saveText() : { ok: 'In sync', syncing: 'Syncing', offline: 'Waiting for a connection', error: 'Needs a look' }[Hub.state])}</ul>
    <h2>Add something</h2><div class="chips"><button data-new="food">Ingredient</button><button data-new="how">Technique</button><button data-new="tool">Tool</button><button id="knr">Recipe</button></div>`; bindNew(); $('#knr').onclick = writeOwn;
  }
  /* ---------- the folders ---------- */
  function foodFolder() {
    const F = foods(), X = F.filter(e => e.x), c = countsOf(F.map(e => ({ e })));
    screen(`${bar()}${crumbs(['know'])}<h1>Ingredients</h1><ul class="folders">${Fam.order.map(g => folder('f-' + g, icon(g), gname(g), c[g] || 0, '', `var(--g-${g})`)).join('')}</ul><details class="plain"><summary>Not in the book <small>${X.length}</small></summary><p class="fine">Recipes use them and the book has no page for them. What goes with them is suggested by Claude, or by you.</p><ul class="names">${X.sort((a, b) => a.label.localeCompare(b.label)).map(entRow).join('')}</ul></details>${more('food', 'Add an ingredient')}`); bindNew();
  }
  const HOWHUE = { 'In water and steam': 'fish', 'In the pan': 'sauce', 'In the oven': 'grain', 'In hot oil': 'oil', 'Over fire': 'heat', 'Eggs, cream and sugar': 'dairy', 'Dough and baking': 'nut', Cutting: 'veg', Preparing: 'herb', 'Sauces and binding': 'meat', 'Serving and judging': 'drink', Preserving: 'fruit' }, howHue = s => `var(--g-${HOWHUE[s] || 'herb'})`;
  function howFolder(k) {
    const H = Hows.all(), s = k && Hows.SHELVES.find(x => Larder.slugOf(x) === k); if (k && !s) return go('know-how', 1);
    if (!s) screen(`${bar()}${crumbs(['know'])}<h1>Techniques</h1><p class="lead">What the word in a recipe means, and how to do it well.</p><ul class="folders">${Hows.SHELVES.map(x => { const L = H.filter(h => h.shelf === x); return folder('know-how-' + Larder.slugOf(x), '', x, L.length, nameMany(L.map(h => h.name.toLowerCase()), 3)); }).join('')}</ul><p class="fine foot">Written by Claude for this app, not taken from the book.</p>${more('how', 'Add a technique')}`);
    else screen(`${bar()}${crumbs(['know', 'know-how'])}<h1>${esc(s)}</h1><ul class="folders">${H.filter(h => h.shelf === s).map(h => folder('how-' + h.id, '', h.name, null, h.about)).join('')}</ul>${more('how', 'Add a technique')}`, howHue(s)); bindNew();
  }
  function toolFolder() {
    screen(`${bar()}${crumbs(['know'])}<h1>Tools</h1><a class="card gap" href="#know-mytools"><span><b>My tools</b><small>${Own.set() ? `${Own.list().size} ticked. Recipes can be filtered by them` : 'Tick what you have, then filter the recipes by it'}</small></span>${chev}</a>${Kit.SHELVES.map(s => { const L = Kit.O.filter(o => Kit.TOOLS[o][1] === s); return L.length ? `<h2>${s}</h2><div class="chips">${L.map(o => `<a class="tag" href="#tool-${o}"><i class="ball">${Kit.toolIcon(o)}</i>${esc(Kit.TOOLS[o][0])}</a>`).join('')}</div>` : ''; }).join('')}${more('tool', 'Add a tool')}`); bindNew();
  }
  function bookFolder(k) {
    const A = M.ents.filter(e => e.charts.length).sort((a, b) => a.label.localeCompare(b.label)); let L, n = 30;
    if (k === 'charts') { const by = {}; A.forEach(e => (by[M.cap(e.label)[0].toUpperCase()] ||= []).push(e)); return screen(`${bar()}${crumbs(['know', 'know-book'])}<h1>Charts A to Z</h1>${Object.keys(by).sort().map(l => `<details class="plain"><summary>${l} <small>${by[l].length}</small></summary><ul class="names">${by[l].map(entRow).join('')}</ul></details>`).join('')}`); }
    if (k === 'groups' || k === 'dishes') {
      L = k === 'groups' ? M.aff : M.menu; let w = ''; screen(`${bar()}${crumbs(['know', 'know-book'])}<h1>${k === 'groups' ? 'Groups that work' : 'Chefs’ dishes'}</h1><p class="lead">${k === 'groups' ? 'Ingredients that the book prints together.' : 'Dishes the book quotes from the menus of chefs.'}</p><input id="bq" type="search" placeholder="Only with…" aria-label="Only with this word"><div id="bl"></div>`);
      const draw = () => { const F = w ? L.filter(x => Cookbook.flat(k === 'groups' ? x.parts.map(p => p.t).join(' ') : x.title + ' ' + x.by).includes(w)) : L, b = $('#bl'); if (k === 'groups') moreCards(b, F, n); else { b.innerHTML = `<ul class="menu">${F.slice(0, n).map(dishRow).join('')}</ul>${F.length > n ? `<button class="more">Show ${Math.min(60, F.length - n)} more of ${fmt(F.length)}</button>` : ''}`; $('.more', b)?.addEventListener('click', () => { n += 60; draw(); }); } if (!F.length) b.innerHTML = '<p class="none">Nothing with that word.</p>'; };
      let tm; $('#bq').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { w = Cookbook.flat(e.target.value); n = 30; draw(); }, 120); }; return draw();
    }
    screen(`${bar()}${crumbs(['know'])}<h1>The book</h1><p class="lead">Everything printed in your copy of The Flavor Bible.</p><ul class="folders">${folder('book', PIC.book, 'Read it page by page', K.pages.length, 'With the pictures')}${folder('know-book-charts', '', 'Charts A to Z', A.length, 'One for each ingredient, cuisine and season')}${folder('know-book-groups', '', 'Groups that work', M.aff.length, 'Three or more that go together')}${folder('know-book-dishes', '', 'Chefs’ dishes', M.menu.length, 'Quoted from their menus')}${folder('check', '', 'Check the app against the book', null, 'Counts every line of the PDF')}</ul>`);
  }
  /* what the cook has. A tap ticks a tool or unticks it, and is kept at once */
  function myTools() {
    const L = Own.list(), all1 = Shelf.all(), can = () => all1.filter(r => !Own.lacks(r, true).length).length;
    screen(`${bar()}${crumbs(['know', 'know-tool'])}<h1>My tools</h1><p class="lead">Tap what you have. ${Own.set() ? '' : 'The usual ones are ticked already.'}</p><p class="cancook"><b id="cank">${can()}</b> of ${all1.length} recipes can be made with them. <a href="#all" id="cango">See them</a></p>${Kit.SHELVES.map(s => { const T = Kit.O.filter(o => Kit.TOOLS[o][1] === s); return T.length ? `<h2>${s}</h2><div class="chips have">${T.map(o => `<button class="tag" data-have="${o}" aria-pressed="${L.has(o)}"><i class="ball">${Kit.toolIcon(o)}</i>${esc(Kit.TOOLS[o][0])}</button>`).join('')}</div>` : ''; }).join('')}<p class="fine foot">Small things, such as a peeler or a thermometer, never hide a recipe. Its page says what to use instead.</p>${more('tool', 'Add a tool')}`); bindNew();
    $$('[data-have]').forEach(b => b.onclick = () => { Own.flip(b.dataset.have); b.setAttribute('aria-pressed', Own.list().has(b.dataset.have)); $('#cank').textContent = can(); }); $('#cango').onclick = () => { Shelf.state('all').own = true; };
  }
  function mine() {
    const E = Notes.live('kb').filter(x => x.k !== 'sift'), name = x => x.f.name || (x.k === 'food' ? M.bySlug.get(x.id.slice(2))?.label : x.k === 'how' ? Hows.get(x.id.slice(2))?.name : Kit.TOOLS[x.id.slice(2)]?.[0]) || 'Unnamed', to = x => x.k === 'food' ? x.id.slice(2) : x.k + '-' + x.id.slice(2), said1 = Notes.live('log').filter(l => l.n), no = Notes.live('marks').filter(m => m.no).map(m => M.bySlug.get(m.id)).filter(Boolean), gone = bin(), hid = [...hiddenIds()].map(id => dish(id)).filter(Boolean);
    const list = (t, L) => L.length ? `<h2>${t}</h2><ul class="folders">${L.map(x => folder(to(x), '', M.cap(name(x)), null, { food: 'Ingredient', how: 'Technique', tool: 'Tool' }[x.k])).join('')}</ul>` : '';
    screen(`${bar()}${crumbs(['know'])}<h1>Yours</h1>${list('Added by you', E.filter(x => x.own))}${list('Changed by you', E.filter(x => !x.own))}
    ${said1.length ? `<h2>Your comments</h2><ul class="folders">${said1.slice(0, 40).map(l => { const r = dish(l.r); return `<li><a${r ? ` href="#${toR(r.id)}"` : ''}><span><b>${esc(r ? twoNames(r.name)[0] : l.t || 'A recipe')}</b><small>${esc(l.n.length > 140 ? l.n.slice(0, 140) + '…' : l.n)}</small></span>${r ? chev : ''}</a></li>`; }).join('')}</ul>` : ''}
    ${gone.length ? `<h2>Recently deleted</h2><ul class="pairs">${gone.map(x => `<li><button data-un="${x.id}"><span>${esc(titleOf(x.v))}</span><b>Bring back</b></button></li>`).join('')}</ul><p class="fine">Kept 30 days on this device.</p>` : ''}
    ${hid.length ? `<h2>Deleted recipes of the app</h2><ul class="pairs">${hid.map(r => `<li><button data-unhide="${r.id}"><span>${esc(twoNames(r.name)[0])}</span><b>Bring back</b></button></li>`).join('')}</ul>` : ''}
    ${no.length ? `<h2>Never suggested</h2><div class="chips">${no.map(e => `<button class="tag" data-yes="${e.slug}">${ball(e.group)}${esc(e.label)}${cross}</button>`).join('')}</div>` : ''}
    ${E.length || said1.length || gone.length || hid.length || no.length ? '' : '<p class="lead">Nothing yet. Tap the pencil on any ingredient, technique or tool to change it, or add your own.</p>'}<div class="chips gap"><button data-new="food">Add an ingredient</button><button data-new="how">Add a technique</button><button data-new="tool">Add a tool</button></div>`); bindNew();
    $$('[data-unhide]').forEach(b => b.onclick = () => { const id = b.dataset.unhide; bringBack(id); mine(); toast('It is back.', ['#' + id, 'Open']); }); $$('[data-un]').forEach(b => b.onclick = () => { const id = b.dataset.un; unbin(id); mine(); toast('It is back.', ['#' + toR(id), 'Open']); }); $$('[data-yes]').forEach(b => b.onclick = () => { Notes.patch('marks', b.dataset.yes, { no: false }); mine(); });
  }

  /* ---------- one technique, one tool ---------- */
  const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean), two = s => { const i = s.indexOf('|'); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
  const howBody = h => `${h.why ? `<p><b>Why.</b> ${esc(h.why)}</p>` : ''}${h.use ? `<p><b>When.</b> ${esc(h.use)}</p>` : ''}${lines(h.steps).length ? `<ol class="steps">${lines(h.steps).map(s => `<li><p>${esc(s)}</p></li>`).join('')}</ol>` : ''}${h.done ? `<p class="bnote"><b>Ready when</b> ${esc(h.done.charAt(0).toLowerCase() + h.done.slice(1))}</p>` : ''}
    ${lines(h.avoid).length ? `<h3>What goes wrong</h3>${lines(h.avoid).map(two).map(([a, b]) => `<p><b>${esc(a)}.</b> ${esc(b)}</p>`).join('')}` : ''}${lines(h.planb).length ? `<h3>If you can’t</h3>${lines(h.planb).map(two).map(([a, b]) => `<p><b>${esc(a)}.</b> ${esc(b)}</p>`).join('')}` : ''}`;
  const toolsOf = h => Larder.names(h.tools).map(t => Kit.toolOf(t) || Kit.toolOf(t.toLowerCase())).filter(Boolean), seeOf = h => Larder.names(h.see).map(Hows.named).filter(Boolean);
  const mineTag = x => x.own ? '<span class="ai">Yours</span>' : x.edited ? '<span class="ai">Changed by you</span>' : '';
  function howPage(id) {
    const h = Hows.get(id); if (!h) return go('know-how', 1); const T = [...new Set(toolsOf(h))], S = seeOf(h), R = Shelf.withHow(id);
    screen(`${bar(`<span class="grow"></span><button id="kedit" class="round" aria-label="Edit">${pencil}</button>`)}${crumbs(['know', 'know-how', 'know-how-' + Larder.slugOf(h.shelf)])}<h1>${esc(h.name)}</h1>${h.about ? `<p class="lead">${esc(h.about)}</p>` : ''}${mineTag(h)}<div class="under">${howBody(h)}
    ${T.length ? `<h3>To get out</h3><div class="chips">${T.map(o => `<a class="tag" href="#tool-${o}"><i class="ball">${Kit.toolIcon(o)}</i>${esc(Kit.TOOLS[o][0])}</a>`).join('')}</div>` : ''}${S.length ? `<h3>See also</h3><div class="chips">${S.map(x => `<a class="tag plaintag" href="#how-${x.id}">${esc(x.name)}</a>`).join('')}</div>` : ''}
    ${R.length ? `<h3>Recipes that use it <small>${R.length}</small></h3><div id="hr"></div>` : ''}</div>`, howHue(h.shelf)); $('#kedit').onclick = () => edit('how', id); if (R.length) recRows($('#hr'), R, 4);
  }
  function howSheet(id) { const h = Hows.get(id); if (!h) return; openSheet(`<h2>${esc(h.name)}</h2><p>${esc(h.about || '')}</p>${howBody(h)}<div class="act"><a class="btn" href="#how-${id}">Open in Knowledge</a></div>`); }
  function toolPage(id) {
    const t = Kit.TOOLS[id]; if (!t) return go('know-tool', 1); const own = Notes.get('kb', 't-' + id), H = Hows.all().filter(h => toolsOf(h).includes(id));
    screen(`${bar(`<span class="grow"></span><button id="kedit" class="round" aria-label="Edit">${pencil}</button>`)}${crumbs(['know', 'know-tool'])}<span class="bigpic">${Kit.toolIcon(id)}</span><h1>${esc(t[0])}</h1><p class="facts1">${esc(t[1])}</p>${mineTag({ own: own?.own, edited: !!own })}${t[3] ? `<p class="lead">${esc(t[3])}</p>` : ''}${t[4] ? `<p class="bnote"><b>If you do not have one.</b> ${esc(t[4])}</p>` : ''}${H.length ? `<h3>Techniques that use it</h3><div class="chips">${H.map(x => `<a class="tag plaintag" href="#how-${x.id}">${esc(x.name)}</a>`).join('')}</div>` : ''}`); $('#kedit').onclick = () => edit('tool', id);
  }
  function toolSheet(t, label) { const id = Kit.toolOf(t), k = Kit.TOOLS[id], name = label || k?.[0] || t; openSheet(`<span class="balls"><i class="ball">${toolPic(t)}</i></span><h2>${esc(name)}</h2>${k?.[3] ? `<p>${esc(k[3])}</p>` : ''}${k?.[4] ? `<h3>If you do not have one</h3><p>${esc(k[4])}</p>` : ''}${k ? `<div class="act"><a class="btn" href="#tool-${id}">Open in Knowledge</a></div>` : ''}`); }

  /* ---------- adding and changing ---------- */
  /* [field, label, kind of box, example]. 1: one line, 2: several, or a list to choose from */
  const FORM = {
    food: [['name', 'Name', 1, 'Yuzu kosho'], ['shelf', 'Family', () => Fam.subOrder.map(s => [s, `${gname(Fam.SUBS[s][0])}: ${Fam.subName(s)}`])], ['about', 'What it is and how it tastes', 2], ['great', 'Goes very well with', 2, 'Names with commas between: salmon, lime, honey'], ['good', 'Goes well with', 2], ['use', 'How to use it', 2], ['keep', 'How to keep it', 1], ['swap', 'What to take instead', 1], ['words', 'Other names in recipes', 1, 'With commas between'], ['note', 'Your note', 2]],
    how: [['name', 'Name', 1, 'Velvet chicken'], ['shelf', 'Folder', () => Hows.SHELVES.map(s => [s, s])], ['about', 'What it is', 2], ['why', 'Why do it', 2], ['use', 'When', 2], ['steps', 'Steps, one on each line', 3], ['done', 'Ready when', 1], ['avoid', 'What goes wrong', 3, 'It sticks | the pan was not hot enough'], ['planb', 'If you can’t', 3, 'No wok | use a wide pan'], ['tools', 'Tools', 1, 'With commas between'], ['words', 'Words in recipes that lead here', 1, 'With commas between']],
    tool: [['name', 'Name', 1, 'Donabe'], ['shelf', 'Folder', () => Kit.SHELVES.map(s => [s, s])], ['what', 'What it is for', 2], ['or', 'What else would do', 2]]
  }, WORD = { food: 'ingredient', how: 'technique', tool: 'tool' }, LETTER = { food: 'f-', how: 'h-', tool: 't-' };
  /* what the app itself says, to compare with, and to go back to */
  function plainOf(k, id) {
    if (k === 'tool') { const t = Gear.base[id]; return t ? { name: t[0], shelf: t[1], what: t[3], or: t[4] } : {}; } if (k === 'how') { const n = Notes.get('kb', 'h-' + id); return n?.own ? {} : Hows.base(id) || {}; }
    const e = M.bySlug.get(id); if (!e) return {}; const b = e.x ? Larder.base().find(b => 'x-' + Larder.slugOf(b.name) === id) : null; return b ? { name: b.name, ...b.f } : e.x ? {} : { shelf: e.home?.[0] || e.sub };
  }
  function edit(k, id = '', start = {}) {
    const kid = id && LETTER[k] + id, kept1 = kid && Notes.get('kb', kid), base = id ? plainOf(k, id) : {}, now = { ...base, ...kept1?.f, ...start }, own = !id || !!kept1?.own, book = k === 'food' && id && !M.bySlug.get(id)?.x, F = FORM[k].filter(f => !(book && f[0] === 'name'));
    const box = ([f, label, kind, eg]) => `<label class="col">${label}${typeof kind === 'function' ? `<select data-f="${f}">${now[f] ? '' : '<option value="">Choose one</option>'}${kind().map(([v, n]) => `<option value="${esc(v)}"${v === now[f] ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>` : kind === 1 ? `<input data-f="${f}" maxlength="600" placeholder="${esc(eg || '')}" value="${esc(now[f] || '')}">` : `<textarea data-f="${f}" data-k="${kind}" rows="${kind}" placeholder="${esc(eg || '')}">${esc(now[f] || '')}</textarea>`}</label>`;
    const title = book ? M.cap(M.bySlug.get(id).label) : id ? 'Change it' : `A new ${WORD[k]}`;
    openSheet(`<h2>${esc(title)}</h2>${book ? '<p class="fine">What the book says stays as it is. What you write here is shown next to it, as yours.</p>' : ''}<form id="kform">${F.map(box).join('')}<p class="warnt" id="kmsg" role="alert"></p><div class="act"><button class="main">Save</button>${kept1 && !own ? '<button type="button" id="kback">Back to the app’s version</button>' : ''}${kept1 && own ? '<button type="button" class="quiet" id="kdel">Delete</button>' : ''}</div></form>`, s => {
      const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; $$('textarea', s).forEach(t => { grow(t); t.oninput = () => grow(t); });
      const done = (msg, h, undo) => { relearn(); closeSheet(); if (h && here !== h) { sayThere(msg, undo); go(h); } else { again(); toast(msg, undo); } };
      $('#kform', s).onsubmit = ev => {
        ev.preventDefault(); const f = {}; $$('[data-f]', s).forEach(x => { const v = x.value.trim(); if (own ? v : v !== (base[x.dataset.f] || '').trim()) f[x.dataset.f] = x.dataset.k === '3' ? v : v.replace(/\s*\n\s*/g, k === 'food' && /great|good/.test(x.dataset.f) ? ', ' : ' '); });
        if (!book && !(f.name ?? base.name ?? '').trim()) { $('#kmsg', s).textContent = 'Give it a name first.'; return $('[data-f=name]', s).focus(); }
        let to = id; if (!id) { const b = (k === 'food' ? 'x-' : 'my-') + (Larder.slugOf(f.name).slice(0, 50) || 'one'), taken = x => k === 'food' ? M.bySlug.has(x) : k === 'how' ? Hows.get(x) : Kit.TOOLS[x]; to = b; for (let n = 2; taken(to); n++) to = `${b}-${n}`; if (!f.shelf) f.shelf = k === 'food' ? 'other' : k === 'how' ? 'Preparing' : 'Handling'; }
        if (!own && !Object.keys(f).length) { if (kept1) Notes.drop('kb', kid); } else Notes.save('kb', LETTER[k] + to, { k, own: own || undefined, f });
        const lost = k === 'food' ? ['great', 'good'].flatMap(x => Larder.names(f[x])).filter(n => !Larder.named(n) && !brit(n)) : []; done(lost.length ? `Saved. I do not know ${listNames(lost.slice(0, 3))} yet.` : 'Saved.', k === 'food' ? to : `${k}-${to}`);
      };
      const drop = say => () => { const was = Notes.drop('kb', kid); done(say, own ? { food: 'know-food', how: 'know-how', tool: 'know-tool' }[k] : null, ['Undo', () => { Notes.restore('kb', kid, was); relearn(); again(); }]); }; $('#kback', s)?.addEventListener('click', drop('Back to the app’s version.')); $('#kdel', s)?.addEventListener('click', drop('Deleted.'));
    }, null, 'type');
  }
  const again = () => { const y = scrollY; route(); scrollTo(0, y); };
  const view = h => h === 'know' ? home() : h === 'know-food' ? foodFolder() : h.startsWith('know-how') ? howFolder(h.slice(9)) : h === 'know-tool' ? toolFolder() : h === 'know-mytools' ? myTools() : h.startsWith('know-book') ? bookFolder(h.slice(10)) : h === 'know-mine' ? mine() : h.startsWith('how-') ? howPage(h.slice(4)) : h.startsWith('tool-') ? toolPage(h.slice(5)) : home();
  return { view, edit, howSheet, toolSheet, fresh: () => { kq = ''; } };
})();
