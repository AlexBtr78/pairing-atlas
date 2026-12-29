/* A set of recipes: a category, a country, an ingredient, your mix, or all of them.
   There is one way to show it: groups of cards to push sideways, and all of a group one under the other once it is opened.
   One box takes ingredients, and one sheet holds the filters. */
const Shelf = (() => {
  'use strict';
  /* every recipe there is: the app's, with the cook's changes in place, and the cook's own. Not the deleted ones */
  let L = null, rev = -1; const forget = () => { L = null; Cookbook.all().forEach(r => { r.mains = r.fit = r.kins = r.needs = null; r.tied = false; }); };
  function all() { if (L && rev === Notes.rev) return L; rev = Notes.rev; const H = hiddenIds(), V = new Set(Notes.live('pages').filter(p => p.of && !isBlank(p)).map(p => p.of)); return L = [...yours().map(id => dish(id)), ...Cookbook.all().map(r => V.has(r.id) ? dish(r.id) : r)].filter(r => r && !H.has(r.id)); }
  /* by name, country, kind and taste first, then by what is in it. A word in French or in British English finds the ingredient too */
  function search(s) {
    const w = Cookbook.flat(s).split(' ').filter(Boolean); if (!w.length) return []; const byId = new Map(all().map(r => [r.id, r])), own = all().filter(r => r.own && w.every(x => (' ' + Cookbook.flat([r.name, r.from, ...r.items.map(i => i.t)].join(' '))).includes(' ' + x)));
    const A = Cookbook.search(s).map(r => byId.get(r.id)).filter(Boolean), hit = s.length > 2 && findHits(s, 1, e => isFood(e))[0], also = hit && (hit.as || Cookbook.flat(hit.e.label).includes(w[0])) ? withEnt(hit.e) : [];
    /* "soup leek potato": the kind of dish and what is in it, each word on its own */
    const each = w.length > 1 && !A.length ? w.map(x => { const e = x.length > 2 && findHits(x, 1, isFood)[0]?.e, N = new Set(Cookbook.search(x).map(r => r.id)); if (e) all().forEach(r => uses(r, e) && N.add(r.id)); return N; }) : [];
    return [...new Set([...own, ...A, ...also, ...(each.length ? all().filter(r => each.every(N => N.has(r.id))) : [])])];
  }
  /* the recipes whose steps mention a technique */
  let howMemo = null, howRev = -1; function withHow(id) { if (howRev !== Notes.rev || !howMemo) { howRev = Notes.rev; howMemo = new Map(); for (const r of all()) for (const h of new Set(r.steps.flatMap(s => Hows.inText(s.text).map(x => x.id)))) { if (!howMemo.has(h)) howMemo.set(h, []); howMemo.get(h).push(r); } } return howMemo.get(id) || []; }

  /* ---------- filters ---------- */
  /* what a set is narrowed down to. Kept while the app is open, for each category apart */
  const states = new Map(), blank = () => ({ yes: [], no: [], words: [], max: 0, work: 0, diet: '', feel: [], family: [], from: [], region: [], kind: [], level: [], mine: [], own: false, by: '' }), state = h => { if (!states.has(h)) states.set(h, blank()); return states.get(h); };
  const uses = (r, e) => foodsOf(r).has(e) || holds(r, e), hasWord = (r, w) => (' ' + Cookbook.flat([r.name, r.from, r.region || '', r.family || '', tasteOf(r), r.about || '', ...(r.also || []), ...r.items.map(i => i.t)].join(' '))).includes(' ' + w);
  const FACETS = {
    feel: { name: 'Taste', of: r => r.feel || [], say: v => M.cap(v), fixed: Cookbook.FEELS },
    family: { name: 'Type of dish', of: r => r.family ? [r.family] : [], say: v => v }, kind: { name: 'Category', of: r => r.kinds, say: v => Cookbook.KINDS[v]?.[0] || v }, from: { name: 'Country', of: r => r.from ? [r.from] : [], say: v => v }, region: { name: 'Region', of: r => r.region ? [r.region] : [], say: v => v },
    mine: { name: 'Yours', of: r => [r.own && 'own', r.changed && 'changed', !r.own && kept(r.id) && 'heart', said(r.id).length && 'said'].filter(Boolean), say: v => ({ own: 'Written by you', changed: 'Changed by you', heart: 'With a heart', said: 'With a comment' })[v] || v, fixed: ['own', 'changed', 'heart', 'said'] }
  };
  /* two tastes: both. Two countries or two types of dish: either */
  const TESTS = {
    yes: (r, V) => V.every(s => uses(r, M.bySlug.get(s))), no: (r, V) => !V.some(s => uses(r, M.bySlug.get(s))), words: (r, V) => V.every(w => hasWord(r, w)), max: (r, v) => r.total && r.total <= v, work: (r, v) => (r.active || r.total) && (r.active || r.total) <= v,
    diet: (r, v) => v === 'vegan' ? r.diet === 'vegan' : Cookbook.veg(r), feel: (r, V) => V.every(v => (r.feel || []).includes(v)), family: (r, V) => V.includes(r.family), from: (r, V) => V.includes(r.from), region: (r, V) => V.includes(r.region), kind: (r, V) => r.kinds.some(k => V.includes(k)), level: (r, V) => V.includes(r.level), own: (r, v, L) => !Own.lacks(r, true, L).length, mine: (r, V) => FACETS.mine.of(r).some(v => V.includes(v))
  };
  const isOn = v => Array.isArray(v) ? v.length > 0 : !!v, sift = (A, S, but) => { const T = Object.keys(TESTS).filter(k => k !== but && isOn(S[k])); if (!T.length) return A; const have = T.includes('own') && Own.list(); return A.filter(r => T.every(k => TESTS[k](r, S[k], have))); }, sizeOf = S => Object.keys(TESTS).reduce((n, k) => n + (Array.isArray(S[k]) ? S[k].length : S[k] ? 1 : 0), 0);
  const flip = (S, k, v) => { S[k] = S[k].includes(v) ? S[k].filter(x => x !== v) : [...S[k], v]; }, label = s => M.bySlug.get(s)?.label || s;
  /* every filter that is on, as [words, how to take it off] */
  const active = S => [...S.yes.map(s => ['With ' + label(s), () => flip(S, 'yes', s), M.bySlug.get(s)]), ...S.no.map(s => ['No ' + label(s), () => flip(S, 'no', s)]), ...S.words.map(w => [`“${w}”`, () => flip(S, 'words', w)]), S.max && [`${Cookbook.clock(S.max)} at most`, () => { S.max = 0; }], S.work && [`${Cookbook.clock(S.work)} of work at most`, () => { S.work = 0; }], S.diet && [M.cap(S.diet), () => { S.diet = ''; }], S.own && ['With my tools', () => { S.own = false; }], ...S.level.map(v => [LEVELS[v][0], () => flip(S, 'level', v)]), ...Object.keys(FACETS).flatMap(k => S[k].map(v => [FACETS[k].say(v), () => flip(S, k, v)]))].filter(Boolean);
  /* the ingredients that begin like what is typed and that some of these recipes have, with how many */
  const foodsLike = (q, A) => findHits(q, 24, isFood).map(x => ({ ...x, n: A.filter(r => uses(r, x.e)).length })).filter(x => x.n).slice(0, 8);

  /* ---------- cards ---------- */
  const bits = r => { const E = mainsOf(r).filter(isMain), T = E.slice(0, 4); return `<span class="bits">${T.map(e => `<span>${ball(e.group)}${esc(e.label)}</span>`).join('')}${E.length > 4 ? `<span class="fine">+${E.length - 4}</span>` : ''}</span>`; };
  /* the one card: name, time, how it tastes, what is mainly in it. t: what it takes from the mix */
  /* put: with a + that puts it in the week, as every card has while the week is being filled */
  const card = (r, t, put) => { const p = put === 1 || Week.picking; if (p && !t) t = Week.line(r); return `<li data-rid="${r.id}"${p ? ' class="haveput"' : ''}><a class="rc" href="#${toR(r.id)}" style="${kindHue(r)}"><span class="rct"><b>${esc(twoNames(r.name)[0])}</b><em>${esc(timeOf(r))}</em></span>${tasteOf(r) ? `<span class="tl">${esc(tasteOf(r))}</span>` : ''}${typeof t === 'string' && t ? `<span class="uses">${esc(t)}</span>` : ''}${bits(r)}</a>${p ? Week.plusOf(r.id) : ''}</li>`; };
  const stack = (R, says) => `<ul class="rcs">${R.map(r => card(r, says?.(r))).join('')}</ul>`;

  /* ---------- groups ---------- */
  const BY = { family: 'Type', from: 'Country', region: 'Region', main: 'Ingredient', kind: 'Category', time: 'Time' }, LAST = 'More', T = ['In 30 minutes', 'In an hour', 'In an afternoon', 'Takes longer'];
  function groupsOf(R, by) {
    const m = new Map(), put = (k, r) => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); }; for (const r of R) put((by === 'time' ? !r.total ? '' : r.total <= 30 ? T[0] : r.total <= 60 ? T[1] : r.total <= 180 ? T[2] : T[3] : by === 'main' ? mainsOf(r).filter(isMain).slice(0, 1).map(e => M.cap(e.label))[0] : FACETS[by].of(r).slice(0, 1).map(FACETS[by].say)[0]) || LAST, r);
    if (by !== 'time' && by !== 'region') for (const [k, V] of [...m]) if (V.length < 2 && k !== LAST && m.size > 6) { m.delete(k); V.forEach(r => put(LAST, r)); }
    return [...m].sort((a, b) => (a[0] === LAST) - (b[0] === LAST) || (by === 'time' ? T.indexOf(a[0]) - T.indexOf(b[0]) : b[1].length - a[1].length || a[0].localeCompare(b[0])));
  }
  /* what a set is best divided by: types of dishes when most have one, else country, and the category within a country */
  const bestBy = (A, h) => { const n = k => new Set(A.flatMap(r => FACETS[k].of(r).slice(0, 1))).size; return h.startsWith('map-') ? new Set(A.map(r => r.region).filter(Boolean)).size > 1 ? 'region' : 'kind' : h === 'all' || h.startsWith('with-') ? 'kind' : A.filter(r => r.family).length > A.length * .5 && n('family') > 1 ? 'family' : n('from') > 2 ? 'from' : 'main'; };
  const idOfGroup = t => Cookbook.flat(t).replace(/ /g, '-');
  /* Draws R into a box as groups to push sideways. to: the address a group opens at, or nothing. Few recipes stand one under the other */
  function groups(box, R, by, to, says) {
    const G = groupsOf(R, by); if (R.length < 7 || G.length < 2) { box.innerHTML = stack(R, says); return; }
    box.innerHTML = G.map(([t, V]) => { const href = V.length > 2 && to ? `#${to}--${idOfGroup(t)}` : ''; return `<section><h2>${href ? `<a href="${href}">${esc(t)} <small>${V.length}</small>${chev}</a>` : `${esc(t)} <small>${V.length}</small>`}</h2><ul class="strip rms">${V.slice(0, 12).map(r => card(r, says?.(r))).join('')}${V.length > 12 && href ? `<li class="rest"><a class="rc" href="${href}">See all ${V.length}</a></li>` : ''}</ul></section>`; }).join('');
  }

  /* ---------- the screen ---------- */
  function view(addr) {
    const [h, g] = addr.split('--'), land = h.startsWith('map-') ? Atlas.named(h.slice(4)) : '', k = h.slice(5), kind = h.startsWith('kind-') && Cookbook.KINDS[k], e = h.startsWith('with-') && h !== 'with-mix' ? M.bySlug.get(k) : null, mix = h === 'with-mix' && picks.length ? forMix(picks) : null, every = h === 'all'; if (!kind && !land && !e?.out && !mix && !every) return go(h.startsWith('map-') ? 'map' : 'recipes', 1);
    const A = every ? all() : mix ? mix.L.map(x => x.r) : e ? withEnt(e) : all().filter(r => kind ? r.kinds.includes(k) : r.from === land), hue = kind ? kind[1] : e ? e.group : '', S = state(h), says1 = mix && new Map(mix.L.map(x => [x.r.id, useWords(x, picks)])), says = r => mix ? says1.get(r.id) : '', by = S.by || bestBy(A, h), name = every ? 'All recipes' : mix ? 'With your mix' : e ? 'With ' + e.label : land || kind[0];
    const inGroup = R => g ? (groupsOf(sift(A, { ...S, by: '' }), by).find(x => idOfGroup(x[0]) === g) || groupsOf(A, by).find(x => idOfGroup(x[0]) === g))?.[1].filter(r => R.includes(r)) || [] : R, title = g ? groupsOf(A, by).find(x => idOfGroup(x[0]) === g)?.[0] : ''; if (g && !title) return go(h, 1);
    let n = 24; app.innerHTML = `<div class="screen shelf recipes${hue ? ' tint' : ''}"${hue ? ` style="--c:var(--g-${hue})"` : ''}>${bar()}${land && !g ? '<div class="map" id="map" role="group" aria-label="Map"></div>' : ''}${g ? `<p class="crumbs"><a href="#${h}">${esc(name)}</a></p>` : ''}<h1${(title || name).length > 22 ? ' class="long"' : ''}>${esc(title || name)}</h1>${mix ? `<p class="lead">${mix.of < 2 ? '' : !mix.n ? 'No recipe here uses any of them yet.' : mix.n < 2 ? 'No recipe here uses two of them, so these use one.' : mix.n === mix.of ? `Best match first. Some use all ${mix.of}.` : `Best match first. The most that one uses is ${mix.n} of your ${mix.of}.`}</p>` : ''}
    <div class="want"><form id="wf"><input id="wq" type="search" placeholder="${g ? 'chicken, lemon' : 'With chicken, lemon'}" aria-label="An ingredient the recipe should have" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done"></form><button id="sall"></button></div><div id="hint" class="chips"></div><div id="on" class="chips"></div><div class="under"><p class="cnt" id="cnt" aria-live="polite"></p><div id="rl"></div>${land && !g ? Atlas.coming(land) : ''}</div></div>`;
    const q = $('#wq'), again = () => land && !g ? view(addr) : draw(), draw = () => { if (!$('#rl')) return; // the page was left while the sheet closed
      const R = inGroup(sift(A, S)), box = $('#rl'), on = active(S), size = inGroup(A).length; $('#sall').innerHTML = `${sliders}${on.length ? `<b>${on.length}</b>` : ''}`; $('#sall').setAttribute('aria-label', on.length ? `Filters, ${on.length} on` : 'Filters'); $('#sall').classList.toggle('main', on.length > 0);
      $('#on').innerHTML = on.map(([t, , e], i) => `<button class="tag${e ? '' : ' plaintag'}" data-off="${i}">${e ? ball(e.group) : ''}${esc(t)}${cross}</button>`).join('') + (on.length > 1 ? '<button class="quiet" id="lift">Clear all</button>' : ''); $$('[data-off]').forEach(b => b.onclick = () => { on[+b.dataset.off][1](); n = 24; again(); }); $('#lift')?.addEventListener('click', () => { states.set(h, Object.assign(S, blank(), { by: S.by })); again(); });
      $('#cnt').textContent = R.length === size ? count(size, 'recipe') : `${R.length} of ${count(size, 'recipe')}`;
      if (!R.length) { box.innerHTML = `<p class="none">${on.length ? 'No recipe has all of this. Take one of the filters off.' : 'No recipe here yet.'}</p>`; return; }
      if (g || mix) { box.innerHTML = stack(R.slice(0, n), says) + (R.length > n ? `<button class="more" id="mr">Show ${Math.min(36, R.length - n)} more</button>` : ''); $('#mr')?.addEventListener('click', () => { n += 36; draw(); }); } else groups(box, R, by === 'kind' && kind ? 'family' : by, h, says);
    };
    if ($('#map')) Atlas.above($('#map'), land, A, S, x => { S.region = S.region.includes(x) ? [] : [x]; n = 24; view(addr); });
    askFood($('#wf'), q, $('#hint'), () => inGroup(sift(A, S)), (k, v) => { if (!S[k].includes(v)) flip(S, k, v); n = 24; draw(); });
    $('#sall').onclick = () => sheet(h, A, S, () => { n = 24; if (g && by !== (S.by || bestBy(A, h))) go(h, 1); else if (!g && by !== (S.by || bestBy(A, h))) view(addr); else if ($('#rl')) again(); }); draw();
  }
  const sliders = '<svg viewBox="0 0 24 24" class="ico"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
  /* a box that turns what is typed into an ingredient, or into a plain word when no ingredient fits. took(key, value): 'yes' and an ingredient, or 'words' and a word */
  function askFood(form, q, hint, from, took, key = 'yes') {
    let H = [], tm; const word = () => Cookbook.flat(q.value), take = (k, v) => { q.value = ''; H = []; hint.innerHTML = ''; took(typeof key === 'function' && k === 'yes' ? key() : k, v); };
    const show = () => {
      const s = q.value.trim(), A = s.length > 1 ? from() : []; H = s.length > 1 ? foodsLike(s, A) : []; const w = word(), n = s.length > 1 ? A.filter(r => hasWord(r, w)).length : 0;
      hint.innerHTML = H.map((x, i) => `<button type="button" class="tag" data-h="${i}">${ball(x.e.group)}${esc(x.e.label)}${x.as ? ` (${esc(x.as)})` : ''} <small>${x.n}</small></button>`).join('') + (n && !H.some(x => Cookbook.flat(x.e.label) === w) ? `<button type="button" class="tag plaintag" data-w1>“${esc(s)}” anywhere <small>${n}</small></button>` : '') + (s.length > 1 && !H.length && !n ? '<p class="fine">None of these recipes has that.</p>' : '');
      $$('[data-h]', hint).forEach(b => b.onclick = () => take('yes', H[+b.dataset.h].e.slug)); $('[data-w1]', hint)?.addEventListener('click', () => take('words', w));
    };
    q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(show, 100); });
    form.onsubmit = ev => { ev.preventDefault(); clearTimeout(tm); const s = q.value.trim(); if (!s) return q.blur(); const many = s.split(/\s*(?:,|\+| and | et )\s*/i).filter(x => x.length > 1); if (many.length > 1) { const E = many.map(x => [x, foodsLike(x, from())[0]]); E.forEach(([x, f]) => take(f ? 'yes' : 'words', f ? f.e.slug : Cookbook.flat(x))); return; } show(); if (H.length) take('yes', H[0].e.slug); else if (word()) take('words', word()); };
  }

  /* ---------- all the filters ---------- */
  const TIMES = [10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 480, 0], WORK = [5, 10, 15, 20, 30, 45, 60, 90, 120, 0];
  function sheet(h, A, S, redrawn) {
    const wide = new Set(); openSheet('', s => {
      const box = $('.sbody', s); let mode = 'yes';
      const slider = (k, name, steps, of) => { const at = S[k] ? steps.indexOf(S[k]) : steps.length - 1, R = sift(A, S, k), N = steps.map((v, i) => R.filter(r => { const t = of(r); return t && t > (steps[i - 1] || 0) && (!v || t <= v); }).length), top = Math.max(1, ...N); return `<div class="slide1"><p><b>${name}</b><output id="o-${k}">${sayTime(S[k])}</output></p><div class="hist" id="h-${k}" aria-hidden="true">${N.map((n, i) => `<i class="${i > at ? 'out' : ''}" style="height:${n ? 8 + n / top * 92 : 3}%"></i>`).join('')}</div><input type="range" id="s-${k}" min="0" max="${steps.length - 1}" step="1" value="${at}" style="--at:${at / (steps.length - 1)}" aria-label="${name}" aria-valuetext="${sayTime(S[k])}"></div>`; };
      const sayTime = v => v ? `${Cookbook.clock(v)} at most` : 'Any time', chips = k => {
        const F = FACETS[k], R = sift(A, S, k === 'feel' ? '' : k), n = new Map(); for (const r of A) for (const v of F.of(r)) n.set(v, 0); for (const r of R) for (const v of F.of(r)) n.set(v, (n.get(v) || 0) + 1); let V = F.fixed ? F.fixed.filter(v => n.has(v)) : [...n.keys()].sort((a, b) => S[k].includes(b) - S[k].includes(a) || n.get(b) - n.get(a) || F.say(a).localeCompare(F.say(b))); if (V.length < 2 && !S[k].length && k !== 'mine') return ''; if (!V.length) return '';
        const cut1 = !F.fixed && V.length > 10 && !wide.has(k), more = V.length; if (cut1) V = V.slice(0, 8); else if (!F.fixed && more > 10) V.sort((a, b) => F.say(a).localeCompare(F.say(b))); return `<h3>${F.name}</h3><div class="chips">${V.map(v => `<button class="tag plaintag${n.get(v) || S[k].includes(v) ? '' : ' nil'}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${S[k].includes(v)}">${esc(F.say(v))} <small>${n.get(v)}</small></button>`).join('')}${cut1 ? `<button class="tag plaintag" data-wide="${k}">All ${more}</button>` : ''}</div>`;
      };
      const seg = (id, O, v) => `<div class="seg" role="group">${O.map(([x, t]) => `<button data-${id}="${x}" aria-pressed="${x === v}">${t}</button>`).join('')}</div>`, opts = Object.entries(BY).filter(([x]) => !(x === 'kind' && h.startsWith('kind-')) && !(x === 'from' && h.startsWith('map-')) && !(x === 'region' && !(h.startsWith('map-') && A.some(r => r.region))));
      const draw = () => {
        const y = s.scrollTop, LV1 = sift(A, S, 'level');
        box.innerHTML = `<div class="ask"><h2>Filters</h2></div>${slider('max', 'Time in all', TIMES, r => r.total)}${slider('work', 'Your own work', WORK, r => r.active || r.total)}
        <h3>Ingredients</h3>${seg('m', [['yes', 'With'], ['no', 'Without']], mode)}<form id="ff" class="sadd"><input id="fq" type="search" placeholder="${mode === 'yes' ? 'chicken, lemon' : 'peanuts, coriander'}" aria-label="Ingredient" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="done"></form><div class="chips" id="fh"></div>${S.yes.length + S.no.length + S.words.length ? `<div class="chips" id="fon">${[...S.yes.map(v => ['yes', v]), ...S.no.map(v => ['no', v]), ...S.words.map(v => ['words', v])].map(([k, v]) => `<button class="tag plaintag" aria-pressed="true" data-k="${k}" data-v="${esc(v)}">${k === 'yes' ? 'With ' + esc(label(v)) : k === 'no' ? 'No ' + esc(label(v)) : `“${esc(v)}”`}${cross}</button>`).join('')}</div>` : ''}
        <h3>Tools</h3><button class="sw" id="myt" role="switch" aria-checked="${S.own}"><span><b>Only with my tools</b><small>${sift(A, { ...S, own: true }).length} of ${sift(A, S, 'own').length} recipes</small></span><i></i></button><p class="fine"><a href="#know-mytools">${Own.set() ? `Change my tools, ${Own.list().size} ticked` : 'Say which tools you have'}</a></p>
        ${chips('feel')}<h3>Diet</h3>${seg('diet', [['', 'Any'], ['vegetarian', 'Vegetarian'], ['vegan', 'Vegan']], S.diet)}
        <h3>Difficulty</h3><ul class="lvls">${Object.entries(LEVELS).map(([v, [t, d]]) => `<li><button data-k="level" data-v="${v}" aria-pressed="${S.level.includes(v)}">${dots(v)}<span><b>${t}</b><small>${d}</small></span><em>${LV1.filter(r => r.level === v).length}</em></button></li>`).join('')}</ul>
        ${chips('family')}${h.startsWith('kind-') ? '' : chips('kind')}${chips('from')}${h.startsWith('map-') ? chips('region') : ''}${chips('mine')}<h3>Sort into groups by</h3>${seg('by', opts, S.by || bestBy(A, h))}
        <div class="act"><button class="main" data-x id="show"></button>${sizeOf(S) ? '<button id="none">Clear</button>' : ''}</div>`; s.scrollTop = y; tell();
        for (const [k, steps] of [['max', TIMES], ['work', WORK]]) { const i = $('#s-' + k, box); i.oninput = () => { S[k] = steps[+i.value]; $('#o-' + k, box).textContent = sayTime(S[k]); i.setAttribute('aria-valuetext', sayTime(S[k])); i.style.setProperty('--at', i.value / (steps.length - 1)); $$(`#h-${k} i`, box).forEach((x, n) => x.classList.toggle('out', n > +i.value)); tell(); }; i.onchange = () => { redrawn(); draw(); $('#s-' + k, box)?.focus({ preventScroll: true }); }; }
        $$('[data-k]', box).forEach(b => b.onclick = () => { flip(S, b.dataset.k, b.dataset.v); redrawn(); draw(); }); $('#myt', box).onclick = () => { S.own = !S.own; redrawn(); draw(); $('#myt', box).focus({ preventScroll: true }); }; $$('[data-diet]', box).forEach(b => b.onclick = () => { S.diet = b.dataset.diet; redrawn(); draw(); }); $$('[data-by]', box).forEach(b => b.onclick = () => { S.by = b.dataset.by; draw(); }); $$('[data-wide]', box).forEach(b => b.onclick = () => { wide.add(b.dataset.wide); draw(); });
        $$('[data-m]', box).forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); $('#fq', box).focus(); }); $('#none', box)?.addEventListener('click', () => { Object.assign(S, blank(), { by: S.by }); redrawn(); draw(); });
        askFood($('#ff', box), $('#fq', box), $('#fh', box), () => sift(A, S), (k, v) => { if (!S[k].includes(v)) flip(S, k, v); redrawn(); draw(); }, () => mode);
      }, tell = () => { const n = sift(A, S).length; $('#show', box).textContent = n ? `Show ${count(n, 'recipe')}` : 'No recipe has all of this'; }; draw();
    }, redrawn);
  }
  return { card, state, mini: card, stack, groups, all, search, withHow, view, forget, uses };
})();
