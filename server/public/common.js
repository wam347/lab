// Gemeinsame Helfer: Sprache, API, kleines Markdown
// Sprachmodi: "de" = nur Deutsch, "uk" = Deutsch + Ukrainisch, "tr" = Deutsch + Türkisch
const LANG_KEY = 'lab-lang';
const LANGS = [['de', 'DE'], ['uk', 'DE + УКР'], ['tr', 'DE + TR']];

const UI = {
  de: {
    points: 'Punkte', check: 'Prüfen', hint: 'Hinweis', hintCost: 'Punkte', noHints: 'Keine Hinweise mehr',
    reset: 'Server zurücksetzen', commands: 'Nützliche Befehle (anklicken = ins Terminal tippen):',
    solved: 'Gelöst!', terminal: 'Terminal – dein Server', reconnect: 'Neu verbinden', logout: 'Abmelden',
    resetConfirm: 'Server wirklich zurücksetzen? Alle Änderungen im Terminal gehen verloren. Die Punkte bleiben.',
    checking: 'Wird geprüft …', allDone: 'Alle Missionen geschafft! Super Arbeit!',
    lockRelease: 'Diese Mission ist noch nicht freigegeben.', lockSeq: 'Löse zuerst die vorherige Mission.',
    team: 'Team', noTeam: 'Ohne Team', teamTitle: 'Team (optional)', teamIntro: 'Ihr könnt allein oder zu zweit auf einem gemeinsamen Server arbeiten.',
    teamCreate: 'Team gründen', teamName: 'Teamname', teamJoin: 'Team beitreten', teamCode: 'Teamcode',
    teamLeave: 'Team verlassen', teamShare: 'Gib diesen Code deinem Partner:', members: 'Mitglieder',
    teamLeaveConfirm: 'Team wirklich verlassen? Du arbeitest dann wieder auf deinem eigenen Server.',
    teamNote: 'Achtung: Im Team gibt es einen neuen, gemeinsamen Server. Eure Einzel-Punkte bleiben gespeichert.',
    close: 'Schließen', ranking: 'Rangliste', you: 'du', font: 'Schriftgröße', ok: 'OK',
    learnTab: 'Lernen', taskTab: 'Auftrag', understood: 'Verstanden – zum Auftrag', example: 'Beispiel', tryIt: 'ins Terminal', answer: 'Deine Antwort', step: 'Schritt',
  },
  uk: {
    points: 'Бали', check: 'Перевірити', hint: 'Підказка', hintCost: 'балів', noHints: 'Більше підказок немає',
    reset: 'Скинути сервер', commands: 'Корисні команди (натисни = ввести в термінал):',
    solved: 'Виконано!', terminal: 'Термінал – твій сервер', reconnect: 'Підключитися знову', logout: 'Вийти',
    resetConfirm: 'Справді скинути сервер? Усі зміни в терміналі буде втрачено. Бали залишаться.',
    checking: 'Перевірка …', allDone: 'Усі місії виконано! Чудова робота!',
    lockRelease: 'Ця місія ще не відкрита.', lockSeq: 'Спочатку виконай попередню місію.',
    team: 'Команда', noTeam: 'Без команди', teamTitle: 'Команда (необов’язково)', teamIntro: 'Можна працювати самому або вдвох на спільному сервері.',
    teamCreate: 'Створити команду', teamName: 'Назва команди', teamJoin: 'Приєднатися', teamCode: 'Код команди',
    teamLeave: 'Вийти з команди', teamShare: 'Дай цей код своєму партнеру:', members: 'Учасники',
    teamLeaveConfirm: 'Справді вийти з команди? Тоді ти знову працюєш на власному сервері.',
    teamNote: 'Увага: у команді буде новий спільний сервер. Твої власні бали збережуться.',
    close: 'Закрити', ranking: 'Рейтинг', you: 'ти', font: 'Розмір шрифту', ok: 'OK',
    learnTab: 'Вчитися', taskTab: 'Завдання', understood: 'Зрозуміло – до завдання', example: 'Приклад', tryIt: 'у термінал', answer: 'Твоя відповідь', step: 'Крок',
  },
  tr: {
    points: 'Puan', check: 'Kontrol et', hint: 'İpucu', hintCost: 'puan', noHints: 'Başka ipucu yok',
    reset: 'Sunucuyu sıfırla', commands: 'Faydalı komutlar (tıkla = terminale yaz):',
    solved: 'Çözüldü!', terminal: 'Terminal – senin sunucun', reconnect: 'Yeniden bağlan', logout: 'Çıkış',
    resetConfirm: 'Sunucu gerçekten sıfırlansın mı? Terminaldeki tüm değişiklikler kaybolur. Puanlar kalır.',
    checking: 'Kontrol ediliyor …', allDone: 'Tüm görevler tamamlandı! Harika iş!',
    lockRelease: 'Bu görev henüz açılmadı.', lockSeq: 'Önce bir önceki görevi çöz.',
    team: 'Takım', noTeam: 'Takımsız', teamTitle: 'Takım (isteğe bağlı)', teamIntro: 'Tek başına ya da iki kişi ortak bir sunucuda çalışabilirsiniz.',
    teamCreate: 'Takım kur', teamName: 'Takım adı', teamJoin: 'Takıma katıl', teamCode: 'Takım kodu',
    teamLeave: 'Takımdan ayrıl', teamShare: 'Bu kodu partnerine ver:', members: 'Üyeler',
    teamLeaveConfirm: 'Takımdan gerçekten ayrılmak istiyor musun? O zaman yine kendi sunucunda çalışırsın.',
    teamNote: 'Dikkat: Takımda yeni, ortak bir sunucu olur. Kendi puanların kayıtlı kalır.',
    close: 'Kapat', ranking: 'Sıralama', you: 'sen', font: 'Yazı boyutu', ok: 'Tamam',
    learnTab: 'Öğren', taskTab: 'Görev', understood: 'Anladım – göreve geç', example: 'Örnek', tryIt: 'terminale', answer: 'Cevabın', step: 'Adım',
  },
};

function getLang() {
  let l = 'de';
  try { l = localStorage.getItem(LANG_KEY) || 'de'; } catch { /* egal */ }
  if (l === 'both') l = 'uk'; // alte Einstellung
  return ['de', 'uk', 'tr'].includes(l) ? l : 'de';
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

// Deutsch immer, dazu die gewählte Zweitsprache darunter
function tr(obj, lang, render = md) {
  if (!obj) return '';
  if (typeof obj === 'string') return render(obj);
  const second = lang !== 'de' && obj[lang];
  if (!second) return render(obj.de);
  return `<span class="de-x"><span>${render(obj.de)}</span><span class="x2">${render(second)}</span></span>`;
}
// Beschriftungen (Knöpfe): kurz, Zweitsprache klein dahinter
function ui(key, lang) {
  const de = UI.de[key];
  if (lang === 'de' || !UI[lang]) return esc(de);
  return `${esc(de)} <span class="x2s">· ${esc(UI[lang][key])}</span>`;
}
// Fehlermeldung vom Server in beiden Sprachen
function errText(e, lang) {
  const d = e.data || {};
  const second = lang === 'uk' ? d.errorUk : lang === 'tr' ? d.errorTr : null;
  return esc(e.message) + (second ? `<br><span class="x2">${esc(second)}</span>` : '');
}

function langSwitch(el, lang, onChange) {
  el.innerHTML = LANGS.map(([k, l]) => `<button type="button" data-l="${k}" class="${k === lang ? 'active' : ''}">${l}</button>`).join('');
  el.querySelectorAll('button').forEach((b) => { b.onclick = () => { setLang(b.dataset.l); onChange(b.dataset.l); }; });
}

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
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
