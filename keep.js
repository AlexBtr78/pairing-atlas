/* Backup and sync: the one page about where things are kept. */
'use strict';
function keepView() {
  const gone = bin(), no = Notes.live('marks').filter(m => m.no).map(m => M.bySlug.get(m.id)).filter(Boolean), st = Hub.state, when = Hub.at ? new Date(Hub.at).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  app.innerHTML = `<div class="screen sets">${bar()}<h1>Backup and sync</h1>
  <section><h2>On every device</h2>${!Hub.available ? `<p>${saveText()} This copy of the app syncs by itself through your Claude account.</p>` : st === 'off' ? `<p>What you make lives in this browser only. Free sync keeps it in a private GitHub repository that only you can open.</p><button class="main" id="hubgo">Set up free sync</button>` : `<p id="hubst"><b>${{ ok: 'In sync', syncing: 'Syncing…', offline: 'Waiting for a connection', error: 'Needs a look' }[st]}</b>${when ? `, last at ${when}` : ''}</p>${Hub.message ? `<p class="bnote plainnote">${esc(Hub.message)}</p>` : ''}<p class="fine">Repository: ${esc(Hub.repo)}</p><div class="act"><button id="hubnow">Sync now</button><button id="hubnew">Change the key</button><button class="quiet" id="huboff">Stop syncing on this device</button></div>`}</section>
  <section><h2>Backup</h2><p class="fine">One file with everything you made, older versions’ history and lists included. Photos are not in it.</p><div class="act"><button id="bkup">Save a backup</button><label class="btn">Restore a backup<input id="rest" type="file" accept="application/json,.json"></label></div></section>
  ${gone.length ? `<section><h2>Recently deleted</h2><ul class="pairs">${gone.map(x => `<li><button data-un="${x.id}"><span>${esc(titleOf(x.v))}</span><b>Bring back</b></button></li>`).join('')}</ul><p class="fine">Kept 30 days on this device.</p></section>` : ''}
  ${no.length ? `<section><h2>Never suggested</h2><div class="chips">${no.map(e => `<button class="tag" data-yes="${e.slug}">${ball(e.group)}${esc(e.label)}${cross}</button>`).join('')}</div></section>` : ''}
  <section><h2>The book</h2><div class="links"><a href="#book">Read it page by page${chev}</a><a href="#check">Check the app against the PDF${chev}</a></div></section></div>`;
  bindBackup(); $$('[data-un]').forEach(b => b.onclick = () => { unbin(b.dataset.un); setBox(b.dataset.un); keepView(); toast('It is back.', ['#box', 'Open']); }); $$('[data-yes]').forEach(b => b.onclick = () => { Notes.patch('marks', b.dataset.yes, { no: false }); keepView(); });
  $('#hubgo')?.addEventListener('click', hubSheet); $('#hubnew')?.addEventListener('click', hubSheet); $('#hubnow')?.addEventListener('click', () => Hub.sync()); $('#huboff')?.addEventListener('click', () => { Hub.disconnect(); keepView(); toast('This device no longer syncs. Everything is still here.'); });
}
/* three steps, two of them on GitHub */
function hubSheet() {
  const user = /^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1] || '', name = 'pairing-atlas-recipes', q = o => new URLSearchParams(o).toString();
  openSheet(`<h2>Free sync</h2><ol class="read setup"><li><p><b>Make a private repository.</b> The page opens filled in: check that it says Private, then tap Create.</p><a class="btn" target="_blank" rel="noopener" href="https://github.com/new?${q({ name, visibility: 'private', description: 'My recipes, kept by Pairing atlas' })}">Open GitHub</a></li>
  <li><p><b>Make a key for it.</b> Under “Repository access” choose “Only select repositories” and pick ${name}. Check that “Contents” says Read and write, then tap Generate and copy the key.</p><a class="btn" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?${q({ name: 'Pairing atlas', description: 'Lets the app save recipes in one private repository', contents: 'write', expires_in: 366 })}">Open GitHub</a></li>
  <li><p><b>Bring them here.</b></p><label class="col">Repository<input id="hrepo" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(Hub.repo || (user ? user + '/' : '') + name)}"></label><label class="col">Key<input id="hkey" type="password" autocomplete="off" autocapitalize="off" placeholder="github_pat_…"></label></li></ol><p class="fine">The key stays on this device. It opens that one repository and nothing else. Do the last step again on your other devices.</p><p class="warnt" id="hmsg" role="alert"></p><div class="act"><button class="main" id="hgo">Connect</button></div>`, s => {
    $('#hgo', s).onclick = async () => { const b = $('#hgo', s); b.disabled = true; b.textContent = 'Checking…'; try { await Hub.connect({ repo: $('#hrepo', s).value, token: $('#hkey', s).value }); closeSheet(); keepView(); toast('Connected. Everything is on its way.'); } catch (e) { $('#hmsg', s).textContent = e.message; b.disabled = false; b.textContent = 'Connect'; } };
  }, null, 'type');
}
function bindBackup() {
  $('#bkup').onclick = async () => {
    const name = `pairing-atlas-${today()}.json`, data = Notes.dump();
    if (window.claude?.use) { try { const d = await claude.use('downloads'); if (!d) throw Error(); await d.save({ filename: name, data }); } catch { toast('The backup was not saved.'); } return; } // inside claude.ai the page cannot start a download itself
    const f = new File([data], name, { type: 'application/json' });
    if (phone() && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  $('#rest').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const text = await f.text(), { n, older } = Notes.load(text), said = x => `${count(x, 'entry', 'entries')} restored.`; keepView(); e.target.value = '';
    if (!older) return toast(n ? said(n) : 'Everything in that backup is already here.');
    openSheet(`<h2>${n ? said(n) : 'Nothing was missing'}</h2><p>${count(older, 'entry', 'entries')} changed here since that backup. The newer version was kept.</p><div class="act"><button class="main" data-x>Keep the newer ones</button><button id="old1">Go back to the backup’s</button></div>`, s => { $('#old1', s).onclick = () => { const r = Notes.load(text, true); closeSheet(); keepView(); toast(said(r.n)); }; }); } catch { toast('That file is not a Pairing atlas backup.'); } };
}
Hub.on(() => { if (here === 'keep' && !$('#sheet').open) keepView(); $$('.savest').forEach(x => x.textContent = saveText()); });
