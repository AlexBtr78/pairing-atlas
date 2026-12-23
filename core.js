/* What every screen shares: the book, the pot, small pieces of markup, and search by name. */
'use strict';
const { $, $$, esc, rich, store, fmt, tail, dishes, figure, paintPhotos, toast, openSheet, closeSheet } = U, app = $('#app');
const LV = ['', 'suggested', 'recommended', 'highly recommended', 'Holy Grail'], GRADE = ['', 'Works', 'Good match', 'Great match', 'Perfect match'], TYPE = ['', 'printed in plain type', 'printed in bold', 'printed in bold capitals', 'printed in bold capitals with a star'];
let M = null, K = null, picks = [], recent = [], filt = {}, here = '', trail = [], goingBack = false, instead = false, redraw = null; const scrolls = {};
for (const g in Fam.GROUPS) document.documentElement.style.setProperty('--g-' + g, Fam.GROUPS[g][1]);
/* solo: the app has the window to itself, as on github.io. Inside claude.ai it runs in a frame */
const solo = window.top === window, phone = () => innerWidth < 720;
/* go('find') opens a screen. With 1, it takes the place of this one, so that sliding back skips it */
const to = (x, id) => x + '-' + id.slice(1);
function go(h, swap) { instead = !!swap; if (location.hash === '#' + h) route(); else if (swap && solo) location.replace('#' + h); else location.hash = h; }
/* back to a screen if it is the one behind, otherwise on to it */
const upTo = h => { const i = behind(); if (i >= 0 && trail[i].h === h) goBack(); else go(h, 1); };
/* redraw a screen without losing the control in use, for those who move with a keyboard */
function hold(draw) {
  const a = document.activeElement, d = a && app.contains(a) ? Object.entries(a.dataset)[0] : null, s = !a || !app.contains(a) ? '' : a.id ? '#' + CSS.escape(a.id) : d ? `[data-${d[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(d[1])}"]` : '';
  draw(); if (s && !app.contains(document.activeElement)) $(s, app)?.focus({ preventScroll: true });
}
/* text without accents or capitals, to search in */
const plainOf = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[œŒ]/g, 'oe').toLowerCase();
/* a message for the next screen */
let pending = null; const sayThere = (...a) => { pending = a; };


/* ---------- small parts ---------- */
const stars = Wheel.stars, grade = l => `<p class="mark">${stars(l)} <b>${GRADE[l]}</b> <small>The book: ${LV[l]}, ${TYPE[l]}</small></p>`;
const key = () => `<div class="legend">${[4, 3, 2, 1].map(l => `<span>${stars(l)} ${GRADE[l]}</span>`).join('')}</div>`;
const icon = Wheel.icon, gname = g => Fam.GROUPS[g][0];
const chev = '<svg viewBox="0 0 24 24" class="ico chev"><path d="M9 5l7 7-7 7"/></svg>', HEART = '<svg viewBox="0 0 24 24" class="ico"><path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/></svg>';
const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', count = (n, one, many = one + 's') => `${fmt(n)} ${n === 1 ? one : many}`;
const pageLink = (n, i) => `<button class="lnk" data-page="${n}">page ${n}</button>${i != null ? ` · <a href="#b-${i}">read in place</a>` : ''}`;
const line = i => `<p class="print">${rich(K.blocks[i])} <small><a href="#b-${i}">page ${K.blocks[i].p}</a></small></p>`;
const tag = (e, x = '') => `<a class="tag" style="--c:var(--g-${e.group})" href="#${e.slug}">${icon(e.group)}${esc(e.label)}${x}</a>`;
const starOf = e => Notes.get('marks', e.slug) || {};
const bar = (html = '') => `<header class="top"><button class="back" data-back>${icon('dish', 'gone')}<svg viewBox="0 0 24 24" class="ico"><path d="M15 5l-7 7 7 7"/></svg>Back</button><span class="grow"></span>${html}</header>`;
const seg = (name, opts, on) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t, n]) => `<button data-${name}="${v}" aria-pressed="${String(v) === String(on)}">${t}${n != null ? ` <small>${fmt(n)}</small>` : ''}</button>`).join('')}</div>`;
/* words sorted into families, strongest first */
const byGroup = L => { const m = {}; for (const w of L) (m[w.e.group] ||= []).push(w); return Fam.order.filter(g => m[g]).map(g => [g, m[g].slice().sort((a, b) => (b.rank || 0) - (a.rank || 0) || b.lvl - a.lvl || a.label.localeCompare(b.label))]); };
const shelf = L => { const m = {}; for (const w of L) (m[w.e.sub] ||= []).push(w); return Fam.subOrder.filter(s => m[s]).map(s => [s, m[s]]); };
/* one family folded to a line, its shelves inside. Folds left open are open again on coming back */
const unfolded = {}; document.addEventListener('toggle', e => { const g = e.target.dataset?.fold; if (g) unfolded[here + '|' + g] = e.target.open; }, true);
function folds(L, row, openAll) {
  return `<div class="folds">${byGroup(L).map(([g, W]) => { const S = shelf(W); return `<details data-fold="${g}" style="--c:var(--g-${g})"${unfolded[here + '|' + g] ?? openAll ? ' open' : ''}><summary>${icon(g)}<span><b>${gname(g)}</b><small>${esc(W.slice(0, 4).map(w => w.label).join(', '))}${W.length > 4 ? '…' : ''}</small></span><em>${W.length}</em></summary>${S.map(([s, X]) => `${S.length > 1 ? `<h4>${Fam.subName(s)}</h4>` : ''}<ul class="rows">${X.map(row).join('')}</ul>`).join('')}</details>`; }).join('')}</div>`;
}
/* ---------- finding an ingredient by the name a cook would use ---------- */
/* British names for what the book calls otherwise */
const BRIT = { aubergine: 'eggplant', courgette: 'zucchini', beetroot: 'beets', chilli: 'chile peppers', chillies: 'chile peppers', chili: 'chile peppers', yoghurt: 'yogurt', rocket: 'arugula', prawn: 'shrimp', prawns: 'shrimp', 'spring onion': 'scallions', swede: 'rutabagas', 'broad beans': 'fava beans', mangetout: 'snow peas', 'pak choi': 'bok choy', celeriac: 'celery root', 'haricot beans': 'white beans', gammon: 'ham', sultanas: 'raisins', treacle: 'molasses', 'double cream': 'cream', 'icing sugar': 'sugar', 'caster sugar': 'sugar', 'plain flour': 'flour', 'coriander leaves': 'cilantro', 'minced beef': 'beef', chicory: 'endive', 'runner beans': 'green beans' };
const brit = w => { const b = BRIT[w.toLowerCase().trim()]; return b ? M.find(K.norm(b)) : null; };
/* how many letters are wrong, missing, extra or swapped */
function typos(a, b) {
  let p = [], q = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1); } p = q; q = r; } return q[b.length];
}
/* [{e, as}]: the book's own names first, then British and French ones, then a near miss. "as" is the cook's word when it is not the book's */
function findHits(q, n = 12, ok = () => true) {
  const k = K.norm(q), raw = q.trim().toLowerCase(); if (!raw) return []; const W = k.split(' ').filter(Boolean);
  const sc = s => { const t = K.norm(s); return t === k ? 0 : t.startsWith(k + ' ') ? 1 : t.startsWith(k) ? 2 : (' ' + t).includes(' ' + k) ? 3 : t.includes(k) ? 5 : W.length > 1 && W.every(w => (' ' + t).includes(' ' + w)) ? 4 : 9; };
  const L = M.ents.map(e => [Math.min(sc(e.label), e.name ? sc(e.name) + .5 : 9) + (e.charts.length ? 0 : 1.2), { e }]).filter(x => x[0] < 9), have = new Map(L.map(x => [x[1].e, x]));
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

/* ---------- what was looked at, on this device ---------- */
const seen = (kind, h, t, c = '') => { const L = store.get('seen', []).filter(x => x.h !== h || dayOf(x.at) !== dayOf(Date.now())); L.unshift({ kind, h, t, c, at: Date.now() }); store.set('seen', L.slice(0, 160)); };

/* ---------- days ---------- */
const DAY = 864e5, dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, today = () => dayOf(Date.now());
const dateOf = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n, 12); }, inDays = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return dayOf(d); }, daysTo = d => Math.round((dateOf(d) - dateOf(today())) / DAY);
const fmts = {}, say = (d, o) => (fmts[JSON.stringify(o)] ||= new Intl.DateTimeFormat('en-GB', o)).format(dateOf(d));
/* "Today", "Yesterday", "Friday", "12 December" */
const dayName = d => { const n = daysTo(d); return n === 0 ? 'Today' : n === -1 ? 'Yesterday' : n === 1 ? 'Tomorrow' : n > 1 && n < 7 ? say(d, { weekday: 'long' }) : say(d, { day: 'numeric', month: 'long', ...(d.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) }); };
const seasonNow = () => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];

/* ---------- what may be suggested ---------- */
/* ingredients the cook never wants to see suggested, and what is not an ingredient */
const barred = e => !!starOf(e).no, isFood = e => !['idea', 'dish', 'world'].includes(e.group), isBasic = e => e.in.size >= 150;

/* ---------- picks ---------- */
const badge = () => { $('#npot').textContent = picks.length; $('#npot').hidden = !picks.length; };
const keepPicks = () => { store.set('picks', picks.map(p => p.slug)); badge(); };
let fused = false;
/* every change of the pot goes through here, so each one can be undone */
function setPicks(next, say, undo = true) {
  const was = picks; picks = next; must = null; tier = null; fused = next.length > was.length; keepPicks(); if (here === 'combine') combineView();
  if (say) toast(say, undo ? ['Undo', () => setPicks(was, '', false)] : here === 'combine' ? null : ['#combine', 'Open']);
}
function addPick(e, quiet) { if (!picks.includes(e)) setPicks([...picks, e], quiet ? '' : `Added ${e.label} to the pot.`, false); return true; }
const dropPick = (e, quiet) => setPicks(picks.filter(p => p !== e), quiet ? '' : `Took ${e.label} out of the pot.`);
const flipPick = e => picks.includes(e) ? dropPick(e) : addPick(e);
