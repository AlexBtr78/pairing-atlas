/* Two wheels. ring(): the ingredient in the middle and all 18 families around it, always in the same place, grey when empty.
   open(): one family in the middle and its pairings around it, best at the top and then clockwise. Words never rotate. */
const Wheel = (() => {
  'use strict';
  const ICON = { // 24-unit line drawings, one per family
    veg: 'M12 9c-4 0-6 3-6 6s2.500 6 6 6 6-3 6-6-2-6-6-6zM12 9c0-2-1-4-3-5M12 9c0-2 1-4 4-5', root: 'M8 9h8l-4 12zM12 9V4M12 9C11 6 9 5 7 5M12 9c1-3 3-4 5-4', fruit: 'M12 8c-2-2-7-1-7 5 0 4 3 8 5 8 1 0 1-.500 2-.500s1 .500 2 .500c2 0 5-4 5-8 0-6-5-7-7-5zM12 8c0-2 1-4 3-5',
    meat: 'M14 4c4-1 7 2 6 6s-6 6-9 6l-5 5-3-3 5-5c0-3 2-8 6-9z', fish: 'M3 12c4-6 11-6 15 0-4 6-11 6-15 0zM18 12l4-4v8zM8 11v.100', dairy: 'M3 13L15 5c4 1 6 4 6 8v6H3zM3 13h18M9 16.500v.100M15 16v.100', herb: 'M12 21C12 12 15 6 20 3c1 8-2 13-8 14M12 17C7 17 4 13 4 8c4 0 8 3 8 9',
    spice: 'M12 3l2.200 6.200L21 9l-5.300 4.200L18 20l-6-4-6 4 2.300-6.800L3 9l6.800.200z', heat: 'M15 7c3 5-2 13-11 14 5-3 5-7 6-11 .500-3 3-4 5-3zM15 7c0-2 1-3 3-4', sauce: 'M7 8h10v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM8 4h8v4H8zM7 13h10', oil: 'M10 3h4v5c2 1 3 3 3 5v8H7v-8c0-2 1-4 3-5zM7 15h10',
    grain: 'M12 21V8M12 8c-2-1-2-4 0-6 2 2 2 5 0 6zM12 14c-4 0-5-2-5-5 3 0 5 2 5 5zM12 14c4 0 5-2 5-5-3 0-5 2-5 5zM12 20c-4 0-5-2-5-5 3 0 5 2 5 5zM12 20c4 0 5-2 5-5-3 0-5 2-5 5z', nut: 'M5 10h14c0 6-4 9-7 11-3-2-7-5-7-11zM4 10c0-4 4-5 8-5s8 1 8 5zM12 5V2', sweet: 'M6 12h12l-2 9H8zM5 12c-1-4 2-5 3-5 0-5 8-5 8 0 1 0 4 1 3 5z',
    drink: 'M6 3h12c0 6-2 10-6 10S6 9 6 3zM12 13v8M8 21h8', world: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18', dish: 'M3 17h18M5 17a7 7 0 0 1 14 0M12 10V7M5 20h14', idea: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19'
  };
  const NS = 'http://www.w3.org/2000/svg', el = (n, a = {}, ...k) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); k.forEach(x => e.append(x)); return e; };
  const icon = (g, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[g]}"/></svg>`;
  const ctx = document.createElement('canvas').getContext('2d');
  const measure = (t, px, w, face = '"Alegreya Sans", sans-serif') => { ctx.font = `${w} ${px}px ${face}`; return ctx.measureText(t).width; };
  const clip = (t, px, w, max) => { if (measure(t, px, w) <= max) return t; while (t.length > 4 && measure(t + '…', px, w) > max) t = t.slice(0, -1); return t.trimEnd() + '…'; };
  const TAU = Math.PI * 2, STAR = 'M6 .6l1.600 3.500 3.800.400-2.800 2.600.800 3.800L6 9l-3.400 1.900.800-3.800L.600 4.500l3.800-.400z';
  const tap = (n, label, fn) => { n.setAttribute('tabindex', 0); n.setAttribute('role', 'button'); n.setAttribute('aria-label', label); n.addEventListener('click', fn); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
  const f1 = x => x.toFixed(1);
  /* text broken to a width, at most n lines */
  function wrap(t, px, w, max, n) {
    const out = ['']; for (const word of t.split(' ')) { const l = out[out.length - 1], next = l ? l + ' ' + word : word; if (!l || measure(next, px, w) <= max) out[out.length - 1] = next; else out.push(word); }
    if (out.length > n) { out[n - 1] = out.slice(n - 1).join(' '); out.length = n; } return out.map(l => clip(l, px, w, max));
  }
  const SERIF = '"Young Serif", Georgia, serif';
  function hubText(lines, cx, cy, R, most) {
    const txt = lines.flatMap(t => { const out = []; for (const w of t.split(' ')) { const l = out[out.length - 1]; if (l && (l + ' ' + w).length < 11) out[out.length - 1] += ' ' + w; else out.push(w); } return out; }).slice(0, 5), widest = Math.max(...txt.map(t => measure(t, 10, 400, SERIF))), fs = Math.min(most, (R * 1.7) / widest * 10, (R * 1.55) / txt.length);
    return txt.map((t, i) => el('text', { x: cx, y: cy + (i - (txt.length - 1) / 2) * fs * 1.12, dy: '.34em', 'text-anchor': 'middle', 'font-size': f1(fs) }, t));
  }

  /* one bar per ingredient, 16 high: [bar, step, whole width] */
  const barSize = (n, max = 76) => { const step = Math.min(10, max / n), b = Math.max(1.5, step * .72); return [b, step, step * n - (step - b)]; };
  const barShapes = (lv, one, max) => { const [b, step] = barSize(lv.length, max); return lv.map((v, j) => { const h = v ? 3 + v * 3.25 : 2; return `<rect x="${f1(j * step)}" y="${f1(16 - h)}" width="${f1(b)}" height="${f1(h)}" rx="${v ? Math.min(1.5, b / 3) : 0}" style="fill:${v ? one ? 'var(--gold)' : `var(--p${j})` : 'var(--nonei)'}"/>`; }).join(''); };
  const bars = (lv, one) => { const w = Math.ceil(barSize(lv.length)[2]); return `<svg class="bars" viewBox="0 0 ${w} 16" width="${w}" height="16" role="img" aria-label="Suits ${lv.filter(Boolean).length} of ${lv.length}">${barShapes(lv, one)}</svg>`; };

  /* o: {title, hub:[lines], counts:{group:n}, onGroup} */
  function ring(box, o) {
    const W = Math.min(620, Math.max(300, box.clientWidth)), big = W > 520, px = big ? 18 : 14.5, G = Fam.order, step = TAU / G.length;
    const L = G.map((g, i) => { const n = o.counts[g] || 0, name = Fam.GROUPS[g][2], a = -Math.PI / 2 + (i + .5) * step, num = n ? String(n) : ''; return { g, n, name, num, a, s: Math.cos(a) > 0 ? 1 : -1, w: measure(name, px, 700) + (n ? measure(num, px, 500) + 6 : 0) }; });
    const gap = big ? 14 : 9, R2 = Math.min(big ? 178 : 124, ...L.map(l => (W / 2 - 3 - l.w) / Math.abs(Math.cos(l.a)) - gap)), R1 = R2 * .56, R0 = R1 - (big ? 9 : 6), row = big ? 27 : 23;
    /* labels sit level beside their slice; near the poles they are spread apart */
    for (const s of [1, -1]) { const S = L.filter(l => l.s === s).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)), m = Math.floor(S.length / 2); S.forEach(l => { l.y = Math.sin(l.a) * (R2 + gap); l.x = s * Math.max(6, Math.abs(Math.cos(l.a)) * (R2 + gap)); }); for (let i = m - 1; i >= 0; i--) S[i].y = Math.min(S[i].y, S[i + 1].y - row); for (let i = m + 1; i < S.length; i++) S[i].y = Math.max(S[i].y, S[i - 1].y + row); }
    const H2 = Math.max(...L.map(l => Math.abs(l.y))) + px, cx = W / 2, cy = H2, svg = el('svg', { viewBox: `0 0 ${W} ${f1(H2 * 2)}`, width: W, height: f1(H2 * 2), role: 'group', 'aria-label': o.title, class: 'ring' }), P = (r, t) => `${f1(cx + Math.cos(t) * r)} ${f1(cy + Math.sin(t) * r)}`;
    L.forEach((l, i) => {
      const A = l.a - step / 2 + .014, Z = l.a + step / 2 - .014, q = el('g', { class: l.n ? 'slice' : 'slice none', style: `animation-delay:${i * 16}ms` }), k = big ? 1.05 : .72, [ix, iy] = P((R1 + R2) / 2 + (big ? 3 : 1), l.a).split(' ');
      q.append(el('path', { class: 'wedge', d: `M${P(R1, A)}L${P(R2, A)}A${R2} ${R2} 0 0 1 ${P(R2, Z)}L${P(R1, Z)}A${R1} ${R1} 0 0 0 ${P(R1, A)}Z`, ...(l.n ? { fill: `var(--g-${l.g})` } : {}) }), el('path', { class: 'glyph', d: ICON[l.g], transform: `translate(${f1(ix - 12 * k)} ${f1(iy - 12 * k)}) scale(${k})` }));
      const tx = cx + l.x, t = el('text', { x: f1(tx), y: f1(cy + l.y), dy: '.33em', 'text-anchor': l.s > 0 ? 'start' : 'end', 'font-size': px }), name = el('tspan', { class: 'nm' }, l.name); t.append(name); if (l.n) t.append(el('tspan', { class: 'ct', dx: 5 }, l.num));
      q.append(el('rect', { class: 'hit', x: f1(l.s > 0 ? tx - 4 : tx - l.w - 6), y: f1(cy + l.y - row / 2), width: f1(l.w + 10), height: row }), t);
      if (l.n) tap(q, `${Fam.GROUPS[l.g][0]}, ${l.n}. Open`, () => o.onGroup(l.g)); else q.setAttribute('aria-hidden', 'true'); svg.append(q);
    });
    svg.append(el('g', { class: 'hub' }, el('circle', { cx, cy, r: f1(R0) }), ...hubText(o.hub, cx, cy, R0, big ? 24 : 18))); box.replaceChildren(svg);
  }

  /* o: {title, group, sub, words:[{id,label,lvl,bars?}], onWord, onBack} */
  function open(box, o) {
    const W = Math.min(720, Math.max(300, box.clientWidth)), big = W > 560, room = W < 350 ? 48 : 76, R = big ? 76 : 52, keep = R + (big ? 26 : 15), px = big ? 18 : 15.5, line = px * 1.13, n = o.words.length, even = n > 1 && n % 2 === 0, side = (n - 1 - (even ? 1 : 0)) / 2, c = `var(--g-${o.group})`;
    const at = i => i === 0 ? 'top' : even && i === side + 1 ? 'end' : i <= side ? 'right' : 'left', N = o.words.map((w, i) => ({ ...w, at: at(i), i }));
    const right = N.filter(x => x.at === 'right'), left = N.filter(x => x.at === 'left').reverse(), rowsN = right.length;
    const fit = (x, max) => { max = Math.min(max, big ? 230 : 190) - 22; x.t = wrap(x.label, px, 700, max, 3); const foot = x.bars ? barSize(x.bars.length, room)[2] : 48; x.w = Math.max(foot, ...x.t.map(t => measure(t, px, 700))) + 22; x.h = x.t.length * line + (x.bars ? 29 : 25); };
    /* side rows: a pill either side of the hub, as close as the circle allows */
    let hs = Array(rowsN).fill(line + 25), ys = [], half = 0; const gapY = big ? 10 : 8;
    for (let pass = 0; pass < 4; pass++) {
      const tot = hs.reduce((a, b) => a + b, 0) + gapY * Math.max(0, rowsN - 1); half = tot / 2; let y = -half; ys = hs.map(h => { const m = y + h / 2; y += h + gapY; return m; });
      ys.forEach((m, k) => { const near = Math.max(0, Math.abs(m) - hs[k] / 2), b = half + 30, inner = Math.max(5, near < keep ? Math.sqrt(keep * keep - near * near) : 0, (keep + (big ? 26 : 0)) * Math.sqrt(Math.max(0, 1 - (m / b) ** 2))); [right[k], left[k]].forEach((x, j) => { fit(x, W / 2 - 3 - inner); x.y = m; x.x = (j ? -1 : 1) * (inner + x.w / 2); }); hs[k] = Math.max(right[k].h, left[k].h); });
    }
    const pole = N.filter(x => x.at === 'top' || x.at === 'end'); pole.forEach(x => { fit(x, W - 40); x.x = 0; x.y = (x.at === 'top' ? -1 : 1) * (Math.max(keep, half + (rowsN ? gapY : 0)) + x.h / 2); });
    const up = Math.max(R + 6, ...N.map(x => -x.y + x.h / 2)) + 6, down = Math.max(R + 6, ...N.map(x => x.y + x.h / 2)) + 6, cx = W / 2, cy = up;
    const svg = el('svg', { viewBox: `0 0 ${W} ${f1(up + down)}`, width: W, height: f1(up + down), role: 'group', 'aria-label': o.title, class: 'open' }), ties = el('g', { class: 'ties' }), pills = el('g', { class: 'pills' });
    for (const x of N) {
      const ex = x.x ? x.x - Math.sign(x.x) * x.w / 2 : 0, ey = x.x ? x.y : x.y - Math.sign(x.y) * x.h / 2;
      ties.append(el('path', { d: `M${cx} ${f1(cy)}L${f1(cx + ex)} ${f1(cy + ey)}`, stroke: c, 'stroke-width': [0, 1.5, 2.5, 4, 6][x.lvl || 1] }));
      const g = el('g', { class: 'pill', transform: `translate(${f1(cx + x.x)} ${f1(cy + x.y)})` }), q = el('g', { style: `animation-delay:${x.i * 22}ms` }, el('rect', { x: f1(-x.w / 2), y: f1(-x.h / 2), width: f1(x.w), height: f1(x.h), rx: 12, stroke: c }));
      x.t.forEach((t, k) => q.append(el('text', { x: 0, y: f1(-x.h / 2 + 7 + line * (k + .5)), dy: '.33em', 'text-anchor': 'middle', 'font-size': px }, t)));
      if (x.bars) { const b = el('g', { transform: `translate(${f1(-barSize(x.bars.length, room)[2] / 2)} ${f1(x.h / 2 - 22)})` }); b.innerHTML = barShapes(x.bars, x.bars.length > 8, room); q.append(b); }
      else for (let k = 0; k < 4; k++) q.append(el('path', { class: k < x.lvl ? 'star' : 'star no', d: STAR, transform: `translate(${f1(-24 + k * 12)} ${f1(x.h / 2 - 17)})` }));
      g.append(q); tap(g, x.bars ? `${x.label}, suits ${x.bars.filter(Boolean).length} of ${x.bars.length}` : `${x.label}, ${x.lvl} of 4 stars`, () => o.onWord(x.id)); pills.append(g);
    }
    const k = big ? 1.5 : 1.05, hub = el('g', { class: 'hub fam' }, el('circle', { cx, cy: f1(cy), r: R, style: `fill:${c}` }), el('path', { class: 'glyph', d: ICON[o.group], transform: `translate(${f1(cx - 12 * k)} ${f1(cy - R * .72)}) scale(${k})` }), el('text', { x: cx, y: f1(cy + R * .2), dy: '.34em', 'text-anchor': 'middle', 'font-size': f1(Math.min(big ? 21 : 15.5, R * 1.72 / measure(Fam.GROUPS[o.group][2], 10, 400, SERIF) * 10)) }, Fam.GROUPS[o.group][2]), el('text', { class: 'bk', x: cx, y: f1(cy + R * .58), dy: '.34em', 'text-anchor': 'middle', 'font-size': big ? 16 : 13.5 }, '‹ Back'));
    tap(hub, 'Back to all families', o.onBack); svg.append(ties, pills, hub); box.replaceChildren(svg);
  }
  const stars = l => `<svg class="stars" viewBox="0 0 48 12" role="img" aria-label="${l} of 4 stars">${[0, 1, 2, 3].map(k => `<path class="star${k < l ? '' : ' no'}" d="${STAR}" transform="translate(${k * 12})"/>`).join('')}</svg>`;
  return { ring, open, icon, stars, bars, ICON };
})();
