/* Everything the user writes: recipes, notes and favourites, dishes cooked, shopping and plans.
   Kept four times over: in memory, in localStorage (at once), in IndexedDB (a second later, in case localStorage is wiped or full),
   and in the artifact's private store when there is one. hub.js can add a fifth copy, in a repository of the user's own.
   Every entry carries the time of its last edit, and wherever two copies meet, the newer one wins.
   A deleted entry leaves a marker {gone, edited} for 90 days, so that the other devices hear of it. */
const Notes = (() => {
  'use strict';
  const K = 'pa-notes', KEY = /^[a-z][\w-]{1,80}$/, KEEP = 90 * 864e5, FAR = 4102444800000, subs = [];

  /* ---------- what an entry may look like ---------- */
  /* Files, other devices and other tabs are not trusted: only these fields get in, each with the right type and a sane length. */
  const txt = (v, n = 300) => typeof v !== 'string' ? '' : v.length > n ? v.slice(0, n).replace(/[\ud800-\udbff]$/, '') : v;
  const few = v => txt(typeof v === 'number' && isFinite(v) ? String(v) : v, 40), yes = v => v === true || v === 1, num = (v, max) => typeof v === 'number' && v > 0 ? Math.min(Math.floor(v), max) : 0;
  const list = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], key = v => typeof v === 'string' && KEY.test(v) && !(v in {}) ? v : '', slug = v => typeof v === 'string' && /^[\w-]{1,90}$/.test(v) ? v : '', day = v => typeof v === 'string' && /^\d{4}-(0\d|1[0-2])-[0-3]\d$/.test(v) ? v : '';
  const ids = v => list(v, 99).filter(x => typeof x === 'string' && /^[a-z][\w-]{0,30}$/.test(x) && !(x in {})), picks = o => ({ yes: ids(o?.yes), no: ids(o?.no) });
  const link = v => /^(javascript|data|vbscript|blob|file):/i.test(txt(v).replace(/[\s\0-\x1f]/g, '')) ? '' : txt(v, 2000);
  const SHAPE = {
    pages: v => ({ title: txt(v.title), items: list(v.items, 300).map(i => ({ s: slug(i?.s), t: txt(i?.t), q: txt(i?.q, 80), ...(txt(i?.g, 60) && { g: txt(i.g, 60) }) })), steps: txt(v.steps, 4e4), notes: txt(v.notes, 2e4), serves: few(v.serves), time: txt(v.time, 60),
      how: picks(v.how), tools: picks(v.tools), tags: [...new Set(list(v.tags, 50).map(t => txt(t, 40).trim()).filter(Boolean))], fav: yes(v.fav), pic: key(v.pic), src: link(v.src), made: num(v.made, 1e5),
      /* since the app has recipes of its own: which one this is a version of, its shelf, country and diet, and its tools. Left out when empty, so that older entries stay as they were */
      ...(key(v.of) && { of: key(v.of) }), ...(slug(v.kind) && { kind: slug(v.kind) }), ...(txt(v.from, 40) && { from: txt(v.from, 40) }), ...(/^veg(an|etarian)$/.test(v.diet) && { diet: v.diet }), ...(txt(v.about) && { about: txt(v.about) }), ...(Array.isArray(v.kit) && { kit: list(v.kit, 60).map(t => txt(t, 80).trim()).filter(Boolean) }) }),
    marks: v => ({ star: yes(v.star), note: txt(v.note, 2e4), no: yes(v.no) }),
    /* on: the step a comment belongs to, as the first words of that step */
    log: v => ({ r: key(v.r), t: txt(v.t), d: day(v.d), v: num(v.v, 3), n: txt(v.n, 5000), serves: few(v.serves), pic: key(v.pic), ...(txt(v.on, 80) && { on: txt(v.on, 80) }) }),
    /* the knowledge base: an entry of the cook's own, or the fields they changed in one of the app's. k: food, how, tool or sift */
    kb: v => ({ k: /^(food|how|tool|sift)$/.test(v.k) ? v.k : 'food', ...(yes(v.own) && { own: true }), f: Object.fromEntries((plain(v.f) ? Object.entries(v.f) : []).filter(([k, x]) => /^[a-z]{1,12}$/.test(k) && typeof x === 'string').slice(0, 24).map(([k, x]) => [k, txt(x, 4000)])) }),
    shop: v => ({ s: slug(v.s), t: txt(v.t), q: txt(v.q, 80), r: key(v.r), done: yes(v.done), at: num(v.at, FAR) }),
    /* m: the meal. x: the planned meal these are the leftovers of */
    plan: v => ({ d: day(v.d), r: key(v.r), t: txt(v.t), serves: few(v.serves), ...(/^(breakfast|lunch|dinner|snack)$/.test(v.m) && { m: v.m }), ...(key(v.x) && { x: key(v.x) }) }),
    pics: v => ({ asset: slug(v.asset) }),
  }, KINDS = Object.keys(SHAPE);
  const plain = o => !!o && typeof o === 'object' && !Array.isArray(o), rows = o => plain(o) ? Object.entries(o).filter(x => key(x[0]) && plain(x[1])) : [];
  const clean = (kind, v) => { const edited = v.edited > 0 && v.edited <= FAR ? Math.floor(v.edited) || 1 : 1; return v.gone ? { gone: 1, edited } : { ...SHAPE[kind](v), edited }; }; // an impossible date loses to any real one
  const parse = s => { try { const o = JSON.parse(s); return plain(o) ? o : null; } catch { return null; } };

  /* ---------- the copy in memory, and how others are merged into it ---------- */
  /* wait: 1 on an entry means that the artifact's store has not confirmed it yet */
  const all = {}; for (const kind of KINDS) all[kind] = Object.create(null);
  let rev = 0, last = null, full = false, mirrorAt = 0, asked = false;
  let hush = 0, unsaid = '';
  const tell = why => { if (hush) { if (unsaid !== 'list') unsaid = why; return; } subs.forEach(f => { try { f(why); } catch (e) { console.error(e); } }); };
  /* many changes at once: written once, told once */
  function batch(f) { hush++; try { f(); } finally { if (!--hush) { const why = unsaid; unsaid = ''; keep(); if (why) tell(why); } } }
  const bare = ({ wait, ...v }) => v, json = v => JSON.stringify(bare(v)), old = v => v.gone && v.edited < Date.now() - KEEP, each = f => { for (const kind of KINDS) for (const id in all[kind]) f(kind, id, all[kind][id]); };
  /* Take v if it is newer than ours. Two edits of the same millisecond are settled the same way on every device. Says whether the user would see a difference. */
  function take(kind, id, v, wait) {
    const mine = all[kind][id];
    if (!mine && old(v)) return 0;
    if (mine) {
      if (mine.edited > v.edited) return 0;
      if (mine.edited === v.edited) { const a = json(mine), b = json(v); if (a === b && !wait) delete mine.wait; if (a >= b) return 0; }
    }
    all[kind][id] = wait ? { ...v, wait: 1 } : v; return v.gone && (!mine || mine.gone) ? 0 : 1;
  }
  const absorb = (o, wait) => { let n = 0; for (const kind of KINDS) for (const [id, v] of rows(o?.[kind])) n += take(kind, id, clean(kind, v), wait || v.wait); return n; };
  const purge = () => each((kind, id, v) => { if (old(v) && !(v.wait && window.claude?.use)) delete all[kind][id]; });
  /* does o hold everything we hold, in the same version? and the other way round? */
  const covers = o => { let ok = true; each((kind, id, v) => { const w = o[kind]; ok &&= plain(w) && Object.prototype.hasOwnProperty.call(w, id) && plain(w[id]) && JSON.stringify(clean(kind, w[id])) === json(v); }); return ok; };
  const same = o => { purge(); return plain(o) && covers(o) && KINDS.every(kind => rows(o[kind]).every(([id]) => all[kind][id])); };

  /* ---------- the copies in this browser ---------- */
  function keep() {
    if (hush) return;
    let now = null, n = 0; purge();
    try { now = localStorage.getItem(K); if (now && now !== last) n = absorb(parse(now)); } catch {} // another tab wrote since: take its edits along
    const s = JSON.stringify(all);
    try { if (s !== now) localStorage.setItem(K, s); last = s; full = false; } catch { full = true; }
    mirror(full ? 0 : 1000); if (n) setTimeout(() => { rev++; tell('list'); });
  }
  const idb = (mode, fn) => new Promise((ok, no) => {
    const r = indexedDB.open('pairing-atlas-notes', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => { ok(q && q.result); r.result.close(); }; t.onerror = t.onabort = () => { no(t.error); r.result.close(); }; };
  });
  /* read, merge and write in one go, so that no tab can cover what another one kept */
  const mirrorNow = () => { clearTimeout(mirrorAt); mirrorAt = 0; idb('readwrite', s => { const q = s.get('all'); q.onsuccess = () => { const n = absorb(parse(q.result)); purge(); s.put(JSON.stringify(all), 'all'); if (n) setTimeout(back); }; }).catch(() => {}); };
  const mirror = ms => { if (!ms && mirrorAt) { clearTimeout(mirrorAt); mirrorAt = 0; } mirrorAt ||= setTimeout(mirrorNow, ms); };
  const back = () => { rev++; keep(); tell('list'); };
  try { const s = localStorage.getItem(K), o = s && parse(s); if (o) { absorb(o); purge(); last = s; } else if (s) localStorage.setItem(K + '-bad', s.slice(0, 1e6)); } catch {}
  /* at start the second copy fills in whatever the first one lost */
  const ready = Promise.race([idb('readonly', s => s.get('all')).then(s => { if (absorb(parse(s))) back(); }).catch(() => {}), new Promise(ok => setTimeout(ok, 3000))]);
  addEventListener('storage', e => {
    if (e.key !== K || !e.newValue) return; const o = parse(e.newValue); if (!o) return;
    last = e.newValue; const n = absorb(o); purge(); if (!covers(o)) keep(); if (n) { rev++; tell('list'); }
  });
  /* ask the browser, once, not to throw our data away when the disk runs low */
  async function persist() {
    if (asked) return; asked = true;
    try { if (localStorage.getItem('pa-persist')) return; localStorage.setItem('pa-persist', '1'); } catch {}
    try { if (!await navigator.storage.persisted()) await navigator.storage.persist(); } catch {}
  }

  /* ---------- the artifact's private store ---------- */
  /* one private list per person: data/users/<id>/pages~r1, marks~c-basil. One write at a time for each entry, four at most altogether. */
  let db = null, base = '', begun = false, heard = false, sure = false, trouble = false, held = 0, fails = 0, lost = 0, heldT, ackT; const timers = new Map(), queue = new Set(), flying = new Set(), stuck = new Map(), known = new Map();
  const split = k => { const cut = k.indexOf('~'); return [k.slice(0, cut), k.slice(cut + 1)]; };
  const send = (kind, id, ms = 0) => { if (!db) return; const k = kind + '~' + id; clearTimeout(timers.get(k)); timers.set(k, setTimeout(() => { timers.delete(k); queue.add(k); pump(); }, ms)); };
  const flush = () => { if (!db) return; each((kind, id, v) => { const k = kind + '~' + id; if (v.wait && !timers.has(k) && stuck.get(k) !== v.edited) queue.add(k); }); pump(); };
  function pump() {
    if (!db || Date.now() < held) return;
    for (const k of queue) { if (flying.size >= 4) break; if (flying.has(k)) continue; queue.delete(k); flying.add(k); write(k).then(() => { heard = true; if (Date.now() >= held) { trouble = false; fails = 0; } }, e => failed(k, e)).then(() => { flying.delete(k); tell('state'); pump(); }); }
  }
  async function write(k) {
    const [kind, id] = split(k), doc = db.doc(base + '/' + k); let v = all[kind][id]; if (!v?.wait) return;
    if (!sure) { // we may have been away: look first, so that an old edit never covers a newer one
      const s = await doc.get(), far = s.exists && s.data(); if (far && take(kind, id, clean(kind, far))) { keep(); tell('list'); }
      v = all[kind][id]; if (!v?.wait) return;
    }
    const { edited } = v; if (old(v)) await doc.delete(); else await doc.set(bare(v));
    stuck.delete(k); const now = all[kind][id]; if (now?.edited === edited) { delete now.wait; clearTimeout(ackT); ackT = setTimeout(keep, 200); }
  }
  function failed(k, e) {
    if (/invalid_argument|transform_error/.test(e?.code)) { const [kind, id] = split(k); stuck.set(k, all[kind][id]?.edited); return; } // it will never fit: it stays on this device
    trouble = true; sure = false; queue.add(k); if (Date.now() < held) return;
    const ms = Math.min(3e5, 5000 * 2 ** fails++); held = Date.now() + ms; clearTimeout(heldT); heldT = setTimeout(pump, ms + 50);
  }
  function snapshot(s) {
    const now = !s.metadata?.fromCache, seen = new Set(), spent = []; let n = 0;
    s.docs.forEach(x => {
      const [kind, id] = split(x.id); if (!KINDS.includes(kind) || !KEY.test(id)) return; seen.add(x.id); if (known.get(x.id) === x) return; if (now) known.set(x.id, x);
      const raw = x.data(); if (!plain(raw)) return; const v = clean(kind, raw); n += take(kind, id, v); const mine = all[kind][id];
      if (now && old(v) && (!mine || mine.gone)) spent.push(x.id); else if (now && mine && !mine.wait && json(mine) !== JSON.stringify(v)) mine.wait = 1;
    });
    if (now) { heard = sure = true; lost = 0; each((kind, id, v) => { if (!v.wait && !old(v) && !seen.has(kind + '~' + id)) v.wait = 1; }); spent.slice(0, 50).forEach(k => db.doc(base + '/' + k).delete().catch(() => {})); } // what the store has never had, or has lost, is sent again: only a marker deletes
    else sure = false;
    keep(); if (now) flush(); tell('state'); if (n) { rev++; tell('list'); }
  }
  function listen() {
    try { db.collection(base).onSnapshot(snapshot, e => { sure = false; trouble = true; tell('state'); if (e?.code !== 'revoked' && ++lost < 6) setTimeout(listen, 3e4 * lost); }); } catch { trouble = true; }
  }
  async function start() {
    if (begun) return; begun = true; await ready;
    let d = null, id = null; try { d = await window.claude?.use?.('db'); const u = d && await window.claude.use('user'); id = u && await u.id(); } catch {} if (!d || !id) { begun = false; return; }
    db = d; base = 'data/users/' + id; listen(); setTimeout(() => { if (!sure) flush(); }, 10000);
  }
  const again = () => { if (db) { held = 0; sure = false; flush(); } };
  addEventListener('online', again); document.addEventListener('visibilitychange', () => { if (document.hidden) mirrorNow(); else again(); });

  /* ---------- what the app calls ---------- */
  const at = (kind, id) => { if (!KINDS.includes(kind)) throw Error('Notes: unknown kind ' + kind); if (!KEY.test(id)) throw Error('Notes: bad key'); return all[kind][id]; };
  const stamp = mine => Math.max(Date.now(), (mine?.edited || 0) + 1); // later than what it replaces, even when a clock is wrong
  const put = (kind, id, v, ms) => { const mine = at(kind, id); all[kind][id] = { ...(v ? SHAPE[kind](v) : { gone: 1 }), edited: stamp(mine), wait: 1 }; rev++; keep(); send(kind, id, ms); };
  const get = (kind, id) => { const v = KINDS.includes(kind) && all[kind][id]; return v && !v.gone ? bare(v) : null; };
  const live = kind => Object.entries(all[kind] || {}).filter(x => !x[1].gone).map(([id, v]) => ({ id, ...bare(v) })).sort((a, b) => b.edited - a.edited);
  function save(kind, id, v) { put(kind, id, v || {}, 700); tell('state'); persist(); }
  /* patch changes what is there. It does not bring back what was deleted meanwhile, except marks, which start from nothing */
  const patch = (kind, id, o) => { const v = get(kind, id); if (v || kind === 'marks') save(kind, id, { ...v, ...o }); };
  /* drop hands back what it removed, for restore() to undo */
  function drop(kind, id) { const was = get(kind, id); put(kind, id, null, 0); tell('list'); return was; }
  function restore(kind, id, v) { if (!v) return; put(kind, id, v, 0); tell('list'); }
  /* everything, markers included, for a sync; and the way in */
  const every = () => { purge(); return Object.fromEntries(KINDS.map(kind => [kind, Object.fromEntries(Object.keys(all[kind]).sort().map(id => [id, bare(all[kind][id])]))])); };
  function merge(o) { const n = absorb(o, 1); keep(); flush(); if (n) tell('list'); return n; }
  /* a file with everything in it, and the way back: the newer copy of each entry wins, and what was deleted since comes back.
     {n, older}: n entries taken; older of them differ from a newer one here, and are taken too when force is set */
  const dump = () => JSON.stringify({ app: 'pairing-atlas', saved: new Date().toISOString(), ...Object.fromEntries(KINDS.map(kind => [kind, Object.fromEntries(live(kind).map(({ id, ...v }) => [id, v]))])) }, null, 1);
  function load(text, force) {
    if (text.length > 3e7) throw Error('too big'); const o = JSON.parse(text); if (o?.app !== 'pairing-atlas') throw Error('not a backup'); let n = 0, older = 0;
    for (const kind of KINDS) for (const [id, raw] of rows(o[kind]).slice(0, 20000)) {
      const v = clean(kind, raw), mine = all[kind][id]; if (v.gone) continue; if (mine && !mine.gone && mine.edited >= v.edited) { const bald = x => JSON.stringify({ ...bare(x), edited: 0 }); if (bald(mine) === bald(v)) continue; older++; if (!force) continue; }
      all[kind][id] = { ...v, edited: Math.max(v.edited, mine ? mine.edited + 1 : 1), wait: 1 }; n++;
    }
    if (n) rev++; keep(); flush(); tell(n ? 'list' : 'state'); return { n, older };
  }
  /* time, never the same twice in this tab, then chance, for the other tabs and devices */
  let tick = 0; const newId = (prefix = 'r') => { tick = Math.max(Date.now(), tick + 1); return (/^[a-z][\w-]{0,20}$/.test(prefix) ? prefix : 'x') + tick.toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0'); };
  return {
    start, save, patch, batch, drop, restore, dump, load, get, live, all: every, merge, same, newId, ready, on: f => subs.push(f), isGone: (kind, id) => !!all[kind]?.[id]?.gone, get rev() { return rev; },
    get state() { return full ? 'full' : !db || !heard || trouble || stuck.size ? 'local' : timers.size || queue.size || flying.size ? 'saving' : 'saved'; },
  };
})();
