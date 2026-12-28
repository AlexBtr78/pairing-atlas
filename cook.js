/* Cooking: one step on the screen at a time, in large type, with its ingredients, its plan B and a timer that keeps running everywhere in the app. */
'use strict';
/* ---------- timers ---------- */
const Timers = (() => {
  let L = store.get('timers', []).filter(t => t.left != null || t.end > Date.now() - 36e5), beat = null, tock = null, audio = null, rang = 0;
  const box = document.createElement('div'); box.id = 'timers'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Timers'); document.body.append(box);
  const left = t => t.left ?? Math.ceil((t.end - Date.now()) / 1000), over = t => left(t) <= 0;
  /* a browser only plays sound after a tap, so the tap that starts a timer also opens the sound */
  const unlock = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} };
  function beep() { navigator.vibrate?.([200, 100, 200]); if (!audio) return; try { [0, .22, .44].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2); }); } catch {} }
  addEventListener('pointerup', () => { if (L.length && !audio) unlock(); }, { passive: true }); // after a reload, the first touch anywhere brings the sound back
  const since = t => { const m = Math.floor((Date.now() - t.end) / 6e4); return m < 1 ? 'Done' : `Done ${m} min ago`; };
  function draw() {
    const sig = L.map(t => t.id + over(t) + (t.left != null)).join(); if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = L.map(t => `<button data-t1="${t.id}" class="${over(t) ? 'over' : t.left != null ? 'held' : ''}"><b></b><span>${esc(t.name)}</span></button>`).join(''); }
    L.forEach((t, i) => { const b = box.children[i].firstChild, s = over(t) ? since(t) : Amt.clock(left(t)); if (b.textContent !== s) b.textContent = s; }); document.body.classList.toggle('timing', L.length > 0);
  }
  function run() {
    const late = L.filter(over); draw(); if (late.length && Date.now() - rang > 2500 && late.some(t => Date.now() - t.end < 9e4)) { rang = Date.now(); beep(); }
    if (L.length && !beat) beat = setInterval(run, 250); else if (!L.length && beat) { clearInterval(beat); beat = null; }
  }
  const keep = () => { store.set('timers', L); run(); awake(); };
  addEventListener('storage', e => { if (e.key === 'pa-timers') { L = store.get('timers', []); run(); } }); // another tab started or stopped one
  function add(sec, name) { unlock(); L.push({ id: Notes.newId('t'), name, sec, end: Date.now() + sec * 1000 }); keep(); }
  const stop = id => { L = L.filter(t => t.id !== id); keep(); };
  box.onclick = e => {
    const b = e.target.closest('[data-t1]'); if (!b) return; unlock(); const id = b.dataset.t1, t = L.find(x => x.id === id); if (!t) return; if (over(t)) return stop(id);
    clearInterval(tock); openSheet(`<h2>${esc(t.name)}</h2><p class="bigtime" id="bigt"></p><div class="chips"><button data-m="-60">−1 min</button><button data-m="60">+1 min</button><button data-m="300">+5 min</button></div><div class="act"><button class="main" id="tpause"></button><button id="tstop">Stop it</button></div>`, s => {
      const show = () => { const done = over(t); $('#bigt', s).textContent = done ? 'Done' : Amt.clock(left(t)); $('#tpause', s).textContent = t.left != null ? 'Start again' : 'Pause'; $('#tpause', s).disabled = $('[data-m="-60"]', s).disabled = done; }; tock = setInterval(show, 250); show();
      $$('[data-m]', s).forEach(x => x.onclick = () => { const d = +x.dataset.m; if (t.left != null) t.left = Math.max(1, t.left + d); else t.end = Math.max(Date.now() + 1000, Math.max(t.end, Date.now()) + d * 1000); keep(); show(); });
      $('#tpause', s).onclick = () => { if (t.left != null) { t.end = Date.now() + t.left * 1000; delete t.left; } else t.left = Math.max(1, left(t)); keep(); show(); }; $('#tstop', s).onclick = () => { stop(id); closeSheet(); };
    }, () => clearInterval(tock));
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); }); setTimeout(run);
  return { add, stop, has: name => L.some(t => t.name === name && !over(t)), get list() { return L; } };
})();

/* ---------- keeping the screen on ---------- */
/* while cooking, and as long as a timer runs */
let lock = null, wanted = false;
async function awake() {
  wanted = here.startsWith('cook-') || Timers.list.some(t => t.left == null && t.end > Date.now()); if (!navigator.wakeLock) return;
  try { if (wanted && !lock) { const l = lock = await navigator.wakeLock.request('screen'); l.onrelease = () => { if (lock === l) lock = null; }; if (!wanted) await l.release(); } else if (!wanted && lock?.release) await lock.release(); } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });

/* ---------- step by step ---------- */
const Cooking = (() => {
  /* where the cook is in each recipe, kept on this device for half a day: {at: step, n: people} */
  const all = () => Object.fromEntries(Object.entries(store.get('cooks', {})).filter(([, c]) => c && Date.now() - c.t < 432e5)), save = (id, c) => { const o = all(); if (c) o[id] = { at: c.at, n: c.n, t: Date.now() }; else delete o[id]; store.set('cooks', o); }, at = id => all()[id]?.at || 0;
  let now = null;
  /* the ingredients of each step. A step that only says "the sauce" uses what is listed under Sauce */
  function usesOf(r) {
    const U1 = Amt.uses(r.steps.map(s => s.text), r.items), seen = new Set(U1.flat()), flat = Cookbook.flat;
    r.steps.forEach((s, n) => { const t = ' ' + flat(s.text) + ' '; for (const g of new Set(r.items.map(i => i.g).filter(Boolean))) { const w = flat(g).split(' ').filter(x => x.length > 3 && !/^(with|from|your|this)$/.test(x)); if (!w.some(x => t.includes(` ${x} `))) continue; r.items.forEach((i, k) => { if (i.g === g && !seen.has(k)) { U1[n].push(k); seen.add(k); } }); } U1[n].sort((a, b) => a - b); });
    return U1;
  }
  function view(id) {
    const r = dish(id), S = r?.steps || []; if (!S.length) return go(r ? toR(id) : 'recipes', 1); const old = all()[id]; if (old?.n && !portions.has(id)) portions.set(id, old.n); const use = usesOf(r), k = factor(r), [name] = twoNames(r.name);
    const kn = l => l.on ? r.steps.findIndex(s => stepKey(s.text) === l.on) : -1, notes1 = said(id); now = { id, at: Math.min(old?.at || 0, S.length), end: S.length, n: portions.get(id) };
    app.innerHTML = `<div class="screen cooking" style="${kindHue(r)}"><header><button class="round" data-back aria-label="Leave cooking">${cross}</button><div class="prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${S.length}">${'<i></i>'.repeat(S.length)}</div><button id="call">Ingredients</button></header><section id="cp1" aria-live="polite"></section><footer><button id="cprev">Back</button><button id="cnext" class="main"></button></footer></div>`;
    const ings = L => `<ul class="ing">${L.map(x => itemRow({ ...r.items[x], how: howOf(r.items[x], k) }, amountOf(r.items[x], k), 1)).join('')}</ul>`;
    function page(dir) {
      const n = now.at, s = S[n], box = $('#cp1'); if (dir) $('#toast').hidden = true; $$('.prog i').forEach((x, i) => x.className = i < n ? 'on' : i === n ? 'now' : ''); $('.prog').setAttribute('aria-valuenow', n); $('#cprev').hidden = !n; $('#cnext').textContent = !s ? 'Done' : n === S.length - 1 ? 'It is ready' : 'Next';
      if (!s) box.innerHTML = `<p class="stepno">${esc(name)}</p><h1>Enjoy</h1><label class="col">Something to remember for next time?<textarea id="cnote" rows="3" placeholder="Less salt, five minutes more"></textarea></label>${r.keep ? `<p class="bnote"><b>Keeps.</b> ${esc(r.keep)}</p>` : ''}`;
      else {
        /* a timer for what cooks or waits by itself, or for the times the cook wrote in the text */
        const T = s.min ? s.wait || s.heat || s.min < 1 ? [Math.round(s.min * 60)] : [] : [...new Set(Amt.times(s.text).map(d => d.sec))].slice(0, 3), tn = `${name}, step ${n + 1}`, L = use[n] || [];
        box.innerHTML = `<p class="stepno">Step ${n + 1} of ${S.length}</p><p class="steptext${s.text.length > 210 ? ' long' : ''} mk">${Marks.html(r, n, use[n] || [], new Set())}</p>${signs(T.length && s.min ? { ...s, min: 0 } : s)}
        ${T.length ? `<div class="chips">${T.map(t => `<button class="tmr" data-sec="${t}"><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5"/></svg>Start ${Cookbook.clock(t / 60)}</button>`).join('')}</div>` : ''}${planB(s)}${notes1.filter(l => kn(l) === n || !n && kn(l) < 0).map(l => `<p class="bnote"><b>Your comment.</b> ${esc(l.n)}</p>`).join('')}
        ${L.length ? `<h2>For this step</h2>${ings(L)}` : ''}${k !== 1 ? `<p class="fine">Amounts in this list are ${esc(forWhom(r))}. The text above is written ${writtenFor(r)}.</p>` : ''}`;
        $$('[data-sec]', box).forEach(b => b.onclick = () => { Timers.add(+b.dataset.sec, tn); b.disabled = true; toast('Keep the app open to hear it ring.'); });
      }
      if (dir && smooth() === 'smooth') box.animate?.([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' }); scrollTo(0, 0);
    }
    now.move = d => { const n = now.at + d; if (n < 0 || n > S.length) return false; now.at = n; save(id, now); page(d); return true; };
    $('#cprev').onclick = () => now.move(-1); $('#cnext').onclick = () => { if (now.at < S.length) return now.move(1); const v = $('#cnote').value; save(id, null); now = null; if (v.trim()) { comment(id, v); sayThere('Kept with your comments.'); } if (behind() < 0) go(toR(id), 1); else goBack(); };
    Marks.bind($('#cp1'), r, () => k); $('#call').onclick = () => openSheet(`<h2>All ingredients</h2><p class="fine">${baseOf(r) ? esc(M.cap(forWhom(r))) : ''}</p>${ings(r.items.map((_, x) => x))}${r.tools.length ? `<h3>To get out</h3>${toolShelves(r.tools).map(([s, L]) => `<p><b>${s}.</b> ${esc(L.map(x => toolName(x[0])).join(', '))}</p>`).join('')}` : ''}`);
    page(0); save(id, now); awake();
  }
  /* a slide to the left is the next step. One to the right is the step before, or leaves (app.js) */
  let a = null; document.addEventListener('touchstart', e => { a = here.startsWith('cook-') && e.touches.length === 1 && !$('#sheet').open && e.target.tagName !== 'TEXTAREA' ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (!a || !now) return; const t = e.changedTouches[0], dx = t.clientX - a[0], dy = t.clientY - a[1]; a = null; if (dx < -70 && Math.abs(dy) < 50 && now.at < now.end) now.move(1); }, { passive: true });
  return { view, at, usesOf, back: () => here.startsWith('cook-') && now?.at > 0 ? () => now.move(-1) : null };
})();
