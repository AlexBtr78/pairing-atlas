/* Recipes, favourites and notes. Saved to the artifact's private store when it is there, and always kept in this browser too. */
const Notes = (() => {
  'use strict';
  const K = 'pa-notes', all = { pages: {}, marks: {} }, subs = []; let db = null, base = '', state = 'local', timers = {};
  try { const o = JSON.parse(localStorage.getItem(K)); if (o) { Object.assign(all.pages, o.pages); Object.assign(all.marks, o.marks); } } catch {}
  const keep = () => { try { localStorage.setItem(K, JSON.stringify(all)); } catch {} };
  const tell = why => subs.forEach(f => f(why));
  const clean = o => { const c = { ...o }; delete c.wait; return c; };
  const ref = (kind, id) => db.doc(base + '/' + kind + '~' + id);
  async function push(kind, id) {
    if (!db) return; const v = all[kind][id]; if (!v || !v.wait) return; const at = v.edited;
    try { if (v.gone) await ref(kind, id).delete(); else await ref(kind, id).set(clean(v)); const n = all[kind][id]; if (n && n.edited === at) { if (n.gone) delete all[kind][id]; else delete n.wait; keep(); } state = 'saved'; } catch { state = 'local'; }
    tell('state');
  }
  function save(kind, id, v) { all[kind][id] = { ...v, edited: Date.now(), wait: 1 }; keep(); state = db ? 'saving' : 'local'; tell('state'); clearTimeout(timers[kind + id]); timers[kind + id] = setTimeout(() => push(kind, id), 700); }
  function drop(kind, id) { all[kind][id] = { gone: 1, edited: Date.now(), wait: 1 }; keep(); push(kind, id); tell('list'); }
  /* one private list per person: data/users/<id>/pages~r1, marks~c-basil */
  async function start() {
    let d = null, id = null; try { d = await window.claude?.use?.('db'); const u = d && await window.claude.use('user'); id = u && await u.id(); } catch {} if (!d || !id) return; db = d; base = 'data/users/' + id;
    try {
      db.collection(base).onSnapshot(s => {
        const seen = new Set(), sure = !s.metadata?.fromCache; let changed = false;
        s.docs.forEach(x => { const cut = x.id.indexOf('~'), kind = x.id.slice(0, cut), key = x.id.slice(cut + 1); if (!all[kind]) return; const v = x.data(), mine = all[kind][key]; seen.add(x.id); if (mine && (mine.wait || mine.edited >= v.edited)) return; all[kind][key] = { ...v }; changed = true; });
        if (sure) for (const kind of ['pages', 'marks']) for (const key in all[kind]) { const v = all[kind][key]; if (v.wait) push(kind, key); else if (!seen.has(kind + '~' + key)) { delete all[kind][key]; changed = true; } }
        if (sure && state === 'local') { state = 'saved'; tell('state'); }
        if (changed) { keep(); tell('list'); }
      }, () => { state = 'local'; tell('state'); });
    } catch { state = 'local'; }
  }
  /* a file with everything in it, and the way back: the newer copy of each entry wins */
  const dump = () => JSON.stringify({ app: 'pairing-atlas', saved: new Date().toISOString(), pages: Object.fromEntries(live('pages').map(({ id, wait, ...v }) => [id, v])), marks: Object.fromEntries(live('marks').map(({ id, wait, ...v }) => [id, v])) }, null, 1);
  function load(text) {
    const o = JSON.parse(text), str = v => typeof v === 'string' ? v : '', ids = L => (Array.isArray(L) ? L : []).filter(x => /^[a-z]{2,12}$/.test(x)), picks = o => ({ yes: ids(o?.yes), no: ids(o?.no) }); if (o.app !== 'pairing-atlas') throw Error('not a backup'); let n = 0;
    const take = (kind, id, v, edited) => { const mine = all[kind][id]; if (mine && !mine.gone && mine.edited >= edited) return; all[kind][id] = { ...v, edited, wait: 1 }; n++; push(kind, id); };
    for (const [id, v] of Object.entries(o.pages || {})) if (/^r\w{1,40}$/.test(id) && v) take('pages', id, { title: str(v.title), steps: str(v.steps), notes: str(v.notes), serves: str(v.serves), time: str(v.time), how: picks(v.how), tools: picks(v.tools), items: (Array.isArray(v.items) ? v.items : []).map(i => ({ s: /^[\w-]*$/.test(str(i?.s)) ? str(i.s) : '', t: str(i?.t), q: str(i?.q) })) }, +v.edited || 1);
    for (const [id, v] of Object.entries(o.marks || {})) if (/^[ct]-[\w-]{1,80}$/.test(id) && v) take('marks', id, { star: !!v.star, note: str(v.note) }, +v.edited || 1);
    keep(); tell('state'); return n;
  }
  const live = kind => Object.entries(all[kind]).filter(x => !x[1].gone).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.edited - a.edited);
  return { start, save, drop, dump, load, get: (k, id) => { const v = all[k][id]; return v && !v.gone ? v : null; }, live, on: f => subs.push(f), get state() { return state; }, newId: () => 'r' + Date.now().toString(36) };
})();
