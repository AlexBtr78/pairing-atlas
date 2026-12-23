/* Opening the PDF, moving between screens, sliding back. */
'use strict';
/* ---------- routing ---------- */
/* trail: the screens behind this one, as {h: address, n: visit}. On its own site each visit is also kept in the browser's history, so its back gesture and ours agree */
const left = new Map(); let cur = -1, visits = -1; if (solo) try { history.scrollRestoration = 'manual'; } catch {}
const gone = t => t.h === here || /^[rkei]-/.test(t.h) && !Notes.get('pages', 'r' + t.h.slice(2)); // a deleted recipe is not a place to go back to
const behind = () => { for (let i = trail.length - 1; i >= 0; i--) if (!gone(trail[i])) return i; return -1; };
function goBack() {
  const i = behind(), t = i < 0 ? { h: 'home', n: -1 } : trail[i]; if (solo && t.n >= 0) return history.go(t.n - cur);
  goingBack = true; trail = trail.slice(0, Math.max(0, i)); if (t.n >= 0) cur = t.n; if (location.hash === '#' + t.h) route(); else location.hash = t.h;
}
const ROUTES = /^(home|find|az|dishes|combine|cookbook|list|week|history|settings|book|check|f-\w+|[rkei]-\w+|p-\d+|b-\d+)$/;
/* which tab each screen belongs to */
const TAB = { home: 'home', settings: 'home', check: 'home', combine: 'combine', cookbook: 'cookbook', week: 'cookbook', history: 'cookbook', list: 'list' };
function route() {
  if (!K) return; let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {} const swap = instead; instead = false; closeSheet(); if (here !== h) $('#toast').hidden = true; const x = M.bySlug.get(h); redraw = null;
  if (!x && !ROUTES.test(h)) h = 'home'; const rid = /^[rkei]-/.test(h) ? 'r' + h.slice(2) : '';
  if (here === 'combine' && h !== here) keepPot(); if (!/^k-/.test(h)) { cook = null; wake(false); window.speechSynthesis?.cancel(); } document.body.classList.toggle('cooking', /^k-/.test(h));
  if (/^e-/.test(here) && h !== here) { const id = 'r' + here.slice(2), p = Notes.get('pages', id); if (p && isBlank(p)) Notes.drop('pages', id); } // a recipe opened by mistake leaves nothing behind
  const st = solo ? history.state : null, was = cur; let back = goingBack; goingBack = false;
  if (st?.trail) { back = st.n < cur; cur = st.n; trail = st.trail.slice(); } // an entry the browser already knows: its own back or forward, or a reload
  else { if (!back && !swap && h !== here && here) trail.push({ h: here, n: cur }); cur = swap && cur >= 0 ? cur : solo ? cur + 1 : back && cur >= 0 ? cur : ++visits; if (solo) try { history.replaceState({ n: cur, trail }, ''); } catch {} }
  visits = Math.max(visits, cur); if (!back && !swap && here && h !== here && app.firstElementChild) { left.set(was, app.firstElementChild); if (left.size > 5) left.delete(left.keys().next().value); } here = h; const slid = Slide.done(); // drawn in one go, so the swap does not show
  const tab = TAB[h] || (rid ? 'cookbook' : 'find'); let own = false;
  if (x) x.out ? entView(x, back) : refView(x); else if (rid) ({ r: recipeView, k: cookView, e: editView, i: ideasView })[h[0]](rid); else if (h.startsWith('f-') && Fam.GROUPS[h.slice(2)]) familyView(h.slice(2)); else if (h === 'check') Reader.check(app);
  else if (h === 'book' || /^[pb]-/.test(h)) { own = true; const b = h[0] === 'b' && h !== 'book' ? K.blocks[+h.slice(2)] : null; Reader.book(app, h === 'book' ? store.get('page', 1) : b ? b.p : +h.slice(2) || 1, b ? b.id : null); if (b) seen('page', h, `Page ${b.p}`, ''); }
  else ({ home: homeView, find: findView, az: azView, dishes: dishesView, combine: combineView, cookbook: cookbookView, list: listView, week: weekView, history: historyView, settings: settingsView }[h] || homeView)();
  if (here !== h) return; // the screen sent us on to another one
  $$('#nav a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (!own) scrollTo(0, back ? scrolls[h] || 0 : 0); if (slid) $$('.stage svg', app).forEach(x => x.classList.add('still')); if (pending) { toast(...pending); pending = null; } drawnOn = today(); stale = false;
}
/* a screen left open overnight must not call yesterday today */
let drawnOn = ''; const newDay = () => { if (K && !document.hidden && drawnOn && drawnOn !== today() && !$('#sheet').open && /^(home|week|history|cookbook)$/.test(here)) route(); }; document.addEventListener('visibilitychange', newDay); setInterval(newDay, 3e4);
/* a tab always opens its first screen, fresh. The tab of the screen on show goes back to its top */
$('#nav').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; query = ''; filt = {}; if (here !== a.hash.slice(1)) return; e.preventDefault(); if (here === 'find' || here === 'home') route(); scrollTo({ top: 0, behavior: smooth() }); });
/* recipes changed by a sync, or in another window. Nobody is interrupted while typing or in a sheet */
Notes.on(why => {
  if (!K) return; $$('.savest').forEach(x => x.textContent = saveText()); shopBadge(); if (why === 'list') { stale = true; refresh(); }
});
let stale = false; const later = () => setTimeout(refresh, 400); document.addEventListener('focusout', later); $('#sheet').addEventListener('close', later);
function refresh() {
  if (!stale || !K || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || $('#sheet').open) return; stale = false; const y = scrollY, rid = /^[re]-/.test(here) && 'r' + here.slice(2);
  if (rid) { if (Notes.get('pages', rid)) hold(() => here[0] === 'r' ? recipeView(rid) : editView(rid, 1)); else return go('cookbook', 1); } else if (state.e && here === state.e.slug) { const m = starOf(state.e); $('#star')?.setAttribute('aria-pressed', !!m.star); if ($('#mynote')) $('#mynote').value = m.note || ''; } else ({ home: homeView, find: () => query || findOut(), cookbook: cookbookView, list: listView, week: weekView, history: historyView, settings: settingsView })[here]?.(); scrollTo(0, y);
}
addEventListener('hashchange', route); addEventListener('scroll', () => { if (here) scrolls[here] = scrollY; }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('[data-back]')) goBack(); });
/* ---------- slide the screen to the right to go back ---------- */
const Slide = (() => {
  let s = null, busy = 0, under = null, wait = 0, ctl = null; const px = v => `translateX(${v}px)`;
  /* what a slide closes first: the original page, a sheet, an opened family, a cooking step, then the screen itself */
  function level() {
    if ($('#page').open) return { el: $('#page'), go: () => $('#page').close() }; if ($('#sheet').open) return { el: $('#sheet'), go: closeSheet };
    const w = $('svg.open', app), r = w?.getBoundingClientRect(); if (w && r.bottom > 90 && r.top < innerHeight - 90) return { el: w.closest('#pane, #cp'), fade: 1, go: () => $('.hub', w).dispatchEvent(new MouseEvent('click')) };
    if (/^k-/.test(here) && cook?.at > 0) return { el: $('#cp1'), fade: 1, go: () => cook.move(-1) };
    const i = behind(); if (i >= 0) return { el: app, last: trail[i], go: goBack }; return $('[data-back]', app) ? { el: app, last: { h: 'home', n: -1 }, go: goBack } : null;
  }
  function start(l) {
    l.el.style.transition = 'none'; if (l.el !== app) return; app.classList.add('sliding');
    under = document.createElement('div'); under.id = 'under'; under.inert = true; const box = document.createElement('div'), dim = document.createElement('i'); box.className = 'in'; dim.className = 'dim';
    let old = left.get(l.last.n); if (!old) { old = document.createElement('div'); old.className = 'screen'; } box.append(old); under.append(box, dim); document.body.append(under); under.scrollTop = scrolls[l.last.h] || 0;
  }
  function move(l, x, ease = '') {
    const p = Math.min(1, x / innerWidth), t = ease && `transform ${ease}, opacity ${ease}`; l.el.style.transition = t; l.el.style.transform = px(x); if (l.fade) l.el.style.opacity = 1 - p * .9;
    if (under && l.el === app) { const [b, d] = under.children; b.style.transition = d.style.transition = t; b.style.transform = px((p - 1) * innerWidth * .28); d.style.opacity = 1 - p; }
  }
  const clear = l => { l.el.style.transition = l.el.style.transform = l.el.style.opacity = ''; if (l.el === app) { app.classList.remove('sliding'); under?.remove(); under = null; } };
  function end(ok) {
    const l = s?.l; s = null; if (!l) return; busy = l; move(l, ok ? innerWidth : 0, '.2s cubic-bezier(.2,.7,.3,1)');
    setTimeout(() => { if (!ok) { clear(l); busy = 0; } else if (l.el === app) { wait = setTimeout(done, 900); l.go(); } else { l.go(); clear(l); busy = 0; } }, 210);
  }
  /* the screen behind is about to be drawn for real */
  function done() { clearTimeout(wait); if (!busy || busy.el !== app) return false; clear(busy); busy = 0; return true; }
  const sideways = (n, x) => { for (; n && n !== document.body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return x > 28; return false; };
  document.addEventListener('touchstart', e => {
    if (s?.l) return end(false); s = null; const t = e.touches[0]; if (busy || !K || e.touches.length > 1 || (window.visualViewport?.scale || 1) > 1.02) return;
    if (e.target === document.activeElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || sideways(e.target, t.clientX)) return; s = { x: t.clientX, y: t.clientY, pts: [[e.timeStamp, t.clientX]] }; ctl?.abort(); ctl = new AbortController();
    for (const [type, f] of ON) e.target.addEventListener(type, x => { if (!x.target.isConnected) f(x); }, { passive: false, signal: ctl.signal }); // a redraw can take the touched element away: its events then stop here
  }, { passive: true });
  const move1 = e => {
    if (!s) return; const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (!s.l) { if (dx < -8 || Math.abs(dy) > 8 && Math.abs(dy) > dx * .7) { s = null; return; } if (dx < 10) return; if (!e.cancelable || !(s.l = level())) { s = null; return; } document.activeElement?.blur?.(); start(s.l); s.x += 10; }
    e.preventDefault(); s.pts.push([e.timeStamp, t.clientX]); if (s.pts.length > 6) s.pts.shift(); move(s.l, Math.max(0, t.clientX - s.x));
  }, up = e => {
    if (!s?.l) { s = null; return; } const a = s.pts[0], b = s.pts[s.pts.length - 1], v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]), dx = b[1] - s.x, held = e.timeStamp - b[0] > 90;
    end(dx > innerWidth * .36 && v > -.2 || !held && v > .45 && dx > 36);
  }, off = () => { if (s?.l) end(false); s = null; }, ON = [['touchmove', move1], ['touchend', up], ['touchcancel', off]];
  for (const [type, f] of ON) document.addEventListener(type, f, { passive: false });
  return { done };
})();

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
    picks = store.get('picks', []).map(s => M.bySlug.get(s)).filter(e => e && e.out); recent = store.get('recent', []).filter(s => M.bySlug.get(s)?.out); badge(); shopBadge(); route(); if (k.kept === false) toast('This browser would not keep the PDF. You will need to open it again next time.'); Notes.start();
  } catch (e) { console.error(e); fail(/password/i.test(e.message) ? 'This PDF is password protected. Save a copy without the password, then open that.' : 'This file could not be read as a PDF. ' + (e.message || '')); }
}
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; if (f) open(await f.arrayBuffer()); });
for (const t of ['dragover', 'dragleave', 'drop']) document.addEventListener(t, async e => { if (K) return; e.preventDefault(); $('#drop').classList.toggle('over', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) open(await e.dataTransfer.files[0].arrayBuffer()); });

let rs, rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rs); rs = setTimeout(() => redraw?.(), 150); });
/* on its own site the app works offline, and asks the browser not to clear the PDF and recipes */
if (/\.github\.io$|^localhost$/.test(location.hostname)) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); }
Src.get('pdf').then(b => { if (b && !K) open(b); });
