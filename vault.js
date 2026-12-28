/* The private half of the app: recipes, the book and lists that are kept in the cook's own private repository and never in this one.
   With the key of hub.js they are fetched once, kept in this browser, and fetched again only when they change. Without a key, one file opened by hand does the same.
   Nothing the cook wrote is touched here: that is in notes.js. */
const Vault = (() => {
  'use strict';
  const NAME = 'pairing-atlas-vault', TEXT = /^(?:recipes|data)\/[\w./-]+\.txt$/, PAGES = 'book/pages.json', PDF = 'book/The-Flavor-Bible.pdf', subs = [];
  let files = {}, at = 0, busy = null, message = '', state = 'idle', part = 0; // files: {path: {sha, text}}
  const idb = (mode, fn) => new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => { ok(q && q.result); r.result.close(); }; t.onerror = t.onabort = () => { no(t.error); r.result.close(); }; };
  });
  const tell = (s, m = '', p = 0) => { state = s; message = m; part = p; subs.forEach(f => { try { f(s); } catch (e) { console.error(e); } }); };
  const recipesOf = () => Object.keys(files).filter(p => p.startsWith('recipes/')).sort().map(p => files[p].text), use = () => Cookbook.add(recipesOf());
  const keep = () => idb('readwrite', s => s.put({ files, at }, 'all')).catch(() => {});
  const ready = idb('readonly', s => s.get('all')).then(o => { if (o?.files) { files = o.files; at = o.at || 0; use(); } }).catch(() => {});
  const text = b => new TextDecoder().decode(b);
  /* what changed in the repository since the last time. Files that are gone there go here too */
  async function pull() {
    await ready; tell('busy', 'Looking for changes'); const r = await Hub.read('/git/trees/HEAD?recursive=1'); if (r.status === 404 || r.status === 409) { tell('ok'); return 0; } if (r.status !== 200) throw Error('GitHub did not give the list of files.');
    const tree = (JSON.parse(text(r.data)).tree || []).filter(x => x.type === 'blob' && TEXT.test(x.path)), next = {}, todo = tree.filter(x => files[x.path]?.sha !== x.sha); for (const x of tree) if (files[x.path]?.sha === x.sha) next[x.path] = files[x.path];
    if (!todo.length && tree.length === Object.keys(files).length) { at = Date.now(); keep(); tell('ok'); return 0; } if (!tree.length) { tell('ok'); return 0; }
    let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { for (let x; x = todo.shift();) { const b = await Hub.read('/git/blobs/' + x.sha, { raw: true, time: 120000 }); if (b.status !== 200) throw Error('A file did not arrive.'); next[x.path] = { sha: x.sha, text: text(b.data) }; tell('busy', `Fetching your recipes, ${++n} of ${n + todo.length}`); } }));
    files = next; at = Date.now(); use(); await keep(); tell('new'); tell('ok'); return n;
  }
  /* one at a time, and never an error thrown at the caller: what went wrong is in message */
  const sync = () => busy ||= pull().catch(e => { tell('error', e.message || 'Something went wrong.'); return -1; }).finally(() => { busy = null; });
  /* the book itself, for a device that does not have it yet: {pdf, pages} */
  async function book(onPart) {
    const r = await Hub.read('/git/trees/HEAD?recursive=1'), tree = r.status === 200 ? JSON.parse(text(r.data)).tree || [] : [], pdf = tree.find(x => x.path === PDF), pages = tree.find(x => x.path === PAGES); if (!pdf) return null;
    onPart?.(.1); const p = pages && await Hub.read('/git/blobs/' + pages.sha, { raw: true, time: 300000 }); onPart?.(.4); const d = await Hub.read('/git/blobs/' + pdf.sha, { raw: true, time: 600000 }); onPart?.(1); if (d.status !== 200) return null;
    let saved = null; try { saved = p?.status === 200 ? JSON.parse(text(p.data)) : null; } catch {} return { pdf: d.data, saved };
  }
  /* the file that does the same by hand: {app, private: 1, files: {path: text}}, or a plain text file of recipes */
  async function open(s, name = '') {
    let o = null; try { o = JSON.parse(s); } catch {} const L = o?.app === 'pairing-atlas' && o.private && o.files ? Object.entries(o.files).filter(([p, t]) => TEXT.test(p) && typeof t === 'string') : Cookbook.parse(s).some(r => r.steps.length) ? [[`recipes/${name.toLowerCase().replace(/\.\w+$/, '').replace(/[^\w-]+/g, '-') || 'mine'}.txt`, s]] : [];
    if (!L.length) throw Error('There are no recipes in that file.'); await ready; const before = Cookbook.all().length; for (const [p, t] of L) files[p] = { sha: 'file', text: t }; at = Date.now(); use(); await keep(); tell('new'); tell('ok'); return Cookbook.all().length - before;
  }
  const data = p => files['data/' + p]?.text || '', clear = async () => { files = {}; at = 0; use(); await idb('readwrite', s => s.clear()).catch(() => {}); tell('new'); tell('idle'); };
  return { ready, sync, book, open, data, clear, on: f => subs.push(f), get state() { return state; }, get message() { return message; }, get at() { return at; }, get count() { return Object.keys(files).length; } };
})();
