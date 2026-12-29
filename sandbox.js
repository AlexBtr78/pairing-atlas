/* What stands behind a recipe of the cook's own: reading a typed line, the one being written, what the book would add, sharing, deleting. The screen is in write.js */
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
/* a dish as a row of petals, one for each ingredient, in the colours of their families */
const flag = (p, n = 24) => { const E = (p.items || []).map(itemEnt); return E.length ? `<span class="flag${n < 24 ? ' small' : ''}" aria-hidden="true">${E.slice(0, n).map(e => e ? `<i style="--c:var(--g-${e.group})">${n < 24 || E.length > 9 ? '' : icon(e.group)}</i>` : '<i></i>').join('')}</span>` : ''; };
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
  const say = [was.of ? 'It is as it was.' : `${titleOf(was)} is deleted.`, ['Undo', () => { unbin(id); if (/^(recipes|box|all|map|week|kind-|with-|r-|d-)/.test(here)) repaint(); }]]; sayThere(...say); after?.(); if (pending) { toast(...pending); pending = null; }
}
function unbin(id) { const x = bin().find(x => x.id === id); if (x) { Notes.restore('pages', id, x.v); store.set('bin', bin().filter(x => x.id !== id)); } }
