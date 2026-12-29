/* Writing a recipe: for how many, what is in it, what to get out, and the steps. Under the step being written stand the recipe's own ingredients and tools:
   a tap drops one into the text, where it is marked as it will be in the finished recipe. */
'use strict';
/* ---------- for how many ---------- */
/* "4" is people, "makes 24 cookies" is pieces. put(text) keeps it */
const servesOf = s => { const m = /^makes ?(\d+)? ?(.*)$/i.exec(s || ''); return m ? { n: +m[1] || 0, what: m[2] || '', made: true } : { n: parseInt(s, 10) || 0, what: '', made: false }; };
function servesEditor(box, value, put) {
  const v = servesOf(value), keep = () => put(!v.n ? '' : v.made ? `makes ${v.n}${v.what.trim() ? ' ' + v.what.trim() : ''}` : String(v.n)), show = () => { $('#bn', box).value = v.n || ''; $$('[data-made]', box).forEach(b => b.setAttribute('aria-pressed', !!b.dataset.made === v.made)); $('#bwhat', box).hidden = !v.made; };
  box.innerHTML = `<div class="step1"><button data-by="-1" aria-label="Fewer">−</button><input id="bn" inputmode="numeric" maxlength="3" placeholder="?" aria-label="For how many" autocomplete="off" enterkeyhint="done"><button data-by="1" aria-label="More">+</button></div><div class="seg"><button data-made="">People</button><button data-made="1">Pieces</button></div><input id="bwhat" maxlength="24" placeholder="Of what? Cookies, jars" aria-label="Pieces of what" autocomplete="off" autocapitalize="off" enterkeyhint="done" value="${esc(v.what)}">`;
  $$('[data-by]', box).forEach(b => b.onclick = () => { v.n = !v.n ? 4 : Math.min(999, Math.max(1, v.n + +b.dataset.by)); show(); keep(); }); $$('[data-made]', box).forEach(b => b.onclick = () => { v.made = !!b.dataset.made; show(); keep(); });
  $('#bn', box).oninput = e => { v.n = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0; keep(); }; $('#bn', box).onfocus = e => e.target.select(); $('#bwhat', box).oninput = e => { v.what = e.target.value; keep(); }; box.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); }; show();
}

/* ---------- the steps, a card for each ---------- */
const shortName = i => nameAndHow(i.t)[0], toolWord = t => toolName(t).toLowerCase(), LITTLE = /^(?:the|and|with|into|for|from|then|them|add|all|des?|dans|avec|pour)$/i;
/* the marks lie on a layer behind the text field. Some phones keep a little room at the sides of a text field that no page can see, so it is measured once and the layer gets the same */
let room = -1; function sideRoom() {
  if (room >= 0) return room; const d = document.createElement('div'), css = 'font:500 18px/20px Figtree,sans-serif;padding:0;border:0;margin:0;letter-spacing:0;'; d.style.cssText = 'position:absolute;visibility:hidden;top:0;left:0'; d.innerHTML = `<span style="${css}white-space:pre">mmmm mmmm</span><textarea rows="1" style="${css}height:20px;min-height:0;overflow:hidden;resize:none"></textarea>`; document.body.append(d);
  const w = d.firstChild.getBoundingClientRect().width, t = d.lastChild; t.value = 'mmmm mmmm'; const wraps = x => { t.style.width = w + x + 'px'; return t.scrollHeight > 30; }; room = 0; while (room < 8 && wraps(room * 2 + 1)) room++; d.remove(); return room = room < 8 ? room : 0;
}
/* put(text) keeps them. Enter starts a new card, and there is always an empty one at the end.
   own: {items(): the ingredients, tools(): the tools, more(kind, then): asks for one that is not there yet and says its name} */
function stepsEditor(box, text, put, own) {
  const S = Cookbook.readSteps(text), blank = () => ({ text: '', min: 0, wait: false, heat: '', done: '', b: [] }), keep = () => put(Cookbook.writeSteps(S)), grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }; let now = -1, caret = null; box.style.setProperty('--room', sideRoom() + 'px');
  const found = s => Marks.find(s.text, own.items().map(i => ({ ...i, t: shortName(i) })), own.items().map((_, k) => k), new Set(), own.tools()).filter(x => x.k !== 'how');
  const marked = s => { let at = 0, h = ''; for (const x of found(s)) { const e = x.k === 'food' && itemEnt(own.items()[x.v]); h += esc(s.text.slice(at, x.at)) + `<mark class="k${x.k}"${e ? ` style="--c:var(--g-${e.group})"` : ''}>${esc(s.text.slice(x.at, x.at + x.len))}</mark>`; at = x.at + x.len; } return h + esc(s.text.slice(at)) + '\u200b'; };
  const sum = s => [s.min && Cookbook.clock(s.min), s.heat && heatText(s.heat), s.done && 'Ready when ' + s.done.charAt(0).toLowerCase() + s.done.slice(1), s.b.length && (s.b.length > 1 ? s.b.length + ' plan Bs' : 'Plan B')].filter(Boolean).join(' · ');
  /* what can be dropped in: what the word being typed begins first, then the list as it stands. What some step already uses has a tick */
  function drops(n) {
    const s = S[n], word = Cookbook.flat(partial(n)), items = own.items(), T = own.tools(), usedI = new Set(), usedT = new Set(); for (const x of S.flatMap(found)) if (x.k === 'food') usedI.add(x.v); else if (x.k === 'tool') usedT.add(x.v);
    const fits = t => word.length > 1 && !LITTLE.test(word) && Cookbook.flat(t).split(' ').some(w => w.startsWith(word)), first = L => [...L.filter(x => fits(x[1])), ...L.filter(x => !fits(x[1]))], tick = '<svg class="tk" viewBox="0 0 24 24" aria-label="used"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
    const row = (kind, L, add) => `<div class="strip drop"><button class="tag plaintag addt" data-more1="${kind}">${add}</button>${first(L).map(([k, t, pic, used]) => `<button class="tag${fits(t) ? ' fit' : ''}" data-drop="${esc(t)}">${pic}${esc(t)}${used ? tick : ''}</button>`).join('')}</div>`;
    return row('food', items.map((i, k) => { const e = itemEnt(i); return [k, shortName(i), e ? ball(e.group) : '<i class="ball un"></i>', usedI.has(k)]; }), '+ Ingredient') + row('tool', T.map(t => [t, toolWord(t), `<i class="ball">${toolPic(t)}</i>`, usedT.has(Kit.toolOf(t) || t)]), '+ Tool');
  }
  const field = (n, q) => $(`[data-c="${n}"] ${q}`, box), partial = n => { const f = field(n, '[data-f=text]'); if (!f || !S[n]) return ''; const at = caret ?? S[n].text.length; return /[\p{L}'’-]+$/u.exec(S[n].text.slice(0, at))?.[0] || ''; };
  const card = (s, n) => `<li data-c="${n}" class="${s.text || s.b.length ? '' : 'blank'}${n === now ? ' now' : ''}"><div class="wr"><div class="bk" aria-hidden="true">${marked(s)}</div><textarea rows="1" data-f="text" aria-label="Step ${n + 1}" placeholder="${n ? 'Then' : 'First, slice the onions'}">${esc(s.text)}</textarea></div><p class="sum">${esc(sum(s))}</p>
    <div class="ed"><div class="drops"></div>${s.heat ? `<label>Heat<input data-f="heat" maxlength="60" value="${esc(s.heat)}"></label>` : ''}${s.done ? `<label>Ready when<textarea rows="1" data-f="done" maxlength="300">${esc(s.done)}</textarea></label>` : ''}
    ${s.b.map((b, k) => `<div class="pbe" data-b="${k}"><b>Plan B</b><button data-nob="${k}" aria-label="Remove this plan B">${cross}</button><input data-g="0" maxlength="120" aria-label="When" placeholder="No wok, no time, no eggs" value="${esc(b[0])}"><textarea rows="1" data-g="1" aria-label="What to do instead" placeholder="What to do instead">${esc(b[1])}</textarea></div>`).join('')}
    <div class="srow"><label class="mins"><input data-f="min" inputmode="decimal" maxlength="5" aria-label="Minutes" placeholder="0" value="${s.min || ''}"> min</label><button class="lnk" data-newb>Plan B</button>${n ? `<button data-up aria-label="Move step ${n + 1} up"><svg viewBox="0 0 24 24" class="ico"><path d="M12 20V5M6 11l6-6 6 6"/></svg></button>` : ''}<button data-nos aria-label="Remove step ${n + 1}">${binIcon}</button></div></div></li>`;
  const paint = n => { const li = $(`[data-c="${n}"]`, box); if (!li) return; $('.bk', li).innerHTML = marked(S[n]); $('.sum', li).textContent = sum(S[n]); }, strips = n => { const d = field(n, '.drops'); if (!d) return; const y = $$('.strip', d).map(x => x.scrollLeft), was = d.dataset.word, w = partial(n); d.innerHTML = drops(n); d.dataset.word = w; if (was === w) $$('.strip', d).forEach((x, i) => { x.scrollLeft = y[i] || 0; }); };
  const draw = () => { const e = S[S.length - 1]; if (!e || e.text || e.b.length) S.push(blank()); box.innerHTML = `<ol class="sedit">${S.map(card).join('')}</ol>`; $$('textarea', box).forEach(grow); if (now >= 0) strips(now); };
  const open = n => { if (now === n) return; now = n; $$('[data-c]', box).forEach(li => li.classList.toggle('now', +li.dataset.c === n)); strips(n); $$(`[data-c="${n}"] textarea`, box).forEach(grow); }, focus = (n, q = '[data-f=text]', end) => { open(n); const f = field(n, q); if (!f) return; f.focus({ preventScroll: true }); const p = end === true ? f.value.length : end || 0; f.setSelectionRange?.(p, p); if (q === '[data-f=text]') caret = p; inView(f); };
  /* puts a name where the cursor is. It takes the place of a word that was begun */
  function drop(n, name) {
    const s = S[n]; if (!s) return; const at = Math.min(caret ?? s.text.length, s.text.length); let a = s.text.slice(0, at), b = s.text.slice(at); const w = partial(n), W = Cookbook.flat(w); if (W.length > 1 && !LITTLE.test(w) && Cookbook.flat(name).split(' ').some(x => x.startsWith(W))) a = a.slice(0, a.length - w.length);
    const t = a.trim() && !/[.!?]\s*$/.test(a) ? name : M.cap(name); a += (a && !/[\s(’'-]$/.test(a) ? ' ' : '') + t; if (b && /^[\p{L}\d]/u.test(b)) b = ' ' + b; s.text = a + b; const f = field(n, '[data-f=text]'); f.value = s.text; caret = a.length; after(n, f); focus(n, undefined, caret);
  }
  function after(n, t) { const s = S[n], li = t.closest('[data-c]'); grow(t); keep(); li.classList.toggle('blank', !s.text && !s.b.length); paint(n); if (n === S.length - 1 && s.text) { S.push(blank()); $('ol', box).insertAdjacentHTML('beforeend', card(S[n + 1], n + 1)); } if (n === now) strips(n); }
  box.oninput = e => {
    const t = e.target, li = t.closest('[data-c]'); if (!li) return; const n = +li.dataset.c, s = S[n], f = t.dataset.f; if (f === 'text') caret = t.selectionStart;
    if (f === 'text' && t.value.includes('\n')) { // Enter, or a method pasted whole
      const P = Cookbook.readSteps(t.value), one = P.shift(); if (!one) { t.value = s.text; return; } if (!P.length) P.push(blank());
      Object.assign(s, { text: one.text, min: one.min || s.min, wait: one.min ? one.wait : s.wait, heat: one.heat || s.heat, done: one.done || s.done, b: [...s.b, ...one.b] }); S.splice(n + 1, 0, ...P); if (!P[P.length - 1].text && S[n + P.length + 1] && !S[n + P.length + 1].text && !S[n + P.length + 1].b.length) S.splice(n + P.length + 1, 1); keep(); now = n + P.length; caret = P.length > 1 ? P[P.length - 1].text.length : 0; draw(); return focus(now, undefined, P.length > 1);
    }
    if (f === 'min') s.min = Math.max(0, parseFloat(t.value.replace(',', '.')) || 0); else if (f) s[f] = t.value.replace(/\n/g, ' '); else s.b[+t.closest('[data-b]').dataset.b][+t.dataset.g] = t.value.replace(/\n/g, ' ');
    if (f === 'text') after(n, t); else { if (t.tagName === 'TEXTAREA') grow(t); keep(); paint(n); } if (t.tagName === 'TEXTAREA') inView(t);
  };
  box.addEventListener('focusin', e => { const li = e.target.closest('[data-c]'); if (li && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) { if (e.target.dataset.f === 'text' && +li.dataset.c !== now) caret = null; open(+li.dataset.c); } });
  const moved = e => { if (e.target.dataset?.f !== 'text') return; const c = e.target.selectionStart; if (c === caret) return; caret = c; if (+e.target.closest('[data-c]').dataset.c === now) strips(now); }; box.addEventListener('keyup', moved); box.addEventListener('pointerup', e => setTimeout(moved, 0, e));
  box.addEventListener('mousedown', e => { if (e.target.closest('.drops')) e.preventDefault(); }); // the keyboard stays while something is dropped in
  box.onkeydown = e => { const t = e.target, li = t.closest('[data-c]'); if (e.key === 'Enter' && t.tagName === 'INPUT') { e.preventDefault(); t.blur(); } if (e.key === 'Backspace' && t.dataset.f === 'text' && !t.value && li.dataset.c > 0 && !S[+li.dataset.c].b.length) { e.preventDefault(); const n = +li.dataset.c; S.splice(n, 1); keep(); now = n - 1; draw(); focus(n - 1, undefined, true); } };
  box.onclick = e => {
    const b = e.target.closest('button'), n = +e.target.closest('[data-c]')?.dataset.c; if (isNaN(n)) return; if (!b) { if (n !== now && !/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) focus(n, undefined, true); return; }
    if ('drop' in b.dataset) return drop(n, b.dataset.drop); if (b.dataset.more1) { const c = caret; return own.more(b.dataset.more1, name => { caret = c; if (box.isConnected) drop(n, name); }); }
    if ('newb' in b.dataset) { S[n].b.push(['', '']); draw(); return focus(n, `[data-b="${S[n].b.length - 1}"] input`); } if ('up' in b.dataset) { S.splice(n - 1, 0, ...S.splice(n, 1)); keep(); now = n - 1; draw(); return; }
    const was = JSON.stringify(S), back = () => { S.splice(0, S.length, ...JSON.parse(was)); keep(); if (box.isConnected) draw(); }; if (b.dataset.nob) S[n].b.splice(+b.dataset.nob, 1); else if ('nos' in b.dataset) { S.splice(n, 1); now = -1; } else return; keep(); draw(); toast(b.dataset.nob ? 'Took that plan B out.' : 'Took that step out.', ['Undo', back]);
  };
  draw(); return { add: t => { S.splice(S.length - 1, 0, { ...blank(), text: t }); keep(); draw(); }, fresh: () => { S.forEach((_, n) => paint(n)); if (now >= 0) strips(now); } };
}

/* ---------- sheets ---------- */
/* which tools to get out: a tap on or off, and a line for what is not in the list */
function toolsSheet(now, put) {
  const on = new Set(now), others = now.filter(t => !Kit.TOOLS[t]), shelves = Kit.SHELVES;
  const html = () => `<h2>All tools</h2>${others.length ? `<div class="chips">${others.map(t => `<button class="tag" data-t="${esc(t)}" aria-pressed="${on.has(t)}"><i class="ball">${toolPic(t)}</i>${esc(t)}</button>`).join('')}</div>` : ''}<form class="sadd" id="tform"><input id="tadd" type="text" maxlength="80" placeholder="Something else" aria-label="Another tool" autocomplete="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
    ${shelves.map(h => `<h3>${h}</h3><div class="chips">${Kit.O.filter(o => Kit.TOOLS[o][1] === h).map(o => `<button class="tag" data-t="${o}" aria-pressed="${on.has(o)}"><i class="ball">${Kit.toolIcon(o)}</i>${Kit.TOOLS[o][0]}</button>`).join('')}</div>`).join('')}`;
  openSheet('', s => {
    const box = $('.sbody', s), save = () => put([...Kit.O.filter(o => on.has(o)), ...others.filter(t => on.has(t))]), draw = () => { box.innerHTML = html(); $$('[data-t]', box).forEach(b => b.onclick = () => { const t = b.dataset.t; if (on.has(t)) on.delete(t); else on.add(t); b.setAttribute('aria-pressed', on.has(t)); save(); }); $('#tform', box).onsubmit = e => { e.preventDefault(); const v = $('#tadd', box).value.trim(), t = Kit.TOOLS[toolNamed(v)] ? toolNamed(v) : M.cap(v); if (!t) return; if (!Kit.TOOLS[t] && !others.includes(t)) others.push(t); on.add(t); save(); draw(); }; }; draw();
  });
}
/* "wok", "frying pans" or a tool of the cook's own */
const toolNamed = v => Kit.toolOf(v.trim().toLowerCase()) || M.cap(v.trim());
/* one line asked for while a step is being written */
const askOne = (title, hint, then) => openSheet(`<div class="ask"><h2>${title}</h2></div><form class="sadd" id="oform"><input id="oadd" type="text" maxlength="120" placeholder="${hint}" aria-label="${title}" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>`, s => { $('#oform', s).onsubmit = e => { e.preventDefault(); const v = $('#oadd', s).value.trim(); if (!v) return; closeSheet(); then(v); }; $('#oadd', s).focus(); }, null, 'type');
/* one ingredient: its amount, its name and the part of the recipe it is for */
function itemSheet(i, parts, keep, out) {
  const e = itemEnt(i); openSheet(`<div class="ask"><h2>${esc(M.cap(shortName(i)))}</h2></div><form id="iform"><div class="fields"><label>How much<input name="q" maxlength="80" placeholder="200 g" autocomplete="off" autocapitalize="off" value="${esc(i.q || '')}"></label><label>For which part<input name="g" maxlength="60" placeholder="Sauce" list="parts1" autocomplete="off" value="${esc(i.g || '')}"></label></div><datalist id="parts1">${parts.map(g => `<option value="${esc(g)}">`).join('')}</datalist><label class="col">Ingredient, and how it is cut<input name="t" maxlength="300" autocomplete="off" autocapitalize="off" value="${esc(i.t)}"></label><div class="act"><button class="main">Keep it</button><button type="button" id="iout">Take it out</button>${e ? `<a class="btn" href="#${e.slug}">About ${esc(e.label)}</a>` : ''}</div></form>`, s => {
    const f = $('#iform', s); f.onsubmit = ev => { ev.preventDefault(); const t = f.t.value.trim() || i.t, x = t === i.t ? i.s : linkTo(t)?.slug || ''; closeSheet(); keep({ s: x, t, q: f.q.value.trim(), ...(f.g.value.trim() && { g: f.g.value.trim() }) }); }; $('#iout', s).onclick = () => { closeSheet(); out(); };
  }, null, 'type');
}

/* ---------- the screen ---------- */
const COUNTRIES = Object.values(Cookbook.PLACES).flatMap(p => p[1].split(',')).sort();
/* where it is found under Recipes */
const aboutBox = p => { const pick = (id, L, v, none) => `<select id="${id}"><option value="">${none}</option>${L.map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`, said1 = [Cookbook.KINDS[p.kind]?.[0], p.from, p.diet && M.cap(p.diet)].filter(Boolean).join(', ');
  return `<details class="plain" id="babout"><summary>Category, country, diet <small>${esc(said1)}</small></summary><div class="fields"><label>Category${pick('bkind', Object.entries(Cookbook.KINDS).map(([k, x]) => [k, x[0]]), p.kind, 'None')}</label><label>Country${pick('bfrom', COUNTRIES.map(c => [c, c]), p.from, 'None')}</label><label>Diet${pick('bdiet', [['vegetarian', 'Vegetarian'], ['vegan', 'Vegan']], p.diet, 'Not set')}</label></div></details>`; };

function boxView() {
  const cur = () => boxNow() ? getRec(boxNow()) : { items: [], steps: '' }, p = cur(), first = Cookbook.get(p.of || ''), here1 = () => here === 'box' && $('#bitems'), put = f => putRec(boxNow() || newBox(), f), kitOf = q => q.kit || toolsFor(q);
  const facts = [first && 'Your changes show on the recipe itself. The original is kept', /^https?:/.test(p.src || '') && `<a href="${esc(p.src)}" target="_blank" rel="noopener">Where it comes from</a>`].filter(Boolean);
  app.innerHTML = `<div class="screen box">${bar('<button class="main" id="bdone">Done</button>')}
  ${p.pic ? `<span class="photo" data-pic="${esc(p.pic)}"></span>` : ''}
  <textarea id="btitle" rows="1" maxlength="160" autocomplete="off" aria-label="Name" enterkeyhint="done" placeholder="Name your recipe">${esc(p.title || '')}</textarea>
  ${facts.length ? `<p class="facts1">${facts.join(' · ')}</p>` : ''}
  <div class="base"><div id="bfor"></div><div><label for="btime"><b>Time in all</b></label><input id="btime" maxlength="60" placeholder="45 min" autocomplete="off" enterkeyhint="done" value="${esc(p.time || '')}"></div></div><div id="bfit"></div>
  <h2>Ingredients</h2><div id="bitems"></div>
  <form class="sadd" id="bform"><input id="badd" type="text" placeholder="200 g flour, 2 eggs" aria-label="Add an ingredient" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form><div id="bwell"></div>
  <h2>Tools</h2><div id="btools"></div>
  <form class="sadd" id="tform1"><input id="tadd1" type="text" maxlength="80" placeholder="wok, whisk" aria-label="Add a tool" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="plusb" aria-label="Add"></button></form>
  <h2>Steps</h2><p class="fine">Tap an ingredient or a tool under a step to drop it into the text.</p><div id="bhow"></div><div id="bways"></div>
  ${p.notes ? `<h2>Notes</h2><textarea id="bnotes" rows="2" aria-label="Notes">${esc(p.notes)}</textarea>` : ''}
  ${aboutBox(p)}<div class="act" id="bend"></div>
  <p class="fine foot"><span class="savest">${saveText()}</span> <a href="#keep">Backup and sync</a></p></div>`;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; let tm, steps;
  const change = f => { put(f); drawItems(); drawTools(); ways(); steps.fresh(); }; // a change to the lists: the steps mark them anew
  /* ---------- what is in it ---------- */
  function drawItems() {
    if (!here1()) return; const q = cur(), items = q.items, E = recEnts(q), G = E.length > 1 ? getOn(E) : { bad: [] }, add = E.length ? wouldAdd(q, E) : [], mixed = picks.filter(isFood);
    $('#bitems').innerHTML = `${items.length ? `<ul class="ing">${items.map((i, k) => { const e = itemEnt(i), g = i.g || '', [t, how] = nameAndHow(i.t); return `${g !== (items[k - 1]?.g || '') ? `<li class="part">${esc(g || 'And')}</li>` : ''}<li><button class="it" data-i="${k}">${e ? ball(e.group) : '<i class="ball un"></i>'}<span>${esc(t)}${how ? `<small>${esc(how)}</small>` : ''}</span></button><input class="amt" data-a="${k}" value="${esc(i.q || '')}" placeholder="amount" aria-label="How much ${esc(i.t)}" autocomplete="off" autocapitalize="off" enterkeyhint="done"></li>`; }).join('')}</ul>` : ''}
    ${!items.length && mixed.length ? `<button id="frommix" class="card"><span class="balls">${mixed.slice(0, 4).map(e => ball(e.group)).join('')}</span><span><b>Put the mix in</b><small>${esc(M.cap(nameMany(mixed.map(e => e.label))))}</small></span>${chev}</button>` : ''}`;
    $('#bwell').innerHTML = `${clashes(G.bad)}${add.length ? `<h3>What would go well</h3><div class="strip">${add.map(e => `<button class="tag" data-more="${e.id}">${ball(e.group)}${esc(e.label)}</button>`).join('')}</div>` : ''}`; bindPairs($('#bwell'));
    const at = (o, k) => spotOf(o.items, items[k], k), parts = [...new Set(items.map(i => i.g).filter(Boolean))];
    $$('.amt').forEach(x => { x.oninput = () => put(o => { const k = at(o, +x.dataset.a); if (k >= 0) o.items[k].q = x.value.trim(); }); x.onkeydown = e => { if (e.key === 'Enter') x.blur(); }; });
    $$('#bitems [data-i]').forEach(b => b.onclick = () => { const k = +b.dataset.i, i = cur().items[k]; if (!i) return; itemSheet(i, parts, x => change(o => { const n = at(o, k); if (n < 0) return; o.items.splice(n, 1); const last = (x.g || '') === (i.g || '') ? n : o.items.findLastIndex(y => (y.g || '') === (x.g || '')) + 1 || o.items.length; o.items.splice(last, 0, x); }), () => { change(o => { const n = at(o, k); if (n >= 0) o.items.splice(n, 1); }); toast(`Took ${shortName(i)} out.`, ['Undo', () => { if (here1()) change(o => o.items.splice(k, 0, i)); }]); }); });
    $$('[data-more]').forEach(b => b.onclick = () => change(o => o.items.push(asItem(M.ents[+b.dataset.more])))); $('#frommix')?.addEventListener('click', () => change(o => o.items.push(...mixed.map(asItem))));
    const has = boxNow() && !isBlank(q); $('#bend').innerHTML = has ? `<button id="bshare">Share</button><button id="bdel">${first ? 'Take my changes back' : 'Delete'}</button>` : ''; $('#bshare')?.addEventListener('click', () => shareBox(boxNow())); $('#bdel')?.addEventListener('click', () => dropBox(boxNow(), () => go(first ? first.id : 'recipes', 1)));
  }
  const readItems = v => v.replace(/(\d),(?=\d)/g, '$1\u0001').split(/[,;\n]/).map(x => x.trim() && parseLine(x.replace(/\u0001/g, ','))).filter(Boolean);
  $('#bform').onsubmit = e => { e.preventDefault(); const L = readItems($('#badd').value); if (!L.length) return; change(o => o.items.push(...L)); $('#badd').value = ''; $('#badd').focus({ preventScroll: true }); inView($('#badd')); };
  /* ---------- what to get out ---------- */
  /* until the cook touches the list, it follows what the ingredients and steps call for. After that it is theirs, and the rest is only offered */
  function drawTools() {
    if (!here1()) return; const q = cur(), T = kitOf(q), more = q.kit ? toolsFor(q).filter(t => !T.includes(t)) : []; const sig = T.join() + '|' + more.join() + !q.kit; if ($('#btools').dataset.sig === sig) return; $('#btools').dataset.sig = sig;
    $('#btools').innerHTML = `${T.length ? `<div class="chips">${T.map((t, i) => `<button class="tag" data-out="${i}" aria-label="Take ${esc(toolName(t))} out"><i class="ball">${toolPic(t)}</i>${esc(toolName(t))}${cross}</button>`).join('')}</div>` : ''}${more.length ? `<div class="chips offer">${more.map(t => `<button class="tag" data-in="${t}"><i class="ball">${toolPic(t)}</i>+ ${esc(toolName(t))}</button>`).join('')}</div>` : ''}<p class="fine">${T.length ? q.kit ? '' : 'Found in your ingredients and steps. ' : 'Tools you write in a step appear here by themselves. '}<button class="lnk" id="tall">See all tools</button></p>`;
    $$('[data-out]').forEach(b => b.onclick = () => { const t = T[+b.dataset.out], was = q.kit; change(o => { o.kit = T.filter(x => x !== t); }); toast(`Took ${toolWord(t)} out.`, ['Undo', () => { if (here1()) change(o => { if (was) o.kit = was; else delete o.kit; }); }]); }); $$('[data-in]').forEach(b => b.onclick = () => addTool(b.dataset.in)); $('#tall').onclick = () => toolsSheet(kitOf(cur()), kit => { if (here1()) change(o => { o.kit = kit; }); });
  }
  const addTool = t => change(o => { const T = kitOf(o); if (!T.includes(t)) o.kit = [...T, t]; });
  $('#tform1').onsubmit = e => { e.preventDefault(); const L = $('#tadd1').value.split(/[,;\n]/).map(x => x.trim() && toolNamed(x)).filter(Boolean); if (!L.length) return; L.forEach(addTool); $('#tadd1').value = ''; $('#tadd1').focus({ preventScroll: true }); };
  /* ---------- the steps ---------- */
  /* the techniques the book gives for these ingredients. A tap writes a step, to be changed at will */
  function ways() { if (!here1()) return; const q = cur(), L = waysFor(q, recEnts(q)); $('#bways').innerHTML = L.length ? `<h3>The book cooks these</h3><div class="strip">${L.map(([t], i) => `<button class="tag" data-way="${i}"><i class="ball" style="--c:${Kit.color(t)}">${Kit.techIcon(t)}</i>${Kit.TECH[t][0]}</button>`).join('')}</div>` : ''; $$('[data-way]').forEach(b => b.onclick = () => { steps.add(wayText(...L[+b.dataset.way])); drawTools(); ways(); }); }
  /* a tool named in a step joins the list, also once the list is the cook's own. One they took out stays out until a step names it anew */
  const namedIn = t => new Set(Kit.read((t || '').replace(/^plan b ?:.*$/gim, '').replace(/\p{L}+$/gmu, '')).tools); let named = namedIn(p.steps); // a word still being typed does not count: "pot" may become potato
  function follow() { const q = cur(), N = namedIn(q.steps), L = q.kit ? [...N].filter(t => !named.has(t) && !q.kit.includes(t)) : []; named = N; if (L.length) { put(o => { o.kit = [...o.kit, ...L]; }); steps.fresh(); } }
  let mem = null, memFor = ''; const lists = () => { const o = Notes.get('pages', boxNow()), k = JSON.stringify([o?.items, o?.kit, o?.kit ? 0 : o?.steps]); if (k !== memFor) { memFor = k; const q = cur(); mem = { items: q.items, tools: kitOf(q) }; } return mem; };
  steps = stepsEditor($('#bhow'), p.steps, t => { if (!boxNow() && !t) return; put(o => { o.steps = t; }); clearTimeout(tm); tm = setTimeout(() => { if (here1()) { follow(); drawTools(); ways(); } }, 350); }, { items: () => lists().items, tools: () => lists().tools, more: (kind, then) => kind === 'food' ? askOne('Another ingredient', '200 g flour', v => { const [i] = readItems(v); if (!i) return; change(o => o.items.push(i)); then(shortName(i)); }) : askOne('Another tool', 'wok', v => { const t = toolNamed(v); addTool(t); then(toolWord(t)); }) });
  /* ---------- the rest ---------- */
  /* for another number than the amounts were written for, they can follow */
  let base = servesOf(p.serves).n; const fit = () => { const v = servesOf(cur().serves), can = base && v.n && v.n !== base && cur().items.some(i => /\d|[½¼¾⅓⅔⅛]/.test(i.q)); $('#bfit').innerHTML = can ? `<button class="card" id="bscale"><span><b>Change the amounts too?</b><small>They are written for ${base}. Make them for ${v.n}.</small></span>${chev}</button>` : ''; $('#bscale')?.addEventListener('click', () => { const was = cur().items.map(i => i.q), old = base; change(o => o.items.forEach(i => { if (i.q) i.q = neat(Amt.scale(i.q, v.n / old)); })); base = v.n; fit(); toast(`The amounts are now for ${v.n}.`, ['Undo', () => { if (!here1()) return; change(o => o.items.forEach((i, k) => { if (was[k] !== undefined) i.q = was[k]; })); base = old; fit(); }]); }); };
  servesEditor($('#bfor'), p.serves, s => { if (!boxNow() && !s) return; put(o => { o.serves = s; }); if (!p.serves || !cur().items.some(i => i.q)) base = servesOf(s).n; fit(); }); // while no amount is written, there is nothing to follow
  const keepText = (el, k) => el?.addEventListener('input', () => { const v = k === 'title' ? el.value.replace(/\n/g, ' ') : el.value; if (v !== el.value) el.value = v; if (!boxNow() && !v.trim()) return; put(o => { o[k] = v; }); if (el.tagName === 'TEXTAREA') grow(el); });
  keepText($('#btitle'), 'title'); keepText($('#bnotes'), 'notes'); grow($('#btitle')); if ($('#bnotes')) grow($('#bnotes')); $('#btitle').onkeydown = $('#btime').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  for (const [x, k] of [['#btime', 'time'], ['#bkind', 'kind'], ['#bfrom', 'from'], ['#bdiet', 'diet']]) keepText($(x), k);
  $('#bdone').onclick = () => { const id = boxNow(), q = cur(); if (!id || isBlank(q)) { if (id) Notes.drop('pages', id); return goBack(); } go(first ? first.id : toR(id)); };
  drawItems(); drawTools(); ways(); steps.fresh(); showPics(app);
}
