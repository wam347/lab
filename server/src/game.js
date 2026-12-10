// Spiellogik: Arbeitsbereiche (Team oder Einzelperson), Fortschritt, Punkte, Freigabe, Rangliste
'use strict';
const crypto = require('crypto');
const store = require('./db');
const { loadMissions, loadBlocks } = require('./missions');

const missions = loadMissions();
const blocks = loadBlocks();
const TEAM_MAX = parseInt(process.env.TEAM_MAX || '2', 10);

const WORDS = ['BERG', 'WALD', 'SEE', 'KUH', 'ALM', 'TAL', 'EICHE', 'ADLER', 'FUCHS', 'BIBER'];
const makeSecret = () => `${WORDS[crypto.randomInt(WORDS.length)]}-${crypto.randomInt(1000, 10000)}`;

const db = () => store.db;
const userName = (u) => `${u.first} ${u.last.charAt(0)}.`;
const fullName = (u) => (u.last.length <= 3 ? `${u.first} ${u.last}.` : `${u.first} ${u.last}`);
const teamOf = (u) => u && u.teamId && db().teams.find((t) => t.id === u.teamId);
const membersOf = (team) => db().users.filter((u) => u.teamId === team.id);

// Fortschritt je Arbeitsbereich (wsId = "t-<teamId>" oder "u-<userId>")
function progressOf(wsId) {
  const P = db().progress;
  if (!P[wsId]) { P[wsId] = { solved: {}, hints: {}, attempts: {}, secrets: {}, steps: {} }; store.save(); }
  const p = P[wsId];
  if (!p.steps) p.steps = {};
  let changed = false;
  for (const m of missions) if (!p.secrets[m.id]) { p.secrets[m.id] = makeSecret(); changed = true; }
  if (changed) store.save();
  return p;
}

// Arbeitsbereich eines Schülers: sein Team, sonst er allein
function workspaceOf(user) {
  const team = teamOf(user);
  const wsId = team ? `t-${team.id}` : `u-${user.id}`;
  const prog = progressOf(wsId);
  return {
    id: wsId,
    kind: team ? 'team' : 'solo',
    name: team ? team.name : fullName(user),
    classId: user.classId,
    team,
    prog,
    secrets: prog.secrets,
  };
}

// ---------- Punkte ----------
function hintCost(m, prog) {
  const used = prog.hints[m.id] || 0;
  return (m.hints || []).slice(0, used).reduce((s, h) => s + (h.cost || 0), 0);
}
// volle Punkte minus Hinweiskosten, aber nie weniger als die Hälfte
function missionScore(m, prog) {
  if (!prog.solved[m.id]) return 0;
  return Math.max(m.points - hintCost(m, prog), Math.ceil(m.points / 2));
}
const totalScore = (prog) => missions.reduce((s, m) => s + missionScore(m, prog), 0);
const maxScore = () => missions.reduce((s, m) => s + m.points, 0);

// ---------- Freigabe durch die Lehrkraft ----------
function releaseOf(cls) {
  const r = (cls && cls.release) || {};
  return { missions: Array.isArray(r.missions) ? r.missions : missions.map((m) => m.id), seq: !!r.seq };
}
// null = offen, sonst Grund
function lockOf(m, prog, cls) {
  if (prog.solved[m.id]) return null;
  const rel = releaseOf(cls);
  if (!rel.missions.includes(m.id)) return 'release';
  if (rel.seq) {
    const released = missions.filter((x) => rel.missions.includes(x.id));
    const i = released.findIndex((x) => x.id === m.id);
    if (i > 0 && !prog.solved[released[i - 1].id]) return 'seq';
  }
  return null;
}

function publicMission(m, prog, cls) {
  const used = prog.hints[m.id] || 0;
  const lock = lockOf(m, prog, cls);
  const base = { id: m.id, nr: m.nr, block: m.block || 0, points: m.points, title: m.title, lock, solved: !!prog.solved[m.id], earned: missionScore(m, prog) };
  if (lock) return base;
  const stepsDone = prog.steps[m.id] || 0;
  return {
    ...base,
    story: m.story,
    task: m.task,
    learn: m.learn || null,
    steps: m.steps ? m.steps.map((st, i) => ({ text: st.text, input: !!st.input, done: !!prog.solved[m.id] || i < stepsDone })) : null,
    stepsDone: prog.solved[m.id] && m.steps ? m.steps.length : stepsDone,
    commands: m.commands || [],
    hintsTotal: (m.hints || []).length,
    hints: (m.hints || []).slice(0, used),
    nextHintCost: (m.hints || [])[used] ? m.hints[used].cost : null,
  };
}

// ---------- Rangliste einer Klasse: Teams + Schüler ohne Team ----------
function workspacesOfClass(classId) {
  const out = [];
  for (const t of db().teams.filter((x) => x.classId === classId)) {
    out.push({ id: `t-${t.id}`, kind: 'team', name: t.name, team: t, members: membersOf(t).map(fullName) });
  }
  for (const u of db().users.filter((x) => x.classId === classId && !x.teamId)) {
    out.push({ id: `u-${u.id}`, kind: 'solo', name: fullName(u), user: u, members: [fullName(u)] });
  }
  return out;
}
function ranking(classId, short = false) {
  const list = workspacesOfClass(classId).map((w) => {
    const prog = progressOf(w.id);
    return {
      id: w.id,
      kind: w.kind,
      name: short && w.user ? userName(w.user) : w.name,
      score: totalScore(prog),
      solved: missions.map((m) => !!prog.solved[m.id]),
      last: Math.max(0, ...Object.values(prog.solved).map((s) => s.at || 0)),
    };
  });
  // mehr Punkte zuerst, bei Gleichstand wer früher fertig war
  list.sort((a, b) => b.score - a.score || (a.last || Infinity) - (b.last || Infinity) || a.name.localeCompare(b.name));
  return { missions: missions.map((m) => ({ id: m.id, nr: m.nr, title: m.title, points: m.points })), entries: list };
}

module.exports = {
  missions, blocks, TEAM_MAX, userName, fullName, teamOf, membersOf, progressOf, workspaceOf,
  missionScore, totalScore, maxScore, hintCost, releaseOf, lockOf, publicMission, workspacesOfClass, ranking,
};
