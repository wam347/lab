if ! id lisa >/dev/null 2>&1; then
  echo "Den Benutzer lisa gibt es noch nicht.|Користувача lisa ще немає."; exit 1
fi
home=$(getent passwd lisa | cut -d: -f6)
if [ ! -d "$home" ]; then
  echo "lisa existiert, hat aber keinen Home-Ordner (Tipp: -m).|lisa існує, але не має домашньої папки (порада: -m)."; exit 1
fi
if ! getent group buchhaltung >/dev/null; then
  echo "lisa ist angelegt. Jetzt fehlt noch die Gruppe buchhaltung.|lisa створено. Тепер ще бракує групи buchhaltung."; exit 1
fi
if ! id -nG lisa | tr ' ' '\n' | grep -qx buchhaltung; then
  echo "Gruppe da – aber lisa ist noch kein Mitglied.|Група є, але lisa ще не її член."; exit 1
fi
echo "Lisa kann morgen loslegen!|Ліза може завтра починати!"
