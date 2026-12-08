// Lädt alle Missionen aus dem Ordner missions/<nr-name>/
// Jede Mission besteht aus: mission.json, setup.sh (optional), check.sh
'use strict';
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

module.exports = { loadMissions };
