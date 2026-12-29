/* The map: where every recipe comes from, down to the region, and the restaurants whose dishes are here.
   #map is the world, #map-france one country. A country is a set of recipes like any other, so shelf.js shows it, with the map on top.
   The outlines are in world.js. The countries are those of cookbook.js, the regions those of the recipes; data/world.txt in the private folder says what is still to come,
   and data/regions.txt where a region lies: country | region | latitude, longitude. */
const Atlas = (() => {
  'use strict';
  const idOf1 = n => Cookbook.flat(n).replace(/ /g, '-'), byId = new Map(Object.keys(WORLD.lands).map(n => [idOf1(n), n])), named = id => byId.get(id) || '', to = n => 'map-' + idOf1(n);
  /* name, the kitchens in it, and what the map shows for it: [west, south, east, north] */
  const AREAS = { world: ['World', null, null], europe: ['Europe', 'france italy iberia greek british german benelux nordic eastern balkan', [-11, 35, 33, 62]], asia: ['Asia', 'asia south', [62, -10, 146, 46]], middle: ['Middle East and Caucasus', 'east caucasus', [25, 12, 76, 50]], africa: ['Africa', 'maghreb africa', [-19, -35, 52, 37]], america: ['Americas', 'mexico caribbean latin north', [-125, -54, -34, 52]], pacific: ['Pacific', 'pacific', [112, -47, 179, 2]] };
  /* a place on the map from its latitude and longitude. The same sums as in tools/make-world.js */
  const spotOf = (lat, lng) => { const k = WORLD.w / (2 * Math.PI), l = ((lng - 11 + 540) % 360 - 180) * Math.PI / 180; return [WORLD.w / 2 + l * k, WORLD.top - 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * Math.PI / 180)) * k]; };
  const boxOf = ([w, s, e, n]) => { const a = spotOf(n, w), b = spotOf(s, e); return [...a, ...b]; };

  /* ---------- what is to come, and where regions lie ---------- */
  const rows = p => Vault.data(p).split('\n').filter(l => l.includes('|') && !l.startsWith('#')).map(l => l.split('|').map(x => x.trim())), short = s => Cookbook.flat(s.replace(/ \(.*/, ''));
  let memo = null, memoOf = null;
  function plan() { // {country: [[dish, region]]} of the dishes that have no recipe yet
    const src = Vault.data('world.txt') + Cookbook.all().length; if (memo && memoOf === src) return memo; memoOf = src; const have = new Set(Cookbook.all().flatMap(r => { const [a, b] = twoNames(r.name); return [r.from + short(a), r.from + short(b || a)]; })), m = new Map();
    for (const [d, c, g] of rows('world.txt')) if (d && c && !have.has(c + short(d))) { if (!m.has(c)) m.set(c, []); m.get(c).push([d, g || '']); } return memo = m;
  }
  const regionSpots = c => new Map(rows('regions.txt').filter(x => x[0] === c && x[2]).map(([, g, p]) => [g, p.split(',').map(Number)]).filter(x => x[1].length === 2 && x[1].every(isFinite)));

  /* ---------- the map itself ---------- */
  /* where one looks: the middle, and how many times larger than the whole world across the screen. It stays while screens change, so that the map travels from one to the next */
  let eye = null; const STEPS = [40, 10, 3, 1], shade = n => n ? STEPS.length - STEPS.findIndex(s => n >= s) : 0;
  /* o: {counts: Map of country to number, on: the chosen country, look: [box] to show, spots: [{at, name, n, kind, go}], tap(country)} */
  function draw(box, o) {
    const land = Object.entries(WORLD.lands); box.innerHTML = `<svg aria-hidden="true"><g>${`<path class="sea0" d="${WORLD.rest}"/>`}${land.map(([n, v]) => v[0] ? `<path data-c="${esc(n)}" class="${o.on ? n === o.on ? 'on' : 's0' : 's' + shade(o.counts.get(n))}" d="${v[0]}"/>` : '').join('')}</g></svg><div class="tags"></div><div class="zoom"><button data-z="2" aria-label="Closer">+</button><button data-z=".5" aria-label="Further">−</button></div>`;
    const svg = $('svg', box), g = $('g', svg), over = $('.tags', box); let W = box.clientWidth, H = box.clientHeight, base = W / WORLD.w, fly = 0, tags = [];
    svg.setAttribute('width', W); svg.setAttribute('height', H); const max = 60, min = Math.min(1, H / WORLD.h / base), hold1 = v => { const s = base * v.k, hx = W / 2 / s, hy = H / 2 / s, by = (a, h, size) => size <= h * 2 ? size / 2 : Math.min(size - h, Math.max(h, a)); return { k: v.k, x: by(v.x, hx, WORLD.w), y: by(v.y, hy, WORLD.h) }; };
    const see = ([l, t, r, b], air = .8, most = 26) => { const k = Math.min(W * air / Math.max(1, r - l), H * air / Math.max(1, b - t)) / base; return hold1({ k: Math.min(most, Math.max(1, k)), x: (l + r) / 2, y: (t + b) / 2 }); }, home = { k: 1, x: WORLD.w / 2, y: WORLD.h / 2 };
    const at = (x, y) => [(x - eye.x) * base * eye.k + W / 2, (y - eye.y) * base * eye.k + H / 2];
    /* names never lie on top of each other: the larger number wins */
    function label() {
      const wide = eye.k < 2.2, all1 = [...(o.spots || []).map(s => { const p = s.at ? spotOf(...s.at) : null; return p && { p, t: s.name, n: s.n, kind: s.kind, go: s.go, w: s.kind === 'reg nil' ? 0 : 1e4 + (s.n || 0) + (s.on ? 1e4 : 0), on: s.on }; }).filter(Boolean), ...land.filter(([n, v]) => n === o.on ? !o.spots?.some(s => s.kind !== 'eat') && Math.max(v[3][2] - v[3][0], v[3][3] - v[3][1]) * base * eye.k < 60 : o.counts.get(n)).map(([n, v]) => ({ p: [v[1], v[2]], t: n, n: o.counts.get(n), kind: 'land', go: () => o.tap(n), w: n === o.on ? 1e5 : o.counts.get(n), hue: o.on ? 0 : shade(o.counts.get(n)), size: Math.max(v[3][2] - v[3][0], v[3][3] - v[3][1]) * base * eye.k }))].sort((a, b) => b.w - a.w), put = []; tags = []; const isDot = x => x.kind !== 'land' || x.size < 9; for (const x of all1) if (isDot(x) && (x.kind !== 'land' || !wide)) { const [a, b] = at(...x.p); put.push(Object.assign([a - 5, b - (x.kind === 'eat' ? 20 : 5), a + 5, b + 5], { of: x, nil: x.kind === 'reg nil' })); }
      for (const x of all1) { const [px, py] = at(...x.p); if (px < -20 || py < -20 || px > W + 20 || py > H + 20) continue; const dot = isDot(x); if (dot && wide && x.kind === 'land') continue; const w = x.t.length * 7.4 + (x.n ? 22 : 0) + 12, h = 20, box1 = side => dot ? side ? [px - 7 - w, py - h / 2, px - 7, py + h / 2] : [px + 7, py - h / 2, px + 7 + w, py + h / 2] : [px - w / 2, py - h / 2, px + w / 2, py + h / 2], nil = x.kind === 'reg nil';
        if (nil && put.some(q => q.name && px > q[0] - 4 && px < q[2] + 4 && py > q[1] - 4 && py < q[3] + 4)) continue; // a name that counts more lies over it
        const free = r => r[0] > 2 && r[2] < W - 2 && r[1] > 2 && r[3] < H - 2 && !(r[2] > W - 56 && r[3] > H - 100) && !put.some(q => q.of !== x && (nil || !q.nil) && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
        const may = (x.kind !== 'land' || x.size > Math.min(w * .55, 40) || x.w >= 1e5 || eye.k > 3) && !(wide && dot), side = !may ? -1 : free(box1(0)) ? 0 : dot && free(box1(1)) ? 1 : -1, fits = side >= 0, r = box1(side);
        if (fits) put.push(Object.assign(r, { name: 1 })); if (fits || dot) tags.push({ ...x, dot, left: side === 1, name: fits, over: fits && !dot && inside(x.t, r) }); }
      over.innerHTML = tags.map((x, i) => `<button class="mt ${x.kind}${wide && !o.on ? ' far' : ''}${x.dot ? ' dot' : ''}${x.on ? ' on' : ''}${x.over ? ' in' + x.hue : ''}${x.left ? ' left' : ''}" data-i="${i}" tabindex="${x.name ? 0 : -1}" aria-label="${esc(x.t)}${x.n ? ', ' + count(x.n, 'recipe') : ''}">${x.dot ? '<i></i>' : ''}${x.name ? `<span>${esc(x.t)}${x.n ? ` <b>${x.n}</b>` : ''}</span>` : ''}</button>`).join(''); place();
    }
    /* does the name lie wholly on its own country? */
    const inside = (n, [l, t, r, b]) => { const e = svg.querySelector(`[data-c="${CSS.escape(n)}"]`); return !!e?.isPointInFill && [l + 8, (l + r) / 2, r - 8].every(px => e.isPointInFill(new DOMPoint(((px - W / 2) / (base * eye.k) + eye.x) * 10, (((t + b) / 2 - H / 2) / (base * eye.k) + eye.y) * 10))); };
    const place = () => { const B = over.children; tags.forEach((x, i) => { const [px, py] = at(...x.p); B[i].style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; }); };
    let kWas = 0, laid = 0; function paint(rest) { const s = base * eye.k / 10; g.setAttribute('transform', `translate(${(W / 2 - eye.x * base * eye.k).toFixed(2)} ${(H / 2 - eye.y * base * eye.k).toFixed(2)}) scale(${s.toFixed(5)})`); box.classList.toggle('near', eye.k > 1.05); if (rest || Math.abs(Math.log(eye.k / (kWas || eye.k))) > .2) { kWas = eye.k; clearTimeout(laid); label(); } else { place(); clearTimeout(laid); laid = setTimeout(label, 160); } }
    function go1(v, ms = 650) { // travels there, rising a little on a long way
      cancelAnimationFrame(fly); const a = eye, t0 = performance.now(), far = Math.hypot(v.x - a.x, v.y - a.y) * base * Math.min(a.k, v.k) / W, dip = Math.min(1, far * .35); if (smooth() === 'auto' || !a || document.hidden) { eye = v; return paint(1); }
      const step = t => { if (!box.isConnected) return; const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, k = Math.exp(Math.log(a.k) + (Math.log(v.k) - Math.log(a.k)) * e - Math.sin(Math.PI * e) * dip), f = v.k === a.k ? e : (1 / a.k - 1 / Math.exp(Math.log(a.k) + (Math.log(v.k) - Math.log(a.k)) * e)) / (1 / a.k - 1 / v.k); eye = p === 1 ? v : hold1({ k: Math.max(min, k), x: a.x + (v.x - a.x) * f, y: a.y + (v.y - a.y) * f }); paint(p === 1); if (p < 1) fly = requestAnimationFrame(step); }; fly = requestAnimationFrame(step);
    }
    /* by hand: one finger moves it once it is close, two fingers bring it closer, a double tap too */
    const about = (k, px, py) => { k = Math.min(max, Math.max(1, k)); const x = (px - W / 2) / (base * eye.k) + eye.x, y = (py - H / 2) / (base * eye.k) + eye.y; return hold1({ k, x: x - (px - W / 2) / (base * k), y: y - (py - H / 2) / (base * k) }); }, xy = t => { const r = box.getBoundingClientRect(); return [t.clientX - r.left, t.clientY - r.top]; };
    let f = null, last = 0, moved = false; const down = T => { cancelAnimationFrame(fly); const P = [...T].slice(0, 2).map(xy); f = { P, eye: { ...eye } }; }, drag = P => {
      if (P.length === 2 && f.P.length === 2) { const d = (A) => Math.max(8, Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1])), m0 = [(f.P[0][0] + f.P[1][0]) / 2, (f.P[0][1] + f.P[1][1]) / 2], m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], k = Math.min(max, Math.max(1, f.eye.k * d(P) / d(f.P))), x = (m0[0] - W / 2) / (base * f.eye.k) + f.eye.x, y = (m0[1] - H / 2) / (base * f.eye.k) + f.eye.y; eye = hold1({ k, x: x - (m[0] - W / 2) / (base * k), y: y - (m[1] - H / 2) / (base * k) }); }
      else { const s = base * f.eye.k; eye = hold1({ k: f.eye.k, x: f.eye.x - (P[0][0] - f.P[0][0]) / s, y: f.eye.y - (P[0][1] - f.P[0][1]) / s }); } paint();
    };
    box.addEventListener('touchstart', e => { if (e.target.closest('.zoom')) return; if (e.touches.length > 1 || eye.k > 1.05 && e.touches[0].clientX > 24) e.stopPropagation(); if (e.touches.length === 1) moved = false; down(e.touches); }, { passive: true });
    box.addEventListener('touchmove', e => { if (!f) return; const P = [...e.touches].slice(0, 2).map(xy); if (P.length !== f.P.length) return down(e.touches); if (P.length === 1 && eye.k <= 1.05) return; if (P.length === 1 && !moved && Math.hypot(P[0][0] - f.P[0][0], P[0][1] - f.P[0][1]) < 6) return; moved = true; if (e.cancelable) e.preventDefault(); drag(P); }, { passive: false });
    box.addEventListener('touchend', e => { if (e.touches.length) down(e.touches); else f = null; }, { passive: true }); box.addEventListener('touchcancel', () => { f = null; });
    box.addEventListener('mousedown', e => { if (e.button || e.target.closest('.zoom')) return; e.preventDefault(); moved = false; f = { P: [xy(e)], eye: { ...eye } }; const mv = x => { const P = [xy(x)]; if (!moved && Math.hypot(P[0][0] - f.P[0][0], P[0][1] - f.P[0][1]) < 4) return; moved = true; drag(P); }, up = () => { f = null; removeEventListener('mousemove', mv); removeEventListener('mouseup', up); }; addEventListener('mousemove', mv); addEventListener('mouseup', up); });
    box.addEventListener('wheel', e => { if (!e.ctrlKey && eye.k <= 1.05 && e.deltaY > 0) return; e.preventDefault(); cancelAnimationFrame(fly); eye = about(eye.k * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0025)), ...xy(e)); paint(); }, { passive: false });
    box.addEventListener('click', e => {
      const z = e.target.closest('[data-z]'); if (z) return go1(about(eye.k * z.dataset.z, W / 2, H / 2), 260); if (moved) return; const b = e.target.closest('[data-i]'); if (b) return tags[+b.dataset.i].go?.(); const [px, py] = xy(e), twice = e.timeStamp - last < 320; last = e.timeStamp; if (twice) { last = 0; return go1(about(eye.k * 2.4, px, py), 300); }
      const c = e.target.dataset?.c, near = land.filter(([n]) => o.counts.get(n)).map(([n, v]) => { const [x, y] = at(v[1], v[2]); return [Math.hypot(x - px, y - py), n]; }).sort((a, b) => a[0] - b[0])[0], crowd = !o.on && eye.k < 2.2 && land.filter(([n, v]) => { const [x, y] = at(v[1], v[2]); return o.counts.get(n) && Math.hypot(x - px, y - py) < 26; }).length > 2, hit = c && o.counts.get(c) ? c : near && near[0] < 24 ? near[1] : c; if (crowd) return go1(about(5, px, py), 450); if (hit) setTimeout(() => { if (last === e.timeStamp && box.isConnected) o.tap(hit); }, 330);
    });
    const want = o.look ? see(o.look, o.air, o.most) : home; if (!eye) { eye = want; paint(1); } else { eye = hold1(eye); paint(1); go1(want); } return { show: (b, air, most) => go1(b ? see(b, air, most) : home) };
  }
  const key = () => `<p class="mkey" aria-hidden="true"><i class="s0"></i>none <i class="s1"></i>1+ <i class="s2"></i>3+ <i class="s3"></i>10+ <i class="s4"></i>40+ recipes</p>`;

  /* ---------- the world ---------- */
  const countsOf1 = A => { const m = new Map(); for (const r of A) if (r.from) m.set(r.from, (m.get(r.from) || 0) + 1); return m; }, inArea = (n, a) => !AREAS[a][1] || AREAS[a][1].split(' ').includes(Cookbook.placeOf(n)); let area = 'world';
  function world() {
    const A = Shelf.all(), counts = countsOf1(A), P = plan(), out = A.filter(r => r.spot); app.innerHTML = `<div class="screen recipes atlas">${bar()}<h1>${AREAS.world[0]}</h1><div class="strip areas">${Object.entries(AREAS).map(([k, [t]]) => `<button class="tag plaintag" data-a="${k}" aria-pressed="${k === area}">${t}</button>`).join('')}</div><div class="map" id="map" role="group" aria-label="Map of the recipes"></div>${key()}<div id="lands"></div></div>`;
    const map = draw($('#map'), { counts, look: AREAS[area][2] && boxOf(AREAS[area][2]), air: .98, spots: out.map(r => ({ at: r.spot.at, name: r.spot.name, kind: 'eat', go: () => go(toR(r.id)) })), tap: n => go(to(n)) });
    const names = L => `<ul class="names kitchens">${L.map(n => `<li><a href="#${to(n)}"${counts.get(n) ? '' : ' class="nil"'}><span>${esc(n)}</span><small>${counts.get(n) || (P.get(n) ? `${P.get(n).length} to come` : '')}</small></a></li>`).join('')}</ul>`;
    let wide = false; const list = () => {
      const N = Object.keys(WORLD.lands).filter(n => inArea(n, area)), has = N.filter(n => counts.get(n)).sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b)), no = N.filter(n => !counts.get(n)).sort((a, b) => (P.get(b)?.length || 0) - (P.get(a)?.length || 0) || a.localeCompare(b)), cut1 = !wide && has.length > 20 ? has.slice(0, 18) : has, eat = out.filter(r => inArea(r.from, area));
      $('#lands').innerHTML = `${eat.length ? `<h2>From restaurants</h2><ul class="strip rms">${eat.map(r => Shelf.card(r, `${r.spot.name}, ${r.spot.city}`)).join('')}</ul>` : ''}<h2>${count(has.length, 'country', 'countries')} <small>${count(has.reduce((s, n) => s + counts.get(n), 0), 'recipe')}</small></h2>${names(cut1)}${cut1.length < has.length ? `<button class="more" id="lall">Show all ${has.length}</button>` : ''}${no.length ? `<details class="plain"><summary>No recipe yet <small>${no.length}</small></summary>${names(no)}</details>` : ''}`; $('#lall')?.addEventListener('click', () => { wide = true; list(); });
    };
    $$('[data-a]').forEach(b => b.onclick = () => { area = b.dataset.a; wide = false; $$('[data-a]').forEach(x => x.setAttribute('aria-pressed', x === b)); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: smooth() }); map.show(AREAS[area][2] && boxOf(AREAS[area][2]), .98); list(); }); list();
  }

  /* ---------- one country ---------- */
  /* the map above its recipes. pick(region) keeps the recipes of one region, or of all */
  function above(box, n, A, S, pick) {
    const counts = countsOf1(Shelf.all()), where = regionSpots(n), N = new Map(); for (const r of A) if (r.region) N.set(r.region, (N.get(r.region) || 0) + 1); for (const [, g] of plan().get(n) || []) if (g && !N.has(g)) N.set(g, 0);
    const spots = [...[...N].filter(([g]) => where.has(g)).map(([g, c]) => ({ at: where.get(g), name: g, n: c, kind: c ? 'reg' : 'reg nil', on: S.region.includes(g), go: () => c && pick(g) })), ...A.filter(r => r.spot).map(r => ({ at: r.spot.at, name: r.spot.name, kind: 'eat', go: () => go(toR(r.id)) }))], one = S.region.length === 1 && where.get(S.region[0]), p = one && spotOf(...one), v = WORLD.lands[n];
    draw(box, { counts, on: n, look: p ? [p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5] : v[3], air: p ? 1 : .82, most: p ? 22 : Math.max(v[3][2] - v[3][0], v[3][3] - v[3][1]) < 3 ? 12 : 26, spots, tap: x => x !== n && go(to(x)) });
  }
  /* "12 dishes to come", by region */
  function coming(n) { const L = plan().get(n) || []; if (!L.length) return ''; const m = new Map(); for (const [d, g] of L) { if (!m.has(g)) m.set(g, []); m.get(g).push(d); } return `<details class="plain soon"><summary>To come <small>${count(L.length, 'dish', 'dishes')}</small></summary>${[...m].map(([g, D]) => `<p>${g ? `<b>${esc(g)}</b> ` : ''}${esc(D.map(d => d.replace(/ \(.*/, '')).join(', '))}</p>`).join('')}</details>`; }
  /* a small picture of the map for the first screen of Recipes */
  const small = () => { const c = countsOf1(Shelf.all()); return `<svg class="wsmall" viewBox="0 0 10000 4400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="sea0" d="${WORLD.rest}"/>${Object.entries(WORLD.lands).map(([n, v]) => `<path class="s${shade(c.get(n))}" d="${v[0]}"/>`).join('')}</svg>`; };
  return { world, above, coming, small, named, to, plan, size: () => countsOf1(Shelf.all()).size, fresh: () => { area = 'world'; } };
})();
