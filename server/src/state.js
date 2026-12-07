// Einfache Datenhaltung als JSON-Datei (reicht für eine Klasse locker aus)
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'state.json');

let state = { teams: {} };
let saveTimer = null;

function load() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(FILE)) {
      state = JSON.parse(fs.readFileSync(FILE, 'utf8'));
      if (!state.teams) state.teams = {};
    }
  } catch (e) {
    console.error('Konnte Spielstand nicht laden, starte leer:', e.message);
    state = { teams: {} };
  }
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const tmp = FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
      fs.renameSync(tmp, FILE);
    } catch (e) {
      console.error('Speichern fehlgeschlagen:', e.message);
    }
  }, 200);
}

function get() {
  return state;
}

module.exports = { load, save, get };
