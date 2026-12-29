/* What a finger can do besides tapping: push a recipe to the left to find its Delete button, push a message away.
   Holding a finger on a link does nothing here: the small preview a phone opens has no use inside the app. */
const Swipe = (() => {
  'use strict';
  const WIDE = 104; let open = null, s = null;
  const shift = (x, v, ease = '') => { x.style.transition = ease && `transform ${ease}`; x.style.transform = v ? `translateX(${v}px)` : ''; }, OUT = '.24s cubic-bezier(.2,.8,.3,1)';
  function close() { const li = open; open = null; if (!li) return false; shift(li.firstElementChild, 0, OUT); setTimeout(() => { if (li !== open) $('.wipe', li)?.remove(); }, 260); return true; }
  /* the button waits under the recipe and comes out as far as the recipe is pushed */
  function ready(li) { if ($('.wipe', li)) return; const b = document.createElement('button'); b.className = 'wipe'; const p = li.dataset.pid; b.innerHTML = `${binIcon}<span>${p ? 'Remove' : 'Delete'}</span>`; b.setAttribute('aria-label', p ? 'Take it off this day' : `Delete ${dish(li.dataset.rid)?.name || 'this recipe'}`); b.onclick = () => gone(li); li.append(b); li.classList.add('wiped'); }
  function gone(li) {
    open = null; const y = li.offsetHeight, end = () => li.dataset.pid ? Week.drop(li.dataset.pid) : dropRecipe(li.dataset.rid, repaint); if (smooth() === 'auto') return end();
    li.style.height = y + 'px'; li.style.transition = 'height .22s ease, opacity .18s ease'; li.style.overflow = 'hidden'; requestAnimationFrame(() => { li.style.height = '0px'; li.style.opacity = '0'; }); setTimeout(end, 230);
  }
  document.addEventListener('touchstart', e => {
    s = null; if (e.touches.length > 1) return; const t = e.touches[0], li = e.target.closest?.('[data-rid],[data-pid]'), here1 = li && !li.closest('.strip') && !li.closest('#under') ? li : null;
    if (open && open !== here1) { close(); } if (here1 && !e.target.closest('.wipe')) s = { li: here1, x: t.clientX, y: t.clientY, from: open === here1 ? -WIDE : 0, on: false };
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!s) return; const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (!s.on) { if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { s = null; if (open) close(); return; } if (dx > 8 && !s.from) { s = null; return; } if (Math.abs(dx) < 9 || !e.cancelable) return; s.on = true; s.x = t.clientX; ready(s.li); return e.preventDefault(); }
    e.preventDefault(); let v = Math.min(0, s.from + t.clientX - s.x); if (v < -WIDE) v = -WIDE + (v + WIDE) * .35; s.v = v; shift(s.li.firstElementChild, v);
  }, { passive: false });
  const end = () => { if (!s?.on) { s = null; return; } const { li, v = 0, from } = s; s = null; if (from ? v < -WIDE * .8 : v < -WIDE * .35) { open = li; shift(li.firstElementChild, -WIDE, OUT); } else { open = li; close(); } };
  document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  /* a tap on a recipe that is pushed aside puts it back and opens nothing */
  document.addEventListener('click', e => { if (open && !e.target.closest('.wipe')) { if (open.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } close(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest?.('a,button,summary,.petal,svg')) e.preventDefault(); });

  /* ---------- a message goes the way it is pushed: left, right or down ---------- */
  const T = $('#toast'); let q = null;
  T.addEventListener('touchstart', e => { e.stopPropagation(); if (e.touches.length > 1) return; q = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, dx: 0, dy: 0 }; T.style.transition = 'none'; T.style.animation = 'none'; }, { passive: true });
  T.addEventListener('touchmove', e => {
    if (!q) return; const t = e.touches[0]; q.dx = t.clientX - q.x; q.dy = t.clientY - q.y; q.way ||= Math.hypot(q.dx, q.dy) < 6 ? '' : Math.abs(q.dx) > Math.abs(q.dy) ? 'x' : 'y'; if (!q.way) return;
    e.preventDefault(); const v = q.way === 'x' ? q.dx : q.dy < 0 ? q.dy * .2 : q.dy; T.style.transform = `translate${q.way.toUpperCase()}(${v}px)`; T.style.opacity = 1 - Math.min(.7, Math.abs(v) / (q.way === 'x' ? 320 : 150));
  }, { passive: false });
  const letGo = e => {
    if (!q) return; const { way, dx, dy, t } = q, v = way === 'x' ? dx : dy, fast = Math.abs(v) / Math.max(1, e.timeStamp - t) > .35 && Math.abs(v) > 14; q = null; const away = way && e.type === 'touchend' && (way === 'x' ? Math.abs(v) > 70 || fast : v > 34 || fast && v > 0); T.style.transition = 'transform .18s ease-out, opacity .18s';
    if (!away) { T.style.transform = T.style.opacity = ''; return; } T.style.transform = way === 'x' ? `translateX(${Math.sign(v) * innerWidth}px)` : 'translateY(160px)'; T.style.opacity = 0; const was = T.innerHTML; setTimeout(() => { if (T.innerHTML === was) T.hidden = true; clean(); }, 180);
  };
  const clean = () => { T.style.transform = T.style.opacity = T.style.transition = T.style.animation = ''; };
  T.addEventListener('touchend', letGo); T.addEventListener('touchcancel', letGo);
  return { close, clean, get open() { return !!open; } };
})();

/* ---------- deleting a recipe ---------- */
/* One the cook wrote waits 30 days. One that came with the app is only put out of sight, on every device, and can be brought back at any time from Knowledge, Yours */
const hiddenIds = () => new Set(Notes.live('marks').filter(m => m.no && m.id.startsWith('d-')).map(m => m.id));
function dropRecipe(id, after) {
  if (!id.startsWith('d-')) return dropBox(id, after); const r = dish(id); if (!r) return; Notes.patch('marks', id, { no: true }); sayThere(`${twoNames(r.name)[0]} is deleted.`, ['Undo', () => { bringBack(id); repaint(); }]); after?.(); if (pending) { toast(...pending); pending = null; }
}
const bringBack = id => Notes.patch('marks', id, { no: false });
/* the screen on show, drawn again where it is */
function repaint() { const y = scrollY; if (here === 'recipes') recipesOut(); else route(); scrollTo(0, y); }
