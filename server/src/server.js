// Live-Lab – Linux-Missionen im Browser
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { WebSocketServer } = require('ws');

const store = require('./state');
const lab = require('./labdocker');
const { loadMissions, publicMission, teamScore } = require('./missions');

const PORT = parseInt(process.env.PORT || '3000', 10);
const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || 'lehrer';
const CLASS_CODE = (process.env.CLASS_CODE || '').trim();
const MAX_TEAMS = parseInt(process.env.MAX_TEAMS || '20', 10);

store.load();
const missions = loadMissions();
const teacherTokens = new Set();
const lastCheck = new Map();

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));
// xterm.js lokal ausliefern – funktioniert damit auch ohne Internet im Schulnetz
const nm = path.join(__dirname, '..', 'node_modules');
app.use('/vendor/xterm', express.static(path.join(nm, '@xterm', 'xterm')));
app.use('/vendor/addon-fit', express.static(path.join(nm, '@xterm', 'addon-fit')));

// ---------- Hilfsfunktionen ----------
const WORDS = ['BERG', 'WALD', 'SEE', 'KUH', 'ALM', 'TAL', 'EICHE', 'ADLER', 'FUCHS', 'BIBER'];
function makeSecret() {
  const w = WORDS[crypto.randomInt(WORDS.length)];
  return `${w}-${crypto.randomInt(1000, 10000)}`;
}

function teams() {
  return store.get().teams;
}

function findTeamByToken(token) {
  if (!token) return null;
  return Object.values(teams()).find((t) => t.tokens && t.tokens.includes(token)) || null;
}

function requireTeam(req, res, next) {
  const team = findTeamByToken(req.get('x-team-token'));
  if (!team) return res.status(401).json({ error: 'Bitte neu anmelden.' });
  req.team = team;
  next();
}

function requireTeacher(req, res, next) {
  if (!teacherTokens.has(req.get('x-teacher-token'))) return res.status(401).json({ error: 'Nicht angemeldet.' });
  next();
}

function teamView(team) {
  return {
    id: team.id,
    name: team.name,
    score: teamScore(missions, team),
    maxScore: missions.reduce((s, m) => s + m.points, 0),
    missions: missions.map((m) => publicMission(m, team)),
  };
}

function slug(name) {
  return name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'team';
}

// ---------- Schüler-API ----------
app.post('/api/join', (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 24);
  const pin = String(req.body.pin || '').trim();
  const code = String(req.body.classCode || '').trim();

  if (CLASS_CODE && code.toLowerCase() !== CLASS_CODE.toLowerCase()) {
    return res.status(403).json({ error: 'Klassencode stimmt nicht.', errorUk: 'Код класу неправильний.' });
  }
  if (name.length < 2) return res.status(400).json({ error: 'Teamname zu kurz.', errorUk: 'Назва команди закоротка.' });
  if (!/^\d{4}$/.test(pin)) return res.status(400).json({ error: 'PIN muss 4 Ziffern haben.', errorUk: 'PIN має містити 4 цифри.' });

  let team = Object.values(teams()).find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (team) {
    if (team.pin !== pin) return res.status(403).json({ error: 'Falsche PIN für dieses Team.', errorUk: 'Неправильний PIN для цієї команди.' });
  } else {
    if (Object.keys(teams()).length >= MAX_TEAMS) return res.status(403).json({ error: 'Maximale Teamanzahl erreicht.', errorUk: 'Досягнуто максимальної кількості команд.' });
    const id = `${slug(name)}-${crypto.randomBytes(2).toString('hex')}`;
    team = {
      id, name, pin,
      created: Date.now(),
      tokens: [],
      solved: {},
      hints: {},
      secrets: Object.fromEntries(missions.map((m) => [m.id, makeSecret()])),
    };
    teams()[id] = team;
  }
  const token = crypto.randomBytes(24).toString('hex');
  team.tokens = [...(team.tokens || []).slice(-9), token];
  store.save();
  // Container schon mal im Hintergrund vorbereiten
  lab.ensureContainer(team, missions).catch((e) => console.error('Container-Start:', e.message));
  res.json({ token, team: teamView(team) });
});

app.get('/api/me', requireTeam, (req, res) => res.json(teamView(req.team)));

app.post('/api/check/:mid', requireTeam, async (req, res) => {
  const m = missions.find((x) => x.id === req.params.mid);
  if (!m) return res.status(404).json({ error: 'Mission unbekannt.' });
  const now = Date.now();
  if (now - (lastCheck.get(req.team.id) || 0) < 2000) {
    return res.status(429).json({ ok: false, message: 'Kurz warten …', messageUk: 'Зачекайте трохи …' });
  }
  lastCheck.set(req.team.id, now);
  try {
    const r = await lab.checkMission(req.team, m, missions);
    const ok = r.exitCode === 0;
    // Letzte Zeile der Ausgabe = Rückmeldung "Deutsch|Ukrainisch"
    const last = (r.output.split('\n').filter(Boolean).pop() || '').split('|');
    if (ok && !req.team.solved[m.id]) {
      req.team.solved[m.id] = now;
      store.save();
    }
    res.json({
      ok,
      message: last[0] || (ok ? 'Geschafft!' : 'Noch nicht gelöst.'),
      messageUk: last[1] || (ok ? 'Виконано!' : 'Ще не виконано.'),
      team: teamView(req.team),
    });
  } catch (e) {
    console.error('Prüfung fehlgeschlagen:', e);
    res.status(500).json({ ok: false, message: 'Prüfung fehlgeschlagen – Lehrkraft fragen.', messageUk: 'Перевірка не вдалася – зверніться до вчителя.' });
  }
});

app.post('/api/hint/:mid', requireTeam, (req, res) => {
  const m = missions.find((x) => x.id === req.params.mid);
  if (!m) return res.status(404).json({ error: 'Mission unbekannt.' });
  const used = req.team.hints[m.id] || 0;
  if (used < (m.hints || []).length) {
    req.team.hints[m.id] = used + 1;
    store.save();
  }
  res.json(teamView(req.team));
});

app.post('/api/reset', requireTeam, async (req, res) => {
  try {
    await lab.resetContainer(req.team, missions);
    res.json({ ok: true });
  } catch (e) {
    console.error('Reset:', e);
    res.status(500).json({ error: 'Zurücksetzen fehlgeschlagen.' });
  }
});

app.get('/api/scoreboard', (req, res) => {
  const list = Object.values(teams()).map((t) => ({
    name: t.name,
    score: teamScore(missions, t),
    solved: missions.map((m) => !!t.solved[m.id]),
    last: Math.max(0, ...Object.values(t.solved)),
  }));
  // Mehr Punkte zuerst, bei Gleichstand wer früher fertig war
  list.sort((a, b) => b.score - a.score || a.last - b.last);
  res.json({
    missions: missions.map((m) => ({ id: m.id, title: m.title, points: m.points })),
    teams: list,
  });
});

// ---------- Lehrer-API ----------
app.post('/api/teacher/login', (req, res) => {
  const pw = String(req.body.password || '');
  const a = Buffer.from(pw);
  const b = Buffer.from(TEACHER_PASSWORD);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ error: 'Passwort falsch.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  teacherTokens.add(token);
  res.json({ token });
});

app.get('/api/teacher/teams', requireTeacher, async (req, res) => {
  let containers = [];
  try { containers = await lab.listManaged(); } catch (e) { console.error(e.message); }
  const byTeam = Object.fromEntries(containers.map((c) => [c.Labels['lab.team'], c.State]));
  res.json({
    missions: missions.map((m) => ({ id: m.id, title: m.title, points: m.points, hints: (m.hints || []).length })),
    teams: Object.values(teams()).map((t) => ({
      id: t.id,
      name: t.name,
      pin: t.pin,
      score: teamScore(missions, t),
      solved: Object.fromEntries(missions.map((m) => [m.id, t.solved[m.id] || null])),
      hints: t.hints,
      container: byTeam[t.id] || 'fehlt',
      created: t.created,
    })),
    image: lab.LAB_IMAGE,
    imageOk: await lab.imageExists(),
  });
});

app.post('/api/teacher/teams/:id/reset', requireTeacher, async (req, res) => {
  const t = teams()[req.params.id];
  if (!t) return res.status(404).json({ error: 'Team unbekannt.' });
  try {
    await lab.resetContainer(t, missions);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/teacher/teams/:id', requireTeacher, async (req, res) => {
  const t = teams()[req.params.id];
  if (!t) return res.status(404).json({ error: 'Team unbekannt.' });
  try { await lab.removeContainer(t.id); } catch (e) { console.error(e.message); }
  delete teams()[t.id];
  store.save();
  res.json({ ok: true });
});

// Stundenende: alle Teams und Container löschen
app.post('/api/teacher/cleanup', requireTeacher, async (req, res) => {
  const containers = await lab.listManaged().catch(() => []);
  for (const c of containers) {
    try { await lab.removeContainer(c.Labels['lab.team']); } catch (e) { console.error(e.message); }
  }
  store.get().teams = {};
  store.save();
  res.json({ ok: true, removed: containers.length });
});

// ---------- Terminal per WebSocket ----------
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/term' });

wss.on('connection', async (ws, req) => {
  const url = new URL(req.url, 'http://x');
  const team = findTeamByToken(url.searchParams.get('token'));
  if (!team) {
    ws.send('\r\n\x1b[31mNicht angemeldet.\x1b[0m\r\n');
    return ws.close();
  }
  const cols = parseInt(url.searchParams.get('cols') || '100', 10);
  const rows = parseInt(url.searchParams.get('rows') || '30', 10);

  let shell;
  try {
    ws.send('\x1b[90mVerbinde mit deinem Server … / Підключення до сервера …\x1b[0m\r\n');
    shell = await lab.openShell(team, missions);
  } catch (e) {
    console.error('Shell:', e.message);
    ws.send(`\r\n\x1b[31mServer nicht erreichbar: ${e.message}\x1b[0m\r\n`);
    return ws.close();
  }
  const { exec, stream } = shell;
  exec.resize({ h: rows, w: cols }).catch(() => {});

  stream.on('data', (d) => { if (ws.readyState === 1) ws.send(d); });
  stream.on('end', () => {
    if (ws.readyState === 1) {
      ws.send('\r\n\x1b[33mSitzung beendet. Seite neu laden für ein neues Terminal.\x1b[0m\r\n');
      ws.close();
    }
  });

  ws.on('message', (msg, isBinary) => {
    // Steuer-Nachrichten kommen als JSON, Tastatureingaben als Text
    const s = msg.toString('utf8');
    if (!isBinary && s.startsWith('\x00')) {
      try {
        const ctl = JSON.parse(s.slice(1));
        if (ctl.type === 'resize') exec.resize({ h: ctl.rows, w: ctl.cols }).catch(() => {});
      } catch { /* ignorieren */ }
      return;
    }
    stream.write(msg);
  });
  ws.on('close', () => {
    try { stream.end(); } catch { /* egal */ }
  });
});

server.listen(PORT, async () => {
  console.log(`Live-Lab läuft auf Port ${PORT}`);
  if (!(await lab.imageExists())) {
    console.warn(`ACHTUNG: Image ${lab.LAB_IMAGE} fehlt – bitte lab-image bauen (siehe README).`);
  }
  if (TEACHER_PASSWORD === 'lehrer') console.warn('ACHTUNG: Standard-Lehrerpasswort – bitte TEACHER_PASSWORD setzen!');
});
