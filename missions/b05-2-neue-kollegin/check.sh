if ! id giulia >/dev/null 2>&1; then
  echo "Den Benutzer giulia gibt es noch nicht.|Користувача giulia ще немає.|giulia kullanıcısı henüz yok."; exit 1
fi
home=$(getent passwd giulia | cut -d: -f6)
if [ ! -d "$home" ]; then
  echo "giulia existiert, hat aber keinen Home-Ordner (Tipp: -m).|giulia існує, але не має домашньої папки (порада: -m).|giulia var ama ev klasörü yok (ipucu: -m)."; exit 1
fi
if ! getent group kasse >/dev/null; then
  echo "giulia ist angelegt. Jetzt fehlt noch die Gruppe kasse.|giulia створено. Тепер ще бракує групи kasse.|giulia oluşturuldu. Şimdi kasse grubu eksik."; exit 1
fi
if ! id -nG giulia | tr ' ' '\n' | grep -qx kasse; then
  echo "Gruppe da – aber giulia ist noch kein Mitglied.|Група є, але giulia ще не її член.|Grup var – ama giulia henüz üye değil."; exit 1
fi
echo "Giulia kann morgen kassieren!|Джулія завтра може працювати на касі!|Giulia yarın kasada çalışabilir!"
