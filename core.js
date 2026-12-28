/* What every screen shares: the book, the mix, small pieces of markup, and search by name. */
'use strict';
const { $, $$, esc, rich, store, fmt, tail, dishes, figure, paintPhotos, toast, openSheet, closeSheet } = U, app = $('#app');
const LV = ['', 'suggested', 'recommended', 'highly recommended', 'Holy Grail'], GRADE = ['', 'Works', 'Good match', 'Great match', 'Perfect match'], TYPE = ['', 'printed in plain type', 'printed in bold', 'printed in bold capitals', 'printed in bold capitals with a star'];
let M = null, K = null, picks = [], recent = [], here = '', trail = [], goingBack = false, instead = false, redraw = null; const scrolls = {};
for (const g in Fam.GROUPS) document.documentElement.style.setProperty('--g-' + g, Fam.GROUPS[g][1]);
/* solo: the app has the window to itself, as on github.io. Inside claude.ai it runs in a frame */
const solo = window.top === window, phone = () => innerWidth < 720;
/* go('pair') opens a screen. With 1, it takes the place of this one, so that sliding back skips it */
function go(h, swap) { instead = !!swap; if (location.hash === '#' + h) route(); else if (swap && solo) location.replace('#' + h); else location.hash = h; }
/* redraw a screen without losing the control in use, for those who move with a keyboard */
function hold(draw) {
  const a = document.activeElement, d = a && app.contains(a) ? Object.entries(a.dataset)[0] : null, s = !a || !app.contains(a) ? '' : a.id ? '#' + CSS.escape(a.id) : d ? `[data-${d[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(d[1])}"]` : '';
  draw(); if (s && !app.contains(document.activeElement)) $(s, app)?.focus({ preventScroll: true });
}
/* a message for the next screen */
let pending = null; const sayThere = (...a) => { pending = a; };

/* ---------- small parts ---------- */
const { icon, ball, meter } = Flower, strong = l => `<span class="strong">${meter(l)}<b>${GRADE[l]}</b></span>`, grade = l => `<p class="mark">${strong(l)}<small>The book: ${LV[l]}, ${TYPE[l]}</small></p>`;
const gname = g => Fam.GROUPS[g][0];
/* what did not come from the book says so wherever it is shown. by: 'claude' or 'you' */
const aiTag = by => by ? `<span class="ai">${by === 'you' ? 'Yours' : 'AI'}</span>` : '', BY = { claude: 'An AI suggestion by Claude. The book does not mention them together.', you: 'You added this pairing. The book does not mention them together.', cooks: 'Cooks often use them together: it comes up again and again in two million recipes from the internet. The book does not mention it.' };
const chev = '<svg viewBox="0 0 24 24" class="ico chev"><path d="M9 5l7 7-7 7"/></svg>';
const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', count = (n, one, many = one + 's') => `${fmt(n)} ${n === 1 ? one : many}`;
const pageLink = (n, i) => `<button class="lnk" data-page="${n}">page ${n}</button>${i != null ? ` · <a href="#b-${i}">read in place</a>` : ''}`;
const line = i => `<p class="print">${rich(K.blocks[i])} <small><a href="#b-${i}">page ${K.blocks[i].p}</a></small></p>`;
const tag = e => `<a class="tag" href="#${e.slug}">${ball(e.group)}${esc(e.label)}</a>`;
const arrow = '<svg viewBox="0 0 24 24" class="ico"><path d="M14 5l-7 7 7 7"/></svg>';
const bar = (html = '') => `<header class="top"><button class="round" data-back aria-label="Back">${arrow}</button>${html}</header>`;
const shelf = L => { const m = {}; for (const w of L) (m[w.e.sub] ||= []).push(w); return Fam.subOrder.filter(s => m[s]).map(s => [s, m[s]]); };
const listNames = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1], nameMany = (L, n = 3) => L.length > n + 1 ? listNames([...L.slice(0, n), `${L.length - n} more`]) : listNames(L);
/* how many of each family are in a list of pairings, and the small flower that makes */
const countsOf = W => { const c = {}; for (const w of W) c[w.e.group] = (c[w.e.group] || 0) + 1; return c; }, bloom = e => Flower.mini(e.slug, countsOf(wordsOf(e)));
/* the round + that becomes a tick once the ingredient is in the mix */
const plus = e => `<button data-add="${e.id}" class="plusb" aria-pressed="${picks.includes(e)}" aria-label="${esc(M.cap(e.label))} in the mix"></button>`, tickPlus = root => $$('[data-add]', root).forEach(b => b.setAttribute('aria-pressed', picks.includes(M.ents[+b.dataset.add])));
/* ---------- finding an ingredient by the name a cook would use ---------- */
/* British names for what the book calls otherwise */
const BRIT = { aubergine: 'eggplant', courgette: 'zucchini', beetroot: 'beets', chilli: 'chile peppers', chillies: 'chile peppers', chili: 'chile peppers', yoghurt: 'yogurt', rocket: 'arugula', prawn: 'shrimp', prawns: 'shrimp', 'spring onion': 'scallions', swede: 'rutabagas', 'broad beans': 'fava beans', mangetout: 'snow peas', 'pak choi': 'bok choy', celeriac: 'celery root', 'haricot beans': 'white beans', gammon: 'ham', sultanas: 'raisins', treacle: 'molasses', 'double cream': 'cream', 'icing sugar': 'sugar', 'caster sugar': 'sugar', 'plain flour': 'flour', 'coriander leaves': 'cilantro', 'minced beef': 'beef', chicory: 'endive', 'runner beans': 'green beans' };
const brit = w => { w = w.toLowerCase().trim(); const b = BRIT[w === 'chilly' ? 'chilli' : w]; /* what the parser makes of "chillies" */ return b ? M.find(K.norm(b)) : null; };
/* how many letters are wrong, missing, extra or swapped */
function typos(a, b) {
  let p = [], q = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1); } p = q; q = r; } return q[b.length];
}
/* [{e, as}]: the book's own names first, then British and French ones, then a near miss. "as" is the cook's word when it is not the book's */
function findHits(q, n = 12, ok = () => true) {
  const k = K.norm(q), raw = q.trim().toLowerCase(); if (!raw) return []; const W = k.split(' ').filter(Boolean);
  const sc = s => { const t = K.norm(s); return t === k ? 0 : t.startsWith(k + ' ') ? 1 : t.startsWith(k) ? 2 : (' ' + t).includes(' ' + k) ? 3 : t.includes(k) ? 5 : W.length > 1 && W.every(w => (' ' + t).includes(' ' + w)) ? 4 : 9; };
  const L = M.ents.map(e => [Math.min(sc(e.label), e.name ? sc(e.name) + .5 : 9, ...(e.info?.words ? Larder.names(e.info.words).map(w => sc(w) + .3) : [])) + (e.charts.length ? 0 : e.x ? .4 : 1.2), { e }]).filter(x => x[0] < 9), have = new Map(L.map(x => [x[1].e, x]));
  const also = (e, as, s) => { if (!e?.out) return; const h = have.get(e); if (h) { if (h[0] > s) { h[0] = s; h[1].as = as; } return; } const x = [s, { e, as }]; have.set(e, x); L.push(x); };
  for (const b in BRIT) if (b.startsWith(raw) && raw.length > 2) also(brit(b), b, b === raw ? .2 : 2.2);
  if (raw.length > 2) French.find(q, 8).forEach((f, i) => also(M.bySlug.get(f.slug), f.name, French.norm(f.name) === French.norm(q) ? .3 : 2.4 + i * .05));
  let R = L.filter(x => ok(x[1].e));
  if (!R.length && k.length > 3) { const far = k.length > 7 ? 2 : 1; R = M.ents.filter(e => ok(e) && e.out).map(e => [Math.min(...K.norm(e.label).split(' ').map(w => w.length > 3 && w[0] === k[0] && Math.abs(w.length - k.length) <= far ? typos(w, k) : 9)) + (e.charts.length ? 0 : .5), { e }]).filter(x => x[0] < far + 1); }
  return R.sort((a, b) => a[0] - b[0] || b[1].e.in.size - a[1].e.in.size).slice(0, n).map(x => x[1]);
}
const findEnts = (q, n, ok) => findHits(q, n, ok).map(x => x.e);
/* "duck, cherries and mint": every name in it, when each one is known */
function findSeveral(q, words) {
  const P = q.split(words ? /\s+/ : /\s*(?:,|\+|&|\/| and | et | with | avec )\s*/i).map(s => s.trim()).filter(s => s.length > 2); if (P.length < 2 || P.length > 6 && words) return null;
  const E = P.map(p => { const e = brit(p) || M.find(K.norm(p)) || M.bySlug.get(French.slug(p)) || findEnts(p, 1, e => e.charts.length)[0]; return e?.out ? e : null; }); return E.every(Boolean) && new Set(E).size > 1 ? [...new Set(E)] : null;
}

/* ---------- what may be suggested ---------- */
/* ingredients the cook asked never to see suggested, and what is not an ingredient */
const barred = e => !!Notes.get('marks', e.slug)?.no, isFood = e => !['idea', 'dish', 'world'].includes(e.group), isBasic = e => e.in.size >= 150, today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------- the mix ---------- */
const badge = () => { $('#npot').textContent = picks.length; $('#npot').hidden = !picks.length; };
let fused = false;
/* every change of the mix goes through here, so each one can be undone */
function setPicks(next, say, undo = true) {
  const was = picks; picks = next; fused = next.length > was.length; store.set('picks', picks.map(p => p.slug)); badge(); if (here === 'pair') { const y = scrollY; hold(pairView); scrollTo(0, y); }
  if (say) toast(say, undo ? ['Undo', () => setPicks(was, '')] : here === 'pair' ? null : ['#pair', 'See what goes']);
}
const addPick = e => { if (!picks.includes(e)) setPicks([...picks, e], `Added ${e.label}.`, here === 'pair'); }, dropPick = e => setPicks(picks.filter(p => p !== e), `Took ${e.label} out.`), flipPick = e => picks.includes(e) ? dropPick(e) : addPick(e);
