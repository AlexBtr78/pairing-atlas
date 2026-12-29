/* Shared helpers, the page-by-page reader, the original-page viewer and the self-check. */
const U = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const rich = b => b.runs.map(r => { let t = esc(r.t); if (r.i) t = `<i>${t}</i>`; return r.b ? `<b>${t}</b>` : t; }).join('');
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pa-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('pa-' + k, JSON.stringify(v)); } catch {} } };
  const fmt = x => x.toLocaleString('en-US');
  /* the value half of "Season: autumn" */
  function tail(runs, n) { const out = []; let k = n; for (const r of runs) { if (k >= r.t.length) { k -= r.t.length; continue; } out.push({ ...r, t: r.t.slice(k) }); k = 0; } if (out[0]) { out[0].t = out[0].t.replace(/^\s*:?\s*/, ''); if (!out[0].t && out[1]) out.shift(); } return out; }
  /* the PDF runs some dishes together: start a new one at bold type that follows a closed credit */
  function dishes(runs) { const out = []; let c = null; runs.forEach((r, i) => { if (!c || r.b && !runs[i - 1].b && /\)\s*$/.test(runs[i - 1].t)) out.push(c = []); c.push(r); }); return out; }
  const figure = ([p, g], cls = '') => `<figure${cls ? ` class="${cls}"` : ''}><canvas data-ph="${p}|${g.join()}" width="${Math.round(g[2] * 2)}" height="${Math.round(g[3] * 2)}" style="width:${Math.round(g[2] * 1.25)}px" role="img" aria-label="Picture from page ${p}"></canvas></figure>`;
  const paintPhotos = async root => { for (const c of $$('canvas[data-ph]', root)) { const [p, b] = c.dataset.ph.split('|'); try { await Src.paint(c, +p, 2, b.split(',').map(Number)); c.dataset.done = 1; } catch {} } };
  let tt;
  /* link: [address, words], or [words, function] for something to undo */
  const toast = (m, link) => {
    const t = $('#toast'), act = link && typeof link[1] === 'function'; t.style.transform = t.style.opacity = t.style.transition = t.style.animation = ''; t.innerHTML = `<span>${esc(m)}</span>` + (act ? `<button>${esc(link[0])}</button>` : link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ''); t.hidden = false; if (act) $('button', t).onclick = () => { t.hidden = true; link[1](); };
    clearTimeout(tt); tt = setTimeout(() => t.hidden = true, act ? 6000 : 3200);
  };
  /* bottom sheet */
  const sheet = $('#sheet'); let onClose = null;
  function openSheet(html, bind, closed, cls = '') { onClose = null; sheet.className = cls; sheet.innerHTML = `<div class="grab"><button data-x aria-label="Close">${cls === 'type' ? 'Done' : 'Close'}</button></div><div class="sbody">${html}</div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; onClose = closed || null; bind?.(sheet); }
  /* what is left of the screen once a keyboard is up: sheets are placed inside it */
  const vv = window.visualViewport, root = document.documentElement, fit = () => { root.style.setProperty('--vh', (vv ? vv.height : innerHeight) + 'px'); root.style.setProperty('--vt', (vv ? Math.max(0, vv.offsetTop) : 0) + 'px'); }; fit(); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit); addEventListener('resize', fit);
  const types = e => e && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && !/^(file|checkbox|button|range)$/.test(e.type)); document.addEventListener('focusin', e => document.body.classList.toggle('typing', !!types(e.target))); document.addEventListener('focusout', () => setTimeout(() => { if (!types(document.activeElement)) document.body.classList.remove('typing'); }, 60));
  /* a box being typed in stays above the keyboard. Inside claude.ai the phone does not always see to it */
  const seen = () => { const a = document.activeElement; if (!types(a) || sheet.contains(a)) return; const r = a.getBoundingClientRect(), top = vv ? Math.max(0, vv.offsetTop) : 0, end = top + (vv ? vv.height : innerHeight); if (r.top > end - 90) scrollBy(0, r.top - top - 90); else if (r.bottom < top + 10) scrollBy(0, r.bottom - top - 60); };
  let seeT; const seeSoon = () => { clearTimeout(seeT); seeT = setTimeout(seen, 120); }; vv?.addEventListener('resize', seeSoon); document.addEventListener('focusin', seeSoon);
  const closeSheet = () => { if (sheet.open) sheet.close(); };
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-x]') || e.target.closest('a[href^="#"]')) closeSheet(); });
  sheet.addEventListener('close', () => { const f = onClose; onClose = null; f?.(); });
  return { $, $$, esc, rich, store, fmt, tail, dishes, figure, paintPhotos, toast, openSheet, closeSheet };
})();

const Reader = (() => {
  'use strict';
  const { $, $$, esc, rich, store, fmt, figure, paintPhotos, openSheet } = U, STEP = 8; let toc = null, eye = null;
  const slug = id => M().ofChartSlug[id], M = () => window.BOOK;
  function pageHTML(n, hl) {
    const K = M().K, L = K.blocks.filter(b => b.p === n), G = K.pages[n - 1].g.filter(g => g[2] > 20).map(g => [n, g]).sort((a, b) => b[1][1] - a[1][1]); let h = '', cells = [];
    const flush = () => { if (cells.length) h += table(cells); cells = []; };
    for (const b of L) {
      if (b.k !== 'cell' && !(cells.length && b.k === 'head' && b.x > 74.3)) flush();
      while (G.length && G[0][1][1] + G[0][1][3] / 2 > b.y) { flush(); h += figure(G.shift()); }
      if (b.k === 'cell' || cells.length) { cells.push(b); continue; }
      const at = ` id="b-${b.id}"${b.id === hl ? ' class="hl"' : ''}`, t = rich(b);
      h += b.k === 'title' ? `<h1${at}>${t}</h1>` : b.role === 'chart' ? `<h2${at}><a href="#${slug(b.chart)}">${t}</a></h2>` : b.k === 'head' ? `<h3${at}>${t}</h3>` : b.k === 'item' ? `<p class="item"><span${at}>${t}</span></p>` : b.k === 'by' ? `<p class="by"><span${at}>${t}</span></p>` : `<p><span${at}>${t}</span></p>`;
    }
    flush(); G.forEach(g => h += figure(g));
    return `<div class="pg"><span>Page ${n}</span><button class="lnk" data-page="${n}">See the original</button></div>${h}`;
  }
  /* a printed table: cells share a row until the gap says a new row starts */
  function table(cells) {
    const xs = [], rows = [], P = cells.flatMap(b => (b.rawRuns || [{ x: b.x, runs: b.runs }]).map(r => ({ x: r.x, y: b.y, runs: r.runs }))).sort((a, b) => b.y - a.y || a.x - b.x);
    for (const c of P) { if (!xs.some(x => Math.abs(x - c.x) < 14)) xs.push(c.x); const l = rows[rows.length - 1]; if (l && l.y - c.y < 20.5) { l.c.push(c); l.y = c.y; } else rows.push({ y: c.y, c: [c] }); }
    xs.sort((a, b) => a - b); const col = c => xs.findIndex(x => Math.abs(x - c.x) < 14);
    return `<div class="scroll"><table><tbody>${rows.map(r => `<tr>${xs.map((_, i) => `<td>${r.c.filter(c => col(c) === i).map(c => rich({ runs: c.runs })).join('<br>')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function contents() {
    const K = M().K, C = K.charts; if (toc) return toc; const f = K.blocks[K.start].p;
    toc = K.blocks.filter(b => (b.k === 'title' || b.k === 'head' && !/^(Dishes)$/.test(b.text.trim()) && b.x < 74 || b.k === 'head' && b.x > 150 && b.p > 900) && (b.p < f || b.role === 'side' || b.id >= K.end) && b.text.trim().length > 3).map(b => [b.p, b.text.trim()]);
    const at = toc.findIndex(t => t[0] >= f), ab = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => [C.find(c => c.name[0] === l)?.p, 'Charts: ' + l]).filter(x => x[0]);
    return toc = [...toc.slice(0, at), ...[...toc.slice(at), ...ab].sort((x, y) => x[0] - y[0])];
  }
  function book(root, n, hl) {
    const K = M().K, N = K.pages.length; n = Math.max(1, Math.min(N, n)); const a = Math.floor((n - 1) / STEP) * STEP + 1, z = Math.min(N, a + STEP - 1), T = contents(); store.set('page', n);
    let ci = -1; T.forEach((t, i) => { if (t[0] <= n) ci = i; }); const links = T.map(([p, t], i) => `<a href="#p-${p}"${i === ci ? ' aria-current="true"' : ''}>${esc(t)}</a>`).join('');
    const nav = `<div class="pn"><button data-go="${a - 1}"${a === 1 ? ' disabled' : ''} aria-label="Earlier pages">←</button><label><span class="pgw">Page </span><input class="goto" type="number" inputmode="numeric" min="1" max="${N}" value="${n}" aria-label="Page number"><span class="pgw"> of ${N}</span></label><button data-go="${z + 1}"${z === N ? ' disabled' : ''} aria-label="Later pages">→</button></div>`;
    let html = ''; for (let p = a; p <= z; p++) html += pageHTML(p, hl);
    root.innerHTML = `<div class="screen read"><div class="rbar"><button class="round" data-back aria-label="Back"><svg viewBox="0 0 24 24" class="ico"><path d="M15 5l-7 7 7 7"/></svg></button><button id="tocb">Contents</button><span class="grow"></span>${nav}</div><div class="rcols"><nav id="toc" aria-label="Contents">${links}</nav><article id="leaf">${html}${nav}<p class="fine"><a href="#check">Check these pages against the PDF</a></p></article></div></div>`;
    $$('[data-go]', root).forEach(b => b.onclick = () => go('p-' + b.dataset.go, 1));
    $$('.goto', root).forEach(i => i.onchange = () => go('p-' + (parseInt(i.value) || 1), 1));
    $('#tocb').onclick = () => openSheet(`<h2>Contents</h2><nav class="tocs">${links}</nav>`, s => { $('[aria-current]', s)?.scrollIntoView({ block: 'center' }); s.onclick = e => { const a = e.target.closest('.tocs a'); if (a) { e.preventDefault(); go(a.hash.slice(1), 1); } }; }, () => { $('#sheet').onclick = null; });
    const t = $('#toc'), c = $('[aria-current]', t); if (c) t.scrollTop = c.offsetTop - t.offsetTop - 120;
    /* the page on show is the one the book opens at next time */
    eye?.disconnect(); eye = new IntersectionObserver(E => { for (const x of E) if (x.isIntersecting && x.target.isConnected) { store.set('page', +x.target.dataset.p); $$('.goto', root).forEach(i => { if (i !== document.activeElement) i.value = x.target.dataset.p; }); } }, { rootMargin: '-15% 0px -70% 0px' }); $$('.pg', root).forEach((x, i) => { x.dataset.p = a + i; eye.observe(x); });
    const to = hl != null ? document.getElementById('b-' + hl) : $$('.pg', root)[n - a]; if (n !== a || hl != null) to?.scrollIntoView({ block: hl != null ? 'center' : 'start' }); else scrollTo(0, 0);
    paintPhotos(root);
  }
  /* recomputed from the open PDF each time */
  function check(root) {
    const K = M().K, C = K.charts, sq = s => s.replace(/\s/g, ''), src = sq(K.pages.map(p => p.t.map(t => t[0]).join('')).join('')), mod = sq(K.blocks.map(b => b.text).join(''));
    const n = f => C.reduce((a, c) => a + c[f].length, 0), ph = K.pages.reduce((a, p) => a + p.g.length, 0), same = src === mod;
    const used = new Set(); C.forEach(c => { for (const f of ['pairs', 'aff', 'avoid', 'notes', 'prose', 'dishes', 'sides']) c[f].forEach(i => used.add(i)); c.fields.forEach(f => used.add(f.b)); }); const loose = K.blocks.slice(K.start, K.end).filter(b => !used.has(b.id) && !['chart', 'label', 'dishhead'].includes(b.role));
    const twice = C.filter((c, i) => C.some((d, j) => j < i && d.name === c.name)), F = fmt, onPage = C.reduce((a, c) => { const e = M().ofChart[c.id]; return a + (e ? c.pairs.filter(i => e.words.some(w => w.lines.includes(i))).length : 0); }, 0);
    root.innerHTML = `<div class="screen"><header class="top"><button class="round" data-back aria-label="Back"><svg viewBox="0 0 24 24" class="ico"><path d="M14 5l-7 7 7 7"/></svg></button></header><h1>${same && !loose.length && onPage === n('pairs') ? 'Every character of the PDF is here' : 'Some of the PDF is missing'}</h1><p>The app just compared what it shows with the text inside your file, character by character and in order.</p>
    <div class="big">${[[src.length, 'characters in the PDF'], [mod.length, 'characters shown, ' + (same ? 'identical' : 'different')], [K.pages.length, 'pages'], [C.length, 'charts'], [n('pairs'), 'pairing lines'], [onPage, 'of them on the page of an ingredient'], [n('aff'), 'flavor affinities'], [n('avoid'), 'lines to avoid'], [n('dishes'), 'dish paragraphs'], [ph, 'pictures']].map(x => `<div><b>${F(x[0])}</b>${x[1]}</div>`).join('')}</div>
    <h2>What the app adds</h2><ul><li>The families, such as Herbs or Condiments, are the app’s own sorting. The PDF does not sort its pairings.</li><li>Short names stand for printed lines. Tap a name to read the line itself.</li><li>One to four bars stand for the four ways the book prints a match: plain, bold, bold capitals, and bold capitals with a star.</li><li>Names are linked automatically, such as “prunes” to dried plums. The printed line is always shown.</li><li>In the mix, a pairing counts if either ingredient’s chart lists it. Tap it to see which.</li><li>What is under Recipes does not come from the book. Each recipe says where it is from.</li><li>“Avoid” appears only where the PDF says so. Everything else is “not listed”, which does not mean bad.</li></ul>
    <h2>Quirks of this PDF, kept as they are</h2><ul>${twice.length ? `<li>Printed twice, shown together here: ${twice.map(c => `<a href="#${slug(c.id)}">${esc(c.name)}</a>`).join(', ')}.</li>` : ''}${K.odd.map(o => `<li>Page ${o[0]}: “${esc(o[2])}” stands alone among the affinities, without its plus sign.</li>`).join('')}<li>In the table on page 61 the headings Light, Medium and Heavy sit one column to the left of the foods they describe.</li><li>A few words run together where the PDF lost a space.</li></ul>
    <p class="gap"><button id="forget">Remove the PDF from this device</button></p><p class="fine">Your recipes and notes stay.</p></div>`;
    $('#forget').onclick = async () => { await Src.clear(); location.hash = ''; location.reload(); };
  }
  /* original page */
  let pn = 1;
  async function showPage(n) { const K = M().K; pn = Math.max(1, Math.min(K.pages.length, n)); $('#pno').textContent = `Page ${pn} of ${K.pages.length}`; if (!$('#page').open) $('#page').showModal(); const c = document.createElement('canvas'), m = pn; try { await Src.paint(c, m, 2); } catch { return; } if (m === pn) { c.id = 'pcanvas'; $('#pcanvas').replaceWith(c); $('#pwrap').scrollTop = 0; } }
  $('#pprev').onclick = () => showPage(pn - 1); $('#pnext').onclick = () => showPage(pn + 1); $('#pclose').onclick = () => $('#page').close();
  document.addEventListener('click', e => { const p = e.target.closest('[data-page]'); if (p) showPage(+p.dataset.page); });
  return { book, check, showPage };
})();
