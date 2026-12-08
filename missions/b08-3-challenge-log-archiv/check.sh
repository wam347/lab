t=/home/azubi/archive/log.tar
[ -f $t ] || { echo "Es gibt noch kein ~/archive/log.tar.|Ще немає ~/archive/log.tar.|Henüz ~/archive/log.tar yok."; exit 1; }
list=$(tar -tf $t 2>/dev/null) || { echo "log.tar ist kein gültiges tar-Archiv.|log.tar – не дійсний tar-архів.|log.tar geçerli bir tar arşivi değil."; exit 1; }
file -b $t | grep -qi 'tar archive' || { echo "log.tar soll nicht komprimiert sein (ohne z).|log.tar не має бути стиснутим (без z).|log.tar sıkıştırılmamış olmalı (z olmadan)."; exit 1; }
echo "$list" | grep -q / && { echo "Im Archiv stehen noch Pfade (z. B. $(echo "$list" | grep / | head -n1)). Wechsle vorher mit cd in den Ordner.|В архіві ще є шляхи (напр. $(echo "$list" | grep / | head -n1)). Спочатку перейди через cd у папку.|Arşivde hâlâ yollar var (örn. $(echo "$list" | grep / | head -n1)). Önce cd ile klasöre geç."; exit 1; }
for f in /var/log/*.log; do
  n=$(basename $f)
  echo "$list" | grep -qx "$n" || { echo "Im Archiv fehlt $n.|В архіві бракує $n.|Arşivde $n eksik."; exit 1; }
done
echo "$list" | grep -v '\.log$' | grep -q . && { echo "Im Archiv sind auch Dateien ohne .log.|В архіві є також файли без .log.|Arşivde .log olmayan dosyalar da var."; exit 1; }
[ -d /home/azubi/backup ] || { echo "Das Archiv ist gut! Jetzt fehlt noch der Ordner ~/backup.|Архів добрий! Тепер бракує папки ~/backup.|Arşiv iyi! Şimdi ~/backup klasörü eksik."; exit 1; }
for n in $list; do
  [ -f /home/azubi/backup/$n ] || { echo "In ~/backup fehlt $n – direkt im Ordner, nicht in Unterordnern.|У ~/backup бракує $n – прямо в папці, не в підпапках.|~/backup içinde $n eksik – doğrudan klasörde, alt klasörlerde değil."; exit 1; }
done
echo "Challenge geschafft! Die Logs sind gesichert – die Spurensuche kann beginnen.|Челендж виконано! Журнали збережено – можна шукати сліди.|Görev tamam! Kayıtlar yedeklendi – iz sürme başlayabilir."
