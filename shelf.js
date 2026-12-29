/* A category of recipes: by kind, by kitchen, by an ingredient, or all of them. Four ways to look at it, and filters that the cook sets. */
const Shelf = (() => {
  'use strict';
  /* every recipe there is: the app's, with the cook's changes in place, and the cook's own */
  let L = null, rev = -1; const forget = () => { L = null; Cookbook.all().forEach(r => { r.mains = r.fit = r.kins = null; r.tied = false; }); };
  function all() { if (L && rev === Notes.rev) return L; rev = Notes.rev; const H = hiddenIds(), V = new Set(Notes.live('pages').filter(p => p.of && !isBlank(p)).map(p => p.of)); return L = [...yours().map(id => dish(id)), ...Cookbook.all().map(r => V.has(r.id) ? dish(r.id) : r)].filter(r => r && !H.has(r.id)); }
  /* by name, country, kind and taste first, then by what is in it. A word in French or in British English finds the ingredient too */
  function search(s) {
    const w = Cookbook.flat(s).split(' ').filter(Boolean); if (!w.length) return []; const byId = new Map(all().map(r => [r.id, r])), own = all().filter(r => r.own && w.every(x => (' ' + Cookbook.flat([r.name, r.from, ...r.items.map(i => i.t)].join(' '))).includes(' ' + x)));
    const A = Cookbook.search(s).map(r => byId.get(r.id)).filter(Boolean), hit = s.length > 2 && findHits(s, 1, e => isFood(e))[0], also = hit && (hit.as || Cookbook.flat(hit.e.label).includes(w[0])) ? withEnt(hit.e) : []; return [...new Set([...own, ...A, ...also])];
  }
  /* the recipes whose steps mention a technique */
  let howMemo = null, howRev = -1; function withHow(id) { if (howRev !== Notes.rev || !howMemo) { howRev = Notes.rev; howMemo = new Map(); for (const r of all()) for (const h of new Set(r.steps.flatMap(s => Hows.inText(s.text).map(x => x.id)))) { if (!howMemo.has(h)) howMemo.set(h, []); howMemo.get(h).push(r); } } return howMemo.get(id) || []; }

  /* ---------- filters ---------- */
  /* each is written as "feel:spicy". Within one kind of filter either will do, between two kinds both must fit */
  const has = (r, w) => (' ' + Cookbook.flat([r.name, r.family || '', tasteOf(r), ...r.items.map(i => i.t)].join(' '))).includes(' ' + w), TIMES = [['15', '15 min at most'], ['30', '30 min at most'], ['60', '1 hour at most'], ['work20', '20 min of work at most']];
  const FACETS = {
    main: { name: 'Main ingredient', of: r => mainsOf(r).filter(isMain).slice(0, 3).map(e => e.slug), say: v => M.cap(M.bySlug.get(v)?.label || v), top: 18 },
    time: { name: 'Time', of: r => TIMES.filter(([v]) => v === 'work20' ? (r.active || r.total) && (r.active || r.total) <= 20 : r.total && r.total <= +v).map(x => x[0]), say: v => TIMES.find(x => x[0] === v)?.[1] || v, fixed: TIMES.map(x => x[0]) },
    diet: { name: 'Diet', of: r => r.diet === 'vegan' ? ['vegetarian', 'vegan'] : r.diet === 'vegetarian' ? ['vegetarian'] : [], say: v => M.cap(v), fixed: ['vegetarian', 'vegan'] },
    feel: { name: 'Taste', of: r => r.feel || [], say: v => M.cap(v), fixed: Cookbook.FEELS },
    family: { name: 'Family of dishes', of: r => r.family ? [r.family] : [], say: v => v, top: 24 },
    from: { name: 'Country', of: r => r.from ? [r.from] : [], say: v => v, top: 40 },
    kind: { name: 'Kind', of: r => r.kinds, say: v => Cookbook.KINDS[v]?.[0] || v, top: 20 },
    level: { name: 'Level', of: r => r.level ? [r.level] : [], say: v => ({ easy: 'Easy', medium: 'Some practice', hard: 'Takes practice' })[v] || v, fixed: ['easy', 'medium', 'hard'] },
    mine: { name: 'Yours', of: r => [r.own && 'own', r.changed && 'changed', !r.own && kept(r.id) && 'heart', said(r.id).length && 'said'].filter(Boolean), say: v => ({ own: 'Written by you', changed: 'Changed by you', heart: 'With a heart', said: 'With a comment' })[v] || v, fixed: ['own', 'changed', 'heart', 'said'] },
    word: { name: 'A word of your own', of: () => [], say: v => `With “${v}”` }
  };
  const cut = f => { const i = f.indexOf(':'); return [f.slice(0, i), f.slice(i + 1)]; }, sayOf = f => { const [k, v] = cut(f); return FACETS[k]?.say(v) || v; };
  const passes = (r, S) => { const by = {}; for (const f of S) { const [k, v] = cut(f); (by[k] ||= []).push(v); } return Object.entries(by).every(([k, V]) => k === 'word' ? V.every(v => has(r, v)) : !FACETS[k] || FACETS[k].of(r).some(v => V.includes(v))); };
  const chosen = new Map(), sel = h => { if (!chosen.has(h)) chosen.set(h, new Set()); return chosen.get(h); };
  /* the values that say something about these recipes, with how many have each */
  function valuesOf(A, k) { const n = new Map(); for (const r of A) for (const v of new Set(FACETS[k].of(r))) n.set(v, (n.get(v) || 0) + 1); const F = FACETS[k]; return (F.fixed ? F.fixed.filter(v => n.get(v)).map(v => [v, n.get(v)]) : [...n].filter(x => x[1] > 1 || A.length < 12).sort((a, b) => b[1] - a[1] || FACETS[k].say(a[0]).localeCompare(FACETS[k].say(b[0]))).slice(0, F.top)).map(([v, c]) => [`${k}:${v}`, c]); }
  /* how many recipes each filter would leave, next to the ones already on */
  function reach(A, S) {
    const memo = {}; return f => { const [k, v] = cut(f); if (k === 'word') return A.filter(r => passes(r, [...S, f])).length; if (!memo[k]) { const n = memo[k] = new Map(), rest = [...S].filter(x => cut(x)[0] !== k); for (const r of A) if (passes(r, rest)) for (const v of new Set(FACETS[k].of(r))) n.set(v, (n.get(v) || 0) + 1); } return memo[k].get(v) || 0; };
  }
  /* the buttons above the list: the cook's own choice, or else the ones that divide this category best */
  const pinKey = h => 's-' + h.replace(/[^\w-]/g, '').slice(0, 60), pinned = h => Notes.get('kb', pinKey(h))?.f.pins?.split('\n').filter(Boolean) || null;
  function autoPins(A, h) {
    const good = L => L.filter(([, c]) => c > 2 && c < A.length * .8).map(x => x[0]), out = [...good(valuesOf(A, 'family')).slice(0, 4), ...good(valuesOf(A, 'main')).slice(0, h.startsWith('with-') ? 2 : 4), ...good([...valuesOf(A, 'time')].filter(x => x[0] === 'time:30')), ...good(valuesOf(A, 'diet')).slice(0, 1), ...good(valuesOf(A, 'feel')).sort((a, b) => valuesOf(A, 'feel').find(x => x[0] === b)[1] - valuesOf(A, 'feel').find(x => x[0] === a)[1]).slice(0, 3)]; return out.slice(0, 10);
  }

  /* ---------- the four ways ---------- */
  const VIEWS = { cards: 'Cards', groups: 'Groups', deck: 'One by one', list: 'List' }, ORDER = { name: 'A to Z', time: 'Quickest first', match: 'Best pairings first', easy: 'Easiest first' };
  const bits = r => { const E = mainsOf(r).filter(isMain), T = E.slice(0, 4); return `<span class="bits">${T.map(e => `<span>${ball(e.group)}${esc(e.label)}</span>`).join('')}${E.length > 4 ? `<span class="fine">+${E.length - 4}</span>` : ''}</span>`; };
  const fitWords = r => { const F = fitOf(r), b = F.yes.length; return F.E.length < 2 ? '' : F.bad.length ? `${F.bad[0][0].label} and ${F.bad[0][1].label} are advised against` : b === F.all ? 'All its ingredients match' : `${b} of ${F.all} pairs match`; };
  const small = r => [timeOf(r), r.own ? 'yours' : r.changed ? 'changed by you' : '', LEVEL[r.level]].filter(Boolean).join(' · ');
  const useLine = t => t ? `<span class="uses">${esc(t)}</span>` : '', card = (r, t) => `<li><a class="rc" href="#${toR(r.id)}" style="${kindHue(r)}"><span class="rct"><b>${esc(twoNames(r.name)[0])}</b><em>${esc(timeOf(r))}</em></span>${tasteOf(r) ? `<span class="tl">${esc(tasteOf(r))}</span>` : ''}${useLine(t)}${bits(r)}</a></li>`;
  const mini = (r, t) => `<li><a class="rm" href="#${toR(r.id)}" style="${kindHue(r)}"><b>${esc(twoNames(r.name)[0])}</b>${typeof t === 'string' && t ? useLine(t) : `<span class="tl">${esc(tasteOf(r))}</span>`}<small>${esc(timeOf(r))}</small></a></li>`;
  const big = (r, t) => { const [a, b] = twoNames(r.name); return `<li><a class="rb" href="#${toR(r.id)}" style="${kindHue(r)}"><span class="rbp">${kindIcon(r.kind)}</span><b>${esc(a)}</b>${b ? `<i>${esc(b)}</i>` : ''}<span class="tl">${esc(tasteOf(r))}</span>${(r.feel || []).length ? `<span class="feels">${r.feel.map(f => `<span>${esc(f)}</span>`).join('')}</span>` : ''}${useLine(t)}${bits(r)}<small>${esc([small(r), r.from].filter(Boolean).join(' · '))}</small><small>${esc(M.cap(fitWords(r)))}</small></a></li>`; };
  const BY = { family: 'dish', from: 'country', main: 'main ingredient', kind: 'kind', feel: 'taste', time: 'time' };
  function groupsOf(R, by) {
    const m = new Map(), put = (k, r) => { if (!m.has(k)) m.set(k, []); m.get(k).push(r); }, last = 'Others'; for (const r of R) { const V = by === 'time' ? [!r.total ? last : r.total <= 30 ? 'In 30 minutes' : r.total <= 60 ? 'In an hour' : r.total <= 180 ? 'In an afternoon' : 'Takes longer'] : by === 'feel' ? (r.feel || []).map(sayAs('feel')) : by === 'main' ? mainsOf(r).slice(0, 1).map(e => M.cap(e.label)) : FACETS[by].of(r).slice(0, 1).map(sayAs(by)); if (V.length) V.forEach(v => put(v, r)); else put(last, r); }
    if (by !== 'time' && by !== 'feel') for (const [k, V] of [...m]) if (V.length < 2 && k !== last && m.size > 6) { m.delete(k); V.forEach(r => put(last, r)); }
    const T = ['In 30 minutes', 'In an hour', 'In an afternoon', 'Takes longer']; return [...m].sort((a, b) => (a[0] === last) - (b[0] === last) || (by === 'time' ? T.indexOf(a[0]) - T.indexOf(b[0]) : b[1].length - a[1].length || a[0].localeCompare(b[0])));
  }
  const sayAs = k => v => FACETS[k].say(v);
  /* what a category is best divided by: families of dishes when most have one, else country, and the kind of dish within a country */
  const bestBy = (A, h) => { const n = k => new Set(A.flatMap(r => FACETS[k].of(r).slice(0, 1))).size; return h.startsWith('from-') || h === 'all' || h.startsWith('with-') ? 'kind' : A.filter(r => r.family).length > A.length * .5 && n('family') > 1 ? 'family' : n('from') > 2 ? 'from' : 'main'; };

  function view(h) {
    const k = h.slice(5), kind = h.startsWith('kind-') && Cookbook.KINDS[k], place = h.startsWith('from-') && Cookbook.PLACES[k], e = h.startsWith('with-') && h !== 'with-mix' ? M.bySlug.get(k) : null, mix = h === 'with-mix' && picks.length ? forMix(picks) : null, every = h === 'all'; if (!kind && !place && !e?.out && !mix && !every) return go('recipes', 1);
    const A = every ? all() : mix ? mix.L.map(x => x.r) : e ? withEnt(e) : all().filter(r => kind ? r.kinds.includes(k) : r.place === k), g = kind ? kind[1] : e ? e.group : '', S = sel(h), set = store.get('look', {}); let look = VIEWS[set.view] ? set.view : 'cards', by = set['by-' + h] || bestBy(A, h), order = mix ? 'mix' : ORDER[set.order] ? set.order : 'name', n = 24; const uses = mix && new Map(mix.L.map(x => [x.r.id, useWords(x, picks)])), says = r => mix ? uses.get(r.id) : '';
    const save = o => { Object.assign(set, o); store.set('look', set); };
    app.innerHTML = `<div class="screen shelf recipes${g ? ' tint' : ''}"${g ? ` style="--c:var(--g-${g})"` : ''}>${bar()}<h1>${every ? 'All recipes' : mix ? 'With your mix' : e ? 'With ' + esc(e.label) : (kind || place)[0]}</h1>${mix ? `<p class="lead">${mix.of < 2 ? '' : !mix.n ? 'No recipe here uses any of them yet.' : mix.n < 2 ? 'No recipe here uses two of them, so these use one.' : mix.n === mix.of ? `Best match first. Some use all ${mix.of}.` : `Best match first. The most that one uses is ${mix.n} of your ${mix.of}.`}</p>` : ''}
    <div class="strip sift" id="sift"></div><div class="under"><div class="seg" role="group" aria-label="How to show them">${Object.entries(VIEWS).map(([v, t]) => `<button data-view="${v}" aria-pressed="${v === look}">${t}</button>`).join('')}</div><p class="lookbar"><span id="cnt" aria-live="polite"></span><label id="byl"></label></p><div id="rl"></div></div></div>`;
    const chips = () => {
      const P = pinned(h) || autoPins(A, h), on = [...S].filter(f => !P.includes(f)); $('#sift').innerHTML = `<button class="tag plaintag" id="sall">${sliders}Filter${S.size ? ` ${S.size}` : ''}</button>${[...on, ...P].map(f => `<button class="tag plaintag" data-f="${esc(f)}" aria-pressed="${S.has(f)}">${esc(sayOf(f))}</button>`).join('')}`; dim();
      $('#sall').onclick = () => sheet(h, A, S, () => { n = 24; chips(); draw(); }); $$('#sift [data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f; if (S.has(f)) S.delete(f); else S.add(f); b.setAttribute('aria-pressed', S.has(f)); $('#sall').innerHTML = `${sliders}Filter${S.size ? ` ${S.size}` : ''}`; n = 24; draw(); dim(); });
    }, dim = () => { const R = reach(A, S); $$('#sift [data-f]').forEach(b => b.classList.toggle('nil', !S.has(b.dataset.f) && !R(b.dataset.f))); };
    const sorted = R => { const nm = (a, b) => a.name.localeCompare(b.name), share = r => { const F = fitOf(r); return F.E.length < 2 ? -1 : (F.yes.length - F.bad.length * 2) / F.all + Math.min(F.all, 30) / 1000; }, lv = { easy: 0, medium: 1, hard: 2 }; return order === 'mix' ? R : R.slice().sort(order === 'time' ? (a, b) => (a.total || 1e6) - (b.total || 1e6) || nm(a, b) : order === 'match' ? (a, b) => share(b) - share(a) || nm(a, b) : order === 'easy' ? (a, b) => (lv[a.level] ?? 3) - (lv[b.level] ?? 3) || nm(a, b) : nm); };
    const draw = () => {
      const R = sorted(A.filter(r => passes(r, S))), box = $('#rl'), sel1 = (id, O, v) => `<select id="${id}">${Object.entries(O).map(([x, t]) => `<option value="${x}"${x === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`; $('#cnt').textContent = R.length === A.length ? count(A.length, 'recipe') : `${R.length} of ${A.length}`;
      $('#byl').innerHTML = look === 'groups' ? 'by ' + sel1('by', BY, by) : sel1('ord', mix ? { mix: 'Best for your mix', ...ORDER } : ORDER, order); $('#by')?.addEventListener('change', ev => { by = ev.target.value; save({ ['by-' + h]: by }); draw(); }); $('#ord')?.addEventListener('change', ev => { order = ev.target.value; if (!mix) save({ order }); draw(); });
      if (!R.length) { box.innerHTML = `<p class="none">Nothing with these filters.</p><button id="lift">Take them all off</button>`; $('#lift').onclick = () => { S.clear(); chips(); draw(); }; return; }
      const more1 = `${R.length > n ? `<button class="more" id="mr">Show ${Math.min(36, R.length - n)} more</button>` : ''}`;
      if (look === 'cards') box.innerHTML = `<ul class="rcs">${R.slice(0, n).map(r => card(r, says(r))).join('')}</ul>${more1}`;
      else if (look === 'list') box.innerHTML = `<ul class="res recs">${R.slice(0, n + 16).map(r => recRow(r, says(r))).join('')}</ul>${R.length > n + 16 ? more1 : ''}`;
      else if (look === 'deck') { box.innerHTML = `<ul class="deck">${R.slice(0, 60).map(r => big(r, says(r))).join('')}</ul><p class="fine deckn"><span id="dn">1</span> of ${Math.min(60, R.length)}${R.length > 60 ? `. Filter to see the other ${R.length - 60}` : ''}</p>`; const d = $('.deck', box); d.onscroll = () => { const x = $('#dn'); if (x) x.textContent = Math.min(d.children.length, Math.round(d.scrollLeft / d.firstChild.offsetWidth) + 1); }; }
      else box.innerHTML = groupsOf(R, by).map(([t, V]) => `<section><h2>${esc(M.cap(t))} <small>${V.length}</small></h2><ul class="strip rms">${V.slice(0, 30).map(r => mini(r, says(r))).join('')}</ul></section>`).join('');
      $('#mr')?.addEventListener('click', () => { n += 36; draw(); });
    };
    $$('[data-view]').forEach(b => b.onclick = () => { look = b.dataset.view; save({ view: look }); $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b)); n = 24; draw(); }); chips(); draw();
  }
  const sliders = '<svg viewBox="0 0 24 24" class="ico"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>';
  /* all the filters of a category. With "Choose the buttons" the same list sets which ones stay above the recipes */
  function sheet(h, A, S, redrawn) {
    let edit = false, P = null;
    openSheet('', s => {
      const box = $('.sbody', s), left = () => A.filter(r => passes(r, S)).length;
      const draw = () => {
        const words = [...new Set([...S, ...(P || [])])].filter(f => f.startsWith('word:')), on = f => edit ? P.includes(f) : S.has(f), y = s.scrollTop;
        box.innerHTML = `<h2>${edit ? 'Your buttons' : 'Filter'}</h2>${edit ? '<p>Tap the filters you want to keep above this category.</p>' : ''}${Object.keys(FACETS).filter(k => k !== 'word' && !(k === 'kind' && h.startsWith('kind-'))).map(k => { const V = valuesOf(A, k); return V.length > (FACETS[k].fixed ? 0 : 1) ? `<h3>${FACETS[k].name}</h3><div class="chips">${V.map(([f, c]) => `<button class="tag plaintag" data-f="${esc(f)}" aria-pressed="${on(f)}">${esc(sayOf(f))} <small>${c}</small></button>`).join('')}</div>` : ''; }).join('')}
        <h3>${FACETS.word.name}</h3>${words.length ? `<div class="chips">${words.map(f => `<button class="tag plaintag" data-f="${esc(f)}" aria-pressed="${on(f)}">${esc(sayOf(f))}</button>`).join('')}</div>` : ''}<form class="sadd" id="wform"><input id="wadd" maxlength="40" placeholder="coconut, oven, crunchy" aria-label="A word to filter by" autocapitalize="off" autocomplete="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
        <div class="act">${edit ? `<button class="main" id="pok">Keep these</button><button id="pauto">Let the app choose</button>` : `<button class="main" data-x id="show"></button><button id="pedit">Choose the buttons</button>${S.size ? '<button class="quiet" id="none">Clear</button>' : ''}`}</div>`; s.scrollTop = y; tell();
        $$('[data-f]', box).forEach(b => b.onclick = () => { const f = b.dataset.f; if (edit) P = P.includes(f) ? P.filter(x => x !== f) : [...P, f]; else if (S.has(f)) S.delete(f); else S.add(f); b.setAttribute('aria-pressed', on(f)); tell(); if (!edit) redrawn(); });
        $('#wform', box).onsubmit = e => { e.preventDefault(); const v = Cookbook.flat($('#wadd', box).value); if (!v) return; const f = 'word:' + v; if (edit) P = [...new Set([...P, f])]; else { S.add(f); redrawn(); } draw(); };
        $('#pedit', box)?.addEventListener('click', () => { edit = true; P = pinned(h) || autoPins(A, h); draw(); s.scrollTop = 0; }); $('#none', box)?.addEventListener('click', () => { S.clear(); redrawn(); draw(); });
        const end = say => { edit = false; closeSheet(); redrawn(); toast(say); }; $('#pok', box)?.addEventListener('click', () => { Notes.save('kb', pinKey(h), { k: 'sift', f: { pins: P.join('\n') } }); end('Your buttons are set.'); }); $('#pauto', box)?.addEventListener('click', () => { Notes.drop('kb', pinKey(h)); end('The app chooses again.'); });
      }, tell = () => { const b = $('#show', box); if (b) b.textContent = `Show ${count(left(), 'recipe')}`; if (edit) return; const R = reach(A, S); $$('[data-f]', box).forEach(x => { const c = R(x.dataset.f), t = $('small', x); if (t) t.textContent = c; x.classList.toggle('nil', !c && !S.has(x.dataset.f)); }); }; draw();
    });
  }
  return { mini, all, search, withHow, view, forget, set: (h, F) => chosen.set(h, new Set(F)) };
})();
