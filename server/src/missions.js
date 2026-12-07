// Lädt alle Missionen aus dem Ordner missions/<nr-name>/
// Jede Mission besteht aus: mission.json, setup.sh, check.sh
const fs = require('fs');
const path = require('path');

const MISSIONS_DIR = process.env.MISSIONS_DIR || path.join(__dirname, '..', '..', 'missions');

function loadMissions() {
  const dirs = fs.readdirSync(MISSIONS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const missions = [];
  for (const dir of dirs) {
    const base = path.join(MISSIONS_DIR, dir);
    try {
      const meta = JSON.parse(fs.readFileSync(path.join(base, 'mission.json'), 'utf8'));
      const setup = fs.existsSync(path.join(base, 'setup.sh'))
        ? fs.readFileSync(path.join(base, 'setup.sh'), 'utf8') : '';
      const check = fs.readFileSync(path.join(base, 'check.sh'), 'utf8');
      missions.push({ id: dir, ...meta, setup, check });
    } catch (e) {
      console.error(`Mission ${dir} übersprungen: ${e.message}`);
    }
  }
  console.log(`${missions.length} Missionen geladen: ${missions.map((m) => m.id).join(', ')}`);
  return missions;
}

// Was die Schüler sehen dürfen (ohne Skripte und ohne noch nicht geöffnete Hinweise)
function publicMission(m, team) {
  const used = (team && team.hints && team.hints[m.id]) || 0;
  return {
    id: m.id,
    points: m.points,
    title: m.title,
    story: m.story,
    task: m.task,
    commands: m.commands || [],
    hintsTotal: (m.hints || []).length,
    hints: (m.hints || []).slice(0, used),
    nextHintCost: (m.hints || [])[used] ? m.hints[used].cost : null,
    solved: !!(team && team.solved && team.solved[m.id]),
    earned: team ? missionScore(m, team) : 0,
  };
}

function hintCost(m, team) {
  const used = (team.hints && team.hints[m.id]) || 0;
  return (m.hints || []).slice(0, used).reduce((s, h) => s + (h.cost || 0), 0);
}

// Punkte: volle Punkte minus Hinweiskosten, aber nie weniger als die Hälfte
function missionScore(m, team) {
  if (!team.solved || !team.solved[m.id]) return 0;
  return Math.max(m.points - hintCost(m, team), Math.ceil(m.points / 2));
}

function teamScore(missions, team) {
  return missions.reduce((s, m) => s + missionScore(m, team), 0);
}

module.exports = { loadMissions, publicMission, missionScore, teamScore };
