// Live-Lab – Linux-Missionen im Browser
'use strict';
const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');

const store = require('./db');
const lab = require('./labdocker');
const G = require('./game');
const teacherRouter = require('./teacher');
const exam = require('./exam');

const PORT = parseInt(process.env.PORT || '3000', 10);
const { norm, hashPw, checkPw, id, code } = store;
const db = () => store.db;
const missions = G.missions;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));
app.use((req, res, next) => { if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store'); next(); });
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'admin.html')));
app.use(express.static(path.join(__dirname, '..', 'public')));
// xterm.js lokal ausliefern – funktioniert damit auch ohne Internet im Schulnetz
const nm = path.join(__dirname, '..', 'node_modules');
app.use('/vendor/xterm', express.static(path.join(nm, '@xterm', 'xterm')));
app.use('/vendor/addon-fit', express.static(path.join(nm, '@xterm', 'addon-fit')));

app.use('/api/t', teacherRouter);

// ---------- Schüler: Konto ----------
const fail = (res, status, de, uk, tr) => res.status(status).json({ error: de, errorUk: uk, errorTr: tr });

// Namen in Benutzernamen-Buchstaben umwandeln (Umlaute, Türkisch, Ukrainisch -> a–z)
const TRANS = {
  ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss', ç: 'c', ş: 's', ğ: 'g', ı: 'i', â: 'a', î: 'i', û: 'u',
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ъ: '', ё: 'e',
};
const slug = (s) => [...String(s || '').toLowerCase()].map((c) => (c in TRANS ? TRANS[c] : c)).join('')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9-]/g, '');

// Benutzername: vorname.n – ist er vergeben, kommt der nächste Buchstabe des Nachnamens dazu (vorname.na …)
function makeLogin(first, last) {
  const f = slug(first).slice(0, 20), l = slug(last);
  const taken = (x) => db().users.some((u) => u.login === x) || db().teachers.some((t) => norm(t.login) === x);
  for (let i = 1; i <= l.length; i++) {
    const login = `${f}.${l.slice(0, i)}`;
    if (!taken(login)) return { login, used: i };
  }
  for (let n = 2; ; n++) if (!taken(`${f}.${l}${n}`)) return { login: `${f}.${l}${n}`, used: l.length };
}

app.post('/api/register', (req, res) => {
  const b = req.body || {};
  const cls = db().classes.find((c) => c.code === String(b.classCode || '').trim().toUpperCase());
  if (!cls) return fail(res, 400, 'Klassencode unbekannt.', 'Невідомий код класу.', 'Sınıf kodu bilinmiyor.');
  const first = String(b.first || '').trim().slice(0, 40), last = String(b.last || '').trim().slice(0, 40);
  const pw = String(b.password || '');
  if (!first || !last || pw.length < 4) {
    return fail(res, 400, 'Bitte alle Felder ausfüllen (Passwort ab 4 Zeichen).',
      'Заповни всі поля (пароль від 4 символів).',
      'Lütfen tüm alanları doldur (şifre en az 4 karakter).');
  }
  if (!slug(first) || !slug(last)) {
    return fail(res, 400, 'Vor- und Nachname brauchen mindestens einen Buchstaben.',
      'Ім’я та прізвище мають містити хоча б одну літеру.',
      'Ad ve soyad en az bir harf içermeli.');
  }
  const { login, used } = makeLogin(first, last);
  // Datensparsam: vom Nachnamen nur so viele Buchstaben speichern, wie im Benutzernamen stecken
  const chars = [...last];
  let k = 1;
  while (k < chars.length && slug(chars.slice(0, k).join('')).length < used) k++;
  const lastShort = chars.slice(0, k).join('');
  const u = Object.assign({ id: id(), first, last: lastShort, login, classId: cls.id, teamId: null, created: Date.now() }, hashPw(pw));
  db().users.push(u); store.save();
  store.newSession(res, 'sid', { userId: u.id });
  res.json({ ok: true, login });
});

app.post('/api/login', (req, res) => {
  const b = req.body || {};
  const u = db().users.find((x) => x.login === norm(b.login));
  if (!u || !checkPw(String(b.password || ''), u)) return fail(res, 400, 'Benutzername oder Passwort falsch.', 'Неправильне ім’я користувача або пароль.', 'Kullanıcı adı veya şifre yanlış.');
  store.newSession(res, 'sid', { userId: u.id });
  res.json({ ok: true });
});

app.post('/api/logout', (req, res) => { store.endSession(req, res, 'sid'); res.json({ ok: true }); });

function userOf(req) {
  const s = store.sessionOf(req, 'sid');
  return s && s.userId ? db().users.find((u) => u.id === s.userId) : null;
}
function requireUser(req, res, next) {
  const u = userOf(req);
  if (!u) return fail(res, 401, 'Bitte anmelden.', 'Будь ласка, увійди.', 'Lütfen giriş yap.');
  req.user = u;
  req.cls = db().classes.find((c) => c.id === u.classId);
  next();
}

function meView(user) {
  const cls = db().classes.find((c) => c.id === user.classId);
  const ws = G.workspaceOf(user);
  return {
    user: { name: G.fullName(user), first: user.first, class: cls ? `${cls.name} (${cls.year})` : '' },
    team: ws.team ? { name: ws.team.name, code: ws.team.code, members: G.membersOf(ws.team).map(G.fullName), max: G.TEAM_MAX } : null,
    teamMax: G.TEAM_MAX,
    ws: { kind: ws.kind, name: ws.name },
    score: G.totalScore(ws.prog),
    maxScore: G.maxScore(),
    missions: missions.map((m) => G.publicMission(m, ws.prog, cls)),
    blocks: G.blocks,
    exam: (({ active, state }) => ({ active, state }))(exam.studentView(user)),
  };
}

app.get('/api/me', requireUser, (req, res) => res.json(meView(req.user)));
exam.studentRoutes(app, requireUser);

// ---------- Team (optional) ----------
app.post('/api/team/create', requireUser, exam.blockDuringExam, async (req, res) => {
  const u = req.user;
  if (u.teamId) return fail(res, 400, 'Du bist schon in einem Team.', 'Ти вже в команді.', 'Zaten bir takımdasın.');
  const name = String((req.body || {}).name || '').trim().slice(0, 24);
  if (name.length < 3) return fail(res, 400, 'Teamname ab 3 Zeichen.', 'Назва команди від 3 символів.', 'Takım adı en az 3 karakter.');
  if (db().teams.some((t) => t.classId === u.classId && norm(t.name) === norm(name))) {
    return fail(res, 400, 'Diesen Teamnamen gibt es in der Klasse schon.', 'Така назва команди в класі вже є.', 'Bu takım adı sınıfta zaten var.');
  }
  const team = { id: id(), name, code: code(5), classId: u.classId, founderId: u.id, created: Date.now() };
  db().teams.push(team);
  u.teamId = team.id;
  store.save();
  lab.stopContainer(`u-${u.id}`).catch(() => {});
  res.json(meView(u));
});

app.post('/api/team/join', requireUser, exam.blockDuringExam, async (req, res) => {
  const u = req.user;
  if (u.teamId) return fail(res, 400, 'Du bist schon in einem Team.', 'Ти вже в команді.', 'Zaten bir takımdasın.');
  const t = db().teams.find((x) => x.code === String((req.body || {}).code || '').trim().toUpperCase() && x.classId === u.classId);
  if (!t) return fail(res, 400, 'Teamcode in deiner Klasse nicht gefunden.', 'Код команди у твоєму класі не знайдено.', 'Takım kodu sınıfında bulunamadı.');
  if (G.membersOf(t).length >= G.TEAM_MAX) return fail(res, 400, `Das Team ist voll (max. ${G.TEAM_MAX}).`, `Команда повна (макс. ${G.TEAM_MAX}).`, `Takım dolu (en fazla ${G.TEAM_MAX}).`);
  u.teamId = t.id;
  store.save();
  lab.stopContainer(`u-${u.id}`).catch(() => {});
  res.json(meView(u));
});

app.post('/api/team/leave', requireUser, exam.blockDuringExam, async (req, res) => {
  const u = req.user;
  const t = G.teamOf(u);
  if (!t) return fail(res, 400, 'Du bist in keinem Team.', 'Ти не в команді.', 'Bir takımda değilsin.');
  u.teamId = null;
  // leeres Team auflösen
  if (!G.membersOf(t).length) {
    db().teams = db().teams.filter((x) => x.id !== t.id);
    delete db().progress[`t-${t.id}`];
    lab.removeContainer(`t-${t.id}`).catch(() => {});
  }
  store.save();
  res.json(meView(u));
});

// ---------- Missionen ----------
const lastCheck = new Map();
function splitMsg(line, fallback) {
  const p = (line || '').split('|');
  return { message: p[0] || fallback[0], messageUk: p[1] || fallback[1], messageTr: p[2] || fallback[2] };
}

// Gemeinsame Prüf-Logik für normale Missionen (check.sh) und geführte Schritte (step-N.sh)
async function runCheck(req, res, stepMode) {
  const m = missions.find((x) => x.id === req.params.mid);
  if (!m) return res.status(404).json({ error: 'Mission unbekannt.' });
  const ws = G.workspaceOf(req.user);
  if (G.lockOf(m, ws.prog, req.cls)) return fail(res, 403, 'Diese Mission ist noch gesperrt.', 'Ця місія ще заблокована.', 'Bu görev henüz kilitli.');
  if (stepMode !== !!m.steps) return res.status(400).json({ error: 'Falsche Prüfart.' });
  if (ws.prog.solved[m.id]) return res.json({ ok: true, message: 'Schon gelöst.', messageUk: 'Вже виконано.', messageTr: 'Zaten çözüldü.', me: meView(req.user) });
  const now = Date.now();
  if (now - (lastCheck.get(ws.id) || 0) < 1500) {
    return res.status(429).json({ ok: false, message: 'Kurz warten …', messageUk: 'Зачекай трохи …', messageTr: 'Biraz bekle …' });
  }
  lastCheck.set(ws.id, now);
  try {
    let script = m.check;
    const env = [];
    let stepIdx = null;
    if (stepMode) {
      stepIdx = ws.prog.steps[m.id] || 0;
      const st = m.steps[stepIdx];
      script = st.check;
      // Antwort aus dem Eingabefeld: eine Zeile, begrenzt, als Umgebungsvariable (kein Einbau ins Skript)
      const answer = String((req.body || {}).answer || '').replace(/[\r\n\0]/g, ' ').slice(0, 120);
      env.push(`LAB_ANSWER=${answer}`);
    }
    const r = await lab.checkMission(ws, m, missions, script, env);
    const ok = r.exitCode === 0;
    ws.prog.attempts[m.id] = (ws.prog.attempts[m.id] || 0) + 1;
    let finished = ok;
    if (stepMode && ok) {
      ws.prog.steps[m.id] = stepIdx + 1;
      finished = stepIdx + 1 >= m.steps.length;
    }
    if (finished && !ws.prog.solved[m.id]) ws.prog.solved[m.id] = { at: now, by: G.fullName(req.user), byId: req.user.id };
    store.save();
    const last = r.output.split('\n').filter(Boolean).pop();
    res.json({
      ok,
      finished,
      ...splitMsg(last, ok ? ['Geschafft!', 'Виконано!', 'Başardın!'] : ['Noch nicht gelöst.', 'Ще не виконано.', 'Henüz çözülmedi.']),
      me: meView(req.user),
    });
  } catch (e) {
    console.error('Prüfung fehlgeschlagen:', e);
    res.status(500).json({ ok: false, message: 'Prüfung fehlgeschlagen – Lehrkraft fragen.', messageUk: 'Перевірка не вдалася – зверніться до вчителя.', messageTr: 'Kontrol başarısız – öğretmene sor.' });
  }
}
app.post('/api/check/:mid', requireUser, exam.blockDuringExam, (req, res) => runCheck(req, res, false));
app.post('/api/step/:mid', requireUser, exam.blockDuringExam, (req, res) => runCheck(req, res, true));

app.post('/api/hint/:mid', requireUser, exam.blockDuringExam, (req, res) => {
  const m = missions.find((x) => x.id === req.params.mid);
  if (!m) return res.status(404).json({ error: 'Mission unbekannt.' });
  const ws = G.workspaceOf(req.user);
  if (G.lockOf(m, ws.prog, req.cls)) return res.status(403).json({ error: 'gesperrt' });
  const used = ws.prog.hints[m.id] || 0;
  if (used < (m.hints || []).length) { ws.prog.hints[m.id] = used + 1; store.save(); }
  res.json(meView(req.user));
});

app.post('/api/reset', requireUser, exam.blockDuringExam, async (req, res) => {
  try {
    await lab.resetContainer(G.workspaceOf(req.user), missions);
    res.json({ ok: true });
  } catch (e) {
    console.error('Reset:', e);
    res.status(500).json({ error: 'Zurücksetzen fehlgeschlagen.' });
  }
});

app.get('/api/ranking', requireUser, exam.blockDuringExam, (req, res) => {
  const r = G.ranking(req.user.classId, true);
  const mine = G.workspaceOf(req.user).id;
  r.entries = r.entries.map(({ id: wsId, ...e }) => ({ ...e, me: wsId === mine }));
  res.json(r);
});

// ---------- Terminal per WebSocket ----------
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/term' });

wss.on('connection', async (sock, req) => {
  const user = userOf(req);
  if (!user) {
    sock.send('\r\n\x1b[31mNicht angemeldet.\x1b[0m\r\n');
    return sock.close();
  }
  const url = new URL(req.url, 'http://x');
  const cols = Math.min(300, parseInt(url.searchParams.get('cols') || '100', 10) || 100);
  const rows = Math.min(120, parseInt(url.searchParams.get('rows') || '30', 10) || 30);
  const lang = ['de', 'uk', 'tr'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'de';
  // Während einer Prüfung: eigener Prüfungs-Server statt des normalen Lab-Servers
  const target = exam.shellTarget(user);
  if (target && target.refuse) {
    sock.send(`\r\n\x1b[33m${target.refuse}\x1b[0m\r\n`);
    return sock.close();
  }
  const ws = target ? target.ws : G.workspaceOf(user);
  const wsMissions = target ? target.missions : missions;
  if (target) exam.trackSocket(user.id, sock);
  // Eingaben, die kommen, bevor der Server bereit ist, zwischenspeichern
  const early = [];
  const earlyHandler = (msg) => early.push(msg);
  sock.on('message', earlyHandler);

  let shell;
  try {
    sock.send('\x1b[90mVerbinde mit deinem Server …\x1b[0m\r\n');
    shell = await lab.openShell(ws, wsMissions, lang);
  } catch (e) {
    console.error('Shell:', e.message);
    sock.send(`\r\n\x1b[31mServer nicht erreichbar: ${e.message}\x1b[0m\r\n`);
    return sock.close();
  }
  if (sock.readyState !== 1) { try { shell.stream.end(); } catch { /* egal */ } return; } // Browser schon weg
  lab.shellOpened(ws.id);
  sock.off('message', earlyHandler);
  const { exec, stream } = shell;
  exec.resize({ h: rows, w: cols }).catch(() => {});

  stream.on('data', (d) => { if (sock.readyState === 1) sock.send(d); });
  stream.on('end', () => {
    if (sock.readyState === 1) {
      sock.send('\r\n\x1b[33mSitzung beendet – „Neu verbinden“ klicken.\x1b[0m\r\n');
      sock.close();
    }
  });

  sock.on('message', (msg, isBinary) => {
    const s = msg.toString('utf8');
    if (!isBinary && s.startsWith('\x00')) { // Steuer-Nachricht (Fenstergröße)
      try {
        const ctl = JSON.parse(s.slice(1));
        if (ctl.type === 'resize') exec.resize({ h: ctl.rows, w: ctl.cols }).catch(() => {});
      } catch { /* ignorieren */ }
      return;
    }
    lab.touch(ws.id);
    stream.write(msg);
  });
  for (const msg of early) sock.emit('message', msg, false);
  sock.on('close', () => {
    lab.shellClosed(ws.id);
    try { stream.end(); } catch { /* egal */ }
  });
});

server.listen(PORT, async () => {
  console.log(`Live-Lab läuft auf Port ${PORT} – Lehrerbereich unter /admin`);
  if (!(await lab.imageExists())) console.warn(`ACHTUNG: Image ${lab.LAB_IMAGE} fehlt – bitte lab-image bauen (siehe README).`);
});
