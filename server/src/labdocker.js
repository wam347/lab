// Alles, was mit den Team-Containern zu tun hat
const Docker = require('dockerode');
const { PassThrough } = require('stream');
const fs = require('fs');
const path = require('path');

const docker = new Docker({ socketPath: process.env.DOCKER_SOCKET || '/var/run/docker.sock' });

const LAB_IMAGE = process.env.LAB_IMAGE || 'lab-azubi:latest';
const MEM_MB = parseInt(process.env.LAB_MEMORY_MB || '256', 10);
const CPUS = parseFloat(process.env.LAB_CPUS || '0.5');

// Nur die Rechte, die für die Missionen nötig sind (sudo, Benutzer anlegen, nginx auf Port 80)
const CAP_ADD = [
  'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'SETUID', 'SETGID',
  'NET_BIND_SERVICE', 'KILL', 'AUDIT_WRITE',
  'NET_ADMIN', 'NET_RAW', // nur fürs eigene, abgeschottete Netz des Containers (Block 10: ip, ping)
];

const locks = new Map(); // verhindert doppeltes Anlegen, wenn beide Teammitglieder gleichzeitig starten

// Ein Arbeitsbereich (ws) ist ein Team oder eine einzelne Person: { id, name, classId, secrets }
function containerName(wsId) {
  return `lab-${wsId}`;
}

const lastActive = new Map(); // wsId -> Zeitpunkt der letzten Nutzung
function touch(wsId) { lastActive.set(wsId, Date.now()); }

async function getContainer(wsId) {
  const c = docker.getContainer(containerName(wsId));
  try {
    const info = await c.inspect();
    return { container: c, info };
  } catch (e) {
    if (e.statusCode === 404) return null;
    throw e;
  }
}

// Führt ein Skript als root im Container aus und liefert Exit-Code + Ausgabe
async function runScript(container, script, env = [], timeoutMs = 15000) {
  const exec = await container.exec({
    Cmd: ['bash', '-c', script],
    User: 'root',
    Env: env,
    AttachStdout: true,
    AttachStderr: true,
    Tty: false,
  });
  const stream = await exec.start({ hijack: true, stdin: false });
  const out = new PassThrough();
  let output = '';
  out.on('data', (d) => { output += d.toString('utf8'); });
  docker.modem.demuxStream(stream, out, out);

  await new Promise((resolve) => {
    const t = setTimeout(() => { stream.destroy(); resolve(); }, timeoutMs);
    stream.on('end', () => { clearTimeout(t); resolve(); });
    stream.on('close', () => { clearTimeout(t); resolve(); });
  });

  const res = await exec.inspect();
  return { exitCode: res.ExitCode, output: output.trim() };
}

// Ohne Netzwerk trägt Docker den Hostnamen nicht in /etc/hosts ein (und setzt die Datei bei jedem Start neu) –
// sonst meckert sudo bei jedem Aufruf
function fixHosts(c) {
  return runScript(c, 'grep -q " server$" /etc/hosts || echo "127.0.1.1 server" >> /etc/hosts');
}

// missions/boot.sh läuft nach jedem Start: simuliertes Netz, DNS-Server, Dienste
const BOOT_FILE = path.join(process.env.MISSIONS_DIR || path.join(__dirname, '..', '..', 'missions'), 'boot.sh');
async function afterStart(c) {
  await fixHosts(c);
  if (!fs.existsSync(BOOT_FILE)) return;
  const r = await runScript(c, fs.readFileSync(BOOT_FILE, 'utf8'), [], 30000);
  if (r.exitCode !== 0) console.error(`boot.sh fehlgeschlagen (${r.exitCode}): ${r.output}`);
}

async function createContainer(ws, missions) {
  const c = await docker.createContainer({
    Image: LAB_IMAGE,
    name: containerName(ws.id),
    Hostname: 'server',
    Cmd: ['sleep', 'infinity'],
    Labels: { 'lab.managed': '1', 'lab.ws': ws.id, 'lab.class': ws.classId || '', 'lab.name': ws.name || '' },
    HostConfig: {
      Init: true,
      NetworkMode: 'none', // kein Netz nach außen, nur localhost
      Memory: MEM_MB * 1024 * 1024,
      MemorySwap: MEM_MB * 1024 * 1024,
      NanoCpus: Math.round(CPUS * 1e9),
      PidsLimit: 200,
      CapDrop: ['ALL'],
      CapAdd: CAP_ADD,
      RestartPolicy: { Name: 'no' },
    },
  });
  await c.start();
  await afterStart(c);

  // Startzustand jeder Mission herstellen
  for (const m of missions) {
    if (!m.setup.trim()) continue;
    const secret = ws.secrets[m.id] || '';
    const r = await runScript(c, m.setup, [`LAB_SECRET=${secret}`], 60000);
    if (r.exitCode !== 0) {
      console.error(`Setup ${m.id} für ${ws.name} fehlgeschlagen (${r.exitCode}): ${r.output}`);
    }
  }
  return c;
}

// Container sicherstellen: anlegen, falls nicht vorhanden; starten, falls gestoppt
async function ensureContainer(ws, missions) {
  touch(ws.id);
  if (locks.has(ws.id)) return locks.get(ws.id);
  const p = (async () => {
    const found = await getContainer(ws.id);
    if (!found) return createContainer(ws, missions);
    if (!found.info.State.Running) {
      await found.container.start();
      await afterStart(found.container);
    }
    return found.container;
  })();
  locks.set(ws.id, p);
  try {
    return await p;
  } finally {
    locks.delete(ws.id);
  }
}

async function removeContainer(wsId) {
  lastActive.delete(wsId);
  const found = await getContainer(wsId);
  if (found) await found.container.remove({ force: true });
}

async function stopContainer(wsId) {
  const found = await getContainer(wsId);
  if (found && found.info.State.Running) await found.container.stop({ t: 2 });
}

async function resetContainer(ws, missions) {
  await removeContainer(ws.id);
  return ensureContainer(ws, missions);
}

async function listManaged(classId) {
  const label = ['lab.managed=1'];
  if (classId) label.push(`lab.class=${classId}`);
  return docker.listContainers({ all: true, filters: { label } });
}

// Prüfskript (check.sh oder step-N.sh) im Container ausführen; extraEnv z. B. LAB_ANSWER
async function checkMission(ws, mission, missions, script = mission.check, extraEnv = []) {
  const c = await ensureContainer(ws, missions);
  return runScript(c, script, [`LAB_SECRET=${ws.secrets[mission.id] || ''}`, ...extraEnv], 15000);
}

// Interaktive Shell als Benutzer "azubi" für das Browser-Terminal
async function openShell(ws, missions, lang = 'de') {
  const c = await ensureContainer(ws, missions);
  const exec = await c.exec({
    Cmd: ['bash', '-l'],
    User: 'azubi',
    WorkingDir: '/home/azubi',
    Env: ['TERM=xterm-256color', 'LANG=C.UTF-8', 'LC_ALL=C.UTF-8', 'HOME=/home/azubi', 'USER=azubi', `LAB_LANG=${lang}`],
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    Tty: true,
  });
  const stream = await exec.start({ hijack: true, stdin: true, Tty: true });
  return { exec, stream };
}

async function imageExists() {
  try {
    await docker.getImage(LAB_IMAGE).inspect();
    return true;
  } catch {
    return false;
  }
}

// Server, die länger nicht benutzt wurden, anhalten (Dateien bleiben erhalten)
const IDLE_MIN = parseInt(process.env.LAB_IDLE_MINUTES || '45', 10);
let openShells = new Map(); // wsId -> Anzahl offener Terminals
function shellOpened(wsId) { openShells.set(wsId, (openShells.get(wsId) || 0) + 1); touch(wsId); }
function shellClosed(wsId) { openShells.set(wsId, Math.max(0, (openShells.get(wsId) || 1) - 1)); touch(wsId); }
async function stopIdle() {
  if (!IDLE_MIN) return;
  const list = await listManaged().catch(() => []);
  const now = Date.now();
  for (const c of list) {
    const ws = c.Labels['lab.ws'];
    if (c.State !== 'running' || openShells.get(ws) || String(ws).startsWith('x-')) continue; // Prüfungs-Server laufen durch
    if (!lastActive.has(ws)) { lastActive.set(ws, now); continue; } // nach Neustart des Lab-Servers erst mal Zeit geben
    const last = lastActive.get(ws);
    if (now - last > IDLE_MIN * 60000) {
      try { await docker.getContainer(c.Id).stop({ t: 2 }); console.log(`Server ${ws} angehalten (unbenutzt)`); } catch { /* egal */ }
    }
  }
}
setInterval(stopIdle, 5 * 60000).unref();

// Skript in einem vorhandenen Server ausführen, ohne ihn anzulegen (null, wenn es ihn nicht gibt)
async function runIn(wsId, script, timeoutMs = 30000) {
  const found = await getContainer(wsId);
  if (!found) return null;
  if (!found.info.State.Running) { await found.container.start(); await afterStart(found.container); }
  return runScript(found.container, script, [], timeoutMs);
}

module.exports = {
  ensureContainer, resetContainer, removeContainer, stopContainer, listManaged, runIn,
  checkMission, openShell, imageExists, shellOpened, shellClosed, touch, LAB_IMAGE,
};
