/* The flower: one petal for each of the 18 families, always in the same place, longer when more of its ingredients go with what is in the middle.
   big(): the one to tap. mini(): the same figure as a small picture, different for every ingredient. Words never rotate. */
const Flower = (() => {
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
  /* the round badge of a family */
  const ball = g => `<i class="ball" style="--c:var(--g-${g})">${icon(g)}</i>`;
  const ctx = document.createElement('canvas').getContext('2d'), face = () => getComputedStyle(document.body).fontFamily;
  const measure = (t, px, w) => { ctx.font = `${w} ${px}px ${face()}`; return ctx.measureText(t).width; }, f1 = x => x.toFixed(1);
  const tap = (n, label, fn) => { n.setAttribute('tabindex', 0); n.setAttribute('role', 'button'); n.setAttribute('aria-label', label); n.addEventListener('click', fn); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };

  /* a petal that points up from the origin: it starts at r0, ends round at r1, and is as wide as its share of a circle of n */
  function petal(r0, r1, gap, n = 18) {
    const h = Math.PI / n, s = Math.sin(h), c = Math.cos(h), g = gap / 2, d = (r1 + g) / (1 + s), p = d * s - g, x = p * c, y = d - p * s, w = Math.max(.6, r0 * Math.tan(h) - g / c);
    return `M${f1(-w)} ${f1(-r0)}L${f1(-x)} ${f1(-y)}A${f1(p)} ${f1(p)} 0 1 1 ${f1(x)} ${f1(-y)}L${f1(w)} ${f1(-r0)}Q0 ${f1(-r0 + w * .5)} ${f1(-w)} ${f1(-r0)}Z`;
  }
  const long = (n, most, r0, R, min) => r0 + min + (R - r0 - min) * Math.sqrt(n / most);

  /* o: {title, counts:{group:n}, focus, heart(g) => [large, small], onGroup(g or null), flat: every petal the same length} */
  function big(box, o) {
    const W = Math.min(600, Math.max(280, box.clientWidth)), wide = W > 500, px = wide ? 16 : 13.5, G = Fam.order, most = Math.max(1, ...G.map(g => o.counts[g] || 0)), out = wide ? 12 : 8;
    const L = G.map((g, i) => { const a = i * 2 * Math.PI / G.length, name = Fam.GROUPS[g][2], sin = Math.sin(a); return { g, i, name, n: o.counts[g] || 0, sin, cos: Math.cos(a), pole: Math.abs(sin) < .1, w: measure(name, px, 600) }; });
    /* as large as the width allows: the word beside a petal has to fit too */
    let R = wide ? 215 : 158; const tip = l => l.n ? o.flat ? R : long(l.n, most, R * .38, R, R * .24) : R * .5; while (L.some(l => !l.pole && Math.abs(l.sin) * (tip(l) + out) + l.w > W / 2 - 1)) R -= 2;
    const r0 = R * .38, spread = Math.tan(Math.PI / G.length); L.forEach(l => l.r1 = tip(l));
    /* a word stands as close to its petal as the others let it */
    const boxAt = (l, r) => { const x = l.pole ? -l.w / 2 : l.sin * r - (l.sin > 0 ? 0 : l.w), y = -l.cos * (r + (l.pole ? px * .55 : 0)); return [x - 4, y - px * .62, x + l.w + 4, y + px * .62]; };
    const hits = (b, l) => L.some(p => { if (p !== l && p.box && b[0] < p.box[2] && b[2] > p.box[0] && b[1] < p.box[3] && b[3] > p.box[1]) return true; for (let t = r0; t < p.r1 - (p === l ? 1e9 : 0); t += 5) { const x = p.sin * t, y = -p.cos * t, q = Math.min(t * spread, p.r1 - t) + 2, dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]); if (dx * dx + dy * dy < q * q) return true; } return false; });
    for (const l of [...L].sort((p, q) => Math.abs(q.sin) - Math.abs(p.sin))) { l.r = l.r1 + out; while (l.r < R + out && hits(boxAt(l, l.r), l)) l.r += 4; l.box = boxAt(l, l.r); }
    const H = Math.max(...L.map(l => Math.max(-l.box[1], l.box[3]))) + 4, svg = el('svg', { viewBox: `${f1(-W / 2)} ${f1(-H)} ${W} ${f1(H * 2)}`, width: W, height: f1(H * 2), role: 'group', 'aria-label': o.title, class: 'flower' });
    for (const l of L) {
      const { r1 } = l, q = el('g', { class: l.n ? 'petal' : 'petal none', 'data-g': l.g, style: `--i:${l.i};--c:var(--g-${l.g})` }), turn = el('g', { transform: `rotate(${l.i * 20})` });
      if (l.n) {
        const k = Math.min(wide ? 1.15 : .84, r1 * .0085), m = r1 / 1.1736 - 1; // the middle of the round end
        turn.append(el('path', { class: 'hit', d: petal(r0, R + out, 0) }), el('path', { class: 'leaf', d: petal(r0, r1, wide ? 5 : 3.5) }));
        q.append(turn, el('path', { class: 'glyph', d: ICON[l.g], transform: `translate(${f1(l.sin * m - 12 * k)} ${f1(-l.cos * m - 12 * k)}) scale(${k.toFixed(2)})` }));
      } else { turn.append(el('circle', { class: 'leaf', cx: 0, cy: f1(-r0 - R * .07), r: wide ? 5 : 3.5 })); q.append(turn); }
      const r = l.r + (l.pole ? px * .55 : 0), t = el('text', { x: f1(l.pole ? 0 : l.sin * r), y: f1(-l.cos * r), dy: '.35em', 'text-anchor': l.pole ? 'middle' : l.sin > 0 ? 'start' : 'end', 'font-size': px }, l.name);
      q.append(t); if (l.n) tap(q, `${Fam.GROUPS[l.g][0]}, ${l.n}`, () => o.onGroup(l.g)); else q.setAttribute('aria-hidden', 'true'); svg.append(q);
    }
    const heart = el('g', { class: 'heart' }, el('circle', { r: f1(r0 - (wide ? 6 : 4)) }), el('text', { class: 'n', 'text-anchor': 'middle' }), el('text', { class: 's', 'text-anchor': 'middle' })); svg.append(heart); heart.addEventListener('click', () => o.onGroup(null));
    box.replaceChildren(svg); box.flower = { o, r: r0 - (wide ? 6 : 4) }; focus(box, o.focus);
  }
  /* one petal stands out and the others step back. Nothing is redrawn, so it moves smoothly */
  function focus(box, g) {
    const { o, r } = box.flower, svg = box.firstChild, [a, b] = o.heart(g), T = svg.querySelectorAll('.heart text'), fit = (t, w, max) => Math.min(max, r * 1.6 / Math.max(1, measure(t, 10, w)) * 10);
    svg.classList.toggle('some', !!g); svg.querySelectorAll('.petal').forEach(p => { const on = p.dataset.g === g; p.classList.toggle('on', on); if (p.getAttribute('role')) p.setAttribute('aria-pressed', on); });
    const s1 = fit(a, 800, r * .72), s2 = b ? fit(b, 600, Math.max(12.5, r * .27)) : 0; T[0].textContent = a; T[1].textContent = b || ''; T[0].setAttribute('font-size', f1(s1)); T[1].setAttribute('font-size', f1(s2 || 1)); T[0].setAttribute('y', f1(b ? s1 * .16 : s1 * .35)); T[1].setAttribute('y', f1(s1 * .16 + s2 * 1.25));
  }

  const memo = new Map();
  /* key: what it belongs to, so that it is drawn once */
  function mini(key, counts) {
    if (!memo.has(key)) { const most = Math.max(1, ...Object.values(counts)); memo.set(key, `<svg class="mini" viewBox="-50 -50 100 100" aria-hidden="true">${Fam.order.map((g, i) => counts[g] ? `<path d="${petal(10, long(counts[g], most, 10, 49, 9), 1.5)}" transform="rotate(${i * 20})" style="fill:var(--g-${g})"/>` : '').join('')}<circle r="8"/></svg>`); }
    return memo.get(key);
  }
  /* how strong a match is: one to four bars, like a phone signal */
  const meter = l => `<svg class="meter" viewBox="0 0 26 18" role="img" aria-label="${l} of 4">${[0, 1, 2, 3].map(k => `<rect x="${k * 7}" y="${12 - k * 4}" width="5" height="${6 + k * 4}" rx="2.500"${k < l ? '' : ' class="no"'}/>`).join('')}</svg>`;
  return { big, focus, mini, petal, icon, ball, meter, ICON };
})();
