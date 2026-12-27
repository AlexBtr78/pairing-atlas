/* Sandbox: every ingredient chosen, an amount if you like, and how you would cook it. A kind of recipe. */
'use strict';
/* ---------- an ingredient typed by the cook, tied to the book ---------- */
const VAGUE = new Set('water,juice,leaf,leave,powder,dish,ice,fresh,white,red,green,black,food,seed,piece,sauce,flavor,ground,sweet,hot,good,other'.split(','));
const ADJ = /^(?:(?:\w+less|\w+ed|\w+ly|large|small|medium|ripe|fresh|thick|thin|hot|cold|raw|whole|extra|firm|soft|lean|big)(?: (?:and|or) | |$))+$/i;
/* the part of a line that names the thing: "boneless, skinless chicken breasts, diced" is about skinless chicken breasts */
function coreOf(t) { const P = t.replace(/\([^)]*\)/g, ' ').split(/,| [-–] /).map(x => x.trim()).filter(Boolean); let i = 0; while (i < P.length - 1 && ADJ.test(P[i])) i++; return P[i] || t.trim(); }
const BROTH = [[/\b(?:(chicken|beef|vegetable|fish|veal|mushroom|duck|shellfish|turkey|pork|lamb) )?(?:broth|stock|bouillon)s?(?: (?:cubes?|powder))?$/, m => m[1]], [/^(?:bouillon|fond|fumet)(?: de | d['’]|$)(.*)/, m => ({ vo: 'chicken', po: /poiss/.test(m[1]) ? 'fish' : 'chicken', bo: 'beef', bœ: 'beef', le: 'vegetable', lé: 'vegetable', ve: 'veal', ch: 'mushroom' })[m[1].slice(0, 2)]]];
function linkTo(name, fr = French.is(name)) {
  const core = coreOf(name.toLowerCase()); for (const [re, of] of BROTH) { const m = re.exec(core); if (m) return M.bySlug.get(`t-${of(m)}-stock`) || M.bySlug.get('t-stock') || null; }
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
/* the whole mix goes in with what is already there */
function toBox() {
  const E = picks.filter(isFood); if (!E.length) return toast('Add an ingredient to the mix first.'); const id = boxNow(), had = id ? getRec(id).items : [], news = E.filter(e => !had.some(i => i.s === e.slug)).map(asItem);
  if (!id) newBox(news); else if (news.length) { putRec(id, o => o.items.push(...news)); if (had.length) sayThere(`Added to ${titleOf({ ...getRec(id), items: had })}.`, ['Make a new one', () => { putRec(id, o => { o.items = o.items.filter(i => !news.some(x => x.s === i.s)); }); newBox(E.map(asItem)); boxView(); }]); }
  go('box');
}

/* ---------- what the book would add, and how it cooks these ---------- */
const SWEET = /\b(tartes?|tarts?|g[âa]teaux?|cakes?|cookies?|biscuits?|brownies?|muffins?|crumbles?|cobblers?|pies?|mousses?|puddings?|cr[eê]pes?|pancakes?|waffles?|gaufres?|glaces?|ice cream|sorbets?|custard|flans?|clafoutis|tiramisu|cheesecake|compotes?|confitures?|jams?|meringues?|desserts?)(?![a-zà-ÿ])/i;
const SAVOURY = /chive|parsley|marjoram|dill|oregano|cilantro|tarragon|sage|chervil|savory|paprika|cumin|curry|turmeric|caraway|mustard|olive|cheese/i, SWEETER = /(cream|ricotta|mascarpone) cheese/i;
const isDessert = (p, E) => !E.some(e => ['meat', 'fish', 'veg', 'sauce'].includes(e.group) || ['allium', 'root', 'leaf'].includes(e.sub)) && (E.some(e => e.group === 'sweet') || SWEET.test(p.title || ''));
/* foods that suit the most of it. Not another meat for a dish that has one, and nothing savoury for a dessert */
function wouldAdd(p, E) {
  const main = E.some(e => ['meat', 'fish'].includes(e.group)), sweet = isDessert(p, E), L = M.combine(E).filter(r => isFood(r.e) && !barred(r.e) && !r.bad.length && !(main && ['meat', 'fish'].includes(r.e.group)) && !(sweet && (!['fruit', 'nut', 'dairy', 'spice', 'sweet', 'drink', 'herb'].includes(r.e.group) || SAVOURY.test(r.e.label) && !SWEETER.test(r.e.label))));
  return best(worth(L.map(r => ({ e: r.e, lvl: Math.max(1, Math.round(r.sum / r.n)), rank: r.n * 1e4 + r.sum * 10 + r.min }))), 6, 2).map(w => w.e);
}
const cooks = (e, t) => !!e.has.Techniques?.has(t), MAINS = e => !['herb', 'spice', 'heat', 'oil', 'sauce', 'drink', 'sweet'].includes(e.group);
/* [technique, what it suits]: from the book, without the ones already written down */
const waysFor = (p, E) => { const done = Kit.read(p.steps || '').how; return Kit.T.filter(t => !done.includes(t)).map(t => [t, E.filter(e => MAINS(e) && cooks(e, t))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length).slice(0, 6); };
const wayText = (t, L) => { const n = nameMany(L.map(e => e.label), 3); return t === 'raw' ? `Serve the ${n} raw.` : `${Kit.TECH[t][0]} the ${n}.`; };
/* tools, read from the ingredients and the text. The book lists none, so this is the app's own */
function toolsFor(p) {
  const on = new Set(), m = Kit.read(p.steps || ''), E = recEnts(p); p.items.forEach(i => { const e = itemEnt(i); Kit.prep(e ? e.sub : '', e ? e.label : '', i.t).forEach(o => on.add(o)); }); m.tools.forEach(o => on.add(o));
  m.how.forEach(t => Kit.TECH[t][2].forEach(o => { if (o !== 'thermo' || t === 'deepfry' || E.some(e => e.group === 'meat')) on.add(o); })); return Kit.inOrder([...on]).map(o => Kit.TOOLS[o][0].toLowerCase());
}

/* ---------- the screen ---------- */
const spotOf = (L, i, k) => { const same = x => x && x.t === i.t && x.s === i.s; return same(L[k]) ? k : L.findIndex(same); }; // where a line is now, if another device moved it
let olds = 6;
/* a dish as a row of petals, one for each ingredient, in the colours of their families */
const flag = (p, n = 24) => { const E = (p.items || []).map(itemEnt); return E.length ? `<span class="flag${n < 24 ? ' small' : ''}" aria-hidden="true">${E.slice(0, n).map(e => e ? `<i style="--c:var(--g-${e.group})">${n < 24 || E.length > 9 ? '' : icon(e.group)}</i>` : '<i></i>').join('')}</span>` : ''; };
function boxView() {
  const id = boxNow(), p = id ? getRec(id) : { items: [], steps: '' }, items = p.items, E = recEnts(p), G = E.length > 1 ? getOn(E) : { bad: [] }, add = E.length ? wouldAdd(p, E) : [], mixed = picks.filter(isFood), old = Notes.live('pages').filter(x => x.id !== id && !isBlank(x)).sort((a, b) => b.edited - a.edited);
  /* what an older recipe also says */
  const facts = [p.time, p.serves && (/^\d+$/.test(p.serves) ? 'for ' + p.serves : p.serves)].filter(Boolean).map(esc); if (/^https?:/.test(p.src || '')) facts.push(`<a href="${esc(p.src)}" target="_blank" rel="noopener">where it comes from</a>`);
  const again = () => { const y = scrollY; hold(boxView); scrollTo(0, y); }, put = f => { putRec(boxNow() || newBox(), f); };
  app.innerHTML = `<div class="screen box"><header class="head"><h1>Sandbox</h1>${id && !isBlank(p) ? '<button id="bnew">New</button>' : ''}</header>
  ${flag(p) || (p.pic ? '' : '<p class="lead">Everything you chose, an amount if you like, and how you would cook it.</p>')}${p.pic ? `<span class="photo" data-pic="${esc(p.pic)}"></span>` : ''}
  <input id="btitle" maxlength="160" autocomplete="off" aria-label="Name" placeholder="${esc(namesOf(p, 2) || 'Give it a name')}" value="${esc(p.title || '')}">
  ${facts.length ? `<p class="facts1">${facts.join(' · ')}</p>` : ''}
  ${items.length ? `<ul class="ing">${items.map((i, k) => { const e = itemEnt(i), g = i.g || ''; return `${g !== (items[k - 1]?.g || '') ? `<li class="part">${esc(g || 'And')}</li>` : ''}<li><${e ? `a href="#${e.slug}"` : 'span'} class="it">${e ? ball(e.group) : '<i class="ball un"></i>'}<span>${esc(i.t)}</span></${e ? 'a' : 'span'}><input class="amt" data-a="${k}" value="${esc(i.q || '')}" placeholder="amount" aria-label="How much ${esc(i.t)}" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button data-k="${k}" aria-label="Remove ${esc(i.t)}">${cross}</button></li>`; }).join('')}</ul>` : ''}
  ${!items.length && mixed.length ? `<button id="frommix" class="card"><span class="balls">${mixed.slice(0, 4).map(e => ball(e.group)).join('')}</span><span><b>Put the mix in</b><small>${esc(M.cap(nameMany(mixed.map(e => e.label))))}</small></span>${chev}</button>` : ''}
  <form class="sadd" id="bform"><input id="badd" type="text" placeholder="Add anything: 200 g flour" aria-label="Add an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
  ${clashes(G.bad)}
  ${add.length ? `<h3>The book would add</h3><div class="strip">${add.map(e => `<button class="tag" data-more="${e.id}">${ball(e.group)}${esc(e.label)}</button>`).join('')}</div>` : ''}
  <h2>How I make it</h2><textarea id="bhow" rows="4" aria-label="How I make it" placeholder="Write it your way, one idea per line">${esc(p.steps || '')}</textarea><div id="bways"></div>
  ${p.notes ? `<h2>Notes</h2><textarea id="bnotes" rows="2" aria-label="Notes">${esc(p.notes)}</textarea>` : ''}
  ${id && !isBlank(p) ? '<div class="act"><button id="bshare">Share</button><button id="bdel" class="quiet">Delete</button></div>' : ''}
  ${old.length ? `<section class="mine"><h2>Earlier ones</h2>${old.slice(0, olds).map(x => `<button class="card" data-open="${x.id}">${flag(x, 6) || '<span class="flag small"><i></i></span>'}<span><b>${esc(titleOf(x))}</b>${x.title && x.items?.length ? `<small>${esc(namesOf(x, 3))}</small>` : ''}</span></button>`).join('')}${old.length > olds ? `<button class="more" id="bolds">Show all ${old.length}</button>` : ''}</section>` : ''}
  <p class="fine foot"><span class="savest">${saveText()}</span> <a href="#keep">Backup and sync</a></p></div>`;
  const how = $('#bhow'), grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; grow(how);
  /* the techniques the book gives for these ingredients. A tap writes a first line, to be changed at will */
  const ways = () => {
    const q = id ? getRec(id) : p, L = waysFor(q, E), T = toolsFor(q); $('#bways').innerHTML = `${L.length ? `<h3>The book cooks these</h3><div class="strip">${L.map(([t], i) => `<button class="tag" data-way="${i}"><i class="ball" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}</i>${Kit.TECH[t][0]}</button>`).join('')}</div>` : ''}${T.length ? `<p class="fine"><b>To get out:</b> ${esc(listNames(T))}. This list is the app’s guess, not the book’s.</p>` : ''}`;
    $$('[data-way]').forEach(b => b.onclick = () => { how.value = [how.value.trimEnd(), wayText(...L[+b.dataset.way])].filter(Boolean).join('\n'); how.dispatchEvent(new Event('input')); });
  }; ways(); let tm;
  const keepText = (el, k) => el?.addEventListener('input', () => { const fresh = !boxNow(); if (fresh && !el.value.trim()) return; put(o => { o[k] = el.value; }); if (el.tagName === 'TEXTAREA') grow(el); if (k === 'steps') { clearTimeout(tm); tm = setTimeout(() => { if (how.isConnected) ways(); }, 350); } });
  keepText($('#btitle'), 'title'); keepText(how, 'steps'); keepText($('#bnotes'), 'notes'); $('#btitle').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#bform').onsubmit = e => { e.preventDefault(); const v = $('#badd').value, L = v.replace(/(\d),(?=\d)/g, '$1\u0001').split(/[,;\n]/).map(x => x.trim() && parseLine(x.replace(/\u0001/g, ','))).filter(Boolean); if (!L.length) return; put(o => o.items.push(...L)); again(); $('#badd').focus({ preventScroll: true }); };
  $$('.amt').forEach(x => { x.oninput = () => putRec(id, o => { const k = spotOf(o.items, items[+x.dataset.a], +x.dataset.a); if (k >= 0) o.items[k].q = x.value.trim(); }); x.onkeydown = e => { if (e.key === 'Enter') x.blur(); }; });
  $$('.ing [data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k, was = getRec(id).items[k]; putRec(id, o => { const at = spotOf(o.items, items[k], k); if (at >= 0) o.items.splice(at, 1); }); again(); toast(`Took ${was.t} out.`, ['Undo', () => { putRec(id, o => o.items.splice(k, 0, was)); if (here === 'box') again(); }]); });
  $$('[data-more]').forEach(b => b.onclick = () => { putRec(id, o => o.items.push(asItem(M.ents[+b.dataset.more]))); again(); }); bindPairs(app); showPics(app);
  $('#frommix')?.addEventListener('click', toBox); $('#bnew')?.addEventListener('click', () => { setBox(''); boxView(); scrollTo(0, 0); toast('Saved below. Here is an empty one.'); }); $$('[data-open]').forEach(b => b.onclick = () => { setBox(b.dataset.open); boxView(); scrollTo(0, 0); }); $('#bolds')?.addEventListener('click', () => { olds = 1e3; again(); });
  $('#bshare')?.addEventListener('click', () => shareBox(id)); $('#bdel')?.addEventListener('click', () => dropBox(id));
}
async function shareBox(id) {
  const p = getRec(id), text = [titleOf(p), '', ...p.items.map(i => '- ' + [i.q, i.t].filter(Boolean).join(' ')), '', p.steps || ''].join('\n').trim();
  if (navigator.share) try { return await navigator.share({ title: titleOf(p), text }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it anywhere.'); } catch { toast('This browser would not copy it.'); }
}
/* photos from an earlier version of the app are still shown */
const showPics = root => $$('[data-pic]', root).forEach(x => Pics.url(x.dataset.pic).then(u => { if (!u) return x.remove(); const im = new Image(); im.alt = ''; im.src = u; x.append(im); }));
/* a deleted one waits 30 days on this device, under Backup and sync */
const bin = () => store.get('bin', []).filter(x => x?.v && Date.now() - x.at < 30 * 864e5), freePic = id => { if (id && ![...Notes.live('pages'), ...Notes.live('log'), ...bin().map(x => x.v)].some(o => o.pic === id)) Pics.drop(id); };
function dropBox(id) {
  const was = Notes.drop('pages', id), old = store.get('bin', []); store.set('bin', [{ id, v: was, at: Date.now() }, ...bin().filter(x => x.id !== id)].slice(0, 40)); old.forEach(x => freePic(x?.v?.pic)); setBox(''); boxView(); scrollTo(0, 0); toast(`${titleOf(was)} is deleted.`, ['Undo', () => { unbin(id); setBox(id); if (here === 'box') boxView(); }]);
}
function unbin(id) { const x = bin().find(x => x.id === id); if (x) { Notes.restore('pages', id, x.v); store.set('bin', bin().filter(x => x.id !== id)); } }
