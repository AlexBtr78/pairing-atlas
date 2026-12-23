/* Photos of dishes. Each one is made small, stripped of where and when it was taken, and kept in this browser's own database.
   Then it goes to the sync that is on: the artifact's asset store inside claude.ai, or the user's repository (hub.js).
   A photo that could not be sent stays here and is tried again at the next start. */
const Pics = (() => {
  'use strict';
  const MAX = 1280, urls = new Map(); let route = null;
  const idb = (mode, fn) => new Promise((ok, no) => {
    const r = indexedDB.open('pairing-atlas-pics', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pics'); r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('pics', mode), q = fn(t.objectStore('pics')); t.oncomplete = () => { ok(q && q.result); r.result.close(); }; t.onerror = t.onabort = () => { no(t.error); r.result.close(); }; };
  });
  /* id -> {bytes, sent}: sent names the sync that has it. A photo still to be deleted there is {bin, asset, sent} */
  const read = id => idb('readonly', s => s.get(id)).catch(() => null), write = (id, v) => idb('readwrite', s => s.put(v, id)).then(() => true, () => false), wipe = id => idb('readwrite', s => s.delete(id)).catch(() => {}), keys = () => idb('readonly', s => s.getAllKeys()).catch(() => []);
  const one = (name, f) => navigator.locks ? navigator.locks.request(name, { signal: AbortSignal.timeout?.(60000) }, f).catch(f) : f(); // one tab at a time, unless the other one hangs; f never fails
  const blobOf = bytes => new Blob([bytes], { type: 'image/jpeg' }), isJpeg = bytes => { const b = new Uint8Array(bytes, 0, Math.min(3, bytes.byteLength)); return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff; };
  const forget = id => { urls.get(id)?.then(u => u && u.startsWith('blob:') && URL.revokeObjectURL(u)); urls.delete(id); };

  /* any picture the browser can open -> an upright JPEG of at most 1280 px. Drawing it again leaves the camera's data behind. */
  async function shrink(file) {
    const src = URL.createObjectURL(file);
    try {
      let im = new Image();
      try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = src; }); } catch { im = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
      const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) throw 0; const k = Math.min(1, MAX / Math.max(w, h));
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); im.close?.();
      const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .82)); c.width = c.height = 0; if (!b) throw 0; return b;
    } catch { throw Error('This file could not be opened as a photo.'); } finally { URL.revokeObjectURL(src); }
  }
  async function add(file) {
    const b = await shrink(file), id = Notes.newId('p');
    if (!await write(id, { bytes: await b.arrayBuffer(), sent: '' })) throw Error('There is no room left on this device for another photo.');
    urls.set(id, Promise.resolve(URL.createObjectURL(b))); hand(); return id;
  }
  /* an address for <img>, or null when the photo is neither here nor, for now, within reach */
  function url(id) {
    if (typeof id !== 'string' || !id) return Promise.resolve(null);
    if (!urls.has(id)) { const p = find(id).catch(() => null); urls.set(id, p); p.then(u => { if (!u && urls.get(id) === p) urls.delete(id); }); }
    return urls.get(id);
  }
  async function find(id) {
    if (Notes.isGone('pics', id)) return null;
    const have = await read(id); if (have?.bytes) return URL.createObjectURL(blobOf(have.bytes)); if (have?.bin) return null;
    const asset = Notes.get('pics', id)?.asset; let bytes = null;
    if (asset && window.claude?.use) { let r; try { r = await fetch('/_blob/' + asset); } catch { return '/_blob/' + asset; } if (r.ok) bytes = await r.arrayBuffer(); } // if the page may not fetch it, <img> still can
    else if (route) bytes = await route.get(id);
    if (!bytes || !isJpeg(bytes)) return null;
    write(id, { bytes, sent: route?.key || 'claude' }); return URL.createObjectURL(blobOf(bytes));
  }
  async function drop(id) {
    forget(id); const have = await read(id), asset = Notes.get('pics', id)?.asset || ''; Notes.drop('pics', id); // the marker tells the other devices
    if (asset || have?.sent || route && !have) { await write(id, { bin: 1, asset, sent: have?.sent || route?.key || 'claude' }); hand(); } else await wipe(id);
  }
  const count = async () => { let n = 0; await idb('readonly', s => { s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { if (c.value.bytes) n++; c.continue(); } }; }).catch(() => {}); return n; };

  /* ---------- sending ---------- */
  /* a route is {key, put(id, blob), get(id) -> bytes, del(id, asset), soon()}. hub.js sets its own; soon() lets it choose the moment */
  const hand = () => { if (route?.soon) route.soon(); else flush(); };
  /* send and delete what is waiting. Gives back what went wrong, if anything */
  const flush = () => one('pa-pics', async () => {
    const to = route, bad = []; if (!to) return null;
    for (const id of await keys()) try {
      if (route !== to) return null; const p = await read(id); if (!p) continue;
      if (p.bin) { if (p.sent === to.key) { await to.del(id, p.asset); await wipe(id); } continue; }
      if (Notes.isGone('pics', id)) { forget(id); await wipe(id); continue; } // deleted on another device
      if (p.sent === to.key) continue;
      await to.put(id, blobOf(p.bytes)); const now = await read(id);
      if (now?.bytes) await write(id, { ...now, sent: to.key }); else if (now?.bin) await write(id, { ...now, sent: to.key, asset: Notes.get('pics', id)?.asset || now.asset }); else await to.del(id, '');
    } catch (e) { bad.push(e); if (bad.length > 2 || e?.pause) break; } // one bad photo does not hold up the others
    return bad[0] || null;
  });
  const setRoute = r => { route = r; };

  let sweepT; const sweep = () => { clearTimeout(sweepT); sweepT = setTimeout(async () => { for (const id of await keys()) if (Notes.isGone('pics', id) && !(await read(id))?.bin) { forget(id); await wipe(id); } }, 1500); };
  Notes.on(why => { if (why === 'list') sweep(); });

  /* inside claude.ai: the artifact's own asset store. The id it gives is kept with the notes, never the picture itself */
  async function claudeRoute() {
    let assets = null; try { assets = await window.claude?.use?.('assets'); } catch {} if (!assets) return;
    setRoute({ key: 'claude', get: async () => null, del: async (id, asset) => { if (asset) await assets.delete(asset); },
      put: async (id, blob) => {
        const up = () => assets.upload(blob), a = await up().catch(async e => { if (e?.code !== 'store_unavailable') throw e; await new Promise(ok => setTimeout(ok, 1500)); return up(); });
        if (Notes.isGone('pics', id)) await assets.delete(a.id); else Notes.save('pics', id, { asset: a.id }); // dropped while it was on its way
      } });
    await Notes.ready; flush();
  }
  claudeRoute();
  return { add, url, drop, count, flush, route: setRoute };
})();
