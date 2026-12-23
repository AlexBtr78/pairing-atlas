/* Home: what a cook needs when the phone comes out of the pocket. */
'use strict';

/* the same choices all day, others tomorrow */
const dayNo = () => Date.parse(today()) / DAY, mixUp = (i, n) => (Math.imul(i + 1, 2654435761) ^ Math.imul(n + 7, 1597334677)) >>> 0;
const mealNow = () => { const h = new Date().getHours(); return h < 4 ? 'dinner' : h < 10 ? 'breakfast' : h < 15 ? 'lunch' : 'dinner'; };
let another = 0;
/* recipes worth cooking today, best first, each with the reason in words */
function tonight() {
  const s = seasonNow(), by = logsBy(), early = mealNow() === 'breakfast';
  return Notes.live('pages').filter(p => (p.items || []).length && (early || !(p.tags || []).some(t => /^(Dessert|Breakfast|Snack|Drink|Sauce)$/.test(t)))).map((p, i) => {
    const L = by[p.id] || [], last = L[0], ago = last ? -daysTo(last.d) : null, liked = L.find(l => l.v)?.v || 0; if (liked === 1 || ago !== null && ago < 4) return null;
    const E = recEnts(p).filter(e => !isBasic(e) && e.has.Season?.size && e.has.Season.size < 3), now = E.filter(e => e.has.Season.has(s)), off = E.length - now.length;
    const why = now.length ? `${M.cap(listNames(now.slice(0, 2).map(e => e.label)))} ${now.length > 1 ? 'are' : 'is'} in season` : liked === 3 ? `You loved it${ago > 20 ? ', and it has been a while' : ''}` : ago === null ? 'You have not cooked it yet' : ago > 20 ? `Last cooked ${say(last.d, { day: 'numeric', month: 'long' })}` : '';
    return { p, why, s: score(p, L) + Math.min(now.length, 2) - off * .7 + (ago === null ? .7 : Math.min(ago, 60) / 50) + mixUp(i, dayNo()) / 2 ** 32 };
  }).filter(Boolean).sort((a, b) => b.s - a.s);
}
const installed = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches;
function homeView() {
  const day = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), P = Notes.live('pages').filter(p => !isBlank(p)), now = sessions().filter(c => c.at || c.ticks.length).slice(0, 2), busy = x => now.some(c => c.id === x), s = seasonNow(), plan = plansOn(today()), cooked = logs().filter(l => l.d === today()).map(l => l.r), idea = plan.length ? null : tonight().filter(x => !busy(x.p.id)), one = idea?.length ? idea[another % idea.length] : null;
  const top = bestDishes().slice(0, 8), rest = top.length > 1 ? top : [], fresh = peak(s).slice(0, 24).map((e, i) => [mixUp(i, dayNo()), e]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]), menu = M.menu.filter(d => inSeason(d, s) && !d.ents.some(barred)).map(d => [mixUp(d.id, dayNo()), d]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]), last = recent.map(x => M.bySlug.get(x)).filter(Boolean).slice(0, 8);
  const meal = (p, why, plain, plan = '') => `<div class="tonight"><a href="#${to('r', p.id)}"${plan ? ` data-for="${plan}"` : ''}>${art(p, 'hero2')}<h2>${esc(titleOf(p))}</h2><p>${esc([why, p.time].filter(Boolean).join(' · '))}</p></a><div class="act"><a class="btn main" href="#${to('k', p.id)}"${plan ? ` data-for="${plan}"` : ''}>Start cooking</a>${plain ? '' : '<button id="another">Another idea</button>'}</div></div>`;
  app.innerHTML = `<div class="screen home"><header class="hh"><div><p>${day}</p><h1>What’s for ${mealNow()}?</h1></div><a class="round" href="#settings" aria-label="Settings"><svg viewBox="0 0 24 24" class="ico"><path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/></svg></a></header>
  <div class="sbar">${searchBox('An ingredient, a recipe, a dish')}</div><div id="out"></div><div id="hb">
  ${now.map(c => `<a class="card go resume" href="#${to('k', c.id)}"><span><b>Carry on cooking</b><small>${esc(titleOf(getRec(c.id)))}${c.at ? `, step ${Math.min(c.at, stepsOf(getRec(c.id)).length)}` : ''}</small></span>${chev}</a>`).join('')}
  ${plan.length ? `<h2 class="first1">Planned for today</h2>${plan.map(x => { const p = x.r && Notes.get('pages', x.r); return !p ? `<p class="lead">${esc(x.t)}</p>` : cooked.includes(x.r) ? `<a class="card go" href="#${to('r', x.r)}"><span><b>${esc(titleOf(p))}</b><small>Cooked today</small></span>${face(Notes.live('log').find(l => l.r === x.r && l.d === today())?.v || 2)}</a>` : busy(x.r) ? '' : meal({ ...p, id: x.r }, '', 1, x.id); }).join('')}` : one ? meal(one.p, one.why, idea.length < 2) : P.length ? '' : `<div class="pot empty">${icon('dish')}<h2>Start your cookbook</h2><p>Bring in a recipe you already like. The book will tell you what would make it better.</p><button class="main" id="hpaste">Paste a recipe</button><p class="or"><button class="lnk" id="hadd">Or start another way</button></p></div>`}
  ${rest.length ? `<div class="fhead"><h2>Your best dishes</h2><a href="#cookbook" id="allbest">All recipes</a></div><div class="strip cardsx">${rest.map(p => recipeCard(p)).join('')}</div>` : ''}
  <div class="fhead"><h2>At its best this ${s}</h2><button class="lnk" data-s="${s}">See all</button></div><div class="chips">${fresh.map(e => tag(e)).join('')}</div>
  ${menu.length ? `<div class="fhead"><h2>Chefs’ dishes for ${s}</h2><a href="#dishes">See all</a></div><ul class="menu">${menu.map(dishRow).join('')}</ul>` : ''}
  ${last.length ? `<div class="fhead"><h2>Looked at lately</h2><a href="#history" id="allseen">History</a></div><div class="strip">${last.map(e => tag(e)).join('')}</div>` : ''}
  <div class="links"><a href="#week">Meals of the week${chev}</a><a href="#book">Read the book${chev}</a></div>
  ${solo && phone() && !installed() && !store.get('tip', 0) && /iPhone|iPad|Android/.test(navigator.userAgent) ? `<div class="tip"><p><b>Put it on your Home Screen</b> to get the full screen and a screen that stays awake while you cook. ${/Android/.test(navigator.userAgent) ? 'Open the browser menu, then Add to Home screen.' : 'Tap Share, then Add to Home Screen. You open the PDF once more there.'}</p><button id="tipx">Got it</button></div>` : ''}</div></div>`;
  const draw = () => { const on = here === 'home' && searchOut($('#out')); if (!on) $('#out').innerHTML = ''; $('#hb').hidden = on; };
  bindSearch(draw); draw(); fillPics(app); bindFor(app); bindDishes(app); bindSeasons(app);
  $('#another')?.addEventListener('click', () => { another++; const y = scrollY; hold(homeView); scrollTo(0, y); }); $('#hpaste')?.addEventListener('click', pasteRecipe); $('#hadd')?.addEventListener('click', addRecipe);
  $('#allbest')?.addEventListener('click', () => { shelfOf.sort = 'best'; }); $('#allseen')?.addEventListener('click', () => { histTab = 'seen'; }); $('#tipx')?.addEventListener('click', () => { store.set('tip', 1); $('.tip').remove(); });
}
