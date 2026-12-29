/* Opening the PDF, moving between screens, sliding back. */
'use strict';
/* ---------- routing ---------- */
/* trail: the screens behind this one, as {h: address, n: visit}. On its own site each visit is also kept in the browser's history, so its back gesture and ours agree */
const left = new Map(); let cur = -1, visits = -1; if (solo) try { history.scrollRestoration = 'manual'; } catch {}
const behind = () => { for (let i = trail.length - 1; i >= 0; i--) if (trail[i].h !== here) return i; return -1; };
function goBack() {
  const i = behind(), t = i < 0 ? { h: homeOf(), n: -1 } : trail[i]; if (solo && t.n >= 0) return history.go(t.n - cur);
  goingBack = true; trail = trail.slice(0, Math.max(0, i)); if (t.n >= 0) cur = t.n; if (location.hash === '#' + t.h) route(); else location.hash = t.h;
}
/* back to a screen that was left a few steps ago, rather than one more visit to it */
function backTo(h) { const i = trail.findLastIndex(t => t.h === h), t = trail[i]; if (!t) return go(h); if (solo && t.n >= 0) return history.go(t.n - cur); goingBack = true; trail = trail.slice(0, i); if (t.n >= 0) cur = t.n; location.hash = h; }
const ROUTES = /^(pair|box|recipes|all|map|week|week-shop|keep|book|check|know(-[\w-]+)?|f-\w+|p-\d+|b-\d+|[dr]-[\w-]+|(?:cook|kind|map|with|how|tool)-[\w-]+)$/;
/* the tab an address belongs to. An ingredient, a family and a page of the book are in two of them, so they stay in the one the cook came from */
let tabNow = 'pair'; const tabOf = (h, x) => h === 'pair' ? 'pair' : /^(recipes|box|all|map|week|week-shop|[dr]-|(cook|kind|with)-)/.test(h) && !x ? 'recipes' : /^(know|keep|check|(how|tool)-)/.test(h) && !x ? 'know' : tabNow === 'recipes' ? 'pair' : tabNow, homeOf = () => tabNow;
/* addresses of earlier versions of the app */
const OLD = { home: 'pair', find: 'pair', mix: 'pair', combine: 'pair', cookbook: 'recipes', settings: 'keep', notes: 'recipes' };
/* a screen that cannot be drawn may mean that old and new files of the app have met: see mend in index.html. An older index.html has none, so then the page itself is fetched anew */
const mendNow = why => window.mend ? window.mend(why) : (() => { try { if (Date.now() - (+sessionStorage.mended || 0) < 12e4) return; sessionStorage.mended = Date.now(); } catch { return; } fetch(location.pathname, { cache: 'reload' }).then(() => location.reload()).catch(() => {}); })();
function route() { try { draw1(); } catch (e) { console.error(e); mendNow(e.message); } }
function draw1() {
  if (!K) return; let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch {} const swap = instead; instead = false; closeSheet(); if (here !== h) $('#toast').hidden = true; const x = M.bySlug.get(h); redraw = null;
  if (!x && /^[kei]-/.test(h) && Notes.get('pages', 'r' + h.slice(2))) h = 'r-' + h.slice(2); if (!x && !ROUTES.test(h)) h = OLD[h] || 'pair';
  const st = solo ? history.state : null, was = cur; let back = goingBack; goingBack = false;
  if (st?.trail) { back = st.n < cur; cur = st.n; trail = st.trail.slice(); } // an entry the browser already knows: its own back or forward, or a reload
  else { if (!back && !swap && h !== here && here) trail.push({ h: here, n: cur }); cur = swap && cur >= 0 ? cur : solo ? cur + 1 : back && cur >= 0 ? cur : ++visits; if (solo) try { history.replaceState({ n: cur, trail }, ''); } catch {} }
  visits = Math.max(visits, cur); if (!back && !swap && here && h !== here && app.firstElementChild) { left.set(was, app.firstElementChild); if (left.size > 5) left.delete(left.keys().next().value); } here = h; const slid = Slide.done(); // drawn in one go, so the swap does not show
  const tab = tabNow = tabOf(h, x); let own = false; document.body.classList.toggle('cooks', !x && h.startsWith('cook-')); awake();
  if (x) x.out ? entView(x, back) : refView(x); else if (h.startsWith('f-') && Fam.GROUPS[h.slice(2)]) familyView(h.slice(2)); else if (h === 'check') Reader.check(app);
  else if (h === 'book' || /^[pb]-/.test(h)) { own = true; const b = h[0] === 'b' && h !== 'book' ? K.blocks[+h.slice(2)] : null; Reader.book(app, h === 'book' ? store.get('page', 1) : b ? b.p : +h.slice(2) || 1, b ? b.id : null); }
  else if (h.startsWith('cook-')) Cooking.view(idOf(h.slice(5))); else if (/^[dr]-/.test(h)) recipeView(idOf(h)); else if (h === 'map') Atlas.world(); else if (/^week/.test(h)) Week.view(h); else if (h === 'all' || /^(kind|map|with)-/.test(h)) Shelf.view(h); else if (/^(know|how-|tool-)/.test(h)) Know.view(h);
  else ({ pair: pairView, box: boxView, recipes: recipesView, keep: keepView }[h] || pairView)();
  $$('#nav a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (!own) scrollTo(0, back ? scrolls[h] || 0 : 0); if (slid) $$('.stage svg', app).forEach(x => x.classList.add('still')); if (pending) { toast(...pending); pending = null; } stale = false; Week.dock();
}
/* a tab always opens its first screen, fresh. The tab of the screen on show goes back to its top */
$('#nav').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; query = rq = ''; Know.fresh(); Atlas.fresh(); Week.fresh(); if (here !== a.hash.slice(1)) return; e.preventDefault(); route(); scrollTo({ top: 0, behavior: smooth() }); });
/* something changed by a sync, or in another window. Nobody is interrupted while typing or in a sheet */
Notes.on(why => { if (!K) return; $$('.savest').forEach(x => x.textContent = saveText()); if (why === 'list') { stale = true; refresh(); } });
let stale = false; const later = () => setTimeout(refresh, 400); document.addEventListener('focusout', later); $('#sheet').addEventListener('close', later);
/* what the knowledge base looks like. When it changes on another device, ingredients and tools are put together again */
let kbWas = ''; const kbNow = () => Notes.live('kb').map(x => x.id + x.edited).join();
function refresh() { if (!stale || !K || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || $('#sheet').open) return; stale = false; const kb = kbNow(); if (kb !== kbWas) { kbWas = kb; relearn(); } const y = scrollY; ({ box: boxView, keep: keepView, recipes: recipesView, week: () => Week.view(here), 'week-shop': () => Week.view(here) })[here]?.(); scrollTo(0, y); }
addEventListener('hashchange', route); addEventListener('scroll', () => { if (here) scrolls[here] = scrollY; }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('[data-back]')) goBack(); });
/* ---------- slide the screen to the right to go back ---------- */
const Slide = (() => {
  let s = null, busy = 0, under = null, wait = 0, ctl = null; const px = v => `translateX(${v}px)`;
  /* what a slide closes first: the original page, a sheet, then the screen itself */
  function level() {
    if ($('#page').open) return { el: $('#page'), go: () => $('#page').close() }; if ($('#sheet').open) return { el: $('#sheet'), go: closeSheet }; const step = Cooking.back(); if (step) return { el: $('#cp1'), go: step };
    const i = behind(); if (i >= 0) return { el: app, last: trail[i], go: goBack }; return $('[data-back]', app) ? { el: app, last: { h: homeOf(), n: -1 }, go: goBack } : null;
  }
  function start(l) {
    l.el.style.transition = 'none'; if (l.el !== app) return; app.classList.add('sliding');
    under = document.createElement('div'); under.id = 'under'; under.inert = true; const box = document.createElement('div'), dim = document.createElement('i'); box.className = 'in'; dim.className = 'dim';
    let old = left.get(l.last.n); if (!old) { old = document.createElement('div'); old.className = 'screen'; } box.append(old); under.append(box, dim); document.body.append(under); under.scrollTop = scrolls[l.last.h] || 0;
  }
  function move(l, x, ease = '') {
    const p = Math.min(1, x / innerWidth), t = ease && `transform ${ease}, opacity ${ease}`; l.el.style.transition = t; l.el.style.transform = px(x);
    if (under && l.el === app) { const [b, d] = under.children; b.style.transition = d.style.transition = t; b.style.transform = px((p - 1) * innerWidth * .28); d.style.opacity = 1 - p; }
  }
  const clear = l => { l.el.style.transition = l.el.style.transform = l.el.style.opacity = ''; if (l.el === app) { app.classList.remove('sliding'); under?.remove(); under = null; } };
  function end(ok) {
    const l = s?.l; s = null; if (!l) return; busy = l; move(l, ok ? innerWidth : 0, '.2s cubic-bezier(.2,.7,.3,1)');
    setTimeout(() => { if (!ok) { clear(l); busy = 0; } else if (l.el === app) { wait = setTimeout(done, 900); l.go(); } else { l.go(); clear(l); busy = 0; } }, 210);
  }
  /* the screen behind is about to be drawn for real */
  function done() { clearTimeout(wait); if (!busy || busy.el !== app) return false; clear(busy); busy = 0; return true; }
  const sideways = (n, x) => { for (; n && n !== document.body; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return x > 28 && n.scrollLeft > 2; return false; /* a row at its start leaves the slide to the screen */ };
  document.addEventListener('touchstart', e => {
    if (s?.l) return end(false); s = null; if (Swipe.open) return; const t = e.touches[0]; if (busy || !K || e.touches.length > 1 || (window.visualViewport?.scale || 1) > 1.02) return;
    if (e.target === document.activeElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || sideways(e.target, t.clientX) || e.target.type === 'range') return; s = { x: t.clientX, y: t.clientY, pts: [[e.timeStamp, t.clientX]] }; ctl?.abort(); ctl = new AbortController();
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
/* the cover: a flower that fills up, petal by petal, while the book is read */
const coverAt = part => $$('#crest path').forEach((p, i, L) => p.classList.toggle('off', i / L.length >= part));
$('#crest').innerHTML = Flower.mini('cover', Object.fromEntries(Fam.order.map((g, i) => [g, [9, 5, 7, 3, 8, 6, 4, 9, 5, 7, 4, 8, 3, 6, 9, 5, 7, 4][i]])));
const fail = m => { $('#err').textContent = m; $('#err').hidden = false; $('#prog').hidden = true; $('#drop').hidden = false; coverAt(1); };
async function open(bytes) {
  $('#err').hidden = true; $('#prog').hidden = false; $('#drop').hidden = true; $('#ptext').textContent = 'Opening the PDF'; coverAt(0);
  try {
    const k = await Src.load(bytes, (i, n) => { coverAt(i / n); $('#ptext').textContent = `Reading page ${i} of ${n}`; });
    if (!k) return fail('This PDF does not have the chart layout the app knows how to read. Try the 962-page e-book PDF.');
    try { await Promise.race([Promise.all(['600 16px', '800 16px'].map(w => `${w} ${getComputedStyle(document.body).fontFamily}`).map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch {}
    await Promise.race([Vault.ready, new Promise(r => setTimeout(r, 2500))]); Gear.apply(); K = k; M = window.BOOK = Larder.apply(Model.build(k)); $('#open').hidden = true; app.hidden = $('#nav').hidden = false; document.body.classList.remove('empty');
    picks = store.get('picks', []).map(s => M.bySlug.get(s)).filter(e => e && e.out); recent = store.get('recent', []).filter(s => M.bySlug.get(s)?.out); badge(); route(); if (k.kept === false) toast('This browser would not keep the PDF. You will need to open it again next time.'); Notes.start();
  } catch (e) { console.error(e); fail(/password/i.test(e.message) ? 'This PDF is password protected. Save a copy without the password, then open that.' : 'This file could not be read as a PDF. ' + (e.message || '')); }
}
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; if (f) open(await f.arrayBuffer()); });
for (const t of ['dragover', 'dragleave', 'drop']) document.addEventListener(t, async e => { if (K) return; e.preventDefault(); $('#drop').classList.toggle('over', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files[0]) open(await e.dataTransfer.files[0].arrayBuffer()); });

let rs, rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rs); rs = setTimeout(() => redraw?.(), 150); });
window.started = true;
/* on its own site the app works offline, and asks the browser not to clear the PDF and recipes */
if (/\.github\.io$|^localhost$/.test(location.hostname)) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); }
Src.get('pdf').then(b => { if (b && !K) open(b); });
/* a new device with the key needs no PDF: the book is in the private folder too */
async function fromKey() {
  const say = t => { $('#ptext').textContent = t; }; $('#err').hidden = true; $('#prog').hidden = false; $('#drop').hidden = $('#haskey').hidden = true; say('Fetching your book'); coverAt(.05);
  try { const b = await Vault.book(p => { coverAt(p); say(p < .5 ? 'Fetching your book' : 'Nearly there'); }); if (!b) throw Error('The book is not in that folder. Open the PDF instead.'); if (b.saved) await Src.put('text', b.saved); await Src.put('pdf', b.pdf); await open(b.pdf); } catch (e) { fail(e.message || 'That did not work. Open the PDF instead.'); $('#haskey').hidden = false; }
}
if (Hub.available) { $('#haskey').hidden = false; $('#haskey').onclick = () => Hub.repo ? fromKey() : hubSheet(fromKey); }
/* the private folder is looked at after a sync, at most every ten minutes, and what is new shows at once */
Hub.on(s => { if (s === 'ok' && (!Vault.count || Date.now() - Vault.at > 6e5)) Vault.sync(); });
Vault.on(s => { if (s === 'new' && K) { Shelf.forget(); if (here === 'recipes' && !rq) recipesOut(); else if (here === 'map') Atlas.world(); else if (here === 'all' || /^(kind|map)-/.test(here)) { const y = scrollY; Shelf.view(here); scrollTo(0, y); } } if (here === 'keep' && !$('#sheet').open) keepView(); });
