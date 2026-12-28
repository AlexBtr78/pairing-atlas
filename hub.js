/* Sync between the user's devices on the public copy of the app, through a private GitHub repository of the user's own. Free, and nobody else can read it.
   Everything is in one file, pairing-atlas.json, plus photos/<id>.jpg. Each sync reads the file, merges it (notes.js, newer wins) and writes it back only if something differs.
   The repository's name and the key stay in this browser. The key goes to api.github.com and nowhere else. */
const Hub = (() => {
  'use strict';
  const K = 'pa-hub', FILE = 'pairing-atlas.json', FORMAT = 1, API = 'https://api.github.com/repos/', TRIES = 4, subs = [], wait = ms => new Promise(ok => setTimeout(ok, ms));
  const SAY = {
    where: 'Sync through GitHub is only for the web version of the app. Inside Claude, your recipes already sync by themselves.',
    name: 'Write the repository as owner/name, for example anna/recipes.',
    key: 'That does not look like a GitHub key. Copy the whole key, without spaces.',
    refused: 'GitHub did not accept the key. It may be mistyped or expired. Make a new one and connect again.',
    missing: 'GitHub could not find that repository with this key. Check the name, and that the key was given access to it.',
    open: 'That repository is public, so anyone could read your recipes. Make it private on GitHub, then try again.',
    readonly: 'This key may not save in that repository. On GitHub, give it the permission "Contents: Read and write".',
    archived: 'That repository is archived, so nothing can be saved in it.',
    rules: 'The repository has rules that stop the app from saving there. A repository without branch rules works.',
    offline: 'No connection. Your changes are safe on this device and will sync later.',
    nonet: 'GitHub could not be reached. Check the connection and try again.',
    down: 'GitHub is not answering properly right now. The app will try again shortly.',
    busy: 'Another device was saving at the same moment. The app will try again shortly.',
    damaged: 'The file pairing-atlas.json on GitHub is damaged or was not made by this app. Nothing was changed, here or there. On GitHub, bring back an earlier version of the file or delete it, then sync again.',
    newer: 'Your synced recipes were saved by a newer version of the app. Reload this page to update it, then sync again.',
    odd: 'Something went wrong while syncing. Your recipes are safe on this device.',
  };
  /* state and message are for the user; again: try later by itself, in ms */
  class Trouble extends Error { constructor(message, more) { super(message); Object.assign(this, { state: 'error' }, more); } }
  const plain = o => !!o && typeof o === 'object' && !Array.isArray(o), usable = () => !window.claude?.use && !!window.crypto?.subtle;
  const okRepo = s => /^[\w.-]{1,100}\/[\w.-]{1,100}$/.test(s) && !/(^|\/)\.\.?(\/|$)/.test(s), okKey = s => /^[\x21-\x7e]{10,500}$/.test(s);

  /* cfg: {repo, token, at, hold}. at: last success. hold: GitHub asked us to stay away until then */
  let cfg = null, state = 'off', message = '', checked = null, checkedAt = 0, done = 0, halted = false, slow = 0;
  const set = (s, m = '') => { if (s === state && m === message) return; state = s; message = m; subs.forEach(f => { try { f(state); } catch (e) { console.error(e); } }); };
  const store = () => { try { localStorage.setItem(K, JSON.stringify(cfg)); } catch {} };
  const stored = () => { try { const o = JSON.parse(localStorage.getItem(K)); return plain(o) && okRepo(o.repo) && okKey(o.token) ? { repo: o.repo, token: o.token, at: +o.at || 0, hold: +o.hold || 0 } : null; } catch { return null; } };

  /* ---------- talking to GitHub ---------- */
  const clock = ms => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), paused = until => new Trouble(`GitHub asked for a pause. Syncing starts again by itself at ${clock(until)}.`, { again: Math.max(1000, until - Date.now()), pause: true, until });
  async function api(who, path, { method = 'GET', body, raw, time = 40000 } = {}) {
    if (Date.now() < who.hold) throw paused(who.hold);
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), time); let r, data;
    try {
      r = await fetch(API + who.repo + path, { method, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal, body: body && JSON.stringify(body),
        headers: { Authorization: 'Bearer ' + who.token, Accept: `application/vnd.github${raw ? '.raw' : ''}+json`, ...(body && { 'Content-Type': 'application/json' }) } });
      data = await r.arrayBuffer();
    } catch { throw new Trouble(SAY.offline, { state: 'offline', again: 30000, pause: true }); } finally { clearTimeout(t); }
    const { status } = r, note = status < 400 ? '' : new TextDecoder().decode(data.slice(0, 2000)), after = r.headers.get('retry-after'), left = r.headers.get('x-ratelimit-remaining');
    if (status === 429 || status === 403 && (after || left === '0' || /rate limit|abuse/i.test(note))) {
      const ms = after ? after * 1000 : left === '0' ? Math.max(r.headers.get('x-ratelimit-reset') * 1000 - Date.now(), 60000) : 60000; // at least a minute, in case this device's clock is wrong
      who.hold = Date.now() + Math.min(Math.max(ms || 60000, 1000), 36e5); if (who === cfg) store(); throw paused(who.hold);
    }
    if (status === 401) throw new Trouble(SAY.refused, { stop: true });
    if (status >= 500) throw new Trouble(SAY.down, { again: 60000 });
    if (method !== 'GET' && (status === 403 || status === 404)) throw new Trouble(/archived/i.test(note) ? SAY.archived : /rule|protected/i.test(note) ? SAY.rules : SAY.readonly, { stop: true });
    return { status, data, note };
  }
  /* the repository must exist, be private and let this key in. Asked at every start and every hour after: a repository can be made public later */
  async function check(who) {
    const r = await api(who, ''); if (r.status !== 200) throw new Trouble(SAY.missing, { stop: true });
    let o = null; try { o = JSON.parse(new TextDecoder().decode(r.data)); } catch {}
    if (!plain(o)) throw new Trouble(SAY.down, { again: 60000 });
    if (o.private !== true || o.visibility === 'public') throw new Trouble(SAY.open, { stop: true });
    if (o.archived) throw new Trouble(SAY.archived, { stop: true }); if (o.permissions?.push === false) throw new Trouble(SAY.readonly, { stop: true });
    return okRepo(o.full_name || '') ? o.full_name : who.repo;
  }
  /* What a key may do is not written anywhere, so try: a loose blob belongs to no file and GitHub clears it away. An empty repository answers 409, but only to a key that may write. */
  const probe = who => api(who, '/git/blobs', { method: 'POST', body: { content: 'pairing atlas: may this key write?', encoding: 'utf-8' } });

  /* git's own name for a file's contents. Working it out here means that text and name always belong together, at any size */
  async function shaOf(data) {
    const head = new TextEncoder().encode(`blob ${data.byteLength}\0`), all = new Uint8Array(head.length + data.byteLength); all.set(head); all.set(new Uint8Array(data), head.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const base64 = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
  const put = async (who, path, blob, sha) => api(who, path, { method: 'PUT', time: 120000, body: { message: 'Save from Pairing atlas', content: await base64(blob), ...(sha && { sha }) } });

  /* ---------- one sync ---------- */
  const kinds = () => Object.keys(Notes.all()), ours = o => plain(o) && o.app === 'pairing-atlas' && plain(o.pages) && kinds().every(k => o[k] === undefined || plain(o[k]) && Object.values(o[k]).every(plain));
  async function readFile(who) {
    const r = await api(who, '/contents/' + FILE, { raw: true }); if (r.status === 404 || r.status === 409) return { sha: null, o: null }; // no file yet, or a repository with nothing in it
    if (r.status !== 200) throw new Trouble(r.status === 403 ? SAY.readonly : SAY.down, r.status === 403 ? { stop: true } : { again: 60000 });
    let o = null; try { o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(r.data)); } catch {}
    if (plain(o) && o.app === 'pairing-atlas' && o.v > FORMAT) throw new Trouble(SAY.newer, { stop: true }); if (!ours(o)) throw new Trouble(SAY.damaged, { stop: true });
    return { o, sha: await shaOf(r.data) };
  }
  async function exchange(who) {
    if (checked !== who || Date.now() - checkedAt > 36e5) { const name = await check(who); if (who !== cfg) return; checked = who; checkedAt = Date.now(); if (name !== who.repo) { who.repo = name; store(); } }
    for (let n = 1; ; n++) {
      const far = await readFile(who); if (who !== cfg) return; done = Notes.rev; if (far.o) Notes.merge(far.o); done = Notes.rev;
      const all = Notes.all(); if (far.o ? Notes.same(far.o) : Object.values(all).every(k => !Object.keys(k).length)) break;
      const text = JSON.stringify({ app: 'pairing-atlas', v: FORMAT, saved: new Date().toISOString(), ...all }, null, 1), r = await put(who, '/contents/' + FILE, new Blob([text]), far.sha);
      if (r.status === 200 || r.status === 201) break; // 409 and 422: another device got in between, so read again
      if (n >= TRIES) throw new Trouble(/rule|protected/i.test(r.note) ? SAY.rules : SAY.busy, { again: 60000 }); await wait(250 * 2 ** n + Math.random() * 500);
    }
    if (who !== cfg) return; who.at = Date.now(); store();
    const bad = await Pics.flush(); if (bad) throw bad;
  }
  async function run() {
    const who = cfg; if (!who) return false; clearTimeout(timers.edit); clearTimeout(timers.retry);
    try { await Notes.ready; await exchange(who); if (who !== cfg) return false; slow = 0; halted = false; set('ok'); return true; } catch (e) {
      if (who !== cfg) return false; const t = e instanceof Trouble ? e : new Trouble(SAY.odd, { again: 300000 });
      halted = !!t.stop; done = -1; if (t.again) soon('retry', t.state === 'offline' || t.message === SAY.down ? Math.min(t.again * 2 ** slow++, 6e5) : t.again); set(t.state, t.message); return false;
    }
  }
  /* never two at once, in this tab or another. A call during a sync gets the next one */
  let going = null, next = null; const timers = {}, soon = (name, ms) => { clearTimeout(timers[name]); timers[name] = setTimeout(sync, ms); };
  function sync() {
    if (!cfg) return Promise.resolve(false); if (going) return next ||= going.then(() => { next = null; return sync(); });
    if (Date.now() < cfg.hold) { const t = paused(cfg.hold); set('error', t.message); soon('retry', t.again); return Promise.resolve(false); }
    set('syncing'); const all = navigator.locks ? navigator.locks.request('pa-hub', { signal: AbortSignal.timeout?.(60000) }, run).catch(run) : run();
    return going = all.then(ok => { going = null; return ok; });
  }

  /* ---------- photos ---------- */
  const photo = id => '/contents/photos/' + encodeURIComponent(id) + '.jpg';
  const retry = async f => { for (let n = 1; ; n++) { if (await f()) return; if (n >= TRIES) throw new Trouble(SAY.busy, { again: 60000 }); await wait(250 * 2 ** n + Math.random() * 500); } };
  const photosOf = who => ({
    key: 'hub:' + who.repo, soon: () => { if (!halted) soon('edit', 1500); },
    get: async id => { const r = await api(who, photo(id), { raw: true }); return r.status === 200 ? r.data : null; },
    put: (id, blob) => retry(async () => { const r = await put(who, photo(id), blob); return r.status < 300 || r.status === 422 && /sha/i.test(r.note); }), // "needs a sha": it is there already
    del: id => retry(async () => { const r = await api(who, photo(id), { raw: true }); return r.status === 404 || (await api(who, photo(id), { method: 'DELETE', body: { message: 'Delete a photo from Pairing atlas', sha: await shaOf(r.data) } })).status < 300; }),
  });

  /* ---------- what the app calls ---------- */
  const use = who => { cfg = who; halted = false; slow = 0; clearTimeout(timers.edit); clearTimeout(timers.retry); Pics.route(who && photosOf(who)); };
  /* Resolves once GitHub has accepted the repository and the key; the first sync then runs by itself. Fails with an Error whose message is meant for the user. */
  async function connect({ repo, token } = {}) {
    if (!usable()) throw Error(SAY.where);
    repo = String(repo ?? '').trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '').replace(/\/+$/, '').replace(/\.git$/i, ''); token = String(token ?? '').trim();
    if (!okRepo(repo)) throw Error(SAY.name); if (!okKey(token)) throw Error(SAY.key);
    const who = { repo, token, at: 0, hold: 0 };
    try { who.repo = await check(who); await probe(who); } catch (e) { throw Error(e.until ? `GitHub asked for a pause. Try again after ${clock(e.until)}.` : e.state === 'offline' ? SAY.nonet : e instanceof Trouble ? e.message : SAY.odd); }
    use(who); checked = who; checkedAt = Date.now(); store(); sync(); return true;
  }
  function disconnect() { use(null); checked = null; try { localStorage.removeItem(K); } catch {} set('off'); }

  Notes.on(() => { if (cfg && !halted && Notes.rev !== done) soon('edit', 4000); });
  addEventListener('online', () => sync()); addEventListener('pageshow', e => { if (e.persisted) sync(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden || cfg && !halted && Notes.rev !== done) sync(); }); // on coming back, and on leaving with something unsent
  addEventListener('storage', e => { // connected or disconnected in another tab
    if (e.key !== K || !usable()) return; const o = stored(); if (o && cfg && o.repo === cfg.repo && o.token === cfg.token) { cfg.at = Math.max(cfg.at, o.at); cfg.hold = o.hold; return; }
    use(o); checked = null; if (o) { done = -1; soon('edit', 1000); } else set('off');
  });
  if (usable()) { const o = stored(); if (o) { use(o); sync(); } }
  /* for vault.js: read something else in the same repository, once it is known to be private */
  async function read(path, o) { const who = cfg; if (!who) throw Error('Not connected.'); if (checked !== who) { who.repo = await check(who); checked = who; checkedAt = Date.now(); } return api(who, path, o); }
  return { connect, disconnect, sync, read, on: f => subs.push(f), get state() { return state; }, get message() { return message; }, get at() { return cfg?.at || 0; }, get repo() { return cfg?.repo || ''; }, get available() { return usable(); } };
})();
