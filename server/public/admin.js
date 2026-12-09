'use strict';
// Lehrerbereich: Konten, Klassen, Auswertung, Server (angelehnt an wam347/kundenprojekt)
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const time = (ts) => new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const dateTime = (ts) => new Date(ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
let me = null;
const st = { view: 'classes', classId: null, tab: 'matrix' };
let refreshTimer = null;

async function api(p, body) {
  const r = await fetch('/api/t' + p, body !== undefined
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { me = null; renderLogin(); throw new Error('Bitte anmelden'); }
  if (r.status === 403 && j.mustChange) { me = await api('/me'); renderForceChange(); throw new Error('Bitte anmelden'); }
  if (!r.ok) throw new Error(j.error || 'Fehler');
  return j;
}
const err = (el, e) => { el.innerHTML = `<div class="err">${esc(e.message)}</div>`; };
async function act(fn) { try { await fn(); } catch (e) { if (e.message !== 'Bitte anmelden') alert(e.message); } }
const barColor = (p) => (p < 40 ? 'var(--red)' : p < 70 ? 'var(--amber)' : 'var(--green)');
const srv = (s) => `<span class="srv ${esc(s)}"></span>${s === 'running' ? 'läuft' : s === 'exited' ? 'angehalten' : 'aus'}`;

async function boot() {
  try {
    me = await api('/me');
    if (me.mustChange) return renderForceChange();
    go(st.view);
  } catch { /* Login wird angezeigt */ }
}
function go(view, extra = {}) { Object.assign(st, { view }, extra); render(); window.scrollTo(0, 0); }
function render() {
  clearInterval(refreshTimer);
  ({ classes: renderClasses, teachers: renderTeachers, class: renderClass }[st.view] || renderClasses)().catch((e) => { if (e.message !== 'Bitte anmelden') app.innerHTML = `<div class="err">${esc(e.message)}</div>`; });
}

function renderLogin() {
  clearInterval(refreshTimer);
  app.innerHTML = `<h1>Live-<span style="color:var(--green)">Lab</span> · Lehrkräfte</h1><div class="box" style="max-width:420px">
    <form id="f"><label>Benutzername</label><input name="login" autocomplete="username" autocapitalize="off"><label>Passwort</label><input name="password" type="password" autocomplete="current-password"><div id="m"></div><button class="btn" style="margin-top:14px">Anmelden</button></form>
    <p class="mute">Allererste Anmeldung: Benutzername <b>admin</b>, Passwort <b>lehrer</b>. Danach musst du ein eigenes Passwort festlegen.</p></div><p><a href="/">Zur Schülerseite</a></p>`;
  $('#f').onsubmit = async (ev) => { ev.preventDefault(); try { await api('/login', Object.fromEntries(new FormData(ev.target))); await boot(); } catch (e) { err($('#m'), e); } };
}

// Pflicht: Startpasswort sofort durch ein eigenes ersetzen
function renderForceChange() {
  clearInterval(refreshTimer);
  app.innerHTML = `<h1>Live-<span style="color:var(--green)">Lab</span> · Lehrkräfte</h1><div class="box" style="max-width:460px">
    <h2>🔒 Eigenes Passwort festlegen</h2>
    <p>Hallo ${esc(me.name)}! Du meldest dich mit einem Startpasswort an. Bitte lege jetzt ein eigenes Passwort fest – vorher geht es nicht weiter.</p>
    <form id="f"><label>Neues Passwort (ab 6 Zeichen)</label><input type="password" id="n1" autocomplete="new-password">
    <label>Wiederholen</label><input type="password" id="n2" autocomplete="new-password"><div id="m"></div>
    <button class="btn" style="margin-top:14px">Speichern und weiter</button> <button type="button" class="btn ghost" id="lo">Abmelden</button></form></div>`;
  $('#lo').onclick = async () => { await api('/logout', {}).catch(() => {}); me = null; renderLogin(); };
  $('#f').onsubmit = async (ev) => {
    ev.preventDefault();
    if ($('#n1').value !== $('#n2').value) return err($('#m'), new Error('Die Passwörter stimmen nicht überein.'));
    try { await api('/password', { new: $('#n1').value }); await boot(); } catch (e) { err($('#m'), e); }
  };
}

function header() {
  return `<div class="hdr"><div class="grow"><h1 style="margin:0">Live-<span style="color:var(--green)">Lab</span> · Lehrkräfte</h1><div class="mute">Angemeldet: ${esc(me.name)}${me.admin ? ' (Administrator)' : ''}</div></div>
    <button class="btn small ${st.view === 'teachers' ? 'ghost' : 'alt'}" id="nvC">Klassen</button><button class="btn small ${st.view === 'teachers' ? 'alt' : 'ghost'}" id="nvT">Lehrkräfte</button>
    <button class="btn small ghost" id="pw">Passwort ändern</button><button class="btn small ghost" id="lo">Abmelden</button></div>`;
}
function bindHeader() {
  $('#nvC').onclick = () => go('classes'); $('#nvT').onclick = () => go('teachers');
  $('#lo').onclick = async () => { await api('/logout', {}).catch(() => {}); me = null; renderLogin(); };
  $('#pw').onclick = () => modal(`<h2>Passwort ändern</h2><label>Altes Passwort</label><input type="password" id="o1"><label>Neues Passwort (ab 6 Zeichen)</label><input type="password" id="o2"><label>Wiederholen</label><input type="password" id="o3"><div id="mm"></div><div style="margin-top:12px"><button class="btn" id="ok">Speichern</button> <button class="btn ghost" id="cx">Abbrechen</button></div>`, async () => {
    if ($('#o2').value !== $('#o3').value) return err($('#mm'), new Error('Die neuen Passwörter stimmen nicht überein.'));
    try { await api('/password', { old: $('#o1').value, new: $('#o2').value }); closeModal(); me = await api('/me'); render(); alert('Passwort geändert.'); } catch (e) { err($('#mm'), e); }
  });
}
function modal(html, onOk, wide = false) {
  $('#modal').innerHTML = `<div class="modal"><div class="box" style="max-width:${wide ? 860 : 520}px;max-height:90vh;overflow:auto">${html}</div></div>`;
  if ($('#cx')) $('#cx').onclick = closeModal;
  if ($('#ok') && onOk) $('#ok').onclick = onOk;
}
const closeModal = () => { $('#modal').innerHTML = ''; };
const teacherPicker = (all, ownerId, selected) => `<div class="tpick">${all.map((t) => (t.id === ownerId
  ? `<label class="check"><input type="checkbox" checked disabled><span>${esc(t.name)} <span class="mute">(angelegt)</span></span></label>`
  : `<label class="check"><input type="checkbox" data-tid="${t.id}" ${selected.includes(t.id) ? 'checked' : ''}><span>${esc(t.name)}${t.id === me.id ? ' <span class="mute">(du)</span>' : ''}</span></label>`)).join('')}</div>`;
const pickedTids = (root) => [...root.querySelectorAll('[data-tid]:checked')].map((x) => x.dataset.tid);
const teacherLine = (c) => `Lehrkräfte: <b>${esc([c.owner, ...c.teachers].join(', '))}</b>`;
const releaseText = (c) => {
  const n = c.release.missions.length; const all = c.missions.length;
  if (!n) return 'keine Mission freigegeben';
  return `${n === all ? 'alle' : n + ' von ' + all} Missionen frei${c.release.seq ? ', nacheinander' : ''}`;
};

// ---------- Klassen ----------
async function renderClasses() {
  const [list, all, status] = await Promise.all([api('/classes'), api('/teachers'), api('/status')]);
  const now = new Date(); const y = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  app.innerHTML = header() + `
    ${status.imageOk ? '' : `<div class="warn">⚠️ Das Image <code>${esc(status.image)}</code> fehlt. Bitte den Stack in Portainer neu bereitstellen (siehe README).</div>`}
    <div class="box"><h2>Neue Klasse anlegen</h2><div class="row"><div class="grow"><label>Bezeichnung</label><input id="cn" placeholder="z. B. TAI10"></div><div class="grow"><label>Schuljahr</label><input id="cy" value="${y}/${y + 1}"></div></div>
    ${all.length > 1 ? `<label>Weitere Lehrkräfte dieser Klasse</label><div id="newT">${teacherPicker(all, me.id, [])}</div>` : ''}
    <div id="m"></div><button class="btn" id="ad" style="margin-top:10px">Anlegen</button>
    <p class="mute">Alle zugeordneten Lehrkräfte sind gleichberechtigt. Gibt es die Klasse im Schuljahr schon, lass dich von einer der Lehrkräfte dazunehmen.</p></div>
    <div class="box"><b>Server:</b> ${status.running} laufen, ${status.total - status.running} angehalten <span class="mute">(alle Klassen)</span></div>
    <h2>Meine Klassen</h2>
    ${list.length ? list.map((c) => `<div class="box"><div class="row"><div class="grow"><h2>${esc(c.name)} <span class="mute">${esc(c.year)}</span></h2>
      <div>Klassencode: <span class="code">${esc(c.code)}</span></div>
      <div class="mute">${c.users} Schüler · ${c.teams} Teams · ${releaseText(c)}</div><div>${teacherLine(c)}</div></div>
      <button class="btn small ghost" data-ct="${c.id}">👥 Lehrkräfte</button><button class="btn alt" data-c="${c.id}">Auswertung öffnen</button></div></div>`).join('') : '<p class="mute">Noch keine Klassen.</p>'}`;
  bindHeader();
  $('#ad').onclick = async () => { try { await api('/classes', { name: $('#cn').value, year: $('#cy').value, teacherIds: $('#newT') ? pickedTids($('#newT')) : [] }); render(); } catch (e) { err($('#m'), e); } };
  app.querySelectorAll('[data-ct]').forEach((b) => { b.onclick = () => {
    const c = list.find((x) => x.id === b.dataset.ct);
    modal(`<h2>Lehrkräfte – ${esc(c.name)}</h2><p class="mute">Alle angehakten Lehrkräfte sehen die Klasse und können sie gleichberechtigt betreuen.</p>${teacherPicker(all, c.ownerId, c.teacherIds)}<div id="mm"></div><button class="btn" id="ok">Speichern</button> <button class="btn ghost" id="cx">Abbrechen</button>`,
      async () => { try { await api(`/class/${c.id}/teachers`, { teacherIds: pickedTids($('#modal')) }); closeModal(); render(); } catch (e) { err($('#mm'), e); } });
  }; });
  app.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => go('class', { classId: b.dataset.c, tab: 'matrix' }); });
}

// ---------- Lehrkräfte ----------
async function renderTeachers() {
  const list = await api('/teachers');
  app.innerHTML = header() + (me.admin ? `
    <div class="box"><h2>Neue Lehrkraft</h2><div class="row"><div class="grow"><label>Name (wie er angezeigt wird)</label><input id="tn" placeholder="z. B. Hr. Müller"></div><div class="grow"><label>Benutzername</label><input id="tl" autocapitalize="off"></div><div class="grow"><label>Startpasswort (ab 6 Zeichen, muss bei der 1. Anmeldung geändert werden)</label><input id="tp"></div></div>
    <label class="check"><input type="checkbox" id="ta"><span>Administrator (darf Lehrkräfte verwalten und sieht alle Klassen)</span></label><div id="m"></div><button class="btn" id="ad">Anlegen</button></div>` : '<p class="mute">Neue Lehrkräfte legt ein Administrator an.</p>') + `
    <div class="box"><h2>Lehrkräfte</h2><table class="rank"><tr><th>Name</th>${me.admin ? '<th>Benutzername</th>' : ''}<th>Rolle</th><th>Klassen</th>${me.admin ? '<th></th>' : ''}</tr>
    ${list.map((t) => `<tr><td>${esc(t.name)}</td>${me.admin ? `<td>${esc(t.login)}</td>` : ''}<td>${t.admin ? 'Administrator' : 'Lehrkraft'}</td><td>${t.classNames && t.classNames.length ? esc(t.classNames.join(', ')) : `<span class="mute">${t.classes || '–'}</span>`}</td>
      ${me.admin ? `<td>${t.id === me.id ? '<span class="mute">das bist du</span>' : `<button class="btn small ghost" data-pw="${t.id}">Passwort</button><button class="btn small ghost" data-ad="${t.id}">${t.admin ? 'Admin entziehen' : 'zum Admin'}</button><button class="btn small red" data-del="${t.id}">Löschen</button>`}</td>` : ''}</tr>`).join('')}</table></div>`;
  bindHeader();
  if (!me.admin) return;
  $('#ad').onclick = async () => { try { await api('/teachers', { name: $('#tn').value, login: $('#tl').value, password: $('#tp').value, admin: $('#ta').checked }); render(); } catch (e) { err($('#m'), e); } };
  app.querySelectorAll('[data-pw]').forEach((b) => { b.onclick = () => act(async () => { const pw = prompt('Neues Startpasswort (ab 6 Zeichen). Die Lehrkraft muss es bei der nächsten Anmeldung ändern:'); if (pw) { await api(`/teachers/${b.dataset.pw}/password`, { password: pw }); alert('Passwort gesetzt.'); } }); });
  app.querySelectorAll('[data-ad]').forEach((b) => { b.onclick = () => act(async () => { await api(`/teachers/${b.dataset.ad}/admin`, {}); render(); }); });
  app.querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Lehrkraft löschen? Ihre Klassen gehen an dich über.')) { await api(`/teachers/${b.dataset.del}/delete`, {}); render(); } }); });
}

// ---------- Klasse ----------
function cellHtml(x) {
  if (x.solved) return `<td class="cell-ok" title="gelöst von ${esc(x.solved.by)} · ${x.hints} Hinweise · ${x.attempts} Versuche">✓ ${time(x.solved.at)}${x.hints ? ` <span class="mute">💡${x.hints}</span>` : ''}</td>`;
  if (x.attempts || x.hints) return `<td class="cell-try" title="${x.attempts} Versuche · ${x.hints} Hinweise">✗ ${x.attempts}${x.hints ? ` 💡${x.hints}` : ''}</td>`;
  return '<td class="cell-no">·</td>';
}

async function renderClass() {
  const d = await api('/class/' + st.classId);
  const c = d.class; const P = `/class/${c.id}`;
  const canDelete = me.admin || c.ownerId === me.id;
  const running = d.matrix.filter((w) => w.server === 'running').length;
  const tabs = [['matrix', 'Übersicht'], ['stats', 'Missions-Analyse'], ['teams', 'Teams'], ['students', 'Schüler'], ['exam', '📝 Prüfung'], ['settings', 'Einstellungen']];
  let body = '';

  if (st.tab === 'matrix') {
    body = `<p class="mute">Jede Zeile ist ein Team oder ein Schüler ohne Team. Klick auf den Namen zeigt Details (Wiederholen freigeben, Server neu). Aktualisiert sich alle 10 Sekunden.</p>
      <div class="legend"><span class="cell-ok">✓ Uhrzeit = gelöst</span><span class="cell-try">✗ n = Prüfversuche ohne Erfolg</span><span>💡 = genutzte Hinweise</span><span>· = noch nichts gemacht</span></div>
      <div class="box matrix"><table><tr><th style="text-align:left">Team / Schüler</th>${d.missions.map((m) => `<th title="${esc(m.title)}">${esc(m.nr)} ${esc(m.title)}</th>`).join('')}<th>Punkte</th><th>Server</th></tr>
      ${d.matrix.map((w) => `<tr><td class="name"><a href="#" data-ws="${w.id}">${w.kind === 'team' ? '👥 ' : ''}${esc(w.name)}</a>${w.kind === 'team' ? `<div class="mute">${esc(w.members.join(', ')) || 'leer'}</div>` : ''}</td>
        ${w.cells.map(cellHtml).join('')}<td><b>${w.score}</b></td><td class="mute">${srv(w.server)}</td></tr>`).join('') || `<tr><td colspan="${d.missions.length + 3}" class="mute">Noch niemand registriert. Klassencode: <span class="code">${esc(c.code)}</span></td></tr>`}
      </table></div>`;
  }
  if (st.tab === 'stats') {
    body = `<div class="box"><p class="mute">Anteil der Teams/Schüler, die eine Mission gelöst haben – so siehst du, welche Themen im Unterricht noch einmal aufgegriffen werden sollten.</p>
      ${d.stats.map((s) => `<div class="statrow"><div>${esc(s.nr)} ${esc(s.title)} <span class="mute">(${s.points} P.)</span></div>
        <div class="statbar">${s.pct !== null ? `<i style="width:${s.pct}%;background:${barColor(s.pct)}"></i>` : ''}</div>
        <div><b>${s.pct !== null ? s.pct + ' %' : '–'}</b></div><div class="mute">${s.solved}/${s.n} · Ø ${String(s.avgHints).replace('.', ',')} 💡 · Ø ${String(s.avgAttempts).replace('.', ',')} Versuche</div></div>`).join('')}</div>`;
  }
  if (st.tab === 'teams') {
    const teams = d.matrix.filter((w) => w.kind === 'team');
    body = `<div class="box"><p class="mute">Teams sind freiwillig (max. ${d.teamMax} Personen). Schüler gründen sie selbst und geben den Teamcode weiter. Löschen: Mitglieder arbeiten danach wieder allein, die Team-Punkte gehen verloren.</p>
      <table class="rank"><tr><th>Team</th><th>Teamcode</th><th>Mitglieder</th><th class="n">Punkte</th><th>Server</th><th></th></tr>
      ${teams.map((w) => `<tr><td>${esc(w.name)}</td><td class="code" style="font-size:1em">${esc(w.teamCode)}</td><td>${esc(w.members.join(', ')) || '<span class="mute">leer</span>'}</td><td class="n">${w.score}</td><td class="mute">${srv(w.server)}</td>
        <td><button class="btn small ghost" data-ws="${w.id}">Details</button><button class="btn small ghost" data-srv="${w.id}">Server neu</button><button class="btn small red" data-tdel="${w.teamId}">Löschen</button></td></tr>`).join('') || '<tr><td colspan="6" class="mute">Noch keine Teams.</td></tr>'}</table></div>`;
  }
  if (st.tab === 'students') {
    body = `<div class="box"><p class="mute">„Selbst gelöst“ = Missionen, bei denen diese Person auf „Prüfen“ geklickt und die Mission damit abgeschlossen hat – zeigt, wer im Team aktiv ist.</p>
      <table class="rank"><tr><th>Name</th><th>Benutzername</th><th>Team</th><th class="n">Punkte</th><th class="n">Selbst gelöst</th><th>Server</th><th>Registriert</th><th></th></tr>
      ${d.students.map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.login)}</td><td>${esc(s.team) || '<span class="mute">–</span>'}</td><td class="n">${s.score}</td><td class="n">${s.solvedBy}</td><td class="mute">${srv(s.server)}</td><td class="mute">${dateTime(s.created)}</td>
        <td><button class="btn small ghost" data-upw="${s.id}">Passwort</button>${s.team ? `<button class="btn small ghost" data-kick="${s.id}">aus Team</button>` : `<button class="btn small ghost" data-srv="u-${s.id}">Server neu</button>`}<button class="btn small red" data-udel="${s.id}">Löschen</button></td></tr>`).join('') || '<tr><td colspan="8" class="mute">Noch niemand registriert.</td></tr>'}</table></div>`;
  }
  let examBind = null;
  if (st.tab === 'exam') { const x = await examTab(c, P); body = x.html; examBind = x.bind; }
  if (st.tab === 'settings') {
    const all = await api('/teachers');
    const rel = c.release;
    body = `<div class="box"><h2>Freigabe der Missionen</h2><p class="mute">Nur angehakte Missionen können die Schüler dieser Klasse öffnen. Bereits gelöste bleiben sichtbar.</p>
      ${c.missions.map((m, i) => `${i === 0 || c.missions[i - 1].block !== m.block ? `<div style="margin-top:10px"><b>Block ${m.block}: ${esc((d.blocks[m.block] || {}).de || '')}</b></div>` : ''}<label class="check"><input type="checkbox" data-rel="${m.id}" ${rel.missions.includes(m.id) ? 'checked' : ''}><span>${esc(m.nr)} ${esc(m.title)} <span class="mute">(${m.points} P.)</span></span></label>`).join('')}
      <label class="check" style="margin-top:8px"><input type="checkbox" id="relSeq" ${rel.seq ? 'checked' : ''}><span><b>Reihenfolge einhalten</b> – eine Mission öffnet sich erst, wenn die vorherige gelöst ist</span></label>
      <div class="row" style="margin-top:8px"><button class="btn" id="svRel">Speichern</button><button class="btn small ghost" id="relAllSeq">Alle frei – nacheinander</button><button class="btn small ghost" id="relAllFree">Alle frei – beliebig</button><button class="btn small ghost" id="relNone">Alle sperren</button></div></div>
      <div class="box"><h2>Server der Klasse</h2><p>${running} von ${d.matrix.length} Servern laufen gerade.</p>
      <div class="row"><button class="btn amber" id="srvStop">Alle anhalten</button><button class="btn red" id="srvRemove">Alle löschen (Stundenende)</button></div>
      <p class="mute"><b>Anhalten</b> spart Arbeitsspeicher, die Dateien bleiben erhalten. <b>Löschen</b> setzt alle Server auf den Anfang zurück – die Punkte bleiben. Unbenutzte Server werden außerdem nach 45 Minuten automatisch angehalten. Beim nächsten Öffnen des Terminals startet der Server wieder.</p></div>
      <div class="box"><h2>Klassencode</h2><p>Aktuell: <span class="code">${esc(c.code)}</span></p><button class="btn ghost" id="nc">Neuen Code erzeugen</button><p class="mute">Der alte Code funktioniert danach nicht mehr für neue Registrierungen. Bestehende Konten bleiben.</p></div>
      <div class="box" id="tbox"><h2>Lehrkräfte der Klasse</h2><p class="mute">Alle angehakten Lehrkräfte sind gleichberechtigt. Löschen kann die Klasse nur ${esc(c.owner)} (angelegt) oder ein Administrator.</p>
      ${all.length > 1 ? teacherPicker(all, c.ownerId, c.teacherIds) + '<button class="btn" id="svT">Speichern</button>' : '<p class="mute">Es gibt noch keine weiteren Lehrkräfte. Ein Administrator legt sie unter „Lehrkräfte“ an.</p>'}</div>
      <div class="box"><h2>Klasse umbenennen</h2><div class="row"><div class="grow"><input id="rn" value="${esc(c.name)}"></div><div class="grow"><input id="ry" value="${esc(c.year)}"></div></div><button class="btn ghost" id="svR" style="margin-top:8px">Speichern</button></div>
      ${canDelete ? '<div class="box"><h2>Klasse löschen</h2><p class="mute">Löscht alle Schüler, Teams, Punkte und Server dieser Klasse endgültig. Vorher am besten die CSV-Datei sichern.</p><button class="btn red" id="dl">Klasse endgültig löschen</button></div>' : ''}`;
  }

  app.innerHTML = header() + `<p><button class="btn small ghost" id="bk">◀ Klassen</button></p>
    <div class="row"><div class="grow"><h1 style="margin:0">${esc(c.name)} <span class="mute">${esc(c.year)}</span></h1>
      <div class="mute">Klassencode <span class="code" style="font-size:1.1em">${esc(c.code)}</span> · ${c.users} Schüler · ${c.teams} Teams · ${running} Server laufen · ${releaseText(c)}</div></div>
      <a class="btn small alt" href="/beamer.html?class=${c.id}" target="_blank">📺 Rangliste für Beamer</a><a class="btn small" href="/api/t/class/${c.id}/export">⬇ Ergebnisse (CSV)</a></div>
    <div class="tabsrow">${tabs.map(([k, l]) => `<button class="btn small ${st.tab === k ? 'alt' : 'ghost'}" data-tab="${k}">${l}</button>`).join('')}</div>${body}`;
  bindHeader();
  $('#bk').onclick = () => go('classes');
  app.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => go('class', { tab: b.dataset.tab }); });
  app.querySelectorAll('[data-ws]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); wsDetail(d, b.dataset.ws); }; });
  app.querySelectorAll('[data-srv]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Server neu aufsetzen? Alle Dateien darauf gehen verloren, die Punkte bleiben.')) { await api(`${P}/ws/${b.dataset.srv}/reset-server`, {}); render(); } }); });
  app.querySelectorAll('[data-tdel]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Team löschen? Team-Punkte und Team-Server gehen verloren, die Mitglieder arbeiten danach allein weiter.')) { await api(`${P}/team/${b.dataset.tdel}/delete`, {}); render(); } }); });
  app.querySelectorAll('[data-upw]').forEach((b) => { b.onclick = () => act(async () => { const pw = prompt('Neues Passwort für den Schüler (ab 4 Zeichen):'); if (pw) { await api(`${P}/user/${b.dataset.upw}/password`, { password: pw }); alert('Passwort gesetzt.'); } }); });
  app.querySelectorAll('[data-kick]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Schüler aus seinem Team entfernen?')) { await api(`${P}/user/${b.dataset.kick}/kick`, {}); render(); } }); });
  app.querySelectorAll('[data-udel]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Schülerkonto endgültig löschen?')) { await api(`${P}/user/${b.dataset.udel}/delete`, {}); render(); } }); });
  const saveRel = (missions, seq) => act(async () => { await api(`${P}/release`, { missions, seq }); render(); alert('Freigabe gespeichert.'); });
  if ($('#svRel')) $('#svRel').onclick = () => saveRel([...app.querySelectorAll('[data-rel]:checked')].map((x) => x.dataset.rel), $('#relSeq').checked);
  if ($('#relAllSeq')) $('#relAllSeq').onclick = () => saveRel(c.missions.map((m) => m.id), true);
  if ($('#relAllFree')) $('#relAllFree').onclick = () => saveRel(c.missions.map((m) => m.id), false);
  if ($('#relNone')) $('#relNone').onclick = () => saveRel([], false);
  if ($('#srvStop')) $('#srvStop').onclick = () => act(async () => { const r = await api(`${P}/servers/stop`, {}); alert(`${r.count} Server angehalten.`); render(); });
  if ($('#srvRemove')) $('#srvRemove').onclick = () => act(async () => { if (confirm('Alle Server dieser Klasse löschen? Die Punkte bleiben, die Dateien auf den Servern nicht.')) { const r = await api(`${P}/servers/remove`, {}); alert(`${r.count} Server gelöscht.`); render(); } });
  if ($('#nc')) $('#nc').onclick = () => act(async () => { if (confirm('Neuen Klassencode erzeugen?')) { await api(`${P}/newcode`, {}); render(); } });
  if ($('#svT')) $('#svT').onclick = () => act(async () => { await api(`${P}/teachers`, { teacherIds: pickedTids($('#tbox')) }); render(); alert('Gespeichert.'); });
  if ($('#svR')) $('#svR').onclick = () => act(async () => { await api(`${P}/rename`, { name: $('#rn').value, year: $('#ry').value }); render(); });
  if ($('#dl')) $('#dl').onclick = () => act(async () => { if (prompt(`Zum Löschen den Klassennamen „${c.name}“ eintippen:`) === c.name) { await api(`${P}/delete`, {}); go('classes'); } });

  if (examBind) examBind();
  // Übersicht live halten (nicht in den Einstellungen, da stören Neuzeichnungen beim Ankreuzen)
  if (st.tab !== 'settings') refreshTimer = setInterval(() => { const a = document.activeElement; if (!$('#modal').innerHTML && st.view === 'class' && !(a && a.tagName === 'INPUT')) render(); }, 10000);
}

// Details eines Teams / Schülers: je Mission Stand, Wiederholen freigeben, Server neu
function wsDetail(d, wsId) {
  const w = d.matrix.find((x) => x.id === wsId); if (!w) return;
  const P = `/class/${d.class.id}`;
  modal(`<h2>${w.kind === 'team' ? '👥 ' : ''}${esc(w.name)} – ${w.score} Punkte</h2>
    ${w.kind === 'team' ? `<p class="mute">Mitglieder: ${esc(w.members.join(', '))} · Teamcode ${esc(w.teamCode)}</p>` : ''}
    <table class="rank"><tr><th>Mission</th><th>Stand</th><th class="n">Punkte</th><th class="n">💡</th><th class="n">Versuche</th><th></th></tr>
    ${d.missions.map((m, i) => { const x = w.cells[i]; return `<tr><td>${esc(m.nr)} ${esc(m.title)}</td>
      <td>${x.solved ? `<span style="color:var(--green)">✓ ${esc(x.solved.by)}, ${dateTime(x.solved.at)}</span>` : '<span class="mute">offen</span>'}</td>
      <td class="n">${x.points}/${m.points}</td><td class="n">${x.hints}/${m.hints}</td><td class="n">${x.attempts}</td>
      <td>${x.solved || x.hints || x.attempts ? `<button class="btn small ghost" data-reopen="${m.id}">Wiederholen freigeben</button>` : ''}</td></tr>`; }).join('')}</table>
    <p class="mute">„Wiederholen freigeben“ setzt Punkte, Hinweise und Versuche dieser Mission zurück. Damit die Aufgabe wieder im Startzustand ist, danach „Server neu“.</p>
    <p>Server: ${srv(w.server)}</p>
    <button class="btn amber" id="wsSrv">Server neu</button> <button class="btn ghost" id="cx">Schließen</button>`, null, true);
  $('#wsSrv').onclick = () => act(async () => { if (confirm('Server neu aufsetzen? Alle Dateien darauf gehen verloren, die Punkte bleiben.')) { await api(`${P}/ws/${w.id}/reset-server`, {}); closeModal(); render(); } });
  $('#modal').querySelectorAll('[data-reopen]').forEach((b) => { b.onclick = () => act(async () => {
    if (confirm('Mission zurücksetzen? Die Punkte dafür gehen verloren.')) { await api(`${P}/ws/${w.id}/reopen`, { mission: b.dataset.reopen }); closeModal(); render(); }
  }); });
}

boot();


// ---------- Praktische Prüfung ----------
const STATE = { open: ['läuft', ''], busy: ['wird bewertet', ''], submitted: ['abgegeben', 'ok'], timeout: ['Zeit um', 'ok'], absent: ['nicht angetreten', 'mute'], error: ['Fehler', 'bad'] };
const num = (v) => (v === null || v === undefined ? '' : String(v).replace('.', ','));
function left(ms) { const s = Math.round(ms / 1000); if (s <= 0) return '0:00'; return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

async function examTab(c, P) {
  const d = await api(`${P}/exam`);
  if (!d.session) {
    const html = `<div class="box"><h2>Praktische Prüfung starten</h2>
      <p>Jeder Schüler bekommt einen <b>eigenen, frischen Prüfungs-Server</b>. Während der Prüfung gibt es keine Lernkarten, keine Hinweise, keine Rückmeldung „richtig/falsch“ und keine Rangliste. Der Befehl <code>hilfe</code> ist entfernt, <code>man</code> und <code>--help</code> funktionieren.</p>
      <p>Mit „Abgeben“ (oder wenn die Zeit um ist) wird der Server automatisch bewertet. Du siehst danach die Punkte je Teilaufgabe, den Befehlsverlauf mit Uhrzeit und kannst die Punkte vom Arbeitsblatt eintragen.</p>
      ${d.exams.length ? `<label>Prüfung</label><select id="exId">${d.exams.map((e) => `<option value="${esc(e.id)}" data-min="${e.minutes}">${esc(e.title)} – ${e.labMax} P. Lab + ${e.manualMax} P. Arbeitsblatt</option>`).join('')}</select>
      <label>Dauer in Minuten</label><input id="exMin" type="number" min="5" max="240" value="${d.exams[0].minutes}" style="max-width:120px">
      <div class="row" style="margin-top:12px"><button class="btn" id="exStart">▶ Prüfung jetzt starten</button></div>
      <p class="mute">Erst starten, wenn alle Schüler angemeldet sind und die Arbeitsblätter ausgeteilt sind – die Zeit läuft ab dem Klick. Die normalen Lab-Server bleiben unverändert.</p>` : '<p class="err">Keine Prüfungen gefunden (Ordner exams/).</p>'}</div>`;
    return { html, bind: () => {
      if ($('#exId')) $('#exId').onchange = () => { $('#exMin').value = $('#exId').selectedOptions[0].dataset.min; };
      if ($('#exStart')) $('#exStart').onclick = () => act(async () => {
        if (!confirm(`Prüfung für ${c.name} jetzt starten? Alle Schüler der Klasse werden beim nächsten Seitenaufruf in den Prüfungsmodus geschickt.`)) return;
        await api(`${P}/exam/start`, { examId: $('#exId').value, minutes: $('#exMin').value }); render();
      });
    } };
  }
  const s = d.session, e = d.exam;
  const elapsed = Date.now() - s.startedAt;
  const done = d.rows.filter((r) => r.state !== 'open').length;
  const head = `<div class="box"><div class="row"><div class="grow"><h2 style="margin:0">${esc(s.title)}</h2>
      <div class="mute">gestartet ${dateTime(s.startedAt)} · ${s.minutes} Min. · ${s.ended ? `<b>beendet ${dateTime(s.endedAt)}</b>` : `noch <b>${left(s.startedAt + s.minutes * 60000 - Date.now())}</b>`} · ${done} von ${d.rows.length} fertig</div></div>
      ${s.ended ? '' : '<button class="btn small ghost" id="exPlus">+5 Min. für alle</button><button class="btn amber" id="exEnd">⏹ Prüfung beenden (alle abgeben)</button>'}
      <a class="btn small" href="/api/t/class/${c.id}/exam/export">⬇ Ergebnisse (CSV)</a>
      ${s.ended ? '<button class="btn small red" id="exDel">Prüfung löschen</button>' : ''}</div>
      <p class="mute">Punkte je Teilaufgabe: <span class="cell-ok">voll</span> <span style="background:rgba(242,177,52,.3);padding:0 4px">teilweise</span> <span class="cell-try">0</span> · Klick auf den Namen: Details, Befehlsverlauf, Punkte von Hand ändern. ${e.manualLabel}: Punkte direkt eintragen (Enter). Notenschlüssel: ${e.grades.map(([p, g]) => `${g} ab ${p} %`).join(', ')}.</p></div>`;
  const cell = (r, i) => {
    if (!r.items) return '<td class="mute">·</td>';
    const x = r.items[i.id]; if (!x) return '<td class="mute">–</td>';
    const cls = x.p >= i.points ? 'cell-ok' : x.p > 0 ? '' : 'cell-try';
    return `<td class="${cls}" ${x.p > 0 && x.p < i.points ? 'style="background:rgba(242,177,52,.3)"' : ''} title="${esc(x.note)}">${num(x.p)}</td>`;
  };
  const table = `<div class="box matrix examtbl"><table><tr><th style="text-align:left">Schüler</th><th>Status</th><th>Zeit</th>
      ${e.items.map((i) => `<th title="${esc(i.text)}">${esc(i.id)}<div class="mute">${i.points}</div></th>`).join('')}
      <th>Lab<div class="mute">${e.labMax}</div></th><th>${esc(e.manualLabel)}<div class="mute">${e.manualMax}</div></th><th>Gesamt<div class="mute">${e.max}</div></th><th>%</th><th>Note</th><th></th></tr>
      ${d.rows.map((r) => {
        const [lbl, cls] = STATE[r.state] || [r.state, ''];
        const zeit = r.state === 'open' ? (r.started ? `noch ${left(r.endsAt - Date.now())}` : '<span class="mute">noch nicht geöffnet</span>') : r.submittedAt ? time(r.submittedAt) : '';
        return `<tr><td class="name"><a href="#" data-exd="${r.id}">${esc(r.name)}</a>${r.extra ? `<div class="mute">+${r.extra} Min.</div>` : ''}</td>
          <td class="${cls === 'ok' ? 'cell-ok' : cls === 'bad' ? 'cell-try' : 'mute'}">${lbl}</td><td class="mute">${zeit}</td>
          ${e.items.map((i) => cell(r, i)).join('')}
          <td><b>${num(r.lab)}</b></td><td><input data-man="${r.id}" value="${num(r.manual)}" style="width:52px;padding:3px" ${r.items ? '' : 'disabled'}></td>
          <td><b>${num(r.total)}</b></td><td>${r.pct ?? ''}</td><td><b>${r.grade ?? ''}</b></td>
          <td style="white-space:nowrap">${r.state === 'open' && !s.ended ? `<button class="btn small ghost" data-exx="${r.id}">+10 Min.</button><button class="btn small ghost" data-exs="${r.id}">abgeben</button>` : ''}
            ${['submitted', 'timeout'].includes(r.state) && !s.ended ? `<button class="btn small ghost" data-exo="${r.id}" title="z. B. nach versehentlicher Abgabe">wieder öffnen</button>` : ''}
            ${r.state !== 'open' ? `<button class="btn small ghost" data-exr="${r.id}" title="Server erneut bewerten">neu prüfen</button>` : ''}</td></tr>`;
      }).join('') || `<tr><td colspan="${e.items.length + 9}" class="mute">Keine Schüler in der Klasse.</td></tr>`}</table></div>`;
  const U = (uid, a, body = {}) => api(`${P}/exam/user/${uid}/${a}`, body);
  return { html: head + table, bind: () => {
    if ($('#exEnd')) $('#exEnd').onclick = () => act(async () => { if (confirm('Prüfung beenden? Alle, die noch arbeiten, geben automatisch ab und werden bewertet.')) { await api(`${P}/exam/end`, {}); render(); } });
    if ($('#exPlus')) $('#exPlus').onclick = () => act(async () => { await api(`${P}/exam/extend`, { minutes: 5 }); render(); });
    if ($('#exDel')) $('#exDel').onclick = () => act(async () => { if (confirm('Prüfung und alle Prüfungs-Server löschen? Vorher die CSV-Datei sichern!')) { await api(`${P}/exam/delete`, {}); render(); } });
    app.querySelectorAll('[data-exx]').forEach((b) => { b.onclick = () => act(async () => { await api(`${P}/exam/extend`, { uid: b.dataset.exx, minutes: 10 }); render(); }); });
    app.querySelectorAll('[data-exs]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Für diesen Schüler jetzt abgeben?')) { await U(b.dataset.exs, 'submit'); render(); } }); });
    app.querySelectorAll('[data-exo]').forEach((b) => { b.onclick = () => act(async () => { if (confirm('Prüfung für diesen Schüler wieder öffnen? Ist seine Zeit schon um, gib ihm zusätzlich Minuten.')) { await U(b.dataset.exo, 'reopen'); render(); } }); });
    app.querySelectorAll('[data-exr]').forEach((b) => { b.onclick = () => act(async () => { await U(b.dataset.exr, 'recheck'); render(); }); });
    app.querySelectorAll('[data-man]').forEach((inp) => {
      const save = () => act(async () => { await U(inp.dataset.man, 'manual', { points: inp.value.trim() }); render(); });
      inp.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); save(); } };
      inp.onchange = save;
    });
    app.querySelectorAll('[data-exd]').forEach((a) => { a.onclick = (ev) => { ev.preventDefault(); examDetail(P, d, a.dataset.exd, U); }; });
  } };
}

async function examDetail(P, d, uid, U) {
  const r = d.rows.find((x) => x.id === uid); const e = d.exam;
  const h = await U(uid, 'history');
  const rows = e.items.map((i) => { const x = (h.items || {})[i.id]; return `<tr><td><b>${esc(i.id)}</b></td><td>${esc(i.text.replace(/\*\*|`/g, ''))}</td><td class="mute">${esc(x ? x.note : '')}</td>
    <td>${x ? `<input data-ov="${i.id}" value="${num(x.p)}" style="width:48px;padding:3px">` : '–'}</td><td class="mute">/ ${i.points}</td></tr>`; }).join('');
  modal(`<h2>${esc(r.name)}</h2>
    <p class="mute">${(h.info || []).map(esc).join('<br>')}</p>
    ${h.items ? `<table class="rank"><tr><th>Nr.</th><th>Teilaufgabe</th><th>Automatische Prüfung</th><th colspan="2">Punkte</th></tr>${rows}</table>
    <p class="mute">Punkte ändern und Enter drücken – die Änderung wird mit „von Hand“ vermerkt.</p>` : '<p class="mute">Noch nicht bewertet.</p>'}
    <h3>Befehlsverlauf</h3><pre style="max-height:40vh;overflow:auto;background:#0b141c;color:#e8eef3;padding:10px;border-radius:8px;font-size:12px">${esc(h.history || '(leer)')}</pre>
    <div style="text-align:right"><button class="btn ghost" id="cx">Schließen</button></div>`, null, true);
  document.querySelectorAll('[data-ov]').forEach((inp) => {
    inp.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); act(async () => { await U(uid, 'override', { item: inp.dataset.ov, points: inp.value }); $('#modal').innerHTML = ''; render(); }); } };
  });
}
