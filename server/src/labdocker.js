// Alles, was mit den Team-Containern zu tun hat
const Docker = require('dockerode');
const { PassThrough } = require('stream');

const docker = new Docker({ socketPath: process.env.DOCKER_SOCKET || '/var/run/docker.sock' });

const LAB_IMAGE = process.env.LAB_IMAGE || 'lab-azubi:latest';
const MEM_MB = parseInt(process.env.LAB_MEMORY_MB || '256', 10);
const CPUS = parseFloat(process.env.LAB_CPUS || '0.5');

// Nur die Rechte, die für die Missionen nötig sind (sudo, Benutzer anlegen, nginx auf Port 80)
const CAP_ADD = [
  'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'SETUID', 'SETGID',
  'NET_BIND_SERVICE', 'KILL', 'AUDIT_WRITE',
];

const locks = new Map(); // verhindert doppeltes Anlegen, wenn beide Teammitglieder gleichzeitig starten

function containerName(teamId) {
  return `lab-team-${teamId}`;
}

async function getContainer(teamId) {
  const c = docker.getContainer(containerName(teamId));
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

async function createContainer(team, missions) {
  const c = await docker.createContainer({
    Image: LAB_IMAGE,
    name: containerName(team.id),
    Hostname: 'server',
    Cmd: ['sleep', 'infinity'],
    Labels: { 'lab.managed': '1', 'lab.team': team.id, 'lab.teamname': team.name },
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

  // Ohne Netzwerk trägt Docker den Hostnamen nicht ein – sonst meckert sudo bei jedem Aufruf
  await runScript(c, 'grep -q " server$" /etc/hosts || echo "127.0.1.1 server" >> /etc/hosts');

  // Startzustand jeder Mission herstellen
  for (const m of missions) {
    if (!m.setup.trim()) continue;
    const secret = team.secrets[m.id] || '';
    const r = await runScript(c, m.setup, [`LAB_SECRET=${secret}`, `LAB_TEAM=${team.name}`], 60000);
    if (r.exitCode !== 0) {
      console.error(`Setup ${m.id} für Team ${team.name} fehlgeschlagen (${r.exitCode}): ${r.output}`);
    }
  }
  return c;
}

// Container sicherstellen: anlegen, falls nicht vorhanden; starten, falls gestoppt
async function ensureContainer(team, missions) {
  if (locks.has(team.id)) return locks.get(team.id);
  const p = (async () => {
    const found = await getContainer(team.id);
    if (!found) return createContainer(team, missions);
    if (!found.info.State.Running) await found.container.start();
    return found.container;
  })();
  locks.set(team.id, p);
  try {
    return await p;
  } finally {
    locks.delete(team.id);
  }
}

async function removeContainer(teamId) {
  const found = await getContainer(teamId);
  if (found) await found.container.remove({ force: true });
}

async function resetContainer(team, missions) {
  await removeContainer(team.id);
  return ensureContainer(team, missions);
}

async function listManaged() {
  return docker.listContainers({ all: true, filters: { label: ['lab.managed=1'] } });
}

async function checkMission(team, mission, missions) {
  const c = await ensureContainer(team, missions);
  return runScript(c, mission.check, [`LAB_SECRET=${team.secrets[mission.id] || ''}`], 15000);
}

// Interaktive Shell als Benutzer "azubi" für das Browser-Terminal
async function openShell(team, missions) {
  const c = await ensureContainer(team, missions);
  const exec = await c.exec({
    Cmd: ['bash', '-l'],
    User: 'azubi',
    WorkingDir: '/home/azubi',
    Env: ['TERM=xterm-256color', 'LANG=C.UTF-8', 'LC_ALL=C.UTF-8', 'HOME=/home/azubi', 'USER=azubi'],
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

module.exports = {
  ensureContainer, resetContainer, removeContainer, listManaged,
  checkMission, openShell, imageExists, LAB_IMAGE,
};
