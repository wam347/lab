// Gemeinsame Helfer: Sprache, API, kleines Markdown
const LANG_KEY = 'lab-lang';

const UI = {
  de: {
    team: 'Team', points: 'Punkte', check: 'Prüfen', hint: 'Hinweis', hintCost: 'Punkte',
    noHints: 'Keine Hinweise mehr', reset: 'Server zurücksetzen', commands: 'Nützliche Befehle (anklicken = ins Terminal tippen):',
    solved: 'Gelöst!', terminal: 'Terminal – dein Server', reconnect: 'Neu verbinden', logout: 'Abmelden',
    resetConfirm: 'Server wirklich zurücksetzen? Alle Änderungen im Terminal gehen verloren. Eure Punkte bleiben.',
    checking: 'Wird geprüft …', allDone: 'Alle Missionen geschafft! Super Teamarbeit!',
  },
  uk: {
    team: 'Команда', points: 'Бали', check: 'Перевірити', hint: 'Підказка', hintCost: 'балів',
    noHints: 'Більше підказок немає', reset: 'Скинути сервер', commands: 'Корисні команди (натисни = ввести в термінал):',
    solved: 'Виконано!', terminal: 'Термінал – ваш сервер', reconnect: 'Підключитися знову', logout: 'Вийти',
    resetConfirm: 'Справді скинути сервер? Усі зміни в терміналі буде втрачено. Ваші бали залишаться.',
    checking: 'Перевірка …', allDone: 'Усі місії виконано! Чудова командна робота!',
  },
};

function getLang() {
  try { return localStorage.getItem(LANG_KEY) || 'de'; } catch { return 'de'; }
}
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* egal */ }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Nur **fett** und `code`
function md(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
}

// Text je nach Sprachmodus: de, uk oder beide
function tr(obj, lang, render = md) {
  if (!obj) return '';
  if (typeof obj === 'string') return render(obj);
  if (lang === 'uk') return `<span class="uk">${render(obj.uk || obj.de)}</span>`;
  if (lang === 'both') return `<span class="de-uk"><span>${render(obj.de)}</span><span class="uk">${render(obj.uk || '')}</span></span>`;
  return render(obj.de);
}
function ui(key, lang) {
  return tr({ de: UI.de[key], uk: UI.uk[key] }, lang === 'both' ? 'de' : lang, esc);
}

async function api(method, url, body, headers = {}) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* leer */ }
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Fehler ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
