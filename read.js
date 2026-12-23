/* Reading the reader's PDF: text layer, photo positions, and a local cache in this browser. */
const Src = (() => {
  'use strict';
  const VER = 3, NAME = 'pairing-atlas';
  const lib = window.pdfjsLib; let doc = null;
  if (lib) lib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';

  const idb = (mode, fn) => new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const t = r.result.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => { ok(q && q.result); r.result.close(); }; t.onerror = t.onabort = () => no(t.error); };
  });
  const get = async k => { try { return await idb('readonly', s => s.get(k)); } catch { return null; } };
  const put = async (k, v) => { try { await idb('readwrite', s => s.put(v, k)); return true; } catch { return false; } };
  const clear = async () => { try { await idb('readwrite', s => s.clear()); } catch {} };

  const openDoc = bytes => lib.getDocument({ data: bytes.slice(0), isEvalSupported: false, verbosity: 0 }).promise;
  const font = (page, id, memo) => {
    if (memo[id]) return memo[id];
    let n = ''; try { n = page.commonObjs.get(id).name || ''; } catch {}
    return memo[id] = { b: /bold/i.test(n) ? 1 : 0, i: /ital|obli/i.test(n) ? 1 : 0 };
  };
  function photos(ops) {
    const O = lib.OPS, U = lib.Util.transform, out = []; let m = [1, 0, 0, 1, 0, 0]; const st = [];
    ops.fnArray.forEach((f, k) => {
      const a = ops.argsArray[k];
      if (f === O.save) st.push(m); else if (f === O.restore) m = st.pop() || m; else if (f === O.transform) m = U(m, a);
      else if (f === O.paintImageXObject || f === O.paintInlineImageXObject || f === O.paintJpegXObject) out.push([Math.min(m[4], m[4] + m[0]), Math.min(m[5], m[5] + m[3]), Math.abs(m[0]), Math.abs(m[3])].map(v => +v.toFixed(1)));
    });
    return out;
  }
  /* every page -> {t:[text,x,y,width,size,bold,italic], g:[photo boxes]} */
  async function extract(onPage) {
    const pages = [], n = doc.numPages;
    for (let i = 1; i <= n; i++) {
      const p = await doc.getPage(i), memo = {};
      const ops = await p.getOperatorList(), tc = await p.getTextContent();
      pages.push({ t: tc.items.filter(x => x.str).map(x => { const f = font(p, x.fontName, memo), r = v => +v.toFixed(1); return [x.str, r(x.transform[4]), r(x.transform[5]), r(x.width), r(x.transform[0]), f.b, f.i]; }), g: photos(ops) });
      p.cleanup(); if (i % 8 === 0 || i === n) { onPage(i, n); await new Promise(r => setTimeout(r)); }
    }
    return pages;
  }
  function build(pages) {
    const lines = pages.flatMap((p, i) => FB.toLines(p.t.map(([s, x, y, w, z, b, it]) => ({ s, x, y, w, z, b, i: it })), i + 1));
    const K = FB.toBook(FB.toBlocks(lines)); if (!K || K.charts.length < 200) return null;
    K.pages = pages; return K;
  }
  async function load(bytes, onPage) {
    if (!lib) throw Error('The PDF reader did not load. Check the connection and reload.');
    doc = await openDoc(bytes);
    const saved = await get('text');
    let pages = saved && saved.ver === VER && saved.size === bytes.byteLength && saved.pages;
    if (!pages) pages = await extract(onPage);
    const K = build(pages); if (!K) return null;
    if (!saved || saved.pages !== pages) { await put('text', { ver: VER, size: bytes.byteLength, pages }); K.kept = await put('pdf', bytes); }
    return K;
  }
  /* paint a page, or one box of it, on a canvas */
  async function paint(canvas, no, scale, box) {
    const p = await doc.getPage(no), H = p.view[3], v = p.getViewport({ scale, offsetX: box ? -box[0] * scale : 0, offsetY: box ? -(H - box[1] - box[3]) * scale : 0 });
    canvas.width = Math.round(box ? box[2] * scale : v.width); canvas.height = Math.round(box ? box[3] * scale : v.height);
    await p.render({ canvasContext: canvas.getContext('2d'), viewport: v }).promise;
  }
  return { get, put, clear, load, paint, build, pages: () => doc.numPages };
})();
