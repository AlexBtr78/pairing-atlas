/* The recipe editor: every ingredient chosen, an amount if you like, and how you would cook it, step by step. New recipes start here, and any recipe is changed here. */
'use strict';
/* ---------- an ingredient typed by the cook, tied to the book ---------- */
const VAGUE = new Set('water,juice,leaf,leave,powder,dish,ice,fresh,white,red,green,black,food,seed,piece,sauce,flavor,ground,sweet,hot,good,other'.split(','));
const ADJ = /^(?:(?:\w+less|\w+ed|\w+ly|large|small|medium|ripe|fresh|thick|thin|hot|cold|raw|whole|extra|firm|soft|lean|big)(?: (?:and|or) | |$))+$/i;
/* the part of a line that names the thing: "boneless, skinless chicken breasts, diced" is about skinless chicken breasts */
function coreOf(t) { const P = t.replace(/\([^)]*\)/g, ' ').split(/,| [-–] /).map(x => x.trim()).filter(Boolean); let i = 0; while (i < P.length - 1 && ADJ.test(P[i])) i++; return P[i] || t.trim(); }
const BROTH = [[/\b(?:(chicken|beef|vegetable|fish|veal|mushroom|duck|shellfish|turkey|pork|lamb) )?(?:broth|stock|bouillon)s?(?: (?:cubes?|powder))?$/, m => m[1]], [/^(?:bouillon|fond|fumet)(?: de | d['’]|$)(.*)/, m => ({ vo: 'chicken', po: /poiss/.test(m[1]) ? 'fish' : 'chicken', bo: 'beef', bœ: 'beef', le: 'vegetable', lé: 'vegetable', ve: 'veal', ch: 'mushroom' })[m[1].slice(0, 2)]]];
function linkTo(name, fr = French.is(name)) {
  const core = coreOf(name.toLowerCase()); if (!fr) { const e = Larder.match(name.replace(/,.*/, '')); if (e !== undefined) return e; const f = Larder.match(core); if (f !== undefined) return f; } for (const [re, of] of BROTH) { const m = re.exec(core); if (m) return M.bySlug.get(`t-${of(m)}-stock`) || M.bySlug.get('t-stock') || null; }
  if (/^(?:(?:red|green|yellow|orange|sweet|mixed|large|small|medium|ripe|and|or) )*(?:peppers|(?:red|green|yellow|orange|sweet) pepper)$/.test(core)) return M.find('bell pepper'); if (/^hot peppers?$/.test(core)) return M.find('chile pepper'); // vegetables, not the spice
  const lead = core.split(/ (?:in|with|for|from|avec|pour|dans|piquée?s?) /)[0]; const e = (lead !== core && !M.find(K.norm(core)) && linkName(lead, fr)) || linkName(core, fr);
  return /^pâte( |$)/.test(core) && /^(pasta|pâté)$/.test(e?.label) ? null : e; // dough is neither pasta nor pâté
}
function linkName(name, fr) {
  const french = () => { const e = M.bySlug.get(French.slug(name) || ''); return e?.out && isFood(e) ? e : null; }; if (fr) { const e = french(); if (e) return e; }
  const w = K.norm(name).split(' ').filter(Boolean);
  for (let n = w.length; n; n--) { let any = null; for (let i = w.length - n; i >= 0; i--) { const k = w.slice(i, i + n).join(' '), e = n === 1 && w.length > 1 && VAGUE.has(k) ? null : M.find(k) || brit(k); if (!e || !e.out || !isFood(e)) continue; if (e.charts.length) return e; any ||= e; } if (any) return any; } return fr ? null : french();
}
function parseLine(text, fr) { const m = Amt.line(text); if (!m) return null; const e = linkTo(m.t, fr ?? French.is(text)); return { s: e ? e.slug : '', t: m.t, q: m.q }; }
const itemEnt = i => { const e = i.s && M.bySlug.get(i.s); return e?.out ? e : null; }, recEnts = p => [...new Set((p.items || []).map(itemEnt).filter(e => e && e.slug !== 't-water'))];
const asItem = e => ({ s: e.slug, t: e.label, q: '' }), getRec = id => { const { wait, ...o } = Notes.get('pages', id) || {}; return { ...o, items: (o.items || []).map(i => ({ ...i })) }; }, putRec = (id, f) => { if (!Notes.get('pages', id)) return; const o = getRec(id); f(o); Notes.save('pages', id, o); };
const namesOf = (p, n = 3) => (p.items || []).length ? M.cap(nameMany(p.items.map(i => i.t), n)) : '', titleOf = p => p.title || namesOf(p) || 'Untitled', isBlank = p => !(p.title || '').trim() && !(p.items || []).length && !(p.steps || '').trim() && !(p.notes || '').trim() && !p.pic;
const saveText = () => Notes.state === 'full' ? 'This device is full: the last changes are not saved.' : Hub.state !== 'off' ? { syncing: 'Saving to your private repository…', ok: 'Saved here and in your private repository.', offline: 'Saved here. It will sync when you are back online.', error: 'Saved here. The sync needs a look.' }[Hub.state] : { saved: 'Saved privately to your Claude account.', saving: 'Saving…', local: 'Saved on this device only.' }[Notes.state];

/* ---------- the one on the table ---------- */
const boxNow = () => { const id = store.get('box', ''); return id && Notes.get('pages', id) ? id : ''; }, setBox = id => store.set('box', id);
/* nothing is stored until there is something to keep */
function newBox(items = []) { const id = Notes.newId('r'); Notes.save('pages', id, { title: '', items, steps: '', notes: '', made: Date.now() }); setBox(id); return id; }
/* what was chosen under Pair starts a new recipe. The one that was open last can take it instead */
function toBox() {
  const E = picks.filter(isFood); if (!E.length) return toast('Add an ingredient first.'); const last = boxNow(), was = last && getRec(last), same = p => p && !p.title && !p.steps && p.items.length === E.length && E.every(e => p.items.some(i => i.s === e.slug)); if (same(was)) return go('box');
  const id = newBox(E.map(asItem)); if (was && !isBlank(was) && !was.of) sayThere('A new recipe with these.', [`Add to ${titleOf(was).slice(0, 24)}`, () => { Notes.drop('pages', id); putRec(last, o => o.items.push(...E.filter(e => !o.items.some(i => i.s === e.slug)).map(asItem))); setBox(last); if (here === 'box') boxView(); }]); go('box');
}

/* ---------- what the book would add, and how it cooks these ---------- */
const SWEET = /\b(tartes?|tarts?|g[âa]teaux?|cakes?|cookies?|biscuits?|brownies?|muffins?|crumbles?|cobblers?|pies?|mousses?|puddings?|cr[eê]pes?|pancakes?|waffles?|gaufres?|glaces?|ice cream|sorbets?|custard|flans?|clafoutis|tiramisu|cheesecake|compotes?|confitures?|jams?|meringues?|desserts?)(?![a-zà-ÿ])/i;
const SAVOURY = /chive|parsley|marjoram|dill|oregano|cilantro|tarragon|sage|chervil|savory|paprika|cumin|curry|turmeric|caraway|mustard|olive|cheese/i, SWEETER = /(cream|ricotta|mascarpone) cheese/i;
const isDessert = (p, E) => !E.some(e => ['meat', 'fish', 'veg', 'sauce'].includes(e.group) || ['allium', 'root', 'leaf'].includes(e.sub)) && (E.some(e => e.group === 'sweet') || SWEET.test(p.title || ''));
/* foods that suit the most of it. Not another meat for a dish that has one, nothing savoury for a dessert, and nothing against its diet */
function wouldAdd(p, E) {
  const main = E.some(e => ['meat', 'fish'].includes(e.group)), sweet = isDessert(p, E), L = M.combine(E).filter(r => isFood(r.e) && !barred(r.e) && !r.bad.length && !(p.diet && (['meat', 'fish'].includes(r.e.group) || p.diet === 'vegan' && (r.e.group === 'dairy' || /honey|egg/i.test(r.e.label)))) && !(main && ['meat', 'fish'].includes(r.e.group)) && !(sweet && (!['fruit', 'nut', 'dairy', 'spice', 'sweet', 'drink', 'herb'].includes(r.e.group) || SAVOURY.test(r.e.label) && !SWEETER.test(r.e.label))));
  return best(worth(L.map(r => ({ e: r.e, lvl: Math.max(1, Math.round(r.sum / r.n)), rank: r.n * 1e4 + r.sum * 10 + r.min }))), 6, 2).map(w => w.e);
}
/* the steps without their plan Bs, which would call for tools and techniques that may not be needed */
const mainText = p => (p.steps || '').replace(/^plan b ?:.*$/gim, '');
const cooks = (e, t) => !!e.has.Techniques?.has(t), MAINS = e => !['herb', 'spice', 'heat', 'oil', 'sauce', 'drink', 'sweet'].includes(e.group);
/* [technique, what it suits]: from the book, without the ones already written down */
const waysFor = (p, E) => { const done = Kit.read(mainText(p)).how; return Kit.T.filter(t => !done.includes(t)).map(t => [t, E.filter(e => MAINS(e) && cooks(e, t))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length).slice(0, 6); };
const wayText = (t, L) => { const n = nameMany(L.map(e => e.label), 3); return t === 'raw' ? `Serve the ${n} raw.` : `${Kit.TECH[t][0]} the ${n}.`; };
/* tools, read from the ingredients and the text. The book lists none, so this is the app's own */
function toolsFor(p) {
  const on = new Set(), m = Kit.read(mainText(p)), E = recEnts(p); p.items.forEach(i => { const e = itemEnt(i); Kit.prep(e ? e.sub : '', e ? e.label : '', i.t).forEach(o => on.add(o)); }); m.tools.forEach(o => on.add(o));
  m.how.forEach(t => Kit.TECH[t][2].forEach(o => { if (o !== 'thermo' || t === 'deepfry' || E.some(e => e.group === 'meat')) on.add(o); })); return Kit.inOrder([...on]);
}

/* ---------- the screen ---------- */
const spotOf = (L, i, k) => { const same = x => x && x.t === i.t && x.s === i.s; return same(L[k]) ? k : L.findIndex(same); }; // where a line is now, if another device moved it
/* scrolls just enough to show a field above the keyboard */
function inView(f) { const r = f.getBoundingClientRect(), v = window.visualViewport, top = v ? v.offsetTop : 0, end = top + (v ? v.height : innerHeight); if (r.bottom > end - 70) scrollBy(0, r.bottom - end + 110); else if (r.top < top + 10) scrollBy(0, r.top - top - 60); }
/* ---------- the steps, a card for each ---------- */
/* put(text) keeps them. Enter starts a new card, and there is always an empty one at the end */
function stepsEditor(box, text, put) {
  const S = Cookbook.readSteps(text), blank = () => ({ text: '', min: 0, wait: false, heat: '', done: '', b: [] }), keep = () => put(Cookbook.writeSteps(S)), grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
  const card = (s, n) => `<li data-c="${n}"${s.text || s.b.length ? '' : ' class="blank"'}><textarea rows="1" data-f="text" aria-label="Step ${n + 1}" placeholder="${n ? 'Then' : 'First'}">${esc(s.text)}</textarea>
    ${s.heat ? `<label>Heat<input data-f="heat" maxlength="60" value="${esc(s.heat)}"></label>` : ''}${s.done ? `<label>Ready when<textarea rows="1" data-f="done" maxlength="300">${esc(s.done)}</textarea></label>` : ''}
    ${s.b.map((b, k) => `<div class="pbe" data-b="${k}"><b>Plan B</b><button data-nob="${k}" aria-label="Remove this plan B">${cross}</button><input data-g="0" maxlength="120" aria-label="When" placeholder="No wok, no time, no eggs" value="${esc(b[0])}"><textarea rows="1" data-g="1" aria-label="What to do instead" placeholder="What to do instead">${esc(b[1])}</textarea></div>`).join('')}
    <div class="srow"><label class="mins"><input data-f="min" inputmode="decimal" maxlength="5" aria-label="Minutes" placeholder="0" value="${s.min || ''}"> min</label><button class="lnk" data-newb>Add a plan B</button><button data-nos aria-label="Remove step ${n + 1}">${cross}</button></div></li>`;
  const draw = () => { const e = S[S.length - 1]; if (!e || e.text || e.b.length) S.push(blank()); box.innerHTML = `<ol class="sedit">${S.map(card).join('')}</ol>`; $$('textarea', box).forEach(grow); }, field = (n, q) => $(`[data-c="${n}"] ${q}`, box), focus = (n, q = '[data-f=text]', end) => { const f = field(n, q); if (!f) return; f.focus({ preventScroll: true }); const p = end ? f.value.length : 0; f.setSelectionRange?.(p, p); inView(f); };
  box.oninput = e => {
    const t = e.target, li = t.closest('[data-c]'); if (!li) return; const n = +li.dataset.c, s = S[n], f = t.dataset.f;
    if (f === 'text' && t.value.includes('\n')) { // Enter, or a method pasted whole
      const P = Cookbook.readSteps(t.value), one = P.shift(); if (!one) { t.value = s.text; return; } if (!P.length) P.push(blank());
      Object.assign(s, { text: one.text, min: one.min || s.min, wait: one.min ? one.wait : s.wait, heat: one.heat || s.heat, done: one.done || s.done, b: [...s.b, ...one.b] }); S.splice(n + 1, 0, ...P); if (!P[P.length - 1].text && S[n + P.length + 1] && !S[n + P.length + 1].text && !S[n + P.length + 1].b.length) S.splice(n + P.length + 1, 1); keep(); draw(); return focus(n + P.length, undefined, P.length > 1);
    }
    if (f === 'min') s.min = Math.max(0, parseFloat(t.value.replace(',', '.')) || 0); else if (f) s[f] = t.value.replace(/\n/g, ' '); else s.b[+t.closest('[data-b]').dataset.b][+t.dataset.g] = t.value.replace(/\n/g, ' ');
    if (t.tagName === 'TEXTAREA') { grow(t); inView(t); } keep(); if (f === 'text') li.classList.toggle('blank', !s.text && !s.b.length); if (f === 'text' && n === S.length - 1 && s.text) { S.push(blank()); $('ol', box).insertAdjacentHTML('beforeend', card(S[n + 1], n + 1)); }
  };
  box.onkeydown = e => { const t = e.target, li = t.closest('[data-c]'); if (e.key === 'Enter' && t.tagName === 'INPUT') { e.preventDefault(); t.blur(); } if (e.key === 'Backspace' && t.dataset.f === 'text' && !t.value && li.dataset.c > 0 && !S[+li.dataset.c].b.length) { e.preventDefault(); const n = +li.dataset.c; S.splice(n, 1); keep(); draw(); focus(n - 1, undefined, 1); } };
  box.onclick = e => {
    const b = e.target.closest('button'), n = +b?.closest('[data-c]')?.dataset.c; if (!b || isNaN(n)) return;
    if ('newb' in b.dataset) { S[n].b.push(['', '']); draw(); return focus(n, `[data-b="${S[n].b.length - 1}"] input`); }
    const was = JSON.stringify(S), back = () => { S.splice(0, S.length, ...JSON.parse(was)); keep(); if (box.isConnected) draw(); }; if (b.dataset.nob) S[n].b.splice(+b.dataset.nob, 1); else S.splice(n, 1); keep(); draw(); toast(b.dataset.nob ? 'Took that plan B out.' : 'Took that step out.', ['Undo', back]);
  };
  draw(); return { add: t => { S.splice(S.length - 1, 0, { ...blank(), text: t }); keep(); draw(); } };
}
/* which tools to get out: a tap on or off, and a line for what is not in the list */
function toolsSheet(now, put) {
  const on = new Set(now), others = now.filter(t => !Kit.TOOLS[t]), shelves = Kit.SHELVES;
  const html = () => `<h2>To get out</h2>${others.length ? `<div class="chips">${others.map(t => `<button class="tag" data-t="${esc(t)}" aria-pressed="${on.has(t)}"><i class="ball">${toolPic(t)}</i>${esc(t)}</button>`).join('')}</div>` : ''}<form class="sadd" id="tform"><input id="tadd" type="text" maxlength="80" placeholder="Something else" aria-label="Another tool" autocomplete="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
    ${shelves.map(h => `<h3>${h}</h3><div class="chips">${Kit.O.filter(o => Kit.TOOLS[o][1] === h).map(o => `<button class="tag" data-t="${o}" aria-pressed="${on.has(o)}"><i class="ball">${Kit.toolIcon(o)}</i>${Kit.TOOLS[o][0]}</button>`).join('')}</div>`).join('')}`;
  openSheet('', s => {
    const box = $('.sbody', s), save = () => put([...Kit.O.filter(o => on.has(o)), ...others.filter(t => on.has(t))]), draw = () => { box.innerHTML = html(); $$('[data-t]', box).forEach(b => b.onclick = () => { const t = b.dataset.t; if (on.has(t)) on.delete(t); else on.add(t); b.setAttribute('aria-pressed', on.has(t)); save(); }); $('#tform', box).onsubmit = e => { e.preventDefault(); const v = M.cap($('#tadd', box).value.trim()); if (!v) return; if (!others.includes(v)) others.push(v); on.add(v); save(); draw(); }; }; draw();
  });
}
const COUNTRIES = Object.values(Cookbook.PLACES).flatMap(p => p[1].split(',')).sort();
/* for how many, how long, and where it is found under Recipes */
const aboutBox = p => { const pick = (id, L, v, none) => `<select id="${id}"><option value="">${none}</option>${L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`, said1 = [p.serves && (/^\d+$/.test(p.serves) ? 'for ' + p.serves : p.serves), p.time].filter(Boolean).join(', ');
  return `<details class="plain" id="babout"><summary>People, time, shelf <small>${esc(said1)}</small></summary><div class="fields"><label>For how many<input id="bserves" maxlength="40" placeholder="4" value="${esc(p.serves || '')}"></label><label>Time in all<input id="btime" maxlength="60" placeholder="45 min" value="${esc(p.time || '')}"></label><label>Shelf${pick('bkind', Object.entries(Cookbook.KINDS).map(([k, x]) => [k, x[0]]), p.kind, 'None')}</label><label>Country${pick('bfrom', COUNTRIES.map(c => [c, c]), p.from, 'None')}</label><label>Diet${pick('bdiet', [['vegetarian', 'Vegetarian'], ['vegan', 'Vegan']], p.diet, 'Not set')}</label></div></details>`; };

/* a dish as a row of petals, one for each ingredient, in the colours of their families */
const flag = (p, n = 24) => { const E = (p.items || []).map(itemEnt); return E.length ? `<span class="flag${n < 24 ? ' small' : ''}" aria-hidden="true">${E.slice(0, n).map(e => e ? `<i style="--c:var(--g-${e.group})">${n < 24 || E.length > 9 ? '' : icon(e.group)}</i>` : '<i></i>').join('')}</span>` : ''; };
function boxView() {
  const id = boxNow(), p = id ? getRec(id) : { items: [], steps: '' }, items = p.items, E = recEnts(p), G = E.length > 1 ? getOn(E) : { bad: [] }, add = E.length ? wouldAdd(p, E) : [], mixed = picks.filter(isFood), first = Cookbook.get(p.of || ''), full = id && !isBlank(p);
  const facts = [first && 'Your changes show on the recipe itself. The original is kept', /^https?:/.test(p.src || '') && `<a href="${esc(p.src)}" target="_blank" rel="noopener">Where it comes from</a>`].filter(Boolean);
  const again = () => { const y = scrollY; hold(boxView); scrollTo(0, y); }, put = f => { putRec(boxNow() || newBox(), f); };
  app.innerHTML = `<div class="screen box">${bar(full ? `<a class="btn main" href="#${first ? first.id : toR(id)}">Done</a>` : '')}<h1>${first ? 'Change it' : full ? 'Your recipe' : 'New recipe'}</h1>
  ${p.pic ? `<span class="photo" data-pic="${esc(p.pic)}"></span>` : ''}
  <input id="btitle" maxlength="160" autocomplete="off" aria-label="Name" placeholder="${esc(namesOf(p, 2) || 'Give it a name')}" value="${esc(p.title || '')}">
  ${facts.length ? `<p class="facts1">${facts.join(' · ')}</p>` : ''}
  ${items.length ? `<ul class="ing">${items.map((i, k) => { const e = itemEnt(i), g = i.g || ''; return `${g !== (items[k - 1]?.g || '') ? `<li class="part">${esc(g || 'And')}</li>` : ''}<li><${e ? `a href="#${e.slug}"` : 'span'} class="it">${e ? ball(e.group) : '<i class="ball un"></i>'}<span>${esc(nameAndHow(i.t)[0])}${nameAndHow(i.t)[1] ? `<small>${esc(nameAndHow(i.t)[1])}</small>` : ''}</span></${e ? 'a' : 'span'}><input class="amt" data-a="${k}" value="${esc(i.q || '')}" placeholder="amount" aria-label="How much ${esc(i.t)}" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button data-k="${k}" aria-label="Remove ${esc(i.t)}">${cross}</button></li>`; }).join('')}</ul>` : ''}
  ${!items.length && mixed.length ? `<button id="frommix" class="card"><span class="balls">${mixed.slice(0, 4).map(e => ball(e.group)).join('')}</span><span><b>Put the mix in</b><small>${esc(M.cap(nameMany(mixed.map(e => e.label))))}</small></span>${chev}</button>` : ''}
  <form class="sadd" id="bform"><input id="badd" type="text" placeholder="Add anything: 200 g flour" aria-label="Add an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
  ${clashes(G.bad)}
  ${add.length ? `<h3>What would go well</h3><div class="strip">${add.map(e => `<button class="tag" data-more="${e.id}">${ball(e.group)}${esc(e.label)}</button>`).join('')}</div>` : ''}
  <h2>How I make it</h2><div id="bhow"></div><div id="bways"></div>
  ${p.notes ? `<h2>Notes</h2><textarea id="bnotes" rows="2" aria-label="Notes">${esc(p.notes)}</textarea>` : ''}
  ${full ? `${aboutBox(p)}<div class="act"><button id="bshare">Share</button><button id="bdel">${first ? 'Take my changes back' : 'Delete'}</button></div>` : ''}
  <p class="fine foot"><span class="savest">${saveText()}</span> <a href="#keep">Backup and sync</a></p></div>`;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; let tm;
  /* the techniques the book gives for these ingredients. A tap writes a step, to be changed at will */
  const ways = () => {
    const now = boxNow(), q = now ? getRec(now) : p, L = waysFor(q, E), T = q.kit || toolsFor(q); $('#bways').innerHTML = `${L.length ? `<h3>The book cooks these</h3><div class="strip">${L.map(([t], i) => `<button class="tag" data-way="${i}"><i class="ball" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}</i>${Kit.TECH[t][0]}</button>`).join('')}</div>` : ''}${T.length || q.items.length ? `<p class="fine tools"><b>To get out:</b> ${T.length ? esc(listNames(T.map(t => Kit.TOOLS[t] ? Kit.TOOLS[t][0].toLowerCase() : t))) + '.' : 'nothing yet.'}${q.kit ? '' : ' This list is the app’s guess, not the book’s.'} <button class="lnk" id="btools">Change the tools</button></p>` : ''}`;
    $$('[data-way]').forEach(b => b.onclick = () => { steps.add(wayText(...L[+b.dataset.way])); ways(); }); $('#btools')?.addEventListener('click', () => toolsSheet(T, kit => { put(o => { o.kit = kit; }); if (here === 'box') ways(); }));
  };
  const steps = stepsEditor($('#bhow'), p.steps, t => { if (!boxNow() && !t) return; put(o => { o.steps = t; }); clearTimeout(tm); tm = setTimeout(() => { if (here === 'box' && $('#bways')) ways(); }, 350); }); ways();
  const keepText = (el, k) => el?.addEventListener('input', () => { if (!boxNow() && !el.value.trim()) return; put(o => { o[k] = el.value; }); if (el.tagName === 'TEXTAREA') grow(el); });
  keepText($('#btitle'), 'title'); keepText($('#bnotes'), 'notes'); if ($('#bnotes')) grow($('#bnotes')); $('#btitle').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  for (const [x, k] of [['#bserves', 'serves'], ['#btime', 'time'], ['#bkind', 'kind'], ['#bfrom', 'from'], ['#bdiet', 'diet']]) keepText($(x), k);
  $('#bform').onsubmit = e => { e.preventDefault(); const v = $('#badd').value, L = v.replace(/(\d),(?=\d)/g, '$1\u0001').split(/[,;\n]/).map(x => x.trim() && parseLine(x.replace(/\u0001/g, ','))).filter(Boolean); if (!L.length) return; put(o => o.items.push(...L)); again(); $('#badd').focus({ preventScroll: true }); };
  $$('.amt').forEach(x => { x.oninput = () => putRec(id, o => { const k = spotOf(o.items, items[+x.dataset.a], +x.dataset.a); if (k >= 0) o.items[k].q = x.value.trim(); }); x.onkeydown = e => { if (e.key === 'Enter') x.blur(); }; });
  $$('.ing [data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k, was = getRec(id).items[k]; putRec(id, o => { const at = spotOf(o.items, items[k], k); if (at >= 0) o.items.splice(at, 1); }); again(); toast(`Took ${was.t} out.`, ['Undo', () => { putRec(id, o => o.items.splice(k, 0, was)); if (here === 'box') again(); }]); });
  $$('[data-more]').forEach(b => b.onclick = () => { putRec(id, o => o.items.push(asItem(M.ents[+b.dataset.more]))); again(); }); bindPairs(app); showPics(app);
  $('#frommix')?.addEventListener('click', () => { put(o => o.items.push(...mixed.map(asItem))); again(); });
  $('#bshare')?.addEventListener('click', () => shareBox(id)); $('#bdel')?.addEventListener('click', () => dropBox(id, () => go(first ? first.id : 'recipes', 1)));
}
async function shareBox(id) {
  const p = getRec(id), text = [titleOf(p), '', ...p.items.map(i => '- ' + [i.q, i.t].filter(Boolean).join(' ')), '', p.steps || '', p.of && `\nAdapted from ${Cookbook.credit(p.of)}`].filter(x => typeof x === 'string').join('\n').trim();
  if (navigator.share) try { return await navigator.share({ title: titleOf(p), text }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it anywhere.'); } catch { toast('This browser would not copy it.'); }
}
/* photos from an earlier version of the app are still shown */
const showPics = root => $$('[data-pic]', root).forEach(x => Pics.url(x.dataset.pic).then(u => { if (!u) return x.remove(); const im = new Image(); im.alt = ''; im.src = u; x.append(im); }));
/* a deleted one waits 30 days on this device, under Backup and sync */
const bin = () => store.get('bin', []).filter(x => x?.v && Date.now() - x.at < 30 * 864e5), freePic = id => { if (id && ![...Notes.live('pages'), ...Notes.live('log'), ...bin().map(x => x.v)].some(o => o.pic === id)) Pics.drop(id); };
function dropBox(id, after) {
  const was = Notes.drop('pages', id), old = store.get('bin', []); if (!was) return; store.set('bin', [{ id, v: was, at: Date.now() }, ...bin().filter(x => x.id !== id)].slice(0, 40)); old.forEach(x => freePic(x?.v?.pic)); if (boxNow() === id || store.get('box', '') === id) setBox('');
  const say = [was.of ? 'It is as it was.' : `${titleOf(was)} is deleted.`, ['Undo', () => { unbin(id); if (/^(recipes|box|all|map|kind-|from-|with-|r-|d-)/.test(here)) repaint(); }]]; sayThere(...say); after?.(); if (pending) { toast(...pending); pending = null; }
}
function unbin(id) { const x = bin().find(x => x.id === id); if (x) { Notes.restore('pages', id, x.v); store.set('bin', bin().filter(x => x.id !== id)); } }
