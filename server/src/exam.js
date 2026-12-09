// Praktische Schulaufgabe (Prüfungsmodus): eigener, frischer Server je Schüler, keine Lernkarten,
// keine Hinweise, keine Rückmeldung – die Lehrkraft bekommt nach der Abgabe die Punkte je Teilaufgabe.
'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const store = require('./db');
const lab = require('./labdocker');
const G = require('./game');

const db = () => store.db;
const EXAMS_DIR = process.env.EXAMS_DIR || path.join(__dirname, '..', '..', 'exams');
const GRACE_MS = 30000; // kurze Kulanz nach Ablauf der Zeit, bevor automatisch abgegeben wird

function loadExams() {
  if (!fs.existsSync(EXAMS_DIR)) return [];
  return fs.readdirSync(EXAMS_DIR).filter((d) => fs.existsSync(path.join(EXAMS_DIR, d, 'exam.json'))).sort().map((d) => {
    const dir = path.join(EXAMS_DIR, d);
    const e = JSON.parse(fs.readFileSync(path.join(dir, 'exam.json'), 'utf8'));
    e.id = d;
    e.setup = fs.existsSync(path.join(dir, 'setup.sh')) ? fs.readFileSync(path.join(dir, 'setup.sh'), 'utf8') : '';
    e.check = fs.readFileSync(path.join(dir, 'check.sh'), 'utf8');
    e.items = e.tasks.flatMap((t) => t.items.map((i) => ({ ...i, task: t.nr })));
    e.labMax = e.items.reduce((a, i) => a + i.points, 0);
    e.manualMax = e.manualMax || 0;
    e.max = e.labMax + e.manualMax;
    return e;
  });
}
const exams = loadExams();
const examById = (id) => exams.find((e) => e.id === id);

if (!db().exams) db().exams = {};
const sessionOf = (classId) => db().exams[classId] || null;
const wsOf = (u) => ({ id: `x-${u.id}`, name: `Prüfung ${G.fullName(u)}`, classId: u.classId, secrets: {} });
const examMissions = (e) => [{ id: `exam-${e.id}`, setup: e.setup }];
const endsAt = (s, uid) => s.startedAt + (s.minutes + ((s.extra || {})[uid] || 0)) * 60000;
const resOf = (s, uid) => (s.res[uid] = s.res[uid] || { state: 'open' });

function gradeOf(e, pts) {
  const pct = e.max ? (100 * pts) / e.max : 0;
  const g = (e.grades || [[92, 1], [81, 2], [67, 3], [50, 4], [30, 5], [0, 6]]).find(([min]) => pct >= min);
  return { pct: Math.round(pct), grade: g ? g[1] : 6 };
}

// Zustand für die Schülerseite: läuft eine Prüfung, die diesen Schüler betrifft?
function stateFor(u) {
  const s = sessionOf(u.classId);
  if (!s || s.ended) return null;
  const e = examById(s.examId);
  if (!e) return null;
  const r = s.res[u.id] || { state: 'open' };
  return { s, e, r, endsAt: endsAt(s, u.id) };
}
const shellAllowed = (u) => { const x = stateFor(u); return x && x.r.state === 'open' && Date.now() < x.endsAt + GRACE_MS; };

// offene Terminals je Schüler, damit sie bei Abgabe geschlossen werden
const sockets = new Map();
function trackSocket(uid, sock) {
  if (!sockets.has(uid)) sockets.set(uid, new Set());
  sockets.get(uid).add(sock);
  sock.on('close', () => sockets.get(uid) && sockets.get(uid).delete(sock));
}
function closeSockets(uid, msg) {
  for (const sock of sockets.get(uid) || []) {
    try { if (sock.readyState === 1) sock.send(`\r\n\x1b[33m${msg}\x1b[0m\r\n`); sock.close(); } catch { /* egal */ }
  }
  sockets.delete(uid);
}

// Bewerten: check.sh im Prüfungs-Server, Zeilen „ID|Punkte|Kommentar“, dazu „INFO|…“
async function evaluate(e, u) {
  const r = await lab.runIn(`x-${u.id}`, e.check, 60000);
  if (!r) return null;
  const items = {}; const info = [];
  for (const line of r.output.split('\n')) {
    const [k, v, ...rest] = line.split('|');
    if (k === 'INFO') { info.push([v, ...rest].join('|')); continue; }
    const it = e.items.find((i) => i.id === k);
    if (!it) continue;
    items[k] = { p: Math.max(0, Math.min(it.points, parseFloat(v) || 0)), note: rest.join('|').trim() };
  }
  const hist = await lab.runIn(`x-${u.id}`, 'cat /home/azubi/.bash_history 2>/dev/null | tail -n 400', 15000);
  return { items, info, history: hist ? readableHistory(hist.output) : '', checkedAt: Date.now() };
}

// „#1796807936“ (Zeitstempel von bash) vor jedem Befehl → „10:12:16  befehl“
function readableHistory(raw) {
  const out = []; let ts = null;
  for (const line of raw.split('\n')) {
    const m = line.match(/^#(\d{9,11})$/);
    if (m) { ts = new Date(parseInt(m[1], 10) * 1000).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin' }); continue; }
    if (!line.trim()) continue;
    out.push(`${ts || '        '}  ${line}`); ts = null;
  }
  return out.join('\n');
}

async function submit(s, u, how) {
  const e = examById(s.examId);
  const r = resOf(s, u.id);
  if (r.state !== 'open') return r;
  r.state = 'busy';
  closeSockets(u.id, how === 'timeout' ? 'Die Zeit ist um – deine Arbeit wurde abgegeben.' : 'Abgegeben. Viel Erfolg!');
  try {
    const ev = await evaluate(e, u);
    if (!ev) Object.assign(r, { state: 'absent', submittedAt: Date.now() });
    else Object.assign(r, ev, { state: how === 'timeout' ? 'timeout' : 'submitted', submittedAt: Date.now() });
  } catch (err) {
    console.error('Prüfung bewerten:', err);
    Object.assign(r, { state: 'error', submittedAt: Date.now(), error: err.message });
  }
  store.save();
  lab.stopContainer(`x-${u.id}`).catch(() => {}); // anhalten, Dateien bleiben für die Kontrolle erhalten
  return r;
}

// Zeit abgelaufen → automatisch abgeben (nur wer seinen Prüfungs-Server geöffnet hat)
setInterval(async () => {
  for (const [classId, s] of Object.entries(db().exams || {})) {
    if (s.ended) continue;
    for (const u of db().users.filter((x) => x.classId === classId)) {
      const r = s.res[u.id];
      if (r && r.state === 'open' && r.started && Date.now() > endsAt(s, u.id) + GRACE_MS) await submit(s, u, 'timeout');
    }
  }
}, 20000).unref();

// ---------- Schüler ----------
function studentView(u, lang) {
  const x = stateFor(u);
  if (!x) return { active: false };
  const { e, r } = x;
  return {
    active: true, state: r.state, title: e.title, intro: e.intro, minutes: x.s.minutes,
    endsAt: x.endsAt, now: Date.now(), labMax: e.labMax, manualMax: e.manualMax, manualLabel: e.manualLabel || '',
    tasks: e.tasks.map((t) => ({ nr: t.nr, title: t.title, points: t.items.reduce((a, i) => a + i.points, 0), items: t.items.map((i) => ({ id: i.id, text: i.text, points: i.points })) })),
  };
}
function studentRoutes(app, requireUser) {
  app.get('/api/exam', requireUser, (req, res) => res.json(studentView(req.user)));
  app.post('/api/exam/submit', requireUser, async (req, res) => {
    const x = stateFor(req.user);
    if (!x) return res.status(400).json({ error: 'Es läuft keine Prüfung.' });
    await submit(x.s, req.user, 'submit');
    res.json(studentView(req.user));
  });
}
// alle anderen Schüler-Aktionen sind während der Prüfung gesperrt
function blockDuringExam(req, res, next) {
  if (req.user && stateFor(req.user)) {
    return res.status(423).json({ error: 'Gerade läuft eine Prüfung.', errorUk: 'Зараз триває контрольна.', errorTr: 'Şu anda bir sınav var.', exam: true });
  }
  next();
}
// Terminal: liefert den Prüfungs-Server (oder einen Text, warum es keinen gibt); null = normales Lab
function shellTarget(u) {
  const x = stateFor(u);
  if (!x) return null;
  if (x.r.state !== 'open') return { refuse: 'Du hast bereits abgegeben.' };
  if (Date.now() > x.endsAt + GRACE_MS) return { refuse: 'Die Zeit ist abgelaufen.' };
  if (!x.r.started) { x.r.started = Date.now(); x.s.res[u.id] = x.r; store.save(); }
  return { ws: wsOf(u), missions: examMissions(x.e) };
}

// ---------- Lehrkraft (wird an den Lehrer-Router gehängt, req.cls ist gesetzt) ----------
const fmt = (ts) => (ts ? new Date(ts).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }) : '');
function report(cls) {
  const s = sessionOf(cls.id);
  const list = exams.map((e) => ({ id: e.id, title: e.title.de, minutes: e.minutes, labMax: e.labMax, manualMax: e.manualMax, max: e.max }));
  if (!s) return { exams: list, session: null };
  const e = examById(s.examId);
  const rows = db().users.filter((u) => u.classId === cls.id).map((u) => {
    const r = s.res[u.id] || { state: 'open' };
    const lab = r.items ? Object.values(r.items).reduce((a, i) => a + i.p, 0) : null;
    const manual = typeof r.manual === 'number' ? r.manual : null;
    const total = lab === null ? null : lab + (manual || 0);
    return {
      id: u.id, name: G.fullName(u), login: u.login, state: r.state, started: r.started || null, submittedAt: r.submittedAt || null,
      endsAt: endsAt(s, u.id), extra: (s.extra || {})[u.id] || 0, items: r.items || null, info: r.info || [], lab, manual, total,
      ...(total === null ? {} : gradeOf(e, total)),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  return {
    exams: list,
    session: { examId: s.examId, title: e ? e.title.de : s.examId, startedAt: s.startedAt, minutes: s.minutes, ended: !!s.ended, endedAt: s.endedAt || null, now: Date.now() },
    exam: e ? { labMax: e.labMax, manualMax: e.manualMax, manualLabel: e.manualLabel || 'Arbeitsblatt', max: e.max, grades: e.grades, items: e.items.map((i) => ({ id: i.id, task: i.task, points: i.points, text: i.text.de })) } : null,
    rows,
  };
}

function teacherRoutes(r, send, wrap, sendCsv) {
  const userIn = (req) => db().users.find((u) => u.id === req.params.uid && u.classId === req.cls.id);
  r.get('/class/:cid/exam', (req, res) => send(res, 200, report(req.cls)));

  r.post('/class/:cid/exam/start', wrap(async (req, res) => {
    const e = examById(String((req.body || {}).examId || ''));
    if (!e) return send(res, 400, { error: 'Prüfung nicht gefunden.' });
    if (sessionOf(req.cls.id)) return send(res, 400, { error: 'Für diese Klasse gibt es schon eine Prüfung. Erst die alte löschen.' });
    const minutes = Math.max(5, Math.min(240, parseInt((req.body || {}).minutes, 10) || e.minutes));
    db().exams[req.cls.id] = { examId: e.id, startedAt: Date.now(), minutes, extra: {}, res: {}, ended: false };
    store.save();
    send(res, 200, report(req.cls));
    // Prüfungs-Server im Hintergrund vorbereiten, damit beim Öffnen niemand warten muss
    (async () => {
      for (const u of db().users.filter((x) => x.classId === req.cls.id)) {
        await lab.ensureContainer(wsOf(u), examMissions(e)).catch((err) => console.error('Prüfungs-Server:', err.message));
      }
    })();
  }));

  r.post('/class/:cid/exam/end', wrap(async (req, res) => {
    const s = sessionOf(req.cls.id); if (!s) return send(res, 404, { error: 'Keine Prüfung.' });
    for (const u of db().users.filter((x) => x.classId === req.cls.id)) {
      const rr = resOf(s, u.id);
      if (rr.state === 'open') {
        if (rr.started) await submit(s, u, 'timeout');
        else rr.state = 'absent';
      }
    }
    Object.assign(s, { ended: true, endedAt: Date.now() });
    store.save(); send(res, 200, report(req.cls));
  }));

  r.post('/class/:cid/exam/extend', (req, res) => {
    const s = sessionOf(req.cls.id); if (!s || s.ended) return send(res, 400, { error: 'Keine laufende Prüfung.' });
    const min = Math.max(-60, Math.min(120, parseInt((req.body || {}).minutes, 10) || 0));
    const uid = (req.body || {}).uid;
    if (uid) { s.extra = s.extra || {}; s.extra[uid] = (s.extra[uid] || 0) + min; } else s.minutes += min;
    store.save(); send(res, 200, report(req.cls));
  });

  r.post('/class/:cid/exam/user/:uid/:action', wrap(async (req, res) => {
    const s = sessionOf(req.cls.id); if (!s) return send(res, 404, { error: 'Keine Prüfung.' });
    const u = userIn(req); if (!u) return send(res, 404, { error: 'Schüler nicht gefunden.' });
    const e = examById(s.examId); const rr = resOf(s, u.id); const a = req.params.action;
    if (a === 'submit') { if (rr.state === 'open') await submit(s, u, 'timeout'); }
    else if (a === 'recheck') {
      const ev = await evaluate(e, u); if (!ev) return send(res, 400, { error: 'Für diesen Schüler gibt es keinen Prüfungs-Server.' });
      Object.assign(rr, ev, rr.state === 'absent' ? { state: 'submitted' } : {});
      lab.stopContainer(`x-${u.id}`).catch(() => {});
    } else if (a === 'reopen') {
      if (s.ended) return send(res, 400, { error: 'Die Prüfung ist schon beendet.' });
      rr.state = 'open';
    } else if (a === 'manual') {
      const v = (req.body || {}).points;
      rr.manual = v === null || v === '' ? null : Math.max(0, Math.min(e.manualMax, parseFloat(String(v).replace(',', '.')) || 0));
    } else if (a === 'override') {
      const it = e.items.find((i) => i.id === String((req.body || {}).item)); if (!it || !rr.items) return send(res, 400, { error: 'Teilaufgabe unbekannt.' });
      const v = Math.max(0, Math.min(it.points, parseFloat(String((req.body || {}).points).replace(',', '.')) || 0));
      rr.items[it.id] = { ...(rr.items[it.id] || {}), p: v, note: `${(rr.items[it.id] || {}).note || ''} · von Hand: ${v}`.replace(/^ · /, '') };
    } else if (a === 'history') {
      return send(res, 200, { history: rr.history || '', items: rr.items || null, info: rr.info || [] });
    } else return send(res, 404, { error: 'Unbekannte Anfrage.' });
    store.save(); send(res, 200, report(req.cls));
  }));

  r.get('/class/:cid/exam/export', (req, res) => {
    const d = report(req.cls); if (!d.session) return send(res, 404, { error: 'Keine Prüfung.' });
    const head = ['Name', 'Benutzername', 'Status', 'Abgabe', ...d.exam.items.map((i) => `${i.id} (${i.points})`), `Lab (${d.exam.labMax})`, `${d.exam.manualLabel} (${d.exam.manualMax})`, `Gesamt (${d.exam.max})`, 'Prozent', 'Note', 'Werte'];
    const de = { open: 'läuft', busy: 'wird bewertet', submitted: 'abgegeben', timeout: 'Zeit um', absent: 'nicht angetreten', error: 'Fehler' };
    const n = (v) => (v === null || v === undefined ? '' : String(v).replace('.', ','));
    const rows = d.rows.map((x) => [x.name, x.login, de[x.state] || x.state, fmt(x.submittedAt), ...d.exam.items.map((i) => (x.items && x.items[i.id] ? n(x.items[i.id].p) : '')),
      n(x.lab), n(x.manual), n(x.total), n(x.pct), n(x.grade), x.info.join(' / ')]);
    sendCsv(res, `pruefung-${req.cls.name}.csv`, head, rows);
  });

  r.post('/class/:cid/exam/delete', wrap(async (req, res) => {
    for (const u of db().users.filter((x) => x.classId === req.cls.id)) await lab.removeContainer(`x-${u.id}`).catch(() => {});
    delete db().exams[req.cls.id];
    store.save(); send(res, 200, report(req.cls));
  }));
}

module.exports = { exams, studentRoutes, blockDuringExam, shellTarget, trackSocket, studentView, teacherRoutes };
