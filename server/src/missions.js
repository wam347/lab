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
      // Geführte Missionen haben Schritte (step-1.sh, step-2.sh …), sonst ein check.sh
      if (Array.isArray(meta.steps) && meta.steps.length) {
        meta.steps = meta.steps.map((st, i) => ({ ...st, check: fs.readFileSync(path.join(base, `step-${i + 1}.sh`), 'utf8') }));
      }
      const checkFile = path.join(base, 'check.sh');
      const check = fs.existsSync(checkFile) ? fs.readFileSync(checkFile, 'utf8') : '';
      if (!check && !meta.steps) throw new Error('check.sh fehlt');
      missions.push({ id: dir, ...meta, setup, check });
    } catch (e) {
      console.error(`Mission ${dir} übersprungen: ${e.message}`);
    }
  }
  // Nummer je Block: 1.1, 1.2, 2.1 …
  const count = {};
  for (const m of missions) {
    const b = m.block || 0;
    count[b] = (count[b] || 0) + 1;
    m.nr = b ? `${b}.${count[b]}` : String(count[b]);
  }
  console.log(`${missions.length} Missionen geladen: ${missions.map((m) => m.nr).join(', ')}`);
  return missions;
}

// Blocknamen (blocks.json) in DE/UA/TR
function loadBlocks() {
  try { return JSON.parse(fs.readFileSync(path.join(MISSIONS_DIR, 'blocks.json'), 'utf8')); } catch { return {}; }
}

module.exports = { loadMissions, loadBlocks };
