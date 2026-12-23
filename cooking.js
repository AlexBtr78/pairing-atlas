/* Cooking: one step at a time in large type, timers that keep running on every screen, and what to remember afterwards. */
'use strict';

/* ---------- timers ---------- */
const Timers = (() => {
  let L = store.get('timers', []).filter(t => t.left != null || t.end > Date.now() - 36e5), beat = null, audio = null, rang = 0;
  const box = document.createElement('div'); box.id = 'timers'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Timers'); document.body.append(box);
  const left = t => t.left ?? Math.ceil((t.end - Date.now()) / 1000), over = t => left(t) <= 0;
  /* a browser only plays sound after a tap, so the tap that starts a timer also opens the sound */
  const unlock = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
  function beep() { if (!audio) return; try { [0, .22, .44].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2); }); } catch {} navigator.vibrate?.([200, 100, 200]); }
  function draw() {
    const sig = L.map(t => t.id + over(t) + (t.left != null)).join(); if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = L.map(t => `<button data-t1="${t.id}" class="${over(t) ? 'over' : t.left != null ? 'held' : ''}"><b></b><span>${esc(t.name)}</span></button>`).join(''); }
    L.forEach((t, i) => { const b = box.children[i].firstChild, s = over(t) ? 'Done' : Amt.clock(left(t)); if (b.textContent !== s) b.textContent = s; }); document.body.classList.toggle('timing', L.length > 0);
  }
  function run() {
    const late = L.filter(over); draw(); if (late.length && Date.now() - rang > 2500 && late.some(t => Date.now() - t.end < 9e4)) { rang = Date.now(); beep(); }
    if (L.length && !beat) beat = setInterval(run, 250); else if (!L.length && beat) { clearInterval(beat); beat = null; }
  }
  const keep = () => { store.set('timers', L); run(); };
  function add(sec, name) { unlock(); L.push({ id: Notes.newId('t'), name: name || 'Timer', sec, end: Date.now() + sec * 1000 }); keep(); }
  const stop = id => { L = L.filter(t => t.id !== id); keep(); };
  box.onclick = e => {
    const b = e.target.closest('[data-t1]'); if (!b) return; unlock(); const id = b.dataset.t1, t = L.find(x => x.id === id); if (!t) return; if (over(t)) return stop(id);
    openSheet(`<h2>${esc(t.name)}</h2><p class="bigtime" id="bigt"></p><div class="act three"><button data-m="-60">−1 min</button><button data-m="60">+1 min</button><button data-m="300">+5 min</button></div><div class="act"><button class="main" id="tpause"></button><button id="tstop">Stop it</button></div>`, s => {
      const show = () => { if (!$('#bigt', s)) return clearInterval(k); $('#bigt', s).textContent = over(t) ? 'Done' : Amt.clock(left(t)); $('#tpause', s).textContent = t.left != null ? 'Start again' : 'Pause'; }, k = setInterval(show, 250); show();
      $$('[data-m]', s).forEach(x => x.onclick = () => { const d = +x.dataset.m; if (t.left != null) t.left = Math.max(1, t.left + d); else t.end = Math.max(Date.now() + 1000, Math.max(t.end, Date.now()) + d * 1000); keep(); show(); });
      $('#tpause', s).onclick = () => { if (t.left != null) { t.end = Date.now() + t.left * 1000; delete t.left; } else t.left = Math.max(1, left(t)); keep(); show(); }; $('#tstop', s).onclick = () => { stop(id); closeSheet(); };
    });
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); }); run();
  return { add, stop, get list() { return L; } };
})();
/* what a timer is for, from the words before the time: "Brown the chicken in the oil for" 8 minutes */
function timerName(b, or) {
  let s = ''; for (let n = b.previousSibling; n; n = n.previousSibling) s = n.textContent + s; s = s.split(/[.;:!?]\s|, (?=add|then|puis|et )/).pop().replace(/\s*(for|about|around|another|until|at least|up to|pendant|environ|durant|encore|et|and)\s*(?=$)/gi, '').replace(/\s+(for|about|pendant|environ)\s*$/i, '').trim();
  if (s.length < 4) return or; return M.cap(s.length > 34 ? s.slice(0, 34).replace(/\s+\S*$/, '') + '…' : s);
}

/* ---------- keeping the screen on ---------- */
let lock = null; const wake = async on => { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => lock = null; } else if (!on && lock) { await lock.release(); lock = null; } } catch {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && /^k-/.test(here)) wake(true); });

/* ---------- one step at a time ---------- */
/* where the cook is, kept on this device for half a day: {id, at, n: people, ticks} */
const session = () => { const c = store.get('cooking', null); return c && Date.now() - c.t < 432e5 && Notes.get('pages', c.id) ? c : null; }, keepSession = c => store.set('cooking', c && { ...c, t: Date.now() });
let cook = null;
function cookView(id) {
  const p = Notes.get('pages', id); if (!p) return go('cookbook'); const S = stepsOf(p), items = p.items || [], old = session(); wake(true); if (old?.id === id && !portions.has(id) && old.n) portions.set(id, old.n);
  cook = old?.id === id ? old : { id, at: 0, ticks: [] }; cook.n = forNow(id, p); cook.at = Math.min(cook.at, S.length); keepSession(cook); seen('recipe', to('r', id), titleOf(p), id);
  const k = scaleOf(id, p), kit = kitOf(p), use = Amt.uses(S, items), end = S.length + 1, last = () => cook.at === end, ticks = x => cook.ticks.includes(x);
  app.innerHTML = `<div class="cookmode"><header><button class="round" id="cx" aria-label="Leave cooking"><svg viewBox="0 0 24 24" class="ico"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${end}">${Array.from({ length: end }, () => '<i></i>').join('')}</div><button class="round" id="csay" aria-label="Read this step aloud"><svg viewBox="0 0 24 24" class="ico"><path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg></button></header><section id="cp1" aria-live="polite"></section><footer><button id="cprev">Back</button><button id="cnext" class="main"></button></footer></div>`;
  const tickRow = (x, html) => `<li><button aria-pressed="${ticks(x)}" data-tk="${x}"><i></i><span>${html}</span></button></li>`, ing = L => `<ul class="ticks">${L.map(x => tickRow('i' + x, amount(items[x], k) + esc(items[x].t))).join('')}</ul>`;
  function page(dir) {
    const n = cook.at, box = $('#cp1'); window.speechSynthesis?.cancel(); $$('.prog i').forEach((x, i) => x.className = i < n ? 'on' : i === n ? 'now' : ''); $('.prog').setAttribute('aria-valuenow', n); $('#csay').style.visibility = n && !last() ? '' : 'hidden';
    $('#cprev').hidden = !n; $('#cnext').textContent = last() ? 'Save to my history' : n === S.length ? 'It is ready' : n ? 'Next step' : S.length ? 'Start step 1' : 'It is ready';
    if (!n) box.innerHTML = `<p class="stepno">Get ready</p><h1>${esc(titleOf(p))}</h1><p class="fine">${esc([p.time, p.serves && `for ${+cook.n.toFixed(1)}`].filter(Boolean).join(', '))}${p.notes ? `</p><p class="bnote plainnote">${esc(p.notes)}` : ''}</p>${items.length ? `<h2>Ingredients</h2>${ing(items.map((_, x) => x))}` : ''}${kit.tools.length ? `<details class="plain"><summary>Tools to get out <small>${kit.tools.length}</small></summary><ul class="ticks two">${kit.tools.map(o => tickRow('t' + o, esc(Kit.TOOLS[o][0]))).join('')}</ul></details>` : ''}`;
    else if (last()) { box.innerHTML = `<p class="stepno">Done</p><h1>Enjoy it</h1>${logForm(p)}`; bindLogForm(box, p); }
    else { const t = S[n - 1], U1 = use[n - 1] || [], how = Kit.read(t).how; box.innerHTML = `<p class="stepno">Step ${n} of ${S.length}</p><p class="steptext${t.length > 240 ? ' long' : ''}">${timed(t)}</p>${U1.length ? `<h2>For this step</h2>${ing(U1)}` : ''}<div class="chips">${how.map(x => techTag(x)).join('')}<button id="allin1">All ingredients</button></div>${S[n] ? `<p class="fine nextup"><b>Then:</b> ${esc(S[n].length > 90 ? S[n].slice(0, 90).replace(/\s+\S*$/, '') + '…' : S[n])}</p>` : ''}`; }
    if (dir) box.animate?.([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 200, easing: 'ease-out' }); scrollTo(0, 0);
    bindTicks(box); bindTimes(box, b => timerName(b, `Step ${n}`)); $$('[data-tech]', box).forEach(b => b.onclick = () => techSheet(b.dataset.tech)); $('#allin1')?.addEventListener('click', () => openSheet(`<h2>All ingredients</h2>${ing(items.map((_, x) => x))}<div class="act"><button class="main" data-x>Close</button></div>`, s => bindTicks(s)));
  }
  const bindTicks = root => $$('[data-tk]', root).forEach(b => b.onclick = () => { const x = b.dataset.tk; cook.ticks = ticks(x) ? cook.ticks.filter(y => y !== x) : [...cook.ticks, x]; $$(`[data-tk="${x}"]`).forEach(y => y.setAttribute('aria-pressed', ticks(x))); keepSession(cook); });
  cook.move = d => { const n = cook.at + d; if (n < 0 || n > end) return false; cook.at = n; keepSession({ id, at: n, n: cook.n, ticks: cook.ticks }); page(d); return true; };
  $('#cprev').onclick = () => cook.move(-1); $('#cx').onclick = goBack; $('#cnext').onclick = () => { if (!last()) return cook.move(1); saveLog($('#cp1'), p); keepSession(null); cook = null; sayThere('Saved to your history.', ['#history', 'See it']); upTo(to('r', id)); };
  $('#csay').onclick = () => { const s = window.speechSynthesis; if (!s) return toast('This browser cannot read aloud.'); if (s.speaking) return s.cancel(); const u = new SpeechSynthesisUtterance(S[cook.at - 1]); u.lang = French.is([p.title, p.steps].join('\n')) ? 'fr-FR' : 'en-GB'; u.rate = .95; s.speak(u); };
  page(0);
}
/* a swipe to the left goes on to the next step; to the right is the slide back (app.js) */
{ let a = null; document.addEventListener('touchstart', e => { a = /^k-/.test(here) && e.touches.length === 1 && !$('#sheet').open && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (!a || !cook) return; const t = e.changedTouches[0], dx = t.clientX - a[0], dy = t.clientY - a[1]; a = null; if (dx < -70 && Math.abs(dy) < 50 && cook.at < stepsOf(Notes.get('pages', cook.id) || {}).length + 1) cook.move?.(1); }, { passive: true }); }

/* ---------- afterwards: how was it? ---------- */
const logForm = (p, l = {}) => `<div class="logform" data-v="${l.v || 0}" data-pic="${esc(l.pic || '')}"><h2>How was it?</h2><div class="faces">${[3, 2, 1].map(v => `<button data-v1="${v}" aria-pressed="${l.v === v}">${face(v)}<b>${VERDICT[v]}</b></button>`).join('')}</div>
  <label class="col">For next time<textarea class="lnote" rows="2" placeholder="Less salt, five minutes more">${esc(l.n || '')}</textarea></label><div class="two even"><label>Cooked on<input type="date" class="lday" max="${today()}" value="${esc(l.d || today())}"></label><label>Photo<span class="btn">${l.pic ? 'Change' : 'Add'}<input type="file" accept="image/*" class="lpic"></span></label></div></div>`;
function bindLogForm(root) {
  const f = $('.logform', root); $$('[data-v1]', f).forEach(b => b.onclick = () => { const v = f.dataset.v === b.dataset.v1 ? '0' : b.dataset.v1; f.dataset.v = v; $$('[data-v1]', f).forEach(x => x.setAttribute('aria-pressed', x.dataset.v1 === v)); });
  $('.lpic', f).onchange = async e => { const file = e.target.files[0], w = $('.lpic', f).previousSibling; if (!file) return; w.textContent = 'Adding…'; try { f.dataset.pic = await Pics.add(file); w.textContent = 'Added ✓'; } catch (x) { w.textContent = 'Add'; toast(x.message); } };
}
/* writes the entry. A first photo also becomes the picture of the recipe */
function saveLog(root, p, lid) {
  const f = $('.logform', root), pic = f.dataset.pic || '', o = { r: p.id || '', t: titleOf(p), d: $('.lday', f).value || today(), v: +f.dataset.v, n: $('.lnote', f).value.trim(), serves: String(cook?.n || p.serves || ''), pic };
  if (lid) Notes.patch('log', lid, { d: o.d, v: o.v, n: o.n, pic }); else Notes.save('log', Notes.newId('l'), o); if (pic && p.id && Notes.get('pages', p.id) && !Notes.get('pages', p.id).pic) Notes.patch('pages', p.id, { pic });
}
function doneSheet(id) { const p = { ...getRec(id), id }; openSheet(`<h2>${esc(titleOf(p))}</h2>${logForm(p)}<div class="act"><button class="main" id="lgo">Add to my history</button></div>`, s => { bindLogForm(s); $('#lgo', s).onclick = () => { saveLog(s, p); closeSheet(); if (here === to('r', id)) recipeView(id); toast('Added to your history.', ['#history', 'See it']); }; }); }
