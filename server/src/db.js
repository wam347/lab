// Datenhaltung als JSON-Datei (wie im Kundenprojekt) + Hilfsfunktionen
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
// Startzugang für die allererste Anmeldung – muss danach sofort geändert werden
const START_LOGIN = 'admin';
const START_PASSWORD = 'lehrer';

fs.mkdirSync(DATA_DIR, { recursive: true });
let db = { teachers: [], classes: [], users: [], teams: [], progress: {}, sessions: {} };
if (fs.existsSync(DB_FILE)) {
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); }
  catch (e) { console.error('db.json defekt, Sicherung angelegt', e); fs.copyFileSync(DB_FILE, DB_FILE + '.broken-' + Date.now()); }
}

let saveTimer = null, dirtySince = 0;
function flush() {
  clearTimeout(saveTimer); saveTimer = null;
  if (!dirtySince) return;
  dirtySince = 0;
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE);
}
// gebündelt speichern, spätestens nach 1 s
function save() {
  if (!dirtySince) dirtySince = Date.now();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, Date.now() - dirtySince > 1000 ? 0 : 150);
}
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { try { flush(); } finally { process.exit(0); } });

const id = () => crypto.randomBytes(8).toString('hex');
const code = (n = 6) => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += a[crypto.randomInt(a.length)]; return s; };
function hashPw(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 32).toString('hex') };
}
function checkPw(pw, u) {
  const h = crypto.scryptSync(pw, u.salt, 32);
  return crypto.timingSafeEqual(h, Buffer.from(u.hash, 'hex'));
}
const norm = (s) => String(s || '').trim().toLowerCase();

// Erstes Lehrer-Konto (Administrator): admin / lehrer, Passwortwechsel ist Pflicht
if (!db.teachers.length) {
  db.teachers.push(Object.assign({ id: id(), name: 'Administrator', login: START_LOGIN, admin: true, mustChange: true, created: Date.now() }, hashPw(START_PASSWORD)));
  save();
}
// Admin-Konto aus der Vorversion, dessen Passwort nie geändert wurde: auf den Startzugang zurücksetzen
for (const t of db.teachers) {
  if (t.login === START_LOGIN && !t.pwChanged && !t.mustChange) {
    Object.assign(t, hashPw(START_PASSWORD), { mustChange: true });
    save();
  }
}

// ---------- Sitzungen (Cookies, Schüler und Lehrkraft getrennt) ----------
function cookies(req) {
  const o = {};
  (req.headers.cookie || '').split(';').forEach((p) => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1)); });
  return o;
}
const MAX_AGE = 60 * 60 * 24 * 60;
function newSession(res, cookieName, payload) {
  const t = crypto.randomBytes(24).toString('hex');
  db.sessions[t] = Object.assign({ exp: Date.now() + MAX_AGE * 1000 }, payload);
  save();
  res.setHeader('Set-Cookie', `${cookieName}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}`);
}
function sessionOf(req, cookieName) {
  const t = cookies(req)[cookieName]; const s = t && db.sessions[t];
  if (!s || s.exp < Date.now()) return null;
  return s;
}
function endSession(req, res, cookieName) {
  const t = cookies(req)[cookieName]; if (t) { delete db.sessions[t]; save(); }
  res.setHeader('Set-Cookie', `${cookieName}=; Path=/; Max-Age=0`);
}
function dropSessions(pred) {
  for (const [k, v] of Object.entries(db.sessions)) if (pred(v)) delete db.sessions[k];
}
// abgelaufene Sitzungen gelegentlich aufräumen
setInterval(() => { const now = Date.now(); let n = 0; for (const [k, v] of Object.entries(db.sessions)) if (v.exp < now) { delete db.sessions[k]; n++; } if (n) save(); }, 3600 * 1000).unref();

module.exports = {
  get db() { return db; },
  save, flush, id, code, hashPw, checkPw, norm, START_LOGIN, START_PASSWORD,
  cookies, newSession, sessionOf, endSession, dropSessions,
};
