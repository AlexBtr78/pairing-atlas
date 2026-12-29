/* Keeps the app's own files so it opens without a connection. Newest copy first, saved copy when offline.
   The PDF and the recipes are never handled here: they stay in the browser's own storage. */
const NAME = 'pairing-atlas-app';
const FILES = ['./', 'style.css', 'parser.js', 'families.js', 'kit.js', 'pantry.js', 'techs.js', 'model.js', 'read.js', 'flower.js', 'amounts.js', 'french.js', 'notes.js', 'pics.js', 'dishes.js', 'cookbook.js', 'larder.js', 'hub.js', 'vault.js', 'reader.js', 'core.js', 'find.js', 'pair.js', 'marks.js', 'know.js', 'sandbox.js', 'write.js', 'swipe.js', 'world.js', 'atlas.js', 'week.js', 'shelf.js', 'recipes.js', 'cook.js', 'keep.js', 'app.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'manifest.json', 'icons/logo.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* files of earlier versions go, fonts stay */
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), keep = new Set(FILES.map(f => new URL(f, location.href).href)); for (const r of await c.keys()) if (new URL(r.url).origin === location.origin && !keep.has(r.url.split('?')[0])) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const font = /(^|\.)(gstatic|googleapis)\.com$/.test(u.hostname); if (u.origin !== location.origin && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), had = await c.match(e.request, { ignoreSearch: !font });
    if (font && had) return had;
    /* asks the server whether each file is still the latest, so that old and new ones never mix */
    try { const r = await (font ? fetch(e.request) : fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { if (had) return had; throw x; }
  })());
});
