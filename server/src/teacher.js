// Lehrerbereich: Konten, Klassen, Auswertung, Server-Verwaltung (angelehnt an wam347/kundenprojekt)
'use strict';
const express = require('express');
const store = require('./db');
const lab = require('./labdocker');
const G = require('./game');

const { norm, hashPw, checkPw, id, code } = store;
const db = () => store.db;
const missions = G.missions;
const r = express.Router();
const send = (res, status, obj) => res.status(status).json(obj);
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function sendCsv(res, name, header, rows) {
  const cell = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
  const csv = '﻿' + [header.map(cell).join(';'), ...rows.map((row) => row.map(cell).join(';'))].join('\r\n');
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name.replace(/[^\w.-]+/g, '_')}"` });
  res.send(csv);
}
const fmt = (ts) => (ts ? new Date(ts).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }) : '');

// ---------- Anmeldung ----------
r.post('/login', (req, res) => {
  const b = req.body || {};
  const t = db().teachers.find((x) => x.login === norm(b.login));
  if (!t || !checkPw(String(b.password || ''), t)) return send(res, 400, { error: 'Benutzername oder Passwort falsch.' });
  store.newSession(res, 'tsid', { teacherId: t.id });
  send(res, 200, { ok: true });
});
r.post('/logout', (req, res) => { store.endSession(req, res, 'tsid'); send(res, 200, { ok: true }); });

r.use((req, res, next) => {
  const s = store.sessionOf(req, 'tsid');
  const me = s && db().teachers.find((t) => t.id === s.teacherId);
  if (!me) return send(res, 401, { error: 'Bitte als Lehrkraft anmelden.' });
  req.me = me;
  // Startpasswort: erst ändern, vorher geht nichts anderes
  if (me.mustChange && !['/me', '/password', '/logout'].includes(req.path)) {
    return send(res, 403, { error: 'Bitte zuerst ein eigenes Passwort festlegen.', mustChange: true });
  }
  req.visible = (c) => me.admin || c.ownerId === me.id || (c.teacherIds || []).includes(me.id);
  next();
});
const cleanTids = (list, ownerId) => [...new Set((Array.isArray(list) ? list : []).filter((tid) => tid !== ownerId && db().teachers.some((t) => t.id === tid)))];

r.get('/me', (req, res) => {
  const me = req.me;
  send(res, 200, { id: me.id, name: me.name, login: me.login, admin: !!me.admin, mustChange: !!me.mustChange });
});
r.post('/password', (req, res) => {
  const b = req.body || {};
  const me = req.me;
  // beim Pflichtwechsel direkt nach der Anmeldung kein altes Passwort nötig
  if (!me.mustChange && !checkPw(String(b.old || ''), me)) return send(res, 400, { error: 'Altes Passwort stimmt nicht.' });
  const nw = String(b.new || '');
  if (nw.length < 6) return send(res, 400, { error: 'Neues Passwort ab 6 Zeichen.' });
  if (checkPw(nw, me)) return send(res, 400, { error: 'Das neue Passwort muss sich vom bisherigen unterscheiden.' });
  if (me.login === store.START_LOGIN && nw === store.START_PASSWORD) return send(res, 400, { error: 'Bitte nicht das Startpasswort verwenden.' });
  Object.assign(me, hashPw(nw), { mustChange: false, pwChanged: Date.now() }); store.save();
  send(res, 200, { ok: true });
});

// ---------- Lehrkräfte ----------
r.get('/teachers', (req, res) => {
  const mine = (t) => db().classes.filter((c) => c.ownerId === t.id || (c.teacherIds || []).includes(t.id));
  send(res, 200, db().teachers.map((t) => ({ id: t.id, name: t.name, login: req.me.admin ? t.login : undefined, admin: !!t.admin,
    classes: mine(t).length, classNames: mine(t).filter(req.visible).map((c) => `${c.name} ${c.year}`) })));
});
r.post('/teachers', (req, res) => {
  if (!req.me.admin) return send(res, 403, { error: 'Nur Administratoren legen Lehrkräfte an.' });
  const b = req.body || {};
  const name = String(b.name || '').trim(), login = norm(b.login), pw = String(b.password || '');
  if (!name || login.length < 2 || pw.length < 6) return send(res, 400, { error: 'Name, Benutzername (ab 2) und Passwort (ab 6 Zeichen) angeben.' });
  if (db().teachers.some((t) => t.login === login)) return send(res, 400, { error: 'Diesen Benutzernamen gibt es schon.' });
  if (db().teachers.some((t) => norm(t.name) === norm(name))) return send(res, 400, { error: 'Eine Lehrkraft mit diesem Namen gibt es schon.' });
  db().teachers.push(Object.assign({ id: id(), name, login, admin: !!b.admin, mustChange: true, created: Date.now() }, hashPw(pw))); store.save();
  send(res, 200, { ok: true });
});
r.post('/teachers/:tid/:action', (req, res) => {
  const me = req.me;
  if (!['password', 'delete', 'admin'].includes(req.params.action)) return send(res, 404, { error: 'Unbekannte Anfrage.' });
  if (!me.admin) return send(res, 403, { error: 'Nur für Administratoren.' });
  const t = db().teachers.find((x) => x.id === req.params.tid); if (!t) return send(res, 404, { error: 'Lehrkraft nicht gefunden.' });
  const b = req.body || {};
  const a = req.params.action;
  if (a === 'password') { if (String(b.password || '').length < 6) return send(res, 400, { error: 'Passwort ab 6 Zeichen.' }); Object.assign(t, hashPw(String(b.password)), { mustChange: true }); }
  if (a === 'admin') { if (t.id === me.id) return send(res, 400, { error: 'Eigene Rechte nicht änderbar.' }); t.admin = !t.admin; }
  if (a === 'delete') {
    if (t.id === me.id) return send(res, 400, { error: 'Du kannst dich nicht selbst löschen.' });
    db().classes.forEach((c) => { if (c.ownerId === t.id) c.ownerId = me.id; c.teacherIds = (c.teacherIds || []).filter((x) => x !== t.id); });
    db().teachers = db().teachers.filter((x) => x.id !== t.id);
    store.dropSessions((v) => v.teacherId === t.id);
  }
  store.save(); send(res, 200, { ok: true });
});

// ---------- Klassen ----------
function classInfo(c) {
  const owner = db().teachers.find((t) => t.id === c.ownerId);
  return {
    id: c.id, name: c.name, year: c.year, code: c.code, owner: owner ? owner.name : '?', ownerId: c.ownerId, teacherIds: c.teacherIds || [],
    teachers: (c.teacherIds || []).map((tid) => (db().teachers.find((t) => t.id === tid) || {}).name).filter(Boolean),
    users: db().users.filter((u) => u.classId === c.id).length, teams: db().teams.filter((t) => t.classId === c.id).length,
    release: G.releaseOf(c), missions: missions.map((m) => ({ id: m.id, nr: m.nr, block: m.block || 0, title: m.title.de, points: m.points })),
  };
}
r.get('/classes', (req, res) => send(res, 200, db().classes.filter(req.visible).map(classInfo)));
r.post('/classes', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim(), year = String(b.year || '').trim();
  if (!name || !/^\d{4}\/\d{4}$/.test(year)) return send(res, 400, { error: 'Klassenname und Schuljahr (z. B. 2026/2027) angeben.' });
  if (db().classes.some((c) => norm(c.name) === norm(name) && c.year === year)) return send(res, 400, { error: 'Diese Klasse gibt es in dem Schuljahr schon. Lass dich von einer zugeordneten Lehrkraft eintragen.' });
  const c = { id: id(), name, year, code: code(), ownerId: req.me.id, teacherIds: cleanTids(b.teacherIds, req.me.id), created: Date.now() };
  db().classes.push(c); store.save();
  send(res, 200, classInfo(c));
});

// alles unter /class/:cid braucht Zugriff auf die Klasse
r.use('/class/:cid', (req, res, next) => {
  const cls = db().classes.find((c) => c.id === req.params.cid);
  if (!cls || !req.visible(cls)) return send(res, 404, { error: 'Klasse nicht gefunden.' });
  req.cls = cls;
  next();
});

async function containerStates(classId) {
  const list = await lab.listManaged(classId).catch(() => []);
  return Object.fromEntries(list.map((c) => [c.Labels['lab.ws'], c.State]));
}

function classReport(cls, states) {
  const wss = G.workspacesOfClass(cls.id);
  const users = db().users.filter((u) => u.classId === cls.id);
  const matrix = wss.map((w) => {
    const prog = G.progressOf(w.id);
    return {
      id: w.id, kind: w.kind, name: w.name, members: w.members,
      teamId: w.team ? w.team.id : null, teamCode: w.team ? w.team.code : null, userId: w.user ? w.user.id : null,
      score: G.totalScore(prog), server: states[w.id] || 'aus',
      cells: missions.map((m) => {
        const s = prog.solved[m.id];
        return { solved: s ? { at: s.at, by: s.by } : null, hints: prog.hints[m.id] || 0, attempts: prog.attempts[m.id] || 0, points: G.missionScore(m, prog) };
      }),
    };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const stats = missions.map((m, i) => {
    const n = matrix.length;
    const solved = matrix.filter((x) => x.cells[i].solved).length;
    const hints = matrix.reduce((s, x) => s + x.cells[i].hints, 0);
    const attempts = matrix.reduce((s, x) => s + x.cells[i].attempts, 0);
    return { id: m.id, nr: m.nr, title: m.title.de, points: m.points, n, solved, pct: n ? Math.round((solved / n) * 100) : null,
      avgHints: n ? Math.round((hints / n) * 10) / 10 : 0, avgAttempts: n ? Math.round((attempts / n) * 10) / 10 : 0 };
  });

  // Wer hat in welchem Arbeitsbereich wie viele Missionen selbst gelöst (Prüfen geklickt und geschafft)
  const solvedBy = {};
  for (const w of wss) for (const s of Object.values(G.progressOf(w.id).solved)) if (s.byId) solvedBy[s.byId] = (solvedBy[s.byId] || 0) + 1;
  const students = users.map((u) => {
    const t = G.teamOf(u);
    const wsId = t ? `t-${t.id}` : `u-${u.id}`;
    return { id: u.id, name: G.fullName(u), login: u.login, team: t ? t.name : '', solvedBy: solvedBy[u.id] || 0,
      score: G.totalScore(G.progressOf(wsId)), server: states[wsId] || 'aus', created: u.created };
  }).sort((a, b) => a.name.localeCompare(b.name));

  return { class: classInfo(cls), blocks: G.blocks, missions: missions.map((m) => ({ id: m.id, nr: m.nr, block: m.block || 0, title: m.title.de, points: m.points, hints: (m.hints || []).length })),
    matrix, stats, students, teamMax: G.TEAM_MAX };
}

r.get('/class/:cid', wrap(async (req, res) => send(res, 200, classReport(req.cls, await containerStates(req.cls.id)))));
r.get('/class/:cid/scoreboard', (req, res) => send(res, 200, { class: `${req.cls.name}`, ...G.ranking(req.cls.id, true) }));

r.post('/class/:cid/teachers', (req, res) => {
  const cls = req.cls;
  cls.teacherIds = cleanTids((req.body || {}).teacherIds, cls.ownerId);
  if (!req.me.admin && cls.ownerId !== req.me.id && !cls.teacherIds.includes(req.me.id)) cls.teacherIds.push(req.me.id); // nicht selbst aussperren
  store.save(); send(res, 200, classInfo(cls));
});
r.post('/class/:cid/rename', (req, res) => {
  const cls = req.cls; const b = req.body || {};
  const name = String(b.name || '').trim(), year = String(b.year || cls.year).trim();
  if (!name) return send(res, 400, { error: 'Name fehlt.' });
  if (!/^\d{4}\/\d{4}$/.test(year)) return send(res, 400, { error: 'Schuljahr wie 2026/2027 angeben.' });
  if (db().classes.some((c) => c.id !== cls.id && norm(c.name) === norm(name) && c.year === year)) return send(res, 400, { error: 'Diese Klasse gibt es schon.' });
  cls.name = name; cls.year = year; store.save(); send(res, 200, classInfo(cls));
});
r.post('/class/:cid/release', (req, res) => {
  const b = req.body || {};
  const ids = missions.map((m) => m.id);
  req.cls.release = { missions: (Array.isArray(b.missions) ? b.missions : []).filter((x) => ids.includes(x)), seq: !!b.seq };
  store.save(); send(res, 200, classInfo(req.cls));
});
r.post('/class/:cid/newcode', (req, res) => { req.cls.code = code(); store.save(); send(res, 200, classInfo(req.cls)); });

function removeWorkspace(wsId) {
  delete db().progress[wsId];
  return lab.removeContainer(wsId).catch(() => {});
}
r.post('/class/:cid/delete', wrap(async (req, res) => {
  const cls = req.cls;
  if (!(req.me.admin || cls.ownerId === req.me.id)) return send(res, 403, { error: 'Keine Berechtigung.' });
  for (const w of G.workspacesOfClass(cls.id)) await removeWorkspace(w.id);
  for (const c of await lab.listManaged(cls.id).catch(() => [])) await lab.removeContainer(c.Labels['lab.ws']).catch(() => {});
  const uIds = db().users.filter((u) => u.classId === cls.id).map((u) => u.id);
  for (const uid of uIds) delete db().progress[`u-${uid}`];
  db().teams = db().teams.filter((t) => t.classId !== cls.id);
  db().users = db().users.filter((u) => u.classId !== cls.id);
  store.dropSessions((v) => uIds.includes(v.userId));
  if (db().exams) delete db().exams[cls.id];
  db().classes = db().classes.filter((c) => c.id !== cls.id);
  store.save(); send(res, 200, { ok: true });
}));

// Server der Klasse: alle anhalten (Dateien bleiben) oder alle löschen (Neustart beim nächsten Öffnen)
r.post('/class/:cid/servers/:action', wrap(async (req, res) => {
  if (!['stop', 'remove'].includes(req.params.action)) return send(res, 404, { error: 'Unbekannte Anfrage.' });
  const list = await lab.listManaged(req.cls.id).catch(() => []);
  for (const c of list) {
    const wsId = c.Labels['lab.ws'];
    if (String(wsId).startsWith('x-')) continue; // Prüfungs-Server nur über die Prüfung verwalten
    if (req.params.action === 'stop') await lab.stopContainer(wsId).catch(() => {});
    else await lab.removeContainer(wsId).catch(() => {});
  }
  send(res, 200, { ok: true, count: list.filter((c) => !String(c.Labels['lab.ws']).startsWith('x-')).length });
}));

r.get('/class/:cid/export', (req, res) => {
  const rows = [];
  for (const w of G.workspacesOfClass(req.cls.id)) {
    const prog = G.progressOf(w.id);
    for (const m of missions) {
      const s = prog.solved[m.id];
      rows.push([w.kind === 'team' ? 'Team' : 'Einzeln', w.name, w.members.join(', '), `${m.nr} ${m.title.de}`, m.points, G.missionScore(m, prog),
        s ? 'ja' : 'nein', s ? s.by : '', s ? fmt(s.at) : '', prog.hints[m.id] || 0, prog.attempts[m.id] || 0]);
    }
  }
  sendCsv(res, `live-lab-${req.cls.name}.csv`, ['Art', 'Team/Name', 'Mitglieder', 'Mission', 'Max. Punkte', 'Punkte', 'Gelöst', 'Gelöst von', 'Zeitpunkt', 'Hinweise', 'Prüfversuche'], rows);
});

// Arbeitsbereich (Team oder Einzelperson): Server neu, Mission zum Wiederholen freigeben
function wsOfClass(cls, wsId) {
  const w = G.workspacesOfClass(cls.id).find((x) => x.id === wsId);
  if (!w) return null;
  const prog = G.progressOf(w.id);
  return { id: w.id, name: w.name, classId: cls.id, prog, secrets: prog.secrets };
}
r.post('/class/:cid/ws/:wsId/reset-server', wrap(async (req, res) => {
  const w = wsOfClass(req.cls, req.params.wsId); if (!w) return send(res, 404, { error: 'Nicht gefunden.' });
  await lab.removeContainer(w.id); // wird beim nächsten Öffnen frisch angelegt
  send(res, 200, { ok: true });
}));
r.post('/class/:cid/ws/:wsId/reopen', (req, res) => {
  const w = wsOfClass(req.cls, req.params.wsId); if (!w) return send(res, 404, { error: 'Nicht gefunden.' });
  const mid = String((req.body || {}).mission || '');
  delete w.prog.solved[mid]; delete w.prog.hints[mid]; delete w.prog.attempts[mid]; if (w.prog.steps) delete w.prog.steps[mid];
  store.save(); send(res, 200, { ok: true });
});

r.post('/class/:cid/team/:tid/delete', wrap(async (req, res) => {
  const t = db().teams.find((x) => x.id === req.params.tid && x.classId === req.cls.id); if (!t) return send(res, 404, { error: 'Team nicht gefunden.' });
  db().users.forEach((u) => { if (u.teamId === t.id) u.teamId = null; });
  db().teams = db().teams.filter((x) => x.id !== t.id);
  await removeWorkspace(`t-${t.id}`);
  store.save(); send(res, 200, { ok: true });
}));

r.post('/class/:cid/user/:uid/:action', wrap(async (req, res) => {
  if (!['password', 'kick', 'delete'].includes(req.params.action)) return send(res, 404, { error: 'Unbekannte Anfrage.' });
  const u = db().users.find((x) => x.id === req.params.uid && x.classId === req.cls.id); if (!u) return send(res, 404, { error: 'Schüler nicht gefunden.' });
  const b = req.body || {};
  const a = req.params.action;
  if (a === 'password') { if (String(b.password || '').length < 4) return send(res, 400, { error: 'Passwort ab 4 Zeichen.' }); Object.assign(u, hashPw(String(b.password))); }
  if (a === 'kick' || a === 'delete') {
    const t = G.teamOf(u);
    u.teamId = null;
    if (t && !G.membersOf(t).length) { db().teams = db().teams.filter((x) => x.id !== t.id); await removeWorkspace(`t-${t.id}`); }
  }
  if (a === 'delete') {
    db().users = db().users.filter((x) => x.id !== u.id);
    store.dropSessions((v) => v.userId === u.id);
    await removeWorkspace(`u-${u.id}`);
  }
  store.save(); send(res, 200, { ok: true });
}));

r.get('/status', wrap(async (req, res) => {
  const list = await lab.listManaged().catch(() => []);
  send(res, 200, { image: lab.LAB_IMAGE, imageOk: await lab.imageExists(), running: list.filter((c) => c.State === 'running').length, total: list.length });
}));

require('./exam').teacherRoutes(r, send, wrap, sendCsv);

r.use((req, res) => send(res, 404, { error: 'Unbekannte Anfrage.' }));
// eslint-disable-next-line no-unused-vars
r.use((err, req, res, next) => { console.error(err); send(res, 500, { error: err.message }); });

module.exports = r;
