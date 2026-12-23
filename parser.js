/* Turns the text layer of the reader's own PDF into a book model.
   Nothing from the book is stored here: only layout rules. Works in browser and Node. */
(function (root) {
'use strict';
const RIGHT = 540;                       // right edge of the text block, in points
const near = (a, b, d) => Math.abs(a - b) <= d;

/* pdf.js items -> printed lines. item: {s,x,y,w,z,b,i} */
function toLines(items, page) {
  const out = []; let L = null;
  for (const it of items) {
    if (!it.s) continue;
    const blank = !it.s.trim();
    if (blank && !L) continue;
    const cls = it.z > 19 ? 3 : it.z > 15.5 ? 2 : it.z < 12 ? 0 : 1;
    const same = L && near(L.y, it.y, 3.2) && it.x >= L.end - 4 && (blank || cls === L.cls || L.table && cls > 0);
    if (!same) {
      if (blank) continue;
      L = { p: page, x: it.x, y: it.y, end: it.x, z: it.z, runs: [], cells: [], cls, table: it.z > 15.5 && it.z < 19 && (near(it.x, 74.2, .6) || !!L && L.table && !it.b && it.x > 100),
            inline: !!L && near(L.y, it.y, 3.2) && it.x >= L.end - 4 };
      out.push(L);
    }
    const gap = it.x - L.end;
    if (!blank && L.runs.length && gap > (L.table ? 1 : 14)) L.cells.push(L.runs.length);
    L.runs.push({ t: it.s, b: it.b, i: it.i, z: it.z, x: it.x });
    if (!blank) { L.end = it.x + it.w; L.last = it; }
  }
  return out;
}
/* body text is justified: a line that really runs on reaches the right edge exactly */
const full = l => l.end > RIGHT - 2;
const textOf = runs => runs.map(r => r.t).join('');

/* A line continues the one before it when its first word could not have fitted there. */
function wraps(prev, next) {
  const pt = textOf(prev.runs).trimEnd();
  const nt = textOf(next.runs).trimStart();
  const m = nt.match(/^\S*?[^\s-]-(?=\S)|^\S+/); if (!m) return false;
  const full = nt.trimEnd().length || 1;
  const word = m[0].length * ((next.end - next.x) / full);
  const space = /-$/.test(pt) ? 0 : 3.6;
  return prev.end + space + word > RIGHT - 1.5;
}
function mergeRuns(runs) {
  const out = [];
  for (const r of runs) {
    const l = out[out.length - 1];
    if (l && l.b === r.b && l.i === r.i) l.t += r.t; else out.push({ t: r.t, b: r.b, i: r.i });
  }
  return out;
}
function joinInto(block, line) {
  const pt = textOf(block.runs);
  if (!/[-—]$/.test(pt) || / [-—]$/.test(pt)) if (!/\s$/.test(pt)) block.runs.push({ t: ' ', b: line.runs[0].b, i: line.runs[0].i });
  for (const r of line.runs) block.runs.push(r);
  block.lastLine = line; block.pEnd = line.p;
}

const columns = l => [0, ...l.cells].map((c, i, a) => ({ x: l.runs[c].x, runs: l.runs.slice(c, a[i + 1] ?? l.runs.length) }));
/* printed lines -> blocks (heading | item | quote byline | paragraph | table row) */
function toBlocks(lines) {
  const B = []; let cur = null, prev = null;
  const kindOf = l => {
    const z = l.runs.find(r => r.t.trim()).z;
    if (z > 19) return 'title';
    if (l.table) return 'cell';
    if (z > 15.5) return 'head';
    if (z < 12) return 'by';
    if (near(l.x, 100.8, .6) || near(l.x, 108, .6)) return 'item';
    return 'para';
  };
  for (const l of lines) {
    const k = kindOf(l), sameP = prev && prev.p === l.p, gap = sameP ? prev.y - l.y : 0;
    let join = false;
    if (cur && cur.k === k && k !== 'cell') {
      if (k === 'head' || k === 'title') join = (!sameP || gap < 21) && (wraps(prev, l) || open(cur) || /—\s*$/.test(textOf(cur.runs)) || /^\s*[=—]/.test(textOf(l.runs)));
      else if (k === 'item') join = !restarts(cur, l) && ((!sameP || gap < 18) && (full(prev) && wraps(prev, l) || /[,;]\s*$/.test(textOf(cur.runs))) || near(l.x, 108, .6));
      else join = (!sameP || gap < (full(prev) ? 20.5 : 18)) && !/^\s*[•]/.test(textOf(l.runs)) &&
        (!near(l.x, 86.4, .6) && full(prev) && wraps(prev, l) || k === 'para' && /^\s*—/.test(textOf(l.runs)) && prev.runs[prev.runs.length - 1].b || k === 'para' && /^\p{Ll}/u.test(textOf(l.runs).trim()) && !/[.!?:”]\s*$/.test(textOf(cur.runs)));
    }
    if (join) joinInto(cur, l);
    else { cur = { k, rawRuns: l.cells.length ? columns(l) : null, p: l.p, pEnd: l.p, x: l.x, y: l.y, runs: l.runs.slice(), lastLine: l, gap: sameP ? gap : 0, top: !sameP }; B.push(cur); }
    prev = l;
  }
  return B;
  /* a full line can end an affinity: the next one is new when it opens on the same ingredient */
  function restarts(b, l) { const t = textOf(b.runs), m = /^\s*([^+]+?) \+ /.exec(t); return !!m && !/\+\s*$/.test(t) && textOf(l.runs).trimStart().startsWith(m[1] + ' + '); }
  function open(b) { const t = textOf(b.runs); return (t.split('(').length > t.split(')').length); }
}

/* ---------- meaning: strength of a printed style ---------- */
const NOTCAPS = new Set(['ESP', 'PX', 'BBQ', 'VSOP', 'AOC', 'USA', 'XO']);
/* one strength per character: 1 plain, 2 bold, 3 BOLD CAPS, 4 *BOLD CAPS */
function strengths(runs) {
  const text = textOf(runs), bold = new Uint8Array(text.length); let i = 0;
  for (const r of runs) { bold.fill(r.b ? 1 : 0, i, i + r.t.length); i += r.t.length; }
  const lv = new Uint8Array(text.length).fill(1);
  const re = /[\p{L}’'.]+/gu; let m;
  while ((m = re.exec(text))) {
    const w = m[0].replace(/[’'.]/g, ''); if (!w) continue;
    const at = m.index, isB = bold[at + m[0].search(/\p{L}/u)];
    const up = w.replace(/î|é/g, 'E');                       // the edition prints IBéRICO, FRAîCHE
    let l = isB ? 2 : 1;
    if (isB && up.length > 2 && up === up.toUpperCase() && !NOTCAPS.has(w)) l = 3;
    if (l === 3 && text[at - 1] === '*') l = 4;
    lv.fill(l, at, at + m[0].length);
  }
  if (/^\s*\*/.test(text)) for (let k = 0; k < lv.length; k++) if (lv[k] === 3) lv[k] = 4;
  return { text, lv };
}
const levelAt = (S, from, to) => { let best = 0; for (let k = from; k < to; k++) if (/\p{L}/u.test(S.text[k])) { best = Math.max(best, S.lv[k]); } return best || 1; };

/* ---------- names, so a printed line can be linked to its own chart ---------- */
const sing = w => w.length < 4 || /(ss|us|is|as)$/.test(w) ? w : /ies$/.test(w) && w.length > 5 ? w.slice(0, -3) + 'y' :
  /(oes|ches|shes|xes|sses)$/.test(w) ? w.slice(0, -2) : /s$/.test(w) ? w.slice(0, -1) : w;
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[*“”"]/g, '').replace(/[’']/g, '’')
  .replace(/^\s*(esp\.|e\.g\.,?|i\.e\.,?|and\/or|and|or|both|other|assorted)\s+/g, '').replace(/[^\p{L}\p{N}’&\- ]/gu, ' ')
  .trim().split(/\s+/).map(sing).join(' ');

/* pieces of a pairing line: the head word, and each variety after a colon */
function pieces(S) {
  const t = S.text, out = []; let depth = 0, colon = -1, headEnd = -1;
  for (let k = 0; k < t.length; k++) {
    const c = t[k]; if (c === '(') { if (headEnd < 0) headEnd = k; depth++; } else if (c === ')') depth--;
    if (depth) continue;
    if (c === ':' && colon < 0 && (headEnd < 0 || headEnd > 0 && t[headEnd] === '(')) { colon = k; if (headEnd < 0) headEnd = k; break; }
    if ((c === ',' || c === ';' || t.startsWith(' — ', k)) && headEnd < 0) headEnd = k;
  }
  if (headEnd < 0) headEnd = t.length;
  const head = t.slice(0, headEnd).trim(), add = (label, a, b, keys) => out.push({ label: label.trim(), lvl: levelAt(S, a, b), keys: [...new Set(keys.map(norm).filter(Boolean))] });
  if (!head) return out;
  add(head, 0, headEnd, [head]);
  if (/ (and|or|\/|and\/or) /i.test(head)) { let p = 0; for (const part of head.split(/( and\/or | and | or | \/ )/i)) { if (!/^ (and\/or|and|or|\/) $/i.test(part)) add(part, p, p + part.length, [part]); p += part.length; } }
  if (colon >= 0) {
    let a = colon + 1; depth = 0;
    for (let k = a; k <= t.length; k++) {
      const c = t[k]; if (c === '(') depth++; else if (c === ')') depth--;
      if (k === t.length || (!depth && (c === ',' || c === ';' || c === ':'))) {
        const v = t.slice(a, k).replace(/\([^)]*\)?/g, ' ').replace(/^\s*(esp\.|and\/or|and|or|e\.g\.,?)\s+/i, '').trim();
        if (v && v.length < 40 && !/^with /.test(v)) add(v + ' ' + head, a, k, [v + ' ' + head, head + ' ' + v]);
        a = k + 1;
      }
    }
  } else {
    const q = t.slice(headEnd).match(/^, (?:esp\. )?(?!with )([\p{L}\- ]+)$/u);
    if (q) add(q[1] + ' ' + head, 0, headEnd, [q[1] + ' ' + head, head + ' ' + q[1]]);
  }
  return out;
}

/* ---------- blocks -> book ---------- */
const FIELD = /^(Season|Taste|Function|Weight|Volume|Techniques(?:\/Tips)?|Tips?|Botanical relatives?|Weather|Character)\s*:/;
function toBook(blocks) {
  /* "X (See Y) Z": two headings run together by the edition */
  const B = [];
  const queue = blocks.slice();
  while (queue.length) {
    const b = queue.shift(); b.text = textOf(b.runs);
    if (b.k === 'head') {
      const m = /\)\s+(?=\p{Lu}{4,})/u.exec(b.text);
      const f = / (?=(Season|Taste|Weight|Volume): )/.exec(b.text);
      const cut = m ? m.index + m[0].length : f ? f.index + 1 : 0;
      if (cut) {
        const [x, y] = splitRuns(b.runs, cut);
        B.push({ ...b, runs: x, text: textOf(x) });
        queue.unshift({ ...b, runs: y, k: f && !m ? 'item' : 'head' }); continue;
      }
    }
    B.push(b);
  }
  /* a chart title set in body-size type: all caps, bold, carrying its own "(See also …)" */
  for (const b of B) if (b.k === 'item' && /^\p{Lu}[\p{Lu} ]+\(See also /u.test(b.text)) b.k = 'head';
  B.forEach((b, i) => { if (b.k === 'para' && /^\p{Lu}{6,}\s*$/u.test(b.text) && B[i + 1] && B[i + 1].k === 'item' && FIELD.test(B[i + 1].text)) b.k = 'head'; });
  B.forEach((b, i) => { b.id = i; b.runs = mergeRuns(b.runs); b.text = textOf(b.runs); });
  const isCaps = t => /^[^\p{Ll}]*($|\(| \()/u.test(t.replace(/[éî]/g, 'E').replace(/^MâCHE/, 'MACHE'));
  let start = B.findIndex((b, i) => b.k === 'head' && isCaps(b.text) && b.p > 40 && B[i + 1] && B[i + 1].k === 'item' && B[i + 2].k === 'item' && B[i + 3].k === 'item');
  let end = B.findIndex((b, i) => i > start && b.k === 'head' && /^ACKNOWLEDG/.test(b.text));
  if (start < 0) return null; if (end < 0) end = B.length;

  const charts = []; let e = null, mode = '', odd = [];
  for (let i = start; i < end; i++) {
    const b = B[i], t = b.text.trim();
    if (b.k === 'head' && isCaps(t)) {
      const name = t.replace(/\s*\((?![\p{Lu} ]+\)).*$/su, ''), note = t.slice(name.length).trim();
      e = { id: charts.length, name, note, p: b.p, from: i, to: i, fields: [], notes: [], pairs: [], aff: [], avoid: [], prose: [], dishes: [], sides: [] };
      charts.push(e); mode = 'meta'; b.role = 'chart'; b.chart = e.id; continue;
    }
    b.chart = e.id; e.to = i;
    if (b.k === 'head') { if (/^Dishes$/.test(t)) { mode = 'dishes'; b.role = 'dishhead'; } else { e.sides.push(i); mode = 'side'; b.role = 'side'; } continue; }
    if (b.k !== 'item') {
      if (mode === 'dishes' && b.k === 'para') { b.role = 'dish'; e.dishes.push(i); } else { b.role = b.k === 'by' ? 'by' : 'prose'; e.prose.push(i); }
      continue;
    }
    if (mode === 'side' || mode === 'dishes') mode = b.x > 100 ? 'pairs' : mode;
    if (/^Flavor Affinities$/i.test(t)) { mode = 'aff'; b.role = 'label'; continue; }
    if (/^\p{Lu}\p{Ll}+ Flavors$/u.test(t)) { mode = 'pairs'; b.role = 'label'; continue; }
    if (/^AVOID$/.test(t)) { mode = 'avoid'; b.role = 'label'; continue; }
    const f = b.runs[0].b && FIELD.exec(t);
    if (f) { b.role = 'field'; e.fields.push({ k: f[1], v: t.slice(f[0].length).trim(), b: i }); if (mode !== 'meta') odd.push([b.p, 'field late', t]); continue; }
    if (mode === 'avoid') { b.role = 'avoid'; e.avoid.push(i); continue; }
    if (/ \+ |^\+ | \+$/.test(t)) { if (mode !== 'aff') odd.push([b.p, 'plus outside affinities', t]); mode = 'aff'; b.role = 'aff'; e.aff.push(i); continue; }
    const words = t.split(/\s+/).length;
    if (/[.!?]["”)]*$/.test(t) && !/(etc|esp)\.\)?$/.test(t) && (words > 5 || /^\p{Lu}/u.test(t)) && !/\([^)]*\.\)$/.test(t) || /^(•|NOTE:|\d\.)/.test(t)) { b.role = 'note'; e.notes.push(i); continue; }
    if (mode === 'aff') odd.push([b.p, 'no plus in affinities', t]);
    if (mode === 'meta') mode = 'pairs';
    b.role = 'pair'; e.pairs.push(i);
  }
  /* strengths + links */
  const key = new Map(), put = (k, id) => { k = norm(k); if (k && !key.has(k)) key.set(k, id); };
  const real = charts.filter(c => c.to > c.from), base = c => c.name.replace(/\s*—\s*IN GENERAL$/i, '');
  for (const pass of [0, 1, 2]) for (const c of real) {
    const n = base(c), sw = n.split(/\s*(?:,|—|:)\s*/).filter(Boolean);
    if (pass === 0) { if (/IN GENERAL$/i.test(c.name) || sw.length === 1) put(n, c.id); }
    else if (pass === 1) { put(n, c.id); if (sw.length > 1) { put(sw.slice(1).reverse().join(' ') + ' ' + sw[0], c.id); put(sw.join(' '), c.id); } }
    else { if (sw[1] && / OR /.test(sw[1])) sw[1].split(' OR ').forEach(x => { put(x + ' ' + sw[0], c.id); put(sw[0] + ' ' + x, c.id); });
      if (sw.length === 1 && /( AND |\/ )/.test(n)) put(n.split(/(?: AND | ?\/ )/)[0], c.id); if (/\(/.test(n)) put(n.replace(/\s*\(.*/, ''), c.id); const a = /^\(aka ([^;)]+)/i.exec(c.note); if (a) a[1].split(/,| or /).forEach(x => put(x, c.id)); }
  }
  for (const c of charts) {                                               // "X (See Y)", "X (See also Y)"
    c.ref = c.to === c.from; c.targets = [];
    const m = /\bsee (?:also )?([^)]*)/i.exec(c.note); if (!m) continue;
    const full = m[1].replace(/\s*—\s*in general/ig, ''), tail = /cuisines?\s*$/i.test(full) ? ' cuisine' : '';
    const own = c.name.split(/\s*(?:,|—|:)\s*/);
    const find = x => { x = x.replace(/^\s*(and|or|etc\.?)\s+/i, '').replace(/\[[^\]]*\]/g, ''); const sw = x.split(/\s*(?:,|—|:)\s*/).filter(Boolean); if (!sw.length) return null;
      return key.get(norm(x)) ?? key.get(norm(sw.join(' '))) ?? (sw.length > 1 ? key.get(norm(sw.slice(1).reverse().join(' ') + ' ' + sw[0])) : null) ?? (tail ? key.get(norm(x) + ' cuisine') : null)
        ?? (own[1] && sw.length === 1 ? key.get(norm(x + ' ' + own[0])) ?? key.get(norm(own[1] + ' ' + x)) : null) ?? null; };
    const take = id => { if (id != null && id !== c.id && !c.targets.includes(id)) c.targets.push(id); return id != null; };
    const starts = x => { const u = x.trim().toUpperCase(); if (!/^\S+, \S+$/.test(u)) return false; const r = real.filter(d => d.name.startsWith(u)); r.forEach(d => take(d.id)); return r.length > 0; };
    const fam = /^(\p{L}+): (.+, .+)$/u.exec(full);
    if (fam) fam[2].split(/, /).forEach(x => take(find(x + ' ' + fam[1])));
    else if (!take(find(full)) && !starts(full)) for (const part of full.split(/;\s*|\.\s+/)) if (!take(find(part))) for (const p2 of part.split(/ and /)) if (!take(find(p2))) p2.split(/,\s*/).forEach(x => take(find(x)));
    if (c.ref && c.targets.length === 1 && !/also/i.test(c.note)) { const sw = c.name.split(/\s*,\s*/); put(c.name, c.targets[0]); put(sw.slice(1).reverse().join(' ') + ' ' + sw[0], c.targets[0]); }
  }
  const terms = new Map(), lines = [], plain = new Set();                // name -> every printed line that carries it
  for (const c of charts) for (const list of ['pairs', 'avoid']) for (const i of c[list]) {
    const b = B[i], S = strengths(b.runs); b.pieces = pieces(S); b.lvl = Math.max(1, ...S.lv); b.links = [];
    lines.push([c, list, i]); for (const pc of b.pieces) if (pc.keys.length === 1) plain.add(pc.keys[0]);
  }
  for (const [c, list, i] of lines) {
    const b = B[i];
    for (const pc of b.pieces) {
      for (const k of pc.keys) { const id = key.get(k); if (id != null) { if (!b.links.includes(id)) b.links.push(id); break; } }
      const k = pc.k = pc.keys.find(x => plain.has(x)) || pc.keys[0]; if (!k) continue;
      if (!terms.has(k)) terms.set(k, { k, label: k === pc.keys[1] ? pc.label.replace(/^(.*) (\S+)$/, '$2 $1') : pc.label.replace(/^\*/, ''), at: [] });
      const T = terms.get(k), h = T.at.find(a => a.b === i); if (h) h.lvl = Math.max(h.lvl, pc.lvl); else T.at.push({ b: i, c: c.id, lvl: pc.lvl, avoid: list === 'avoid' });
    }
  }
  for (const c of charts) for (const i of c.aff) { const b = B[i]; b.parts = b.text.split(/\s*\+\s*/).map(x => ({ t: x.trim(), k: norm(x.replace(/\s*\(.*$/, '').split(/[,:]/)[0]), id: key.get(norm(x.replace(/\s*\(.*$/, '').split(/[,:]/)[0])) })); }
  for (const t of terms.values()) if (/\p{Lu}{3,}/u.test(t.label)) { const o = t.at.map(a => B[a.b].pieces.find(p => p.k === t.k)).find(p => p && !/\p{Lu}{3,}/u.test(p.label) && p.keys[0] === t.k); t.label = o ? o.label : t.label.replace(/\p{Lu}{2,}/gu, w => w.toLowerCase()); }
  return { blocks: B, charts, terms, key, odd, start, end, norm };
}
function splitRuns(runs, cut) {
  const a = [], b = []; let n = 0;
  for (const r of runs) { const e = n + r.t.length; if (e <= cut) a.push(r); else if (n >= cut) b.push(r); else { a.push({ ...r, t: r.t.slice(0, cut - n) }); b.push({ ...r, t: r.t.slice(cut - n) }); } n = e; }
  return [a, b];
}
root.FB = { toLines, toBlocks, toBook, strengths, textOf, mergeRuns, wraps, near, norm };
if (typeof module !== 'undefined') module.exports = root.FB;
})(typeof window !== 'undefined' ? window : globalThis);
