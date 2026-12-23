{
'use strict';
const { $, $$, esc, rich, store, fmt, tail, dishes, figure, paintPhotos, toast, openSheet, closeSheet } = U, app = $('#app');
const LV = ['', 'suggested', 'recommended', 'highly recommended', 'Holy Grail'], GRADE = ['', 'Works', 'Good match', 'Great match', 'Perfect match'], TYPE = ['', 'printed in plain type', 'printed in bold', 'printed in bold capitals', 'printed in bold capitals with a star'];
let M = null, K = null, picks = [], recent = [], filt = {}, here = '', trail = [], goingBack = false, forward = false, redraw = null; const scrolls = {}, MAX = 5;
for (const g in Fam.GROUPS) document.documentElement.style.setProperty('--g-' + g, Fam.GROUPS[g][1]);
const phone = () => innerWidth < 720;

/* ---------- opening the PDF ---------- */
{ /* cover: a spoon-and-ring crest made of the family icons */
  const G = Fam.order, p = ['<circle cx="150" cy="150" r="146" class="c1"/><circle cx="150" cy="150" r="138" class="c2"/>'];
  G.forEach((g, i) => { const a = i / G.length * 6.2832 - 1.5708, x = 150 + Math.cos(a) * 112, y = 150 + Math.sin(a) * 112; p.push(`<g style="animation-delay:${i * 40}ms"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18" fill="var(--g-${g})"/><path class="glyph" d="${Wheel.ICON[g]}" transform="translate(${(x - 10.2).toFixed(1)} ${(y - 10.2).toFixed(1)}) scale(.85)"/></g>`); });
  p.push('<path class="pot" d="M104 142h92v26a24 24 0 0 1-24 24h-44a24 24 0 0 1-24-24zM94 142h112M128 128c-8-9 8-14 0-24M150 128c-8-9 8-14 0-24M172 128c-8-9 8-14 0-24"/>'); $('#crest').innerHTML = p.join('');
}
const fail = m => { $('#err').textContent = m; $('#err').hidden = false; $('#prog').hidden = true; $('#drop').hidden = false; };
async function open(bytes) {
  $('#err').hidden = true; $('#prog').hidden = false; $('#drop').hidden = true; $('#ptext').textContent = 'Opening the PDF';
  try {
    const k = await Src.load(bytes, (i, n) => { $('#bar i').style.width = i / n * 100 + '%'; $('#ptext').textContent = `Reading page ${i} of ${n}`; });
    if (!k) return fail('This PDF does not have the chart layout the app knows how to read. Try the 962-page e-book PDF.');
    try { await Promise.race([Promise.all(['500 16px "Alegreya Sans"', '700 16px "Alegreya Sans"', '400 16px "Young Serif"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch {}
    K = k; M = window.BOOK = Model.build(k); $('#open').hidden = true; app.hidden = $('#nav').hidden = false; document.body.classList.remove('empty');
    picks = store.get('picks', []).map(s => M.bySlug.get(s)).filter(e => e && e.out).slice(0, MAX); recent = store.get('recent', []).filter(s => M.bySlug.get(s)?.out); badge(); route(); if (k.kept === false) toast('This browser would not keep the PDF. You will need to open it again next time.'); Notes.start();
  } catch (e) { console.error(e); fail(/password/i.test(e.message) ? 'This PDF is password protected. Save a copy without the password, then open that.' : 'This file could not be read as a PDF. ' + (e.message || '')); }
}
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; if (f) open(await f.arrayBuffer()); });
for (const t of ['dragover', 'dragleave', 'drop']) document.addEventListener(t, async e => { if (K) return; e.preventDefault(); $('#drop').classList.toggle('over', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) open(await e.dataTransfer.files[0].arrayBuffer()); });

/* ---------- small parts ---------- */
const stars = Wheel.stars, grade = l => `<p class="mark">${stars(l)} <b>${GRADE[l]}</b> <small>The book: ${LV[l]}, ${TYPE[l]}</small></p>`;
const key = () => `<div class="legend">${[4, 3, 2, 1].map(l => `<span>${stars(l)} ${GRADE[l]}</span>`).join('')}</div>`;
const icon = Wheel.icon, gname = g => Fam.GROUPS[g][0], low = s => s.replace(/^\p{Lu}(?=\p{Ll})/u, c => c); // names keep their capitals
const pageLink = (n, i) => `<button class="lnk" data-page="${n}">page ${n}</button>${i != null ? ` · <a href="#b-${i}">read in place</a>` : ''}`;
const line = i => `<p class="print">${rich(K.blocks[i])} <small>${pageLink(K.blocks[i].p, i)}</small></p>`;
const tag = (e, x = '') => `<a class="tag" style="--c:var(--g-${e.group})" href="#${e.slug}">${icon(e.group)}${esc(e.label)}${x}</a>`;
const starOf = e => Notes.get('marks', e.slug) || {};
const top = (html = '') => `<header class="top"><button class="back" data-back>${icon('dish', 'gone')}<svg viewBox="0 0 24 24" class="ico"><path d="M15 5l-7 7 7 7"/></svg>Back</button><span class="grow"></span>${html}</header>`;
const seg = (name, opts, on) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, t, n]) => `<button data-${name}="${v}" aria-pressed="${String(v) === String(on)}">${t}${n != null ? ` <small>${fmt(n)}</small>` : ''}</button>`).join('')}</div>`;
/* words sorted into families, strongest first */
const byGroup = L => { const m = {}; for (const w of L) (m[w.e.group] ||= []).push(w); return Fam.order.filter(g => m[g]).map(g => [g, m[g].slice().sort((a, b) => b.lvl - a.lvl || a.label.localeCompare(b.label))]); };
const shelf = L => { const m = {}; for (const w of L) (m[w.e.sub] ||= []).push(w); return Fam.subOrder.filter(s => m[s]).map(s => [s, m[s]]); };
/* one family folded to a line, its shelves inside */
function folds(L, row, openAll) {
  return `<div class="folds">${byGroup(L).map(([g, W]) => { const S = shelf(W); return `<details style="--c:var(--g-${g})"${openAll ? ' open' : ''}><summary>${icon(g)}<span><b>${gname(g)}</b><small>${esc(W.slice(0, 4).map(w => w.label).join(', '))}${W.length > 4 ? '…' : ''}</small></span><em>${W.length}</em></summary>${S.map(([s, X]) => `${S.length > 1 ? `<h4>${Fam.subName(s)}</h4>` : ''}<ul class="rows">${X.map(row).join('')}</ul>`).join('')}</details>`; }).join('')}</div>`;
}
function findEnts(q, n = 12, ok = () => true) {
  const k = K.norm(q), raw = q.trim().toLowerCase(); if (!raw) return []; const sc = s => { const t = K.norm(s); return t === k ? 0 : t.startsWith(k + ' ') ? 1 : t.startsWith(k) ? 2 : (' ' + t).includes(' ' + k) ? 3 : t.includes(k) ? 5 : 9; };
  return M.ents.map(e => [Math.min(sc(e.label), e.name ? sc(e.name) + .5 : 9) + (e.charts.length ? 0 : 1.2), e]).filter(x => x[0] < 9 && ok(x[1])).sort((a, b) => a[0] - b[0] || b[1].in.size - a[1].in.size).slice(0, n).map(x => x[1]);
}

/* ---------- picks ---------- */
const badge = () => { $('#npot').textContent = picks.length; $('#npot').hidden = !picks.length; };
const keepPicks = () => { store.set('picks', picks.map(p => p.slug)); badge(); };
let fused = false;
function addPick(e, quiet) {
  if (picks.includes(e)) return true; if (picks.length >= MAX) { toast(`Combine holds ${MAX} ingredients. Remove one first.`); return false; }
  picks.push(e); must = null; tier = null; cst = {}; fused = true; keepPicks(); if (!quiet) toast(`${M.cap(e.label)} added.`, here === 'combine' ? null : ['#combine', 'Open Combine']); if (here === 'combine') combineView(); return true;
}
function dropPick(e) { picks = picks.filter(p => p !== e); must = null; tier = null; cst = {}; keepPicks(); if (here === 'combine') combineView(); }

/* ---------- Find ---------- */
const OPT = { Season: ['spring', 'summer', 'autumn', 'winter'], Taste: ['sweet', 'sour', 'salty', 'bitter', 'hot', 'pungent', 'astringent'], Weight: Model.ORD.Weight, Volume: Model.ORD.Volume, Function: ['cooling', 'heating'] };
/* 24-unit drawings and a colour for each choice */
const PIC = {
  spring: ['M12 14v7M12 21c-4 0-6-2-7-5 4 0 6 1 7 5zM12 21c4 0 6-2 7-5-4 0-6 1-7 5zM12 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9.500 6a2.500 2.500 0 1 0 1 4.500M14.500 6a2.500 2.500 0 1 1-1 4.500M10.500 10.500a1.800 1.800 0 0 0 3 0', '#5f7a2c'], summer: ['M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19', '#b07a1c'],
  autumn: ['M5 21c2-5 5-9 9-12M8 16C4 9 9 4 20 4c1 10-4 16-12 12z', '#b4491f'], winter: ['M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M4 10.500L7 9.500 6.200 6.500M20 13.500l-3 1 .800 3M20 10.500l-3-1 .800-3M4 13.500l3 1-.800 3', '#2f7288'],
  sweet: ['M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM8 10L3 7v10l5-3M16 10l5-3v10l-5-3M12 10c1.500 0 2 1 2 2', '#a84a70'], sour: ['M3 8h18a9 9 0 0 1-18 0zM12 8v9M12 8l-6 6M12 8l6 6', '#8d7a12'], salty: ['M8 8h8l1.500 13h-11zM8 8c0-6 8-6 8 0M10.500 5.500v.100M13.500 5.500v.100M12 4.500v.100', '#3f5a94'], bitter: ['M17 4c5 4 3 12-2 15S5 21 4 17 6 7 10 4s5-2 7 0zM17 4c-1 5-3 6-6 8s-6 4-6 7', '#6f4526'],
  hot: [Wheel.ICON.heat, '#9c2b20'], pungent: ['M12 3c0 4-7 5-7 11 0 4 3 7 7 7s7-3 7-7c0-6-7-7-7-11zM12 9c-2 4-2 8 0 12M12 9c2 4 2 8 0 12', '#7a4a78'], astringent: ['M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h2a2 2 0 0 1 0 5h-2M8 3c-1 1 1 2 0 3.500M12.500 3c-1 1 1 2 0 3.500', '#2f6d49'],
  cooling: ['M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14a3 3 0 0 0 3 3', '#2f7288'], heating: ['M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2.500-5 .500 1.500 1 2 2 2.500C11 9 10.500 6 12 3z', '#b4491f']
};
const pic = v => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PIC[v][0]}"/></svg>`, LEVEL = { light: 1, medium: 2, heavy: 3, quiet: 1, moderate: 2, loud: 3 };
const active = () => Object.entries(filt).filter(f => f[1]);
let query = '', texts = null;
function findView() {
  app.innerHTML = `<div class="screen find"><h1>What are you cooking with?</h1>
  <div class="sbar"><label><svg viewBox="0 0 24 24" class="ico"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg><input id="q" type="search" placeholder="Basil, duck, miso" aria-label="Search ingredients and text" autocomplete="off" value="${esc(query)}"></label><button id="fbtn"></button></div><div id="fnow" class="now"></div><div id="out"></div></div>`;
  const q = $('#q'); let tm; q.addEventListener('input', () => { query = q.value; clearTimeout(tm); tm = setTimeout(findOut, 90); }); q.addEventListener('keydown', e => { if (e.key === 'Enter') $('#out .res a')?.click(); });
  $('#fbtn').onclick = filterSheet; findOut();
}
function filterSheet() {
  const tech = {}; M.ents.forEach(e => e.has.Techniques?.forEach(t => tech[t] = (tech[t] || 0) + 1)); OPT.Techniques = Object.keys(tech).filter(t => tech[t] > 3).sort();
  const fits = (k, v) => { const A = active().filter(f => f[0] !== k); return M.ents.some(e => e.charts.length && e.has[k]?.has(v) && A.every(([a, b]) => e.has[a]?.has(b))); };
  const opt = (k, v, inner, c) => `<button data-f="${k}" data-v="${v}" aria-pressed="false"${c ? ` style="--c:${c}"` : ''}>${inner}</button>`, bars = v => `<span class="lev" aria-hidden="true">${[1, 2, 3].map(i => `<i${i <= LEVEL[v] ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const row = (k, name, html) => `<section class="frow"><h3>${name}</h3>${html}</section>`, joined = k => `<div class="join" role="group" aria-label="${k}">${OPT[k].map(v => opt(k, v, bars(v) + M.cap(v))).join('')}</div>`;
  const paint = s => { $$('[data-f]', s).forEach(b => { const on = filt[b.dataset.f] === b.dataset.v; b.setAttribute('aria-pressed', on); b.disabled = !on && !fits(b.dataset.f, b.dataset.v); }); $('#ftech', s).value = filt.Techniques || ''; $('#ftech', s).classList.toggle('on', !!filt.Techniques); const n = matches().length; $('.done', s).textContent = active().length ? `Show ${n} ${n === 1 ? 'ingredient' : 'ingredients'}` : 'Show everything'; $('[data-clear]', s).hidden = !active().length; };
  openSheet(`<div class="fhead"><h2>Filter ingredients</h2><button data-clear hidden>Clear all</button></div>
  ${row('Season', 'In season', `<div class="pics four">${OPT.Season.map(v => opt('Season', v, pic(v) + `<b>${M.cap(v)}</b>`, PIC[v][1])).join('')}</div>`)}
  ${row('Taste', 'Tastes', `<div class="pics four">${OPT.Taste.map(v => opt('Taste', v, pic(v) + `<b>${M.cap(v)}</b>`, PIC[v][1])).join('')}</div>`)}
  <div class="fpair">${row('Weight', 'How heavy it is', joined('Weight'))}${row('Volume', 'How loud it tastes', joined('Volume'))}</div>
  <div class="fpair">${row('Function', 'Effect', `<div class="join" role="group" aria-label="Effect">${OPT.Function.map(v => opt('Function', v, pic(v) + M.cap(v))).join('')}</div>`)}${row('Techniques', 'How to cook it', `<select id="ftech" aria-label="Cooking method"><option value="">Any method</option>${OPT.Techniques.map(t => `<option value="${esc(t)}">${esc(M.cap(t))}</option>`).join('')}</select>`)}</div>
  <div class="act"><button class="main done" data-x></button></div>`, s => {
    paint(s); s.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filt[b.dataset.f] = filt[b.dataset.f] === b.dataset.v ? '' : b.dataset.v; paint(s); } if (e.target.closest('[data-clear]')) { filt = {}; paint(s); } }; $('#ftech', s).onchange = e => { filt.Techniques = e.target.value; paint(s); };
  }, () => { $('#sheet').onclick = null; if (here === 'find') findOut(); });
}
const matches = () => { const A = active(); return M.ents.filter(e => e.charts.length && A.every(([k, v]) => e.has[k]?.has(v))); };
const entRow = w => `<li><a href="#${w.e.slug}">${esc(M.cap(w.label))}</a></li>`, asW = e => ({ e, label: e.label, lvl: 0 });
function findOut() {
  const A = active(), out = $('#out'); if (!out) return; $('#fbtn').innerHTML = `<svg viewBox="0 0 24 24" class="fi"><path d="M3 7h11M18 7h3M3 17h3M10 17h11M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/></svg>${A.length ? `<em>${A.length}</em>` : 'Filter'}`;
  $('#fnow').innerHTML = A.map(([k, v]) => `<button data-off="${k}">${esc(v)} ×</button>`).join(''); $$('[data-off]').forEach(b => b.onclick = () => { filt[b.dataset.off] = ''; findOut(); });
  const s = query.trim().toLowerCase();
  if (s.length > 1) {
    const E = findEnts(s, 14, e => !A.length || A.every(([k, v]) => e.has[k]?.has(v))); texts ??= K.blocks.filter(b => !['pair', 'aff', 'chart', 'label', 'dishhead'].includes(b.role)).map(b => [b, b.text.toLowerCase()]);
    const X = s.length > 2 ? texts.filter(t => t[1].includes(s)) : [], snip = b => { const i = b.text.toLowerCase().indexOf(s), a = Math.max(0, i - 36); return (a ? '…' : '') + esc(b.text.slice(a, i)) + '<b>' + esc(b.text.slice(i, i + s.length)) + '</b>' + esc(b.text.slice(i + s.length, i + s.length + 70)) + '…'; };
    out.innerHTML = (E.length ? `<ul class="res">${E.map(e => `<li><a href="#${e.slug}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b><small>${Fam.subName(e.sub)}${e.charts.length ? '' : ', named in ' + e.in.size + (e.in.size === 1 ? ' chart' : ' charts')}</small></span></a><button data-add="${e.id}" aria-label="Add ${esc(e.label)} to Combine">+</button></li>`).join('')}</ul>` : A.length ? '<p>No ingredient by that name fits your filters. <button class="lnk" id="nofilt">Search without them</button></p>' : '<p>No ingredient by that name. Try a shorter word.</p>') + (X.length ? `<details class="plain"${E.length > 3 ? '' : ' open'}><summary>In the text <small>${X.length} ${X.length === 1 ? 'passage' : 'passages'}</small></summary>${X.slice(0, 30).map(([b]) => `<a class="snip" href="#b-${b.id}">${snip(b)}<small>page ${b.p}</small></a>`).join('')}</details>` : '');
    $$('[data-add]', out).forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.add])); $('#nofilt')?.addEventListener('click', () => { filt = {}; findOut(); }); return;
  }
  if (A.length) { const L = matches(); out.innerHTML = `<p class="lead">${L.length} ingredients fit.</p>${folds(L.map(asW), entRow, L.length < 26)}`; return; }
  const stars = Notes.live('marks').filter(m => m.star).map(m => M.bySlug.get(m.id)).filter(e => e?.out), rec = recent.map(s => M.bySlug.get(s)).filter(e => !stars.includes(e)), n = {}; M.ents.forEach(e => { if (e.charts.length) n[e.group] = (n[e.group] || 0) + 1; });
  out.innerHTML = `${stars.length ? `<h2>Favourites</h2><div class="strip">${stars.map(e => tag(e)).join('')}</div>` : ''}${rec.length ? `<h2>Recent</h2><div class="strip">${rec.map(e => tag(e)).join('')}</div>` : ''}
  <h2>Browse by family</h2><div class="tiles">${Fam.order.map(g => `<a href="#f-${g}" style="--c:var(--g-${g})">${icon(g)}<b>${gname(g)}</b><small>${n[g]}</small></a>`).join('')}</div>
  <h2>By season</h2><div class="seasons">${OPT.Season.map(s => `<button data-s="${s}" style="--c:${PIC[s][1]}">${pic(s)}${M.cap(s)}</button>`).join('')}</div><p><a href="#az">Every ingredient, A to Z</a></p>`;
  $$('[data-s]', out).forEach(b => b.onclick = () => { filt.Season = b.dataset.s; findOut(); scrollTo(0, 0); });
}
function familyView(g) {
  const L = M.ents.filter(e => e.group === g), C = L.filter(e => e.charts.length), T = L.filter(e => !e.charts.length).sort((a, b) => b.in.size - a.in.size);
  app.innerHTML = `<div class="screen fam" style="--c:var(--g-${g})">${top()}<h1>${icon(g)}${gname(g)}</h1>
  ${shelf(C.map(asW)).map(([s, W]) => `<h3>${Fam.subName(s)}</h3><ul class="rows two">${W.sort((a, b) => a.label.localeCompare(b.label)).map(entRow).join('')}</ul>`).join('')}
  ${T.length ? `<details class="plain"><summary>Also named in other charts <small>${T.length} without a chart of their own</small></summary>${shelf(T.map(asW)).map(([s, W]) => `<h4>${Fam.subName(s)}</h4><ul class="rows two">${W.map(entRow).join('')}</ul>`).join('')}</details>` : ''}</div>`;
}
function azView() {
  const L = K.charts.map(c => ({ s: M.ofChartSlug[c.id], n: c.name, note: c.ref ? c.note : '' })), by = {}; L.forEach(x => (by[x.n[0]] ||= []).push(x)); const A = Object.keys(by).sort();
  app.innerHTML = `<div class="screen az">${top()}<h1>A to Z</h1><p class="fine">Chart names as the PDF prints them.</p><nav class="letters" aria-label="Letters">${A.map(a => `<button data-l="${a}">${a}</button>`).join('')}</nav>${A.map(a => `<h2 id="l-${a}">${a}</h2><ul class="rows">${by[a].map(x => `<li><a href="#${x.s}">${esc(x.n)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</a></li>`).join('')}</ul>`).join('')}</div>`;
  $$('[data-l]').forEach(b => b.onclick = () => document.getElementById('l-' + b.dataset.l).scrollIntoView());
}

/* ---------- one ingredient ---------- */
const GAUGE = { Season: OPT.Season, Weight: Model.ORD.Weight, Volume: Model.ORD.Volume };
const wordsOf = e => e.words.length ? e.words : [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], back: 1 }));
/* what to show first: the strongest, with no family taking over */
function best(W, n, cap = 4) { const c = {}, S = W.slice().sort((a, b) => (b.lvl - a.lvl) || (b.rate || 0) - (a.rate || 0) || b.e.in.size - a.e.in.size), out = []; for (const w of S) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
let state = {};
function photosFor(c) {
  const f = K.blocks[c.from], n = K.blocks[c.to + 1], l = K.blocks[c.to], o = []; for (let p = c.p; p <= l.pEnd; p++) K.pages[p - 1].g.forEach(g => { if (g[2] > 40 && (p > f.p || g[1] < f.y) && (!n || p < n.p || g[1] > n.y)) o.push([p, g]); }); return o;
}
/* the wheel in two steps: every family first, then one family opened. st holds {focus, sub} */
const ranked = L => L.slice().sort((a, b) => b.lvl - a.lvl || (b.rate || 0) - (a.rate || 0) || b.e.in.size - a.e.in.size);
function wheelPane(p, W, st, o) {
  const counts = {}; W.forEach(w => counts[w.e.group] = (counts[w.e.group] || 0) + 1); const F = counts[st.focus] ? st.focus : null, go = (g, s = null) => { st.focus = g; st.sub = s; wheelPane(p, W, st, o); o.moved?.(); };
  const row = w => `<li><button data-w="${w.e.id}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}${esc(M.cap(w.label))}</span><span class="fit">${w.dots ? dotRow(w.dots) : ''}${stars(w.lvl)}</span></button></li>`;
  if (!F) {
    const T = best(W, 8, 2), g = Object.keys(counts).length;
    p.innerHTML = `<div class="stage"></div><p class="cap mid">${g < Fam.order.length ? 'Tap a family to open it. Grey ones have nothing here.' : 'Tap a family to open it.'}</p>${T.length ? `<h2>${o.bestTitle}</h2><ul class="rows">${T.map(row).join('')}</ul>` : ''}${key()}`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.ring(b, { title: o.title, hub: o.hub, counts, onGroup: g => go(g) }); };
  } else {
    const A = ranked(W.filter(w => w.e.group === F)), S = shelf(A), sub = S.some(s => s[0] === st.sub) ? st.sub : null, L = sub ? A.filter(w => w.e.sub === sub) : A, cap = phone() ? 12 : 16, show = L.slice(0, cap), rest = L.slice(cap), c = `--c:var(--g-${F})`;
    p.innerHTML = `<div class="shelfs" style="${c}"><button data-all>‹ All families</button>${S.length > 1 ? `<button data-s="" aria-pressed="${!sub}">Everything <small>${A.length}</small></button>${S.map(([s, X]) => `<button data-s="${s}" aria-pressed="${s === sub}">${Fam.subName(s)} <small>${X.length}</small></button>`).join('')}` : ''}</div>
    <div class="stage"></div><p class="cap mid">${show.length > 1 ? 'Best at the top, then clockwise. ' : ''}${show.some(w => w.dots) ? 'Dots show which of yours it suits.' : show.length > 1 ? 'A thicker line is a stronger match.' : ''}</p>${rest.length ? `<h3>${rest.length} more in ${sub ? Fam.subName(sub).toLowerCase() : gname(F).toLowerCase()}</h3><ul class="rows wide">${rest.map(row).join('')}</ul>` : ''}${key()}`;
    redraw = () => { const b = $('.stage', p); if (b) Wheel.open(b, { title: `${gname(F)}: ${o.title}`, group: F, words: show.map(w => ({ id: w.e.id, label: w.label, lvl: w.lvl || 1, dots: w.dots })), onWord: id => o.onWord(W.find(w => w.e.id === id)), onBack: () => go(null) }); };
    $('[data-all]', p).onclick = () => go(null); $$('[data-s]', p).forEach(b => b.onclick = () => go(F, b.dataset.s || null)); $('.shelfs [aria-pressed=true]', p)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  redraw(); $$('[data-w]', p).forEach(b => b.onclick = () => o.onWord(W.find(w => w.e.id === +b.dataset.w)));
}
const dotRow = d => `<span class="dots">${d.map((x, j) => `<i class="dot${x ? '' : ' no'}" style="--c:var(--p${j % 5})"></i>`).join('')}</span>`;

function wordSheet(e, w) {
  const x = w.e, r = M.rate(e, x), own = w.lines.length ? w.lines : r.a ? r.a.lines : [], S = [...new Set(own)], rev = (r.b ? r.b.lines : []).filter(i => !S.includes(i));
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}, ${Fam.subName(x.sub).toLowerCase()}</p><h2>${esc(M.cap(w.label))}</h2>
  ${r.bad ? `<div class="warn"><b>The book says avoid</b>${r.bad.map(line).join('')}</div>` : ''}
  ${w.lvl ? grade(w.lvl) : ''}
  ${S.length ? `<h3>In the ${esc(e.label)} chart</h3>${S.map(line).join('')}` : ''}${rev.length ? `<h3>In the ${esc(x.label)} chart</h3>${rev.map(line).join('')}` : ''}
  <div class="act"><button class="main" data-both>Combine with ${esc(e.label)}</button><a class="btn" href="#${x.slug}">Open ${esc(x.label)}</a></div>`, s => { $('[data-both]', s).onclick = () => { if (addPick(e, 1) && addPick(x, 1)) { closeSheet(); forward = true; location.hash = 'combine'; } }; });
}
function entView(e, keepTab) {
  if (!keepTab || state.e !== e) state = { e, tab: null, focus: null, view: 'family', aff: null, sub: null };
  recent = [e.slug, ...recent.filter(s => s !== e.slug)].slice(0, 12); store.set('recent', recent);
  const B = K.blocks, C = e.charts, W = wordsOf(e), pairs = C.flatMap(c => c.pairs), avoid = C.flatMap(c => c.avoid), aff = C.flatMap(c => c.aff), prose = C.flatMap(c => B.slice(c.from, c.to + 1).filter(b => ['prose', 'by', 'side'].includes(b.role))), dish = C.flatMap(c => c.dishes.flatMap(i => dishes(B[i].runs)));
  const notes = C.flatMap(c => c.notes), seen = new Set(), fields = C.flatMap(c => c.fields).filter(f => { const k = f.k + f.v; if (seen.has(k)) return false; seen.add(k); return true; }), G = fields.filter(f => GAUGE[f.k]), rest = fields.filter(f => !GAUGE[f.k]), ph = C.flatMap(photosFor), also = [...new Set(C.flatMap(c => c.targets).map(t => M.ofChart[t]).filter(x => x && x !== e))], m = starOf(e), bad = [...e.bad].filter(([, r]) => !r.lines.some(i => avoid.includes(i)));
  const tabs = [W.length && ['wheel', 'Wheel'], W.length && ['list', 'List'], aff.length && ['aff', 'Affinities', aff.length], (prose.length || dish.length) && ['chefs', 'Chefs & dishes']].filter(Boolean); if (!tabs.some(t => t[0] === state.tab)) state.tab = tabs[0]?.[0];
  const val = f => rich({ runs: tail(B[f.b].runs, f.k.length) });
  app.innerHTML = `<article class="screen ent" style="--c:var(--g-${e.group})">${top(`<button id="star" aria-pressed="${!!m.star}" aria-label="Favourite ${esc(e.label)}"><svg viewBox="0 0 24 24" class="ico"><path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/></svg></button><button id="addp" class="main">${picks.includes(e) ? 'In Combine ✓' : 'Combine'}</button>`)}
  <div class="title"><div><p class="fam-of">${icon(e.group)}<a href="#f-${e.group}">${gname(e.group)}</a></p><h1>${esc(M.cap(e.label))}</h1>
  ${C.map(c => `<p class="fine">${e.label.toLowerCase() !== c.name.toLowerCase() || C.length > 1 ? esc(c.name) + ', ' : 'Chart on '}${pageLink(c.p, c.from)}</p>${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}`).join('') || `<p class="fine">No chart of its own. Built from the ${e.in.size} charts that list it.</p>`}</div>${ph.length ? figure(ph[0], 'hero') : ''}</div>
  ${also.length ? `<div class="strip">${also.map(x => tag(x)).join('')}</div>` : ''}
  ${G.length ? `<div class="gauges">${G.map(f => `<div><b>${f.k}</b><span class="g${GAUGE[f.k].length}" aria-hidden="true">${GAUGE[f.k].map(o => `<i class="${Model.ORD[f.k] && [...e.has[f.k]].includes(o) ? 'on' : ''}"></i>`).join('')}</span><small>${val(f)}</small></div>`).join('')}</div>` : ''}
  ${rest.length ? `<dl>${rest.map(f => `<div><dt>${esc(f.k)}</dt><dd>${val(f)}</dd></div>`).join('')}</dl>` : ''}
  ${notes.map(i => `<p class="bnote">${rich(B[i])}</p>`).join('')}
  ${avoid.length || bad.length ? `<div class="warn"><b>Avoid</b>${avoid.map(line).join('')}${bad.map(([id, r]) => `<p class="print">In the ${esc(M.ents[id].label)} chart: ${r.lines.map(i => rich(B[i])).join(', ')}</p>`).join('')}</div>` : ''}
  ${tabs.length ? `<div class="tabs">${tabs.length > 1 ? seg('tab', tabs, state.tab) : ''}</div><div id="pane"></div>` : ''}
  <section class="mine">${['world', 'dish', 'idea'].includes(e.group) ? '' : `<h2>In my recipes</h2><div id="inrec"></div><div class="act"><button id="torec">Use in a recipe</button></div>`}<details class="plain"${m.note ? ' open' : ''}><summary>My note <small>${m.note ? '' : 'Add one'}</small></summary><textarea id="mynote" rows="3" aria-label="My note on ${esc(e.label)}" placeholder="Where to buy it, how it behaved">${esc(m.note || '')}</textarea><p class="fine savest">${saveText()}</p></details></section></article>`;
  $('#star').onclick = ev => { const v = !starOf(e).star; Notes.save('marks', e.slug, { note: starOf(e).note || '', star: v }); $('#star').setAttribute('aria-pressed', v); };
  mineOf(e); $('#torec')?.addEventListener('click', () => toRecipe(e));
  $('#mynote').addEventListener('input', x => Notes.save('marks', e.slug, { star: !!starOf(e).star, note: x.target.value }));
  $('#addp').onclick = () => { if (picks.includes(e)) dropPick(e); else addPick(e); $('#addp').textContent = picks.includes(e) ? 'In Combine ✓' : 'Combine'; };
  $$('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); pane(); toPane(); });
  const toPane = () => { const t = $('#pane').getBoundingClientRect().top; if (t < 118 || t > innerHeight * .6) scrollBy(0, t - 126); };
  function pane() {
    const p = $('#pane'); if (!p) return; redraw = null;
    if (state.tab === 'wheel') wheelPane(p, W, state, { title: 'Pairings of ' + e.label, hub: [M.cap(e.label)], bestTitle: `Best with ${esc(e.label)}`, onWord: w => wordSheet(e, w), moved: toPane });
    else if (state.tab === 'list') {
      const row = w => `<li><button data-w="${w.e.id}">${esc(M.cap(w.label))}${stars(w.lvl)}</button></li>`, inn = [...e.in].map(([id, r]) => ({ e: M.ents[id], label: M.ents[id].label, lvl: r.lvl, lines: [], back: 1 }));
      const V = [['family', 'By family'], ['strong', 'Strongest'], pairs.length && ['print', 'As printed'], e.words.length && inn.length && ['listed', 'Listed by', inn.length]].filter(Boolean); let h = '';
      if (state.view === 'family') h = folds(W, row);
      else if (state.view === 'strong') h = [4, 3, 2, 1].map(l => [l, W.filter(w => w.lvl === l)]).filter(x => x[1].length).map(([l, X], i) => l === 1 && i ? `<details class="plain"><summary>${stars(l)} ${GRADE[l]} <small>${X.length}</small></summary>${folds(X, row)}</details>` : `<h3>${stars(l)} ${GRADE[l]} <small>${X.length}</small></h3>${X.length > 40 ? folds(X, row) : `<div class="chips">${byGroup(X).flatMap(g => g[1]).map(w => `<button class="tag" data-w="${w.e.id}" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}${esc(w.label)}</button>`).join('')}</div>`}`).join('');
      else if (state.view === 'print') h = C.filter(c => c.pairs.length).map(c => { const lab = B.slice(c.from, c.to + 1).filter(b => b.role === 'label' && !/^(Flavor Affinities|AVOID)$/i.test(b.text.trim())); let last = ''; return `${C.length > 1 ? `<h3>${esc(c.name)}, page ${c.p}</h3>` : ''}${lab.map(l => `<p class="fine">Includes the group “${esc(l.text.trim())}”.</p>`).join('')}<ul class="printed">${c.pairs.map(i => { const a = (K.norm(B[i].text)[0] || '').toUpperCase(), n = a !== last; last = a; return `<li${n ? ` data-a="${a}"` : ''}><button data-i="${i}">${rich(B[i])}</button></li>`; }).join('')}</ul>`; }).join('');
      else h = `<p class="cap">Other charts that name ${esc(e.label)}, with the strength they give it.</p>${folds(inn, row)}`;
      p.innerHTML = `<div class="views">${seg('view', V, state.view)}</div>${h}`;
      $$('[data-view]', p).forEach(b => b.onclick = () => { state.view = b.dataset.view; pane(); });
      $$('[data-w]', p).forEach(b => b.onclick = () => wordSheet(e, (state.view === 'listed' ? inn : W).find(w => w.e.id === +b.dataset.w)));
      $$('[data-i]', p).forEach(b => b.onclick = () => { const w = W.find(w => w.lines.includes(+b.dataset.i)); if (w) wordSheet(e, w); });
    } else if (state.tab === 'aff') {
      const A = M.aff.filter(a => a.e === e), n = new Map(); A.forEach(a => new Set(a.parts.map(x => x.e)).forEach(x => { if (x && x !== e) n.set(x, (n.get(x) || 0) + 1); })); const F = [...n].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 12), L = state.aff != null ? A.filter(a => a.parts.some(x => x.e && x.e.id === state.aff)) : A;
      p.innerHTML = `<p class="cap">Groups the book prints together.${F.length ? ' Narrow them by one partner.' : ''}</p>${F.length ? `<div class="strip">${F.map(([x, c]) => `<button class="tag" data-a="${x.id}" aria-pressed="${state.aff === x.id}" style="--c:var(--g-${x.group})">${icon(x.group)}${esc(x.label)} <small>${c}</small></button>`).join('')}</div>` : ''}${affCards(L)}`;
      $$('[data-a]', p).forEach(b => b.onclick = () => { state.aff = state.aff === +b.dataset.a ? null : +b.dataset.a; pane(); }); bindCards(p, L);
    } else if (state.tab === 'chefs') {
      p.innerHTML = `${prose.length ? `<div class="chefs">${prose.map(b => b.role === 'side' ? `<h3>${rich(b)}</h3>` : `<p${b.role === 'by' ? ' class="by"' : ''}>${rich(b)}</p>`).join('')}</div>` : ''}${dish.length ? `<h2>Dishes</h2><ul class="dish">${dish.map(r => `<li>${rich({ runs: r })}</li>`).join('')}</ul>` : ''}${ph.slice(1).map(x => figure(x)).join('')}`; paintPhotos(p);
    }
  }
  pane(); paintPhotos($('.title'));
}
const affCards = (L, n = 1e9) => `<ul class="cards">${L.slice(0, n).map((a, i) => `<li><p>${rich(K.blocks[a.i])}</p>${a.on ? `<div class="miss">${a.miss.map((x, j) => x.e ? `<button data-m="${i}|${j}">+ ${esc(x.t)}</button>` : `<span>${esc(x.t)}</span>`).join('') || '<span>You have it all</span>'}<small>${a.e ? `<a href="#${a.e.slug}">${esc(a.e.label)}</a>` : ''}</small></div>` : `<button data-use="${i}">Combine these</button>`}</li>`).join('')}</ul>`;
function bindCards(root, L, add) {
  $$('[data-use]', root).forEach(b => b.onclick = () => { const E = [...new Set(L[+b.dataset.use].parts.map(x => x.e).filter(Boolean))]; picks = E.slice(0, MAX); must = null; tier = null; cst = {}; fused = true; keepPicks(); if (E.length > MAX) toast(`Combine holds ${MAX}. The first ${MAX} were added.`); forward = true; location.hash = 'combine'; });
  $$('[data-m]', root).forEach(b => b.onclick = () => { const [i, j] = b.dataset.m.split('|'); const x = L[+i].miss[+j].e; if (add) return add(x); addPick(x); scrollTo({ top: 0, behavior: 'smooth' }); });
}
const refView = r => { app.innerHTML = `<div class="screen">${top()}<h1>${esc(r.ref.name)}</h1><p class="note">${esc(r.ref.note)}</p><p class="fine">${pageLink(r.ref.p, r.ref.from)}</p><div class="chips">${r.targets.map(x => tag(x)).join('')}</div></div>`; };

/* ---------- Combine ---------- */
let must = null, tier = null, cst = {}, cview = 'wheel', moreAff = false;
function picker(title, done, free) {
  openSheet(`<div class="ask"><h2>${title}</h2><input id="pq" type="search" placeholder="Type an ingredient" aria-label="Type an ingredient" autocomplete="off" enterkeyhint="done"></div><ul class="res" id="pr"></ul>`, s => {
    const show = () => { const q = $('#pq', s).value, E = q.trim() ? findEnts(q, 20, e => !(!free && picks.includes(e))) : recent.map(x => M.bySlug.get(x)).filter(e => e && (free || !picks.includes(e))); $('#pr', s).innerHTML = (q.trim() || !E.length ? '' : '<li class="fine">Recent</li>') + E.map(e => `<li><button data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${esc(M.cap(e.label))}</b><small>${Fam.subName(e.sub)}</small></span></button></li>`).join(''); };
    show(); $('#pq', s).addEventListener('input', show); $('#pq', s).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#pr button', s)?.click(); } });
    $('#pr', s).onclick = e => { const b = e.target.closest('button'); if (!b) return; closeSheet(); done(M.ents[+b.dataset.e]); }; $('#pq', s).focus();
  }, null, 'type');
}
const listNames = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
function comboSheet(r, P = picks, act = null) {
  const x = r.e, n = r.lv.filter(Boolean).length;
  openSheet(`<p class="fam-of" style="--c:var(--g-${x.group})">${icon(x.group)}${gname(x.group)}, ${Fam.subName(x.sub).toLowerCase()}</p><h2>${esc(M.cap(x.label))}</h2>
  <p class="mark"><b>Suits ${n} of your ${P.length}</b></p>${P.map((p, j) => { const q = M.rate(p, x), L = [...(q.a ? q.a.lines : []), ...(q.b ? q.b.lines : [])]; return `<div class="pairrow${q.bad ? ' bad' : ''}"><p><i class="dot" style="--c:var(--p${j % 5})"></i><b>${esc(M.cap(p.label))}</b> ${q.bad ? 'The book says avoid' : q.lvl ? stars(q.lvl) + ' ' + GRADE[q.lvl] : '<span class="fine">Not listed</span>'}</p>${[...new Set(q.bad ? [...q.bad, ...L] : L)].map(line).join('')}</div>`; }).join('')}
  <div class="act"><button class="main" data-plus>${act ? act[0] : 'Add to the pot'}</button><a class="btn" href="#${x.slug}">Open ${esc(x.label)}</a></div>`, s => { $('[data-plus]', s).onclick = () => { closeSheet(); if (act) return act[1](x); addPick(x); scrollTo({ top: 0, behavior: 'smooth' }); }; });
}
function pairSheet(a, b) { const q = M.rate(a, b); openSheet(`<h2>${esc(M.cap(a.label))} and ${esc(b.label)}</h2>${q.bad ? `<div class="warn"><b>The book says avoid</b>${q.bad.map(line).join('')}</div>` : ''}${q.lvl ? grade(q.lvl) : q.bad ? '' : '<p>Neither chart lists the other. That is not a warning; the book just does not mention it.</p>'}${q.a ? `<h3>In the ${esc(a.label)} chart</h3>${q.a.lines.map(line).join('')}` : ''}${q.b ? `<h3>In the ${esc(b.label)} chart</h3>${q.b.lines.map(line).join('')}` : ''}`); }
function combineView() {
  const n = picks.length, fresh = fused; fused = false; redraw = null;
  if (!n) {
    const start = recent.map(s => M.bySlug.get(s)).slice(0, 8);
    app.innerHTML = `<div class="screen combine"><h1>Combine</h1><div class="pot empty">${icon('dish')}<p>Put in two to five ingredients. The wheel then suggests what suits all of them, or most of them.</p><button class="main" id="add">Add an ingredient</button></div>${start.length ? `<h2>Recent</h2><div class="chips">${start.map(e => `<button class="tag" data-e="${e.id}" style="--c:var(--g-${e.group})">+ ${esc(e.label)}</button>`).join('')}</div>` : ''}</div>`;
    $('#add').onclick = () => picker('Add an ingredient', e => addPick(e)); $$('[data-e]').forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.e])); return;
  }
  const R = M.combine(picks), ok = R.filter(r => !r.bad.length), warn = R.filter(r => r.bad.length), T = Array.from({ length: n }, (_, i) => n - i).map(k => [k, ok.filter(r => r.n === k).length]);
  if (must && (must.size === n || !must.size)) must = null; if (tier == null) tier = (T.find(t => t[1]) || [n])[0];
  const L = must ? ok.filter(r => [...must].every(j => r.lv[j])) : ok.filter(r => r.n === tier), W = L.map(r => ({ e: r.e, label: r.e.label, r, rate: r.sum, lvl: Math.max(1, Math.min(4, Math.round(r.sum / r.n))), dots: n > 1 && (must ? must.size < n : tier < n) ? r.lv.map(Boolean) : null, lines: [] }));
  const P = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) P.push([picks[i], picks[j], M.rate(picks[i], picks[j])]); const good = P.filter(p => p[2].lvl && !p[2].bad).length, aff = n > 1 ? M.trios(picks) : [];
  const say = must ? `suit ${listNames([...must].map(j => picks[j].label))}` : n === 1 ? `go with ${picks[0].label}` : tier === n ? `suit all ${n}` : `suit ${tier} of your ${n}`;
  app.innerHTML = `<div class="screen combine"><header class="top flat"><h1>Combine</h1><span class="grow"></span><button id="save" class="main">Start a recipe</button></header>
  <div class="pot${fresh ? ' fresh' : ''}"><div class="in">${picks.map((p, j) => `<span class="pick" style="--c:var(--p${j})"><button data-t="${j}" aria-pressed="${!must || must.has(j)}"><i class="dot"></i>${esc(p.label)}</button><button data-rm="${j}" aria-label="Remove ${esc(p.label)}">×</button></span>`).join('')}${n < MAX ? '<button id="add">+ Add</button>' : ''}</div>${n > 2 ? '<p class="fine">Tap an ingredient to leave it out of the match.</p>' : n === 1 ? '<p class="fine">Add a second one, or tap a suggestion below.</p>' : ''}</div>
  ${n > 1 ? `${n > 2 ? `<details class="pd"${P.some(p => p[2].bad) ? ' open' : ''}><summary>` : ''}<span class="cap">${good === P.length ? (P.length === 1 ? 'The book pairs these two' : 'The book pairs all of these with each other') : `${good} of ${P.length} ${P.length === 1 ? 'pair is' : 'pairs are'} in the book`}${P.some(p => p[2].bad) ? ', and it warns against one' : ''}.</span>${n > 2 ? '</summary>' : ''}<div class="pairs">${P.map(([a, b, q], i) => `<button data-p="${i}" class="${q.bad ? 'bad' : q.lvl ? 'good' : ''}"><span>${esc(a.label)} + ${esc(b.label)}</span>${q.bad ? '<b>Avoid</b>' : q.lvl ? stars(q.lvl) : '<small>Not listed</small>'}</button>`).join('')}</div>${n > 2 ? '</details>' : ''}` : ''}
  <h2>What else goes in?</h2>${must ? `<div class="now"><button id="allin">Match all ${n} again</button></div>` : n > 1 ? seg('tier', T.map(([k, c]) => [k, k === n ? `All ${n}` : k === 1 ? 'Just 1' : `${k} of ${n}`, c]), tier) : ''}
  <div class="capline"><p class="cap"><b>${fmt(L.length)}</b> ${esc(say)}.</p>${seg('cv', [['wheel', 'Wheel'], ['list', 'List']], cview)}</div>
  <div id="cp"></div>
  ${warn.length ? `<div class="warn"><b>Leave out</b>${warn.map(r => `<p class="print"><button class="lnk" data-bad="${r.e.id}">${esc(M.cap(r.e.label))}</button> with ${esc(listNames(r.bad.map(p => p.label)))}</p>`).join('')}</div>` : ''}
  ${aff.length ? `<h2>Affinities that use ${n > 2 ? 'at least two' : 'both'}</h2><p class="cap">Printed in the book. Tap a missing part to add it.</p><div id="affs">${affCards(aff, moreAff ? 1e9 : 6)}</div>${aff.length > 6 && !moreAff ? `<p><button id="more">Show all ${aff.length}</button></p>` : ''}` : ''}</div>`;
  $('#add')?.addEventListener('click', () => picker('Add an ingredient', e => addPick(e)));
  $$('[data-rm]').forEach(b => b.onclick = () => dropPick(picks[+b.dataset.rm]));
  $$('[data-t]').forEach(b => b.onclick = () => { if (n < 2) return; const s = must || new Set(picks.map((_, i) => i)), j = +b.dataset.t; s.has(j) ? s.delete(j) : s.add(j); must = s.size ? s : null; cst = {}; combineView(); });
  $('#allin')?.addEventListener('click', () => { must = null; cst = {}; combineView(); });
  $$('[data-tier]').forEach(b => b.onclick = () => { tier = +b.dataset.tier; cst = {}; const y = scrollY; combineView(); scrollTo(0, y); });
  $$('[data-cv]').forEach(b => b.onclick = () => { cview = b.dataset.cv; const y = scrollY; combineView(); scrollTo(0, y); });
  $$('[data-p]').forEach(b => b.onclick = () => pairSheet(P[+b.dataset.p][0], P[+b.dataset.p][1]));
  $$('[data-bad]').forEach(b => b.onclick = () => comboSheet(R.find(r => r.e.id === +b.dataset.bad)));
  $('#more')?.addEventListener('click', () => { moreAff = true; const y = scrollY; combineView(); moreAff = false; scrollTo(0, y); }); if (aff.length) bindCards($('#affs'), aff);
  $('#save').onclick = () => newRec({ title: M.cap(listNames(picks.map(p => p.label))), items: picks.map(p => ({ s: p.slug, t: p.label, q: '' })) });
  const toCap = () => { const t = $('.capline').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .4) scrollBy(0, t - 8); };
  const pane = () => {
    const p = $('#cp'); if (!W.length) { p.innerHTML = '<p>Nothing in the book fits this match. Try a looser one.</p>'; return; }
    if (cview === 'list') { p.innerHTML = folds(W, w => `<li class="plus"><button data-w="${w.e.id}">${esc(M.cap(w.label))}<span class="fit">${w.dots ? dotRow(w.dots) : ''}${stars(w.lvl)}</span></button><button data-q="${w.e.id}" aria-label="Add ${esc(w.label)}">+</button></li>`); $$('[data-w]', p).forEach(b => b.onclick = () => comboSheet(W.find(w => w.e.id === +b.dataset.w).r)); $$('[data-q]', p).forEach(b => b.onclick = () => addPick(M.ents[+b.dataset.q])); return; }
    wheelPane(p, W, cst, { title: 'What suits ' + listNames(picks.map(x => x.label)), hub: picks.map(x => M.cap(x.label)), bestTitle: 'Best to add', onWord: w => comboSheet(w.r), moved: toCap }); if (fresh) $('.stage', p).classList.add('fuse');
  }; pane();
}

/* ---------- My recipes ---------- */
const saveText = () => ({ saved: 'Saved privately to your Claude account.', saving: 'Saving…', local: 'Saved on this device only.' })[Notes.state];
let sure = false; const rec = { id: null, tab: 'write', fam: null };
/* "2 cloves garlic, minced" -> amount "2 cloves", name "garlic, minced", linked to garlic */
const UNIT = 'kg|g|mg|ml|cl|dl|l|litres?|liters?|oz|ounces?|lbs?|pounds?|cups?|tbsps?|tablespoons?|tsps?|teaspoons?|cloves?|cans?|tins?|jars?|bunch(?:es)?|pinch(?:es)?|slices?|sprigs?|handfuls?|sticks?|pieces?|heads?|stalks?|dash(?:es)?|drops?', NUM = '(?:\\d+\\s*[½¼¾⅓⅔⅛]|\\d+\\s+\\d+\\/\\d+|\\d+(?:[.,\\/]\\d+)?|[½¼¾⅓⅔⅛])';
const LINE = new RegExp(`^(${NUM}(?:\\s*(?:-|–|to)\\s*${NUM})?(?:\\s*(?:${UNIT})\\b\\.?)?|an?\\s+(?:${UNIT})\\b)?\\s*(?:of\\s+)?(.+)$`, 'i'), VAGUE = new Set('water,juice,leaf,leave,powder,dish,ice,fresh,white,red,green,black,food,seed,piece,sauce,flavor,ground,sweet,hot,good,other'.split(','));
function linkTo(name) {
  const w = K.norm(name.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/,| - /)[0]).split(' ').filter(Boolean);
  for (let n = w.length; n; n--) { let any = null; for (let i = w.length - n; i >= 0; i--) { const k = w.slice(i, i + n).join(' '), e = n === 1 && w.length > 1 && VAGUE.has(k) ? null : M.find(k); if (!e || !e.out || ['idea', 'dish', 'world'].includes(e.group)) continue; if (e.charts.length) return e; any ||= e; } if (any) return any; } return null;
}
function parseLine(t) { const m = LINE.exec(t.trim().replace(/^[-•*▢☐]\s*/, '')); if (!m) return null; const name = m[2].trim(), e = linkTo(name); return { s: e ? e.slug : '', t: name, q: (m[1] || '').trim() }; }
const itemEnt = i => { const e = i.s && M.bySlug.get(i.s); return e?.out ? e : null; }, recEnts = p => [...new Set((p.items || []).map(itemEnt).filter(e => e && e.slug !== 't-water'))];
const getRec = id => { const { wait, ...o } = Notes.get('pages', id) || {}; return { ...o, items: (o.items || []).map(i => ({ ...i })) }; }, putRec = (id, f) => { const o = getRec(id); f(o); Notes.save('pages', id, o); };
const newRec = (o = {}) => { const id = Notes.newId(); Notes.save('pages', id, { title: '', items: [], steps: '', notes: '', serves: '', time: '', ...o }); rec.tab = 'write'; forward = true; location.hash = 'r-' + id.slice(1); };
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`, meta = p => [p.serves && 'Serves ' + p.serves, p.time, count((p.items || []).length, 'ingredient')].filter(Boolean).join(', ');

function cookbookView() {
  const P = Notes.live('pages'), N = Notes.live('marks').filter(m => m.note && m.note.trim()).map(m => [m, M.bySlug.get(m.id)]).filter(x => x[1]?.out);
  app.innerHTML = `<div class="screen cook"><header class="top flat"><h1>My recipes</h1><span class="grow"></span>${P.length ? '<button data-new class="main">New recipe</button>' : ''}</header>
  ${P.length ? `<ul class="recipes">${P.map(p => { const E = recEnts(p); return `<li><a href="#r-${p.id.slice(1)}"><b>${esc(p.title || 'Untitled recipe')}</b><small>${esc(meta(p))}</small>${E.length ? `<span class="row">${E.slice(0, 8).map(e => `<i style="--c:var(--g-${e.group})">${icon(e.group)}</i>`).join('')}</span>` : ''}</a></li>`; }).join('')}</ul>` : `<div class="pot empty">${icon('dish')}<p>Write down a recipe of yours. The book then suggests what to add, and warns about pairings it advises against.</p><button data-new class="main">Write a recipe</button><p class="or"><a href="#combine">Or start from a combination</a></p></div>`}
  ${N.length ? `<h2>Notes on ingredients</h2><ul class="recipes">${N.map(([m, e]) => `<li><a href="#${e.slug}"><b>${esc(M.cap(e.label))}</b><small>${esc(m.note.slice(0, 120))}</small></a></li>`).join('')}</ul>` : ''}
  <section class="mine"><h2>Backup</h2><p class="fine"><span class="savest">${saveText()}</span> A backup file holds your recipes, notes and favourites, and opens on any other device.</p><div class="act"><button id="bkup">Save a backup</button><label class="btn">Restore a backup<input id="rest" type="file" accept="application/json,.json"></label></div></section></div>`;
  $$('[data-new]').forEach(b => b.onclick = () => newRec());
  $('#bkup').onclick = async () => {
    const name = `pairing-atlas-${new Date().toLocaleDateString('en-CA')}.json`, data = Notes.dump();
    if (window.claude?.use) { try { const d = await claude.use('downloads'); if (!d) throw Error(); await d.save({ filename: name, data }); } catch { toast('The backup was not saved.'); } return; } // inside claude.ai the page cannot start a download itself
    const f = new File([data], name, { type: 'application/json' });
    if (phone() && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#rest').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const n = Notes.load(await f.text()); cookbookView(); toast(n ? `${count(n, 'entry', 'entries')} restored.` : 'Everything in that backup is already here.'); } catch { toast('That file is not a Pairing atlas backup.'); } };
}

/* what the book adds to a recipe: partners for most of it, printed affinities, and warnings */
function ideas(p) {
  const E = recEnts(p); if (!E.length) return null; const R = M.combine(E).filter(r => !['idea', 'dish', 'world'].includes(r.e.group)), ok = R.filter(r => !r.bad.length).map(r => ({ e: r.e, label: r.e.label, r, n: r.n, rate: r.n * 10 + r.sum, lvl: Math.max(1, Math.round(r.sum / r.n)) })).sort((a, b) => b.rate - a.rate || b.r.use - a.r.use);
  const bad = [], strong = []; for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const q = M.rate(E[i], E[j]); if (q.bad) bad.push([E[i], E[j], q]); else if (q.lvl) strong.push([E[i], E[j], q]); } strong.sort((a, b) => b[2].lvl - a[2].lvl);
  const aff = E.length > 1 ? M.trios(E) : [], MAIN = ['meat', 'fish'], hasMain = E.some(e => MAIN.includes(e.group)); return { E, ok, mix: hasMain ? ok.filter(w => !MAIN.includes(w.e.group)) : ok, bad, strong, aff }; // a dish with its meat or fish is not offered another in the mix
}
/* a mix of families, so the first ideas are not six vegetables */
function mixed(L, n, cap) { const c = {}, out = []; for (const w of L) { if (out.length >= n) break; if ((c[w.e.group] || 0) >= cap) continue; c[w.e.group] = (c[w.e.group] || 0) + 1; out.push(w); } return out; }
const suits = (n, all) => all === 1 ? '' : n === all ? all === 2 ? 'Suits both' : `Suits all ${all}` : `Suits ${n} of ${all}`;

function pageView(id, keep) {
  const p = Notes.get('pages', id); if (!p) { location.hash = 'cookbook'; return; } sure = false; if (rec.id !== id) Object.assign(rec, { id, tab: 'write', fam: null });
  const I = ideas(p), y = scrollY, items = p.items || [], again = () => pageView(id, 1), add = e => { putRec(id, o => o.items.push({ s: e.slug, t: e.label, q: '' })); toast(`${M.cap(e.label)} added to the recipe.`); again(); };
  const cooking = items.length || (p.steps || '').trim();
  app.innerHTML = `<div class="screen recipe">${top(cooking ? `<a class="btn main go" href="#k-${id.slice(1)}">Cook this</a>` : '')}<textarea id="rt" class="rtitle" rows="1" aria-label="Title" placeholder="Name this dish">${esc(p.title || '')}</textarea>
  <div class="facts"><label>Serves<input id="rserves" inputmode="numeric" maxlength="8" placeholder="4" value="${esc(p.serves || '')}"></label><label>Time<input id="rtime" maxlength="20" placeholder="45 min" value="${esc(p.time || '')}"></label></div>
  ${I ? seg('rt', [['write', 'Recipe'], ['ideas', 'Ideas from the book']], rec.tab) : ''}<div id="rp"></div></div>`;
  const auto = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }, title = $('#rt'); auto(title);
  title.oninput = () => { auto(title); putRec(id, o => o.title = title.value.replace(/\n/g, ' ')); }; title.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); title.blur(); } };
  $('#rserves').oninput = e => putRec(id, o => o.serves = e.target.value); $('#rtime').oninput = e => putRec(id, o => o.time = e.target.value);
  $$('[data-rt]').forEach(b => b.onclick = () => { rec.tab = b.dataset.rt; again(); }); const box = $('#rp');
  if (I && rec.tab === 'ideas') ideaPane(box, id, I, add); else {
    const tips = I ? mixed(I.mix, 8, 2) : [];
    box.innerHTML = `<h2>Ingredients</h2>${items.length ? `<ul class="ing">${items.map((i, k) => { const e = itemEnt(i); return `<li><button class="it" data-it="${k}">${e ? `<i style="--c:var(--g-${e.group})">${icon(e.group)}</i>` : '<i class="un"></i>'}<span>${i.q ? `<b>${esc(i.q)}</b> ` : ''}${esc(i.t)}</span></button><button data-k="${k}" aria-label="Remove ${esc(i.t)}">×</button></li>`; }).join('')}</ul>` : '<p class="fine">Add them one by one, or paste a whole list.</p>'}
    <div class="act"><button id="addi" class="main">Add ingredients</button></div>
    ${I && I.bad.length ? `<div class="warn"><b>The book advises against</b>${I.bad.map(([a, b], i) => `<p><button class="lnk" data-bad="${i}">${esc(M.cap(a.label))} with ${esc(b.label)}</button></p>`).join('')}</div>` : ''}
    ${tips.length ? `<div class="tips"><h3>${I.E.length === 1 ? `Goes with ${esc(I.E[0].label)}` : 'Goes with what you have'}</h3><div class="strip">${tips.map((w, i) => `<button class="tag" data-tip="${i}" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(w.label)}<small>${suits(w.n, I.E.length)}</small></span><em>+</em></button>`).join('')}</div><button class="lnk" id="morei">More ideas from the book</button></div>` : ''}
    <h2>Method</h2><ol class="steps"></ol><button id="addstep">Add a step</button>
    <h2>For next time</h2><textarea id="rn" rows="3" aria-label="Notes" placeholder="What worked, what to change">${esc(p.notes || '')}</textarea><p class="fine savest">${saveText()}</p><button id="del" class="quiet">Delete this recipe</button>`;
    $$('[data-it]', box).forEach(b => b.onclick = () => itemSheet(id, +b.dataset.it, again)); $$('[data-k]', box).forEach(b => b.onclick = () => { putRec(id, o => o.items.splice(+b.dataset.k, 1)); again(); });
    $('#addi').onclick = () => addSheet(id, again); $$('[data-tip]', box).forEach(b => b.onclick = () => add(tips[+b.dataset.tip].e)); $$('[data-bad]', box).forEach(b => b.onclick = () => pairSheet(...I.bad[+b.dataset.bad])); $('#morei')?.addEventListener('click', () => { rec.tab = 'ideas'; again(); $('[data-rt]').scrollIntoView({ block: 'center' }); });
    /* one box per step; Enter starts the next, Backspace in an empty one removes it */
    const ol = $('.steps'), saveSteps = () => putRec(id, o => o.steps = $$('textarea', ol).map(t => t.value.trim()).filter(Boolean).join('\n'));
    const step = (text, after) => { const li = document.createElement('li'), t = document.createElement('textarea'); t.rows = 1; t.value = text; t.placeholder = 'What happens in this step'; t.setAttribute('aria-label', 'Step'); li.append(t); after ? after.after(li) : ol.append(li); auto(t);
      t.oninput = () => { if (t.value.includes('\n')) { const [a, ...r] = t.value.split('\n'); t.value = a; auto(t); let last = li; r.forEach(x => last = step(x.trim(), last)); $('textarea', last).focus(); } auto(t); saveSteps(); };
      t.onkeydown = e => { if (e.key === 'Backspace' && !t.value && ol.children.length > 1) { e.preventDefault(); const q = li.previousElementSibling || li.nextElementSibling; li.remove(); $('textarea', q).focus(); saveSteps(); } }; return li; };
    const S = (p.steps || '').split('\n').filter(x => x.trim()); (S.length ? S : ['']).forEach(x => step(x)); $('#addstep').onclick = () => $('textarea', step('')).focus();
    $('#rn').oninput = e => putRec(id, o => o.notes = e.target.value);
    $('#del').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to delete it for good'; e.target.classList.add('danger'); return; } Notes.drop('pages', id); location.hash = 'cookbook'; };
  }
  if (keep) scrollTo(0, y);
}
function ideaPane(box, id, I, add) {
  const n = I.E.length, G = {}; I.ok.forEach(w => (G[w.e.group] ||= []).push(w)); if (!G[rec.fam]) rec.fam = null; const L = rec.fam ? G[rec.fam].slice(0, 14) : mixed(I.mix, 10, 2), best2 = I.strong.filter(x => x[2].lvl > 2).slice(0, 4), aff = I.aff.filter(a => a.miss.length), done = I.aff.filter(a => !a.miss.length);
  box.innerHTML = `<p class="cap">Based on ${esc(listNames(I.E.slice(0, 6).map(e => e.label)))}${n > 6 ? `, and ${n - 6} more` : ''}.</p>
  ${I.bad.length ? `<div class="warn"><b>The book advises against</b>${I.bad.map(([a, b], i) => `<p><button class="lnk" data-bad="${i}">${esc(M.cap(a.label))} with ${esc(b.label)}</button></p>`).join('')}</div>` : ''}
  <h2>What to add</h2><div class="shelfs"><button data-g="" aria-pressed="${!rec.fam}">A mix</button>${Fam.order.filter(g => G[g]).map(g => `<button data-g="${g}" aria-pressed="${g === rec.fam}" style="--c:var(--g-${g})">${icon(g)}${Fam.GROUPS[g][2]}</button>`).join('')}</div>
  <ul class="rows adds">${L.map((w, i) => `<li><button data-why="${i}"><span class="who" style="--c:var(--g-${w.e.group})">${icon(w.e.group)}<span>${esc(M.cap(w.label))}<small>${suits(w.n, n)}</small></span></span>${stars(w.lvl)}</button><button data-plus="${i}" aria-label="Add ${esc(w.label)}">+</button></li>`).join('')}</ul>
  <button id="wheelit">See ${n > MAX ? `the first ${MAX}` : n === 1 ? 'it' : 'them'} on the wheel</button>
  ${best2.length ? `<h2>Already strong together</h2><ul class="rows">${best2.map(([a, b, q], i) => `<li><button data-strong="${i}"><span>${esc(M.cap(a.label))} and ${esc(b.label)}</span>${stars(q.lvl)}</button></li>`).join('')}</ul>` : ''}
  ${done.length ? `<h2>Affinities you already have</h2>${done.slice(0, 4).map(a => `<p class="print">${rich(K.blocks[a.i])}</p>`).join('')}` : ''}
  ${aff.length ? `<h2>Affinities within reach</h2><p class="cap">Groups the book prints together that use at least two of yours. Tap a missing part to add it.</p><div id="raff">${affCards(aff, rec.more ? 40 : 5)}</div>${aff.length > 5 && !rec.more ? `<button id="moreaff">Show more of ${aff.length}</button>` : ''}` : ''}`;
  const again = () => pageView(id, 1); $$('[data-g]', box).forEach(b => b.onclick = () => { rec.fam = b.dataset.g || null; again(); }); $('.shelfs [aria-pressed=true]', box)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  $$('[data-plus]', box).forEach(b => b.onclick = () => add(L[+b.dataset.plus].e)); $$('[data-why]', box).forEach(b => b.onclick = () => comboSheet(L[+b.dataset.why].r, I.E, ['Add to the recipe', add])); $$('[data-bad]', box).forEach(b => b.onclick = () => pairSheet(...I.bad[+b.dataset.bad])); $$('[data-strong]', box).forEach(b => b.onclick = () => pairSheet(...best2[+b.dataset.strong]));
  $('#wheelit').onclick = () => { picks = I.E.slice(0, MAX); must = null; tier = null; cst = {}; fused = true; keepPicks(); forward = true; location.hash = 'combine'; }; if (aff.length) bindCards($('#raff'), aff, add); $('#moreaff')?.addEventListener('click', () => { rec.more = 1; again(); });
}
/* the box stays at the top of the screen, above the keyboard, and stays open so several can be added in a row */
function addSheet(id, done) {
  let added = [], E = [], first = null; const asItem = (e, m) => ({ s: e.slug, t: e.label, q: m.q });
  openSheet(`<div class="ask"><h2>Add ingredients</h2><input id="pq" type="text" placeholder="200 g okra" aria-label="Ingredient, with its amount" autocomplete="off" autocapitalize="off" enterkeyhint="done"></div><div id="pa" class="chips"></div><ul class="res" id="pr"></ul>`, s => {
    const q = $('#pq', s), put = i => { putRec(id, o => o.items.push(i)); added.push(i); q.value = ''; show(); q.focus(); };
    const show = () => {
      const m = q.value.trim() && parseLine(q.value), own = m && m.s ? M.bySlug.get(m.s) : null; E = m ? findEnts(m.t.split(',')[0], 12, e => !['idea', 'dish', 'world'].includes(e.group)) : []; $('#pa', s).innerHTML = added.map(i => `<span class="got">✓ ${esc([i.q, i.t].filter(Boolean).join(' '))}</span>`).join('');
      const mine = m ? `<li><button data-own style="--c:${own ? `var(--g-${own.group})` : 'var(--none)'}">${icon(own ? own.group : 'dish')}<span><b>Add “${esc([m.q, m.t].filter(Boolean).join(' '))}”</b><small>${own ? `The book knows it as ${esc(own.label)}` : 'As typed. Not in the book, so it gets no suggestions'}</small></span></button></li>` : ''; E = E.filter(e => e !== own); first = own || !E.length ? null : E[0];
      $('#pr', s).innerHTML = m ? (own ? mine : '') + E.map(e => `<li><button data-e="${e.id}" style="--c:var(--g-${e.group})">${icon(e.group)}<span><b>${m.q ? esc(m.q) + ' ' : ''}${esc(m.q ? e.label : M.cap(e.label))}</b><small>${Fam.subName(e.sub)}</small></span></button></li>`).join('') + (own ? '' : mine) : `<li class="fine">Type an amount and a name, then press Enter. <button class="lnk" data-paste>Paste a whole list instead</button></li>`;
    };
    const paste = (text = '') => { $('.sbody', s).innerHTML = `<div class="ask"><h2>Paste your list</h2></div><textarea id="pl" rows="9" aria-label="Ingredient list, one per line" placeholder="400 g okra&#10;2 tomatoes&#10;1 onion, sliced">${esc(text)}</textarea><div class="act"><button class="main" id="pgo">Add these</button></div>`; const t = $('#pl', s); t.focus(); $('#pgo', s).onclick = () => { const L = t.value.split('\n').map(x => x.trim() && parseLine(x)).filter(Boolean); putRec(id, o => o.items.push(...L)); closeSheet(); if (L.length) toast(`${count(L.length, 'ingredient')} added, ${L.filter(i => i.s).length} known to the book.`); }; };
    show(); q.addEventListener('input', show); q.addEventListener('paste', e => { const t = e.clipboardData?.getData('text') || ''; if (/\n/.test(t.trim())) { e.preventDefault(); paste(t.trim()); } }); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const m = q.value.trim() && parseLine(q.value); if (m) { show(); put(first ? asItem(first, m) : m); } } });
    $('#pr', s).onclick = e => { if (e.target.closest('[data-paste]')) return paste(); const b = e.target.closest('button'); if (!b) return; const m = parseLine(q.value); if (!m) return; put(b.dataset.e != null ? asItem(M.ents[+b.dataset.e], m) : m); }; q.focus();
  }, done, 'type');
}
function itemSheet(id, k, done) {
  const i = getRec(id).items[k], e = itemEnt(i); if (!i) return;
  openSheet(`<div class="ask"><h2>${esc(M.cap(i.t))}</h2></div><div class="two"><label>Amount<input id="iq" autocomplete="off" value="${esc(i.q || '')}"></label><label>Name<input id="in" autocomplete="off" value="${esc(i.t)}"></label></div>
  <p class="mark" id="isay">${e ? `The book knows it as ${tag(e)}` : 'Not linked to the book, so it gets no suggestions.'}</p><div class="act"><button id="ilink">${e ? 'Link to something else' : 'Link to the book'}</button>${e ? '<button id="iun">Unlink</button>' : ''}</div><div class="act"><button class="main" data-x>Done</button></div>`, s => {
    const put = f => putRec(id, o => o.items[k] && f(o.items[k])); $('#iq', s).oninput = x => put(o => o.q = x.target.value); $('#in', s).oninput = x => { if (x.target.value.trim()) put(o => o.t = x.target.value.trim()); };
    $('#ilink', s).onclick = () => { picker('Link to the book', x => { put(o => o.s = x.slug); done(); }, true); }; $('#iun', s)?.addEventListener('click', () => { put(o => o.s = ''); closeSheet(); });
  }, () => { if (here === 'r-' + id.slice(1)) done(); }, 'type');
}
/* the recipe while cooking: large, ticked off by tapping, screen kept on */
let lock = null; const wake = async on => { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => lock = null; } else if (!on && lock) { await lock.release(); lock = null; } } catch {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && /^k-/.test(here)) wake(true); });
function cookView(id) {
  const p = Notes.get('pages', id); if (!p) { location.hash = 'cookbook'; return; } const S = (p.steps || '').split('\n').filter(x => x.trim()); wake(true);
  app.innerHTML = `<div class="screen cooking">${top()}<h1>${esc(p.title || 'Untitled recipe')}</h1><p class="fine">${esc(meta(p))}. Tap a line when it is done.</p>${(p.items || []).length ? `<h2>Ingredients</h2><ul class="ticks">${p.items.map(i => `<li><button aria-pressed="false"><i></i><span>${i.q ? `<b>${esc(i.q)}</b> ` : ''}${esc(i.t)}</span></button></li>`).join('')}</ul>` : ''}${S.length ? `<h2>Method</h2><ol class="ticks num">${S.map((t, i) => `<li><button aria-pressed="false"><i>${i + 1}</i><span>${esc(t)}</span></button></li>`).join('')}</ol>` : ''}${p.notes ? `<h2>For next time</h2><p class="bnote">${esc(p.notes)}</p>` : ''}</div>`;
  $$('.ticks button').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
}
/* put an ingredient into one of the recipes */
function toRecipe(e) {
  const P = Notes.live('pages'), item = { s: e.slug, t: e.label, q: '' }; if (!P.length) return newRec({ items: [item] });
  openSheet(`<h2>Add ${esc(e.label)} to</h2><ul class="rows">${P.map((p, i) => `<li><button data-r="${i}">${esc(p.title || 'Untitled recipe')}</button></li>`).join('')}</ul><div class="act"><button id="rnew">A new recipe</button></div>`, s => {
    $$('[data-r]', s).forEach(b => b.onclick = () => { const p = P[+b.dataset.r]; putRec(p.id, o => o.items.push(item)); closeSheet(); if (state.e === e) mineOf(e); toast(`Added to ${p.title || 'your recipe'}.`, ['#r-' + p.id.slice(1), 'Open it']); }); $('#rnew', s).onclick = () => { closeSheet(); newRec({ items: [item] }); };
  });
}
function mineOf(e) { const b = $('#inrec'); if (!b) return; const P = Notes.live('pages').filter(p => (p.items || []).some(i => i.s === e.slug)); b.innerHTML = P.length ? `<ul class="rows">${P.map(p => `<li><a href="#r-${p.id.slice(1)}">${esc(p.title || 'Untitled recipe')}</a></li>`).join('')}</ul>` : `<p class="fine">No recipe of yours uses ${esc(e.label)} yet.</p>`; }
Notes.on(why => { $$('.savest').forEach(x => x.textContent = saveText()); if (why === 'list' && K && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && !$('#sheet').open) { if (here === 'cookbook') cookbookView(); else if (here === 'find' && !query) findOut(); else if (/^r-/.test(here)) { if (Notes.get('pages', 'r' + here.slice(2))) pageView('r' + here.slice(2)); } else if (state.e && here === state.e.slug) { const m = starOf(state.e); $('#star')?.setAttribute('aria-pressed', String(!!m.star)); if ($('#mynote')) $('#mynote').value = m.note || ''; } } });

/* ---------- routing ---------- */
function route() {
  if (!K) return; let h = decodeURIComponent(location.hash.slice(1)), tab = 'find', own = false; closeSheet(); if (here !== h) $('#toast').hidden = true; const x = M.bySlug.get(h); redraw = null; if (!/^k-/.test(h)) wake(false);
  if (!h || h === 'map' || !(x || /^(find|az|combine|cookbook|book|check|f-\w+|r-\w+|k-\w+|p-\d+|b-\d+)$/.test(h))) h = 'find';
  const back = goingBack; goingBack = false; if (!back && h !== here && here) trail.push(here); here = h;
  if (x) x.out ? entView(x, back) : refView(x); else if (h === 'find') findView(); else if (h === 'az') azView(); else if (h.startsWith('f-') && Fam.GROUPS[h.slice(2)]) familyView(h.slice(2));
  else if (h === 'combine') { tab = h; combineView(); } else if (h === 'cookbook') { tab = h; cookbookView(); } else if (h.startsWith('r-')) { tab = 'cookbook'; pageView('r' + h.slice(2)); } else if (h.startsWith('k-')) { tab = 'cookbook'; cookView('r' + h.slice(2)); }
  else if (h === 'check') { tab = 'book'; Reader.check(app); } else if (h === 'book' || /^[pb]-/.test(h)) { tab = 'book'; own = true; const b = h[0] === 'b' && h !== 'book' ? K.blocks[+h.slice(2)] : null; Reader.book(app, h === 'book' ? store.get('page', 1) : b ? b.p : h[0] === 'p' ? +h.slice(2) : 1, b ? b.id : null); } else findView();
  $$('#nav a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (!own) scrollTo(0, back ? scrolls[h] || 0 : 0); forward = false;
}
addEventListener('hashchange', route); addEventListener('scroll', () => { if (here) scrolls[here] = scrollY; }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('[data-back]')) { goingBack = true; const to = trail.pop() || 'find'; if (location.hash === '#' + to) route(); else location.hash = to; } });
let rs, rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rs); rs = setTimeout(() => redraw?.(), 150); });
/* on its own site the app works offline, and asks the browser not to clear the PDF and recipes */
if (/\.github\.io$|^localhost$/.test(location.hostname)) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); }
Src.get('pdf').then(b => { if (b && !K) open(b); });
}
