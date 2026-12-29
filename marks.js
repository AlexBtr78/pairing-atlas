/* The words of a step, set apart: ingredients in the colour of their family, tools in an outline, times and temperatures in a pill,
   and a technique underlined the first time it comes up. A tap says more about each. */
const Marks = (() => {
  'use strict';
  const TOOL = /\b(?:(?:non-stick |dry |heavy |large |small |wide |deep |cast[- ]iron |ovenproof )*(?:frying pan|saucepan|roasting tin|baking (?:dish|tray|sheet|tin)|loaf tin|cake tin|tart tin|casserole(?: dish)?|stockpot|dutch oven|clay pot|pressure cooker|slow cooker|wok|grill pan|pan|pot)|chopping board|cutting board|board|food processor|(?:hand |stand |electric )?mixer|blender|mortar(?: and pestle)?|pestle|rolling pin|colander|slotted spoon|wooden spoon|bar spoon|ladle|spatula|tongs|(?:sharp |bread |serrated )?knife|cleaver|scissors|(?:box )?grater|peeler|mandoline|steamer(?: basket)?|thermometer|wire rack|baking paper|kitchen paper|paper towels?|foil|cling film|tea towel|cheesecloth|muslin|cocktail shaker|shaker|mixing glass|muddler|piping bag|blowtorch|ramekins?|skewers?|kitchen scale|(?:mixing |large |small |clean |second |shallow |salad |heatproof )*bowls?|sieve|whisk|pastry brush|jar)\b/gi;
  /* these are also something one does: "Whisk the eggs", "Pot the jam" */
  const DOING = /^(?:whisk|sieve|skewers?|pot|foil|jar|pan)$/i, HOT = /\b\d{2,3}(?:(?: ?[–-] ?| to )\d{2,3})? ?°(?: ?[CF]\b)?|\b(?:very |fairly )?(?:low|gentle|medium|moderate|high|strong)(?:[- ](?:low|high))?(?: to (?:medium|high))? heat\b/gi;
  const KNOWS = /(?:^|\b)(?:a|an|the|your|with|in|into|through|on|of|two|clean|large|small|hot|same|second)\s+$/i;
  /* seen: the techniques already underlined in this recipe. {at, len, k: kind, v: what it is} in the order of the text */
  function find(text, items, mine, seen, tools = []) {
    const out = [], free = (at, len) => out.every(x => at >= x.at + x.len || at + len <= x.at), put = (at, len, k, v) => { if (len && free(at, len)) out.push({ at, len, k, v }); };
    for (const t of Amt.times(text)) put(t.at, t.len, 'time', t.sec); for (const m of text.matchAll(HOT)) put(m.index, m[0].length, 'time', 0);
    for (const s of Amt.spots(text, items, mine)) put(s.at, s.len, 'food', s.item);
    for (const m of text.matchAll(TOOL)) { const id = Kit.toolOf(m[0].toLowerCase()); if (id && (!DOING.test(m[0]) || KNOWS.test(text.slice(0, m.index)))) put(m.index, m[0].length, 'tool', id); }
    /* the recipe's own tools, by the names they have in its list */
    for (const t of tools) { const w = (Kit.TOOLS[t]?.[0] || t).toLowerCase(), re = new RegExp(`(?<![\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")}(?![\\p{L}])`, 'giu'); for (const m of text.matchAll(re)) if (!DOING.test(m[0]) || KNOWS.test(text.slice(0, m.index))) put(m.index, m[0].length, 'tool', Kit.toolOf(t) || t); }
    for (const h of Hows.inText(text)) if (!seen.has(h.id)) { const n = out.length; put(h.at, h.len, 'how', h.id); if (out.length > n) seen.add(h.id); }
    return out.sort((a, b) => a.at - b.at);
  }
  /* one step as markup. r: the recipe, with uses for each step (Cooking.usesOf) */
  function html(r, n, mine, seen) {
    const text = r.steps[n].text; let at = 0, s = '';
    for (const x of find(text, r.items, mine, seen, r.tools)) {
      const w = esc(text.slice(x.at, x.at + x.len)), e = x.k === 'food' && itemEnt(r.items[x.v]); s += esc(text.slice(at, x.at)); at = x.at + x.len;
      s += x.k === 'time' ? `<span class="mtime">${w}</span>` : `<button class="m${x.k}" data-m="${x.k}" data-v="${esc(x.v)}"${e ? ` style="--c:var(--g-${e.group})"` : ''}>${w}</button>`;
    }
    return s + esc(text.slice(at));
  }
  /* what a tap on a marked word shows. k: how much of the recipe is being made */
  function bind(root, r, k) {
    root.addEventListener('click', ev => {
      const b = ev.target.closest('[data-m]'); if (!b) return; const v = b.dataset.v;
      if (b.dataset.m === 'tool') return Know.toolSheet(v); if (b.dataset.m === 'how') return Know.howSheet(v);
      const i = r.items[+v], e = itemEnt(i), q = amountOf(i, k()), how = howOf(i, k()), base = Cookbook.behind(r, i);
      openSheet(`${e ? `<span class="balls">${ball(e.group)}</span>` : ''}<h2>${esc(M.cap(i.t))}</h2>${q || how ? `<p class="howmuch">${[q && `<b>${esc(q)}</b>`, how && esc(how)].filter(Boolean).join(', ')}</p>` : '<p>No amount is given.</p>'}${i.g ? `<p class="fine">Listed under ${esc(i.g)}</p>` : ''}${e || base ? `<div class="act">${base ? `<a class="btn main" href="#${base.id}">Open its recipe</a>` : ''}${e ? `<a class="btn" href="#${e.slug}">About ${esc(e.label)}</a>` : ''}</div>` : ''}`);
    });
  }
  return { find, html, bind };
})();
