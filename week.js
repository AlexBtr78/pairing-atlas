/* The week: what to make and eat on which day, and what to buy for it. It starts empty and only the cook fills it.
   While they do, every recipe card has a +, and the days stand at the bottom of the screen in place of the tabs. As soon as a meal is chosen, the same place shows others that use up what it makes you buy. */
const Week = (() => {
  'use strict';
  const MEALS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Other' }, ORDER = Object.keys(MEALS), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const at = d => new Date(d + 'T12:00'), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, plus = (d, n) => { const x = at(d); x.setDate(x.getDate() + n); return iso(x); }, monday = d => plus(d, -((at(d).getDay() + 6) % 7)), nameOf = d => DAYS[(at(d).getDay() + 6) % 7], dayNo = d => at(d).getDate();
  let first = '', aim = null, last = ''; // the Monday of the week on show, and while recipes are being picked, the day and meal they go to and the meal put in last
  const start = () => first ||= monday(today()), days = (m = start()) => DAYS.map((_, i) => plus(m, i));
  const spanOf = m => { const a = at(m), b = at(plus(m, 6)), mo = d => d.toLocaleDateString('en-GB', { month: 'short' }); return `${a.getDate()}${mo(a) === mo(b) ? '' : ' ' + mo(a)} – ${b.getDate()} ${mo(b)}`; }, weekName = m => { const n = Math.round((at(m) - at(monday(today()))) / 6048e5); return n === 0 ? 'This week' : n === 1 ? 'Next week' : n === -1 ? 'Last week' : spanOf(m); };
  const again = () => { const y = scrollY; view(here); scrollTo(0, y); }; // the week, drawn anew under an open sheet
  /* ---------- what is planned ---------- */
  const mealOf = p => MEALS[p.m] ? p.m : 'dinner', recOf = p => p.r ? dish(p.r) : null, titleFor = p => { const r = recOf(p); return r ? twoNames(r.name)[0] : p.t || 'Something'; };
  const plans = (m = start()) => { const D = new Set(days(m)); return Notes.live('plan').filter(p => D.has(p.d) && (p.r || p.t)).sort((a, b) => a.d.localeCompare(b.d) || ORDER.indexOf(mealOf(a)) - ORDER.indexOf(mealOf(b)) || a.id.localeCompare(b.id)); };
  const on = d => plans(monday(d)).filter(p => p.d === d), hue = p => { const r = recOf(p); return r ? kindHue(r) : ''; };
  /* how much of a recipe a planned meal makes. An empty number is the recipe's own */
  const timesOf = p => { const r = recOf(p), b = r && baseOf(r), n = parseFloat(p.serves); return b && n ? n / b : 1; }, whomOf = p => { const r = recOf(p); if (!r || !baseOf(r)) return ''; return batch(r) ? 'makes ' + neat(Amt.scale(r.serves.slice(6), timesOf(p))) : 'for ' + (parseFloat(p.serves) || baseOf(r)); };
  const usual = r => batch(r) || !baseOf(r) ? '' : String(store.get('weekfor', '') || ''); // the number of people planned for last
  function add(r, d = aim.d, m = aim.m) { const id = Notes.newId('w'); Notes.save('plan', id, { d, m, r: r.id, t: twoNames(r.name)[0], serves: usual(r) }); return id; }
  const addText = (t, d = aim.d, m = aim.m) => { const id = Notes.newId('w'); Notes.save('plan', id, { d, m, r: '', t, serves: '' }); return id; };
  function drop(id, after) { const was = Notes.drop('plan', id); if (!was) return; const rest = Notes.live('plan').filter(p => p.x === id).map(p => [p.id, Notes.drop('plan', p.id)]); after?.(); toast(`${was.t || 'It'} is off ${nameOf(was.d)}.`, ['Undo', () => { Notes.restore('plan', id, was); rest.forEach(([i, v]) => Notes.restore('plan', i, v)); if (/^week/.test(here)) again(); dock(); }]); }

  /* ---------- what the week shares ---------- */
  /* What sharing an ingredient saves: 3 for what is sold in a bunch, a pot or a head and spoils before one dish has used it up, 2 for meat, fish and other fresh things, 1 for spring onions, tomatoes and jars that keep. Nothing for what is in every kitchen: onions, garlic, carrots, eggs, butter, spices, dried herbs */
  const COMMON = /^(onions?|red onions|white onions|garlic|garlic paste|shallots?|carrots?|potatoes|red potatoes|butter|unsalted butter|salted butter|clarified butter|ghee|eggs?|eggs yolk|egg whites?|egg yolks?|hard-boiled eggs|milk|condensed milk|evaporated milk|lemons?|lemon juice|lemon zest|limes?|lime juice|raisins|cheese|meats|fish|herbs|fresh herbs|greens|vegetables|fruits|seafood|bay lea(f|ves)|Indian bay leaves|bouquet garni|herbes de Provence|rose|dried .*|.* flowers|bonito flakes|nori|kombu|aonori|wakame)$/i;
  const SPOILS = /^(celery|cabbage|napa cabbage|savoy cabbage|red cabbage|daikon|leeks|spinach|bean sprouts|soybean sprouts|water spinach|bok choy|kale|chard|fennel|lettuce|radishes|cauliflower|pumpkin|bamboo shoots|coconut milk|tofu|kimchi|sauerkraut|bacon|smoked bacon|lardons|pancetta|ham|puff pastry|corn tortillas|wonton wrappers|rice noodles|anchovies)$/i, KEEPS = /^(tomatoes|scallions|soy sauce|Parmesan cheese)$/i, JAR = /^(doubanjiang|gochujang|doenjang|white miso|miso|tahini|tomato paste|shrimp paste|curry paste|Thai red curry paste|harissa|hoisin sauce|oyster sauce|black olives|green olives|capers|tamarind|tamarind paste|preserved mustard greens|dry white wine|red wine|Shaoxing wine|chickpeas|kidney beans|udon|pita bread|flatbread|peanuts|walnuts|pine nuts)$/i;
  /* the same thing under two names is bought once */
  const SAME = [[/^(spring onions|scallions)$/i, 'scallions'], [/^(fresh |flat-leaf )(mint|parsley|tarragon)$/i, '$2'], [/^(red |green |yellow )bell peppers$/i, 'bell peppers'], [/^(plum|cherry) tomatoes$/i, 'tomatoes'], [/^button mushrooms$/i, 'mushrooms'], [/^(makrut lime|lime) leaves$/i, 'lime leaves'], [/^(green |snow |snap )peas$/i, 'peas'], [/^(beef|pork|lamb|veal) (?!stocks?|marrow).+$/i, '$1'], [/^(romaine lettuce|lettuces)$/i, 'lettuce'], [/^(smoked bacon|lardons|bacon \/ lardons)$/i, 'bacon'], [/^crème fraîche$|^sour cream$/i, 'sour cream'], [/^sweet potatoes$/i, 'sweet potatoes']], FRESH = new Set(['veg', 'root', 'herb', 'dairy', 'meat', 'fish', 'fruit']);
  const buyName = e => { for (const [a, b] of SAME) if (a.test(e.label)) return e.label.replace(a, b); return e.label; }, worth = (e, n) => COMMON.test(n) ? 0 : KEEPS.test(n) ? n === 'soy sauce' ? 0 : 1 : SPOILS.test(n) ? 3 : JAR.test(n) ? 1 : !FRESH.has(e.group) ? 0 : e.group === 'herb' || e.group === 'dairy' ? 3 : 2;
  const buys = new WeakMap(), freshOf = r => { let L = r.own ? null : buys.get(r); if (!L) { L = new Map(); for (const i of tie(r).items) { const e = itemEnt(i); if (!e || /\b(stock|broth|bouillon|fat|cubes?)\b/i.test(i.t) || e.group === 'herb' && /\bdried\b/i.test(i.t)) continue; const n = buyName(e), w = worth(e, n); if (w && !L.has(n)) L.set(n, w); } buys.set(r, L); } return L; }; // name to worth
  let memo = null, memoFor = ''; function basket() { const k = Notes.rev + start(); if (memoFor === k) return memo; memoFor = k; const m = new Set(), R = plans().filter(p => !p.x).map(recOf).filter(Boolean); for (const r of R) for (const n of freshOf(r).keys()) m.add(n); return memo = { foods: m, R, ids: new Set(R.map(r => r.id)) }; }
  const shared = (r, foods = basket().foods) => [...freshOf(r)].filter(([n]) => foods.has(n)).sort((a, b) => b[1] - a[1]), sumOf = L => L.reduce((s, [, w]) => s + w, 0), line = r => { const L = basket().ids.has(r.id) ? [] : shared(r); return sumOf(L) >= ENOUGH ? `Shares ${nameMany(L.map(x => x[0]), 2)} with your week` : ''; }, ENOUGH = 4;
  /* ---------- what goes with a meal ---------- */
  /* what suits a meal. Parts of a dish, such as a dough or a topping for ramen, are no meal */
  const PART = /^(Homemade basics|Pastry doughs|Fresh pasta|Pan sauces and gravies|Terrines and pâtés|Dips|Pickles|Chutneys and raita|Salsas)$/, LIGHT = /^(Green salads|Grain and bean salads|Sandwiches|Pizza|Quiches and savoury tarts|Omelettes|Baked eggs|Burgers|Empanadas and pasties)$/, MORNING = /^(Pancakes|Quick breads|Enriched dough|Rice porridge|Smoothies|Omelettes)$/;
  const isMeal = r => ['meat', 'fish', 'vegetables', 'soup', 'pasta-rice'].includes(r.kind) && !(r.kind === 'meat' && r.family === 'Ramen') && mainsOf(r).filter(isMain).length > 2, noMeat = r => !recEnts(tie(r)).some(e => e.group === 'fish' || e.group === 'meat');
  const SUITS = { breakfast: r => !['cocktail', 'meat', 'fish', 'side', 'larder', 'dessert'].includes(r.kind) && ((r.kind !== 'soft' || r.family === 'Smoothies') && /breakfast|morning/i.test(`${r.about || ''} ${r.taste || ''} ${r.name}`) || (r.kind === 'eggs' || MORNING.test(r.family)) && noMeat(r)), lunch: r => isMeal(r) || LIGHT.test(r.family), dinner: r => isMeal(r) || /^(Pizza|Burgers|Quiches and savoury tarts)$/.test(r.family), snack: r => ['dessert', 'soft'].includes(r.kind) || r.kind === 'bread' && /^(Quick breads|Enriched dough)$/.test(r.family) };
  /* Other meals that use up what the chosen one (cur) and the rest of the week make you buy, best first, as [recipe, the shared things]. What is shared with the chosen meal counts most, what would have to be bought on top counts against,
     and so does more of the same: the meat or fish the week already has, the same main ingredient, the same sort of dish. What shares nothing is left out, so there can be none. Only what their tools can make, once they have said which */
  let goMemo = [], goFor = ''; function goesWith(cur, d, m) {
    const work = (at(d).getDay() + 6) % 7 < 5 && m !== 'snack', k = [Notes.rev, start(), cur?.id, m, work].join(); if (goFor === k) return goMemo; goFor = k; const B = basket(); if (!B.foods.size) return goMemo = [];
    const mine = cur ? new Set(freshOf(cur).keys()) : new Set(), lead = r => { const e = mainsOf(r).find(e => !COMMON.test(e.label)); return e ? buyName(e) : ''; }, leads = new Set(B.R.map(lead)), fam = new Set(B.R.map(r => r.family).filter(Boolean)), own = Own.set() && Own.list(), flesh = r => new Set(recEnts(tie(r)).filter(e => (e.group === 'meat' || e.group === 'fish') && freshOf(r).has(buyName(e))).map(buyName)), had = {}; for (const r of B.R) for (const n of flesh(r)) had[n] = (had[n] || 0) + 1;
    const L = []; for (const r of Shelf.all()) { if (B.ids.has(r.id) || PART.test(r.family) || /\bdough\b/i.test(r.name)) continue; const S = shared(r); if (sumOf(S) < 2 || !SUITS[m](r) || own && Own.lacks(r, true, own).length) continue;
      const long = work && ((r.active || r.total || 0) > 45 || (r.total || 0) > 100), l = lead(r); L.push([S.reduce((s, [n, w]) => s + w * (mine.has(n) ? 1.5 : 1) * (n === l ? .5 : 1), 0) - .7 * (freshOf(r).size - S.length) - [...flesh(r)].reduce((s, n) => s + 3 * (had[n] || 0), 0) - (leads.has(l) ? 1.5 : 0) - (fam.has(r.family) ? 2 : 0) - (long ? 1 : 0) + (kept(r.id) ? 1.5 : 0) + (r.own ? 1 : 0) - (sumOf(S) < ENOUGH || S.length < 2 ? 3 : 0), r, S.map(x => x[0]).sort((a, b) => mine.has(b) - mine.has(a)), l]); }
    const out = [], n = {}, few = (k, x) => (n[k] = (n[k] || 0) + 1) <= x; L.sort((a, b) => b[0] - a[0]); for (const [s, r, S, l] of L) { if (s < 1 && out.length > 5) break; if ((n['l' + l] || 0) > 1 || (n['f' + r.family] || 0) > 1 || (n['c' + r.from] || 0) > 3) continue; few('l' + l, 2); few('f' + r.family, 2); few('c' + r.from, 4); out.push([r, S]); if (out.length === 12) break; } return goMemo = out;
  }
  /* what the week is made of, to see at a glance whether it varies */
  function mixOf() { const n = {}; for (const p of plans()) { const r = recOf(p); if (!r || p.x) continue; const E = recEnts(tie(r)), k = E.some(e => e.group === 'fish') ? 'with fish' : E.some(e => e.group === 'meat') ? 'with meat' : 'without meat or fish'; n[k] = (n[k] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1]); }

  /* ---------- picking ---------- */
  const box = document.createElement('div'); box.id = 'dock'; box.hidden = true; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Your week'); document.body.append(box);
  const dots = L => `<span class="wd" aria-hidden="true">${L.slice(0, 4).map(p => `<i${hue(p) ? ` style="${hue(p)}"` : ''}></i>`).join('')}</span>`, dayBtn = (d, sel, attr = 'data-day') => { const L = on(d); return `<button ${attr}="${d}" aria-pressed="${d === sel}"${d === today() ? ' class="now"' : ''} aria-label="${nameOf(d)} ${dayNo(d)}${L.length ? `, ${count(L.length, 'meal')}` : ''}"><small>${nameOf(d).slice(0, 2)}</small><b>${dayNo(d)}</b>${dots(L)}</button>`; }, mealSeg = m => `<div class="seg meals">${ORDER.map(k => `<button data-meal="${k}" aria-pressed="${k === m}">${MEALS[k]}</button>`).join('')}</div>`;
  const aimText = () => `${nameOf(aim.d)}${aim.m === 'snack' ? '' : ', ' + MEALS[aim.m].toLowerCase()}`;
  function pick(d, m = 'dinner') { aim = { d, m }; first = monday(d); dock(); go('recipes'); }
  const stop = () => { aim = null; last = ''; dock(); };
  /* The meal chosen: the one on the day and meal in hand, or else the one put in last */
  const chosen = () => { const p = on(aim.d).filter(p => mealOf(p) === aim.m && recOf(p)).pop() || (last && Notes.get('plan', last)); return p ? recOf(p) : null; };
  /* the day a suggestion goes to: the one in hand if that meal is still open, or else the next one that is */
  const openDay = () => { const free = d => !on(d).some(p => mealOf(p) === aim.m), D = days(monday(aim.d)), n = D.indexOf(aim.d); return free(aim.d) ? aim.d : [...D.slice(n), ...D.slice(0, n).filter(d => d >= today())].find(free) || aim.d; };
  /* the other meals that go with it, above the days, on whatever screen the recipes are being looked at */
  function goesRow() {
    const cur = chosen(), L = goesWith(cur, openDay(), aim.m); if (!L.length) return ''; const d = nameOf(openDay()).slice(0, 3), more = !cur || basket().R.some(r => r.id !== cur.id);
    return `<section class="goes"><h2>Goes with ${cur ? `<b>${esc(twoNames(cur.name)[0])}</b>${more ? ' and your week' : ''}` : 'your week'}</h2><ul>${L.map(([r, S]) => `<li style="${kindHue(r)}"><a href="#${toR(r.id)}" data-see><b>${esc(twoNames(r.name)[0])}</b><small>${esc(S.join(', '))}</small></a><button data-take="${r.id}" aria-label="Put ${esc(twoNames(r.name)[0])} on ${nameOf(openDay())}">+ ${d}</button></li>`).join('')}</ul></section>`;
  }
  /* a suggestion goes in with one tap, and the next ones are there at once */
  function take(id) { const r = dish(id), was = { ...aim }, before = last; if (!r) return; aim.d = openDay(); const n = last = add(r), d = nameOf(aim.d); dock(); marksOn(); toast(`${twoNames(r.name)[0]}: ${d}.`, ['Undo', () => { Notes.drop('plan', n); if (aim) { aim = was; last = before; } dock(); marksOn(); }]); }
  new ResizeObserver(() => document.body.style.setProperty('--dock', box.offsetHeight + 'px')).observe(box);
  /* the days, in place of the tabs, for as long as recipes are being picked */
  function dock() {
    document.body.classList.toggle('picking', !!aim); box.hidden = !aim; if (!aim) return; const id = /^[dr]-/.test(here) ? idOf(here) : '', r = id && dish(id), is = r && on(aim.d).find(p => p.r === id && mealOf(p) === aim.m);
    box.innerHTML = `${r && !is ? `<button class="main" id="wput">Put it on ${esc(aimText())}</button>` : ''}${!r || is ? goesRow() : ''}<div class="wdays">${days(monday(aim.d)).map(x => dayBtn(x, aim.d)).join('')}</div><div class="wrow">${is ? `<button id="wput" class="is" aria-label="Take it off ${esc(aimText())}">${tick}On ${esc(aimText())}</button>` : mealSeg(aim.m)}<button class="main" id="wdone">Done</button></div>`;
    $$('[data-day]', box).forEach(b => b.onclick = () => { aim.d = b.dataset.day; dock(); }); $$('[data-meal]', box).forEach(b => b.onclick = () => { aim.m = b.dataset.meal; dock(); }); $('#wdone').onclick = () => { stop(); backTo('week'); }; $('#wput')?.addEventListener('click', () => put(id));
    $$('[data-take]', box).forEach(b => b.onclick = () => take(b.dataset.take)); $$('[data-see]', box).forEach(a => a.addEventListener('click', () => { aim.d = openDay(); }));
  }
  const tick = '<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
  /* a tap puts it there, another takes it off again. The + and the days show it, so no message is needed */
  function put(id) { const r = dish(id); if (!r) return; const old = on(aim.d).find(p => p.r === id && mealOf(p) === aim.m); if (old) { Notes.drop('plan', old.id); Notes.live('plan').filter(p => p.x === old.id).forEach(p => Notes.drop('plan', p.id)); } else last = add(r); dock(); marksOn(); }
  /* the + on a card, and on which day it already is */
  const plusOf = id => { const L = plans().filter(p => p.r === id); return `<button class="addp${L.length ? ' in' : ''}" data-put="${id}" aria-label="Put it in the week">${L.length ? `${tick}${[...new Set(L.map(p => nameOf(p.d).slice(0, 3)))].join(', ')}` : '+'}</button>`; }, marksOn = () => $$('[data-put]').forEach(b => { b.outerHTML = plusOf(b.dataset.put); });
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-put]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (aim) put(b.dataset.put); else daySheet(b.dataset.put); });
  /* outside of picking: which day a recipe goes to */
  function daySheet(id) {
    const r = dish(id); if (!r) return; let m = 'dinner', w = monday(today()); openSheet('', s => { const b = $('.sbody', s), draw = () => { b.innerHTML = `<h2>${esc(twoNames(r.name)[0])}</h2>${head(w)}<div class="wdays">${days(w).map(d => dayBtn(d, '')).join('')}</div>${mealSeg(m)}`; $$('[data-go]', b).forEach(x => x.onclick = () => { w = plus(w, +x.dataset.go * 7); draw(); }); $$('[data-meal]', b).forEach(x => x.onclick = () => { m = x.dataset.meal; draw(); }); $$('[data-day]', b).forEach(x => x.onclick = () => { const n = add(r, x.dataset.day, m), d = x.dataset.day; first = w; closeSheet(); toast(`${twoNames(r.name)[0]}: ${nameOf(d)}.`, ['Undo', () => Notes.drop('plan', n)]); if (here === 'week') again(); }); }; draw(); });
  }
  const head = w => `<div class="whead"><button data-go="-1" class="round" aria-label="The week before">${arrow}</button><p><b>${weekName(w)}</b>${/week/.test(weekName(w)) ? `<small>${spanOf(w)}</small>` : ''}</p><button data-go="1" class="round flip" aria-label="The week after">${arrow}</button></div>`;

  /* ---------- the week ---------- */
  function view(h) {
    if (aim) stop(); const shop = h === 'week-shop', L = plans(), W = start();
    app.innerHTML = `<div class="screen week">${bar(`<div class="seg two">${[['week', 'Plan'], ['week-shop', 'Shopping']].map(([k, t]) => `<button data-to="${k}" aria-pressed="${k === h}">${t}</button>`).join('')}</div>`)}${head(W)}<div id="wk"></div></div>`;
    $$('[data-to]').forEach(b => b.onclick = () => { if (b.dataset.to !== h) go(b.dataset.to, 1); }); $$('.whead [data-go]').forEach(b => b.onclick = () => { first = plus(W, +b.dataset.go * 7); view(h); }); shop ? shopping(L) : planned(L);
  }
  function planned(L) {
    const now = today(), mix = mixOf();
    $('#wk').innerHTML = `${L.length ? '' : '<p class="lead">Your week is empty. Tap + on a day, then look through the recipes. Each one has a + that puts it there, and you see at once what goes with it.</p>'}<div class="wlist">${days().map(d => { const T = L.filter(p => p.d === d); return `<section class="wday${d === now ? ' now' : d < now ? ' past' : ''}"><header><h2>${nameOf(d)} <small>${d === now ? 'Today' : dayNo(d)}</small></h2><button class="round" data-add="${d}" aria-label="Add to ${nameOf(d)}">+</button></header>${T.length ? `<ul>${T.map(row).join('')}</ul>` : ''}</section>`; }).join('')}</div>
    ${mix.length && L.length > 2 ? `<p class="wmix"><b>This week</b> ${mix.map(([k, n]) => `${n} ${k}`).join(', ')}.</p>` : ''}
    ${L.length ? '<div class="act"><button id="wclear">Empty this week</button></div>' : ''}`;
    $$('[data-add]').forEach(b => b.onclick = () => pick(b.dataset.add, on(b.dataset.add).some(p => mealOf(p) === 'dinner') && !on(b.dataset.add).some(p => mealOf(p) === 'lunch') ? 'lunch' : 'dinner')); $$('[data-pid]>.wp').forEach(b => b.onclick = () => planSheet(b.parentElement.dataset.pid));
    $('#wclear')?.addEventListener('click', () => { const was = L.map(p => [p.id, Notes.drop('plan', p.id)]); again(); toast('The week is empty.', ['Undo', () => { was.forEach(([i, v]) => Notes.restore('plan', i, v)); if (here === 'week') again(); }]); });
  }
  const row = p => { const r = recOf(p); return `<li data-pid="${p.id}"><button class="wp${r ? '' : ' txt'}"${r ? ` style="${kindHue(r)}"` : ''}><small>${MEALS[mealOf(p)]}${p.x ? ', leftovers' : ''}</small><b>${esc(titleFor(p))}</b>${r && !p.x ? `<span>${[timeOf(r), whomOf(p)].filter(Boolean).map(esc).join(' · ')}</span>` : ''}</button></li>`; };
  /* one planned meal: how many it is for, when, and eating the rest on another day */
  function planSheet(id) {
    openSheet('', s => {
      const b = $('.sbody', s), set = f => { const { edited, ...v } = Notes.get('plan', id); Notes.save('plan', id, { ...v, ...f }); if (here === 'week') again(); draw(); };
      function draw() {
        const p = Notes.get('plan', id); if (!p) return closeSheet(); const r = recOf(p), base = r && baseOf(r), n = parseFloat(p.serves) || base, W = monday(p.d), rest = Notes.live('plan').filter(x => x.x === id).map(x => x.d);
        b.innerHTML = `<h2>${esc(titleFor(p))}</h2>${r ? `<div class="act"><a class="btn main" href="#${toR(r.id)}">Open the recipe</a>${r.steps.length && !p.x ? `<a class="btn" href="#cook-${toR(r.id)}">Start cooking</a>` : ''}</div>` : ''}
        ${base && !p.x ? `<div class="step1 forn"><button data-by="-1" aria-label="Less">−</button><b aria-live="polite">${esc(M.cap(whomOf(p)))}</b><button data-by="1" aria-label="More">+</button></div>` : ''}
        <h3>When</h3><div class="wdays">${days(W).map(d => dayBtn(d, p.d)).join('')}</div>${mealSeg(mealOf(p))}
        ${r && !p.x ? `<h3>Eat the rest on</h3><div class="wdays rest">${days(W).map(d => dayBtn(d, rest.includes(d) ? d : '', 'data-rest').replace('<button', d <= p.d ? '<button disabled' : '<button')).join('')}</div>` : ''}<div class="act"><button id="wout">${binIcon}Take it off</button></div>`;
        $$('[data-by]', b).forEach(x => x.onclick = () => { const d = +x.dataset.by, v = batch(r) ? Math.min(6, Math.max(.5, d < 0 && n <= 1 ? .5 : d > 0 && n < 1 ? 1 : n + d)) : Math.min(60, Math.max(1, n + d)); if (!batch(r)) store.set('weekfor', v); set({ serves: String(v) }); });
        $$('[data-day]', b).forEach(x => x.onclick = () => set({ d: x.dataset.day })); $$('[data-meal]', b).forEach(x => x.onclick = () => set({ m: x.dataset.meal }));
        $$('[data-rest]', b).forEach(x => x.onclick = () => { const d = x.dataset.rest, old = Notes.live('plan').find(y => y.x === id && y.d === d); if (old) Notes.drop('plan', old.id); else Notes.save('plan', Notes.newId('w'), { d, m: mealOf(p) === 'dinner' ? 'lunch' : mealOf(p), r: p.r, t: p.t, serves: '', x: id }); if (here === 'week') again(); draw(); }); $('#wout', b).onclick = () => { closeSheet(); drop(id, () => here === 'week' && again()); };
      } draw();
    });
  }

  /* ---------- shopping ---------- */
  const FR1 = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125 }, numOf = s => { const m = /^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔⅛])?/.exec(s); return m && (m[1] || m[2]) ? [parseFloat((m[1] || '0').replace(',', '.')) + (FR1[m[2]] || 0), m[0].length] : null; };
  const UNITS = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], cl: ['ml', 10], l: ['ml', 1000], tbsp: ['tbsp', 1], tsp: ['tbsp', 1 / 3] }, single = u => u.replace(/^(clove|stalk|sprig|slice|leaf|head|bunch|can|tin|sheet|stick|piece)(s|es)$/, '$1').replace(/^leaves$/, 'leaf');
  const say = (n, u) => u === 'g' || u === 'ml' ? (n >= 1000 ? `${+(n / 1000).toFixed(2)} ${u === 'g' ? 'kg' : 'l'}` : `${n > 20 ? Math.round(n / 5) * 5 : Math.round(n)} ${u}`) : u === 'tbsp' ? n < 1 ? `${Math.max(1, Math.round(n * 3))} tsp` : `${neat(String(Math.ceil(n * 2 - .1) / 2).replace('.5', ' 1/2'))} tbsp` : (n => `${n}${u ? ' ' + (n > 1 ? { leaf: 'leaves', bunch: 'bunches' }[u] || u + 's' : u) : ''}`)(Math.max(1, Math.ceil(n - .05))); // nobody buys three quarters of an onion
  /* "200 g" and "0.5 kg" are 700 g. What cannot be added stands side by side */
  function sum(Q) {
    const m = new Map(), other = []; for (const q of Q) { if (!q) continue; const a = numOf(q), rest = a ? q.slice(a[1]).trim() : ''; if (!a || /^(?:[–-]|to\b|x\b|×|\+)/.test(rest)) { other.push(q); continue; } const w = rest.toLowerCase(), U1 = UNITS[w]; if (U1) m.set(U1[0], (m.get(U1[0]) || 0) + a[0] * U1[1]); else if (/^[a-z]*$/.test(w)) m.set(single(w), (m.get(single(w)) || 0) + a[0]); else other.push(q); }
    return [...[...m].map(([u, n]) => say(n, u)), ...new Set(other)].join(' + ');
  }
  const STOCK = e => !e || isStaple(e) || ['spice', 'oil'].includes(e.group) || /^(sugar|brown sugar|flour|cornstarch|vinegar|soy sauce|honey|baking powder|baking soda|vanilla|mustard|dry yeast|bay leaves|bay leaf)$/i.test(e.label);
  const keyOf = i => Cookbook.flat(i.t).split(' ').filter(w => !/^(large|small|medium|fresh|freshly|ground|chopped|big|ripe|of|a|the)$/.test(w)).map(w => w.length > 3 ? w.replace(/oes$/, 'o').replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w).join(' ') || Cookbook.flat(i.t);
  /* everything the planned recipes need, each thing once */
  function needs(L) {
    const m = new Map(); for (const p of L) { const r = recOf(p); if (!r || p.x) continue; tie(r); for (const i of r.items) { const e = itemEnt(i); if (e?.slug === 't-water' || /^(?:(?:cold|hot|warm|boiling|ice) )*(?:water|ice|ice cubes)$/i.test(i.t)) continue; const k = keyOf(i); if (!m.has(k)) m.set(k, { k, t: i.t, e, Q: [], R: new Set() }); const x = m.get(k); if (i.t.length < x.t.length) x.t = i.t; x.Q.push(amountOf(i, timesOf(p))); x.R.add(twoNames(r.name)[0]); } }
    return [...m.values()].map(x => ({ ...x, q: sum(x.Q), stock: STOCK(x.e) && !(x.e && ['meat', 'fish', 'veg', 'fruit'].includes(x.e.group)) }));
  }
  const AISLES = [['Vegetables and herbs', ['veg', 'root', 'herb']], ['Fruit', ['fruit']], ['Meat', ['meat']], ['Fish', ['fish']], ['Dairy and eggs', ['dairy']], ['Grains, pasta, beans', ['grain']], ['Everything else', null]];
  /* a tick belongs to the thing, the week and the amount: when the plan asks for more, it is open again */
  const tickId = k => { let x = 5381; for (const c of k) x = (x * 33 ^ c.charCodeAt(0)) >>> 0; return `s-${start().replace(/-/g, '')}-${x.toString(36)}`; };
  function shopping(L) {
    const N = needs(L), stamp = at(start()).getTime(), own = Notes.live('shop').filter(x => x.at === stamp && x.r === '' && !x.id.startsWith('s-')), got = x => { const t = Notes.get('shop', tickId(x.k)); return !!t?.done && t.q === x.q.slice(0, 80); }, buy = N.filter(x => !x.stock), stock = N.filter(x => x.stock), left = () => $$('.wbuy [aria-checked=false]').length;
    const li = (x, i) => `<li><button role="checkbox" aria-checked="${got(x)}" data-n="${N.indexOf(x)}"><i></i><span><b>${esc(M.cap(x.t))}</b><small>${esc(nameMany([...x.R], 2))}</small></span><em>${esc(x.q)}</em></button></li>`, block = (t, X) => X.length ? `<h3>${t}</h3><ul class="wbuy">${X.join('')}</ul>` : '';
    const placed = new Set(), A = AISLES.map(([t, G]) => { const X = buy.filter(x => !placed.has(x) && (!G || G.includes(x.e?.group))).sort((a, b) => a.t.localeCompare(b.t)); X.forEach(x => placed.add(x)); return block(t, X.map(li)); }).join('');
    $('#wk').innerHTML = `${N.length || own.length ? '<p class="cnt" id="wleft"></p>' : '<p class="lead">Nothing to buy yet. What your planned recipes need shows up here, added up.</p>'}
    <form class="sadd" id="wform"><input id="wadd" maxlength="120" placeholder="Something else: milk" aria-label="Add to the list" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
    ${block('Yours', own.map(x => `<li><button role="checkbox" aria-checked="${x.done}" data-own="${x.id}"><i></i><span><b>${esc(M.cap(x.t))}</b></span><em>${esc(x.q)}</em></button><button class="wx" data-off="${x.id}" aria-label="Remove ${esc(x.t)}">${cross}</button></li>`))}${A}
    ${stock.length ? `<details class="plain"><summary>You may have these <small>${stock.length}</small></summary><ul class="wbuy">${stock.map(li).join('')}</ul></details>` : ''}
    ${N.length || own.length ? '<div class="act"><button id="wshare">Send the list</button></div>' : ''}`;
    const tell = () => { const n = left() - $$('details .wbuy [aria-checked=false]').length; if ($('#wleft')) $('#wleft').textContent = n ? `${count(n, 'thing')} to buy` : 'All bought'; }; tell();
    $$('[data-n]').forEach(b => b.onclick = () => { const x = N[+b.dataset.n], v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); if (v) Notes.save('shop', tickId(x.k), { s: x.e?.slug || '', t: x.t, q: x.q, r: '', done: true, at: stamp }); else Notes.drop('shop', tickId(x.k)); tell(); });
    $$('[data-own]').forEach(b => b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); Notes.patch('shop', b.dataset.own, { done: v }); tell(); }); $$('[data-off]').forEach(b => b.onclick = () => { const id = b.dataset.off, was = Notes.drop('shop', id); again(); toast(`${M.cap(was.t)} is off the list.`, ['Undo', () => { Notes.restore('shop', id, was); if (here === 'week-shop') again(); }]); });
    $('#wform').onsubmit = e => { e.preventDefault(); const T = $('#wadd').value.split(/[,;\n]/).map(x => x.trim()).filter(Boolean); if (!T.length) return; T.forEach(t => { const p = Amt.line(t); Notes.save('shop', Notes.newId('b'), { s: '', t: p?.t || t, q: p?.q || '', r: '', done: false, at: stamp }); }); again(); $('#wadd').focus({ preventScroll: true }); };
    $('#wshare')?.addEventListener('click', async () => { const text = [...own.filter(x => !Notes.get('shop', x.id)?.done), ...buy.filter(x => !got(x))].map(x => `- ${M.cap(x.t)}${x.q ? ', ' + x.q : ''}`).join('\n') || 'Nothing left to buy.'; if (navigator.share) try { return await navigator.share({ title: 'Shopping', text }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast('Copied. Paste it anywhere.'); } catch { toast('This browser would not copy it.'); } });
  }
  /* the week in small, for the first screen of Recipes */
  const small = () => { const W = monday(today()), n = plans(W).length; return `<a class="weektile" href="#week"><span><b>My week</b><small>${n ? count(n, 'meal') + ' planned' : 'Plan your meals'}</small></span><span class="wmini" aria-hidden="true">${days(W).map(d => `<i${d === today() ? ' class="now"' : ''}><small>${nameOf(d)[0]}</small>${dots(on(d))}</i>`).join('')}</span></a>`; };
  return { view, pick, stop, dock, plusOf, line, small, drop: id => drop(id, () => here === 'week' && again()), addText: t => { const n = addText(t), s = aimText(); dock(); toast(`${t}: ${s}.`, ['Undo', () => { Notes.drop('plan', n); dock(); }]); }, daySheet, aimText, sum, needs, goesWith, get picking() { return !!aim; }, fresh: () => { first = ''; } };
})();
