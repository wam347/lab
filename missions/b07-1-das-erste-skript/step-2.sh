run() { runuser -u azubi -- env HOME=/home/azubi USER=azubi LANG=C.UTF-8 PATH=/usr/local/bin:/usr/bin:/bin timeout 5 bash -c "cd /home/azubi && $1" </dev/null 2>&1; }

f=/home/azubi/oeffnen.sh
[ -x $f ] || { echo "Das Skript ist noch nicht ausführbar (ls -l zeigt kein x).|Скрипт ще не виконуваний (ls -l не показує x).|Betik henüz çalıştırılabilir değil (ls -l x göstermiyor)."; exit 1; }
out=$(run ./oeffnen.sh)
echo "$out" | grep -q 'Marios Pizza ist ge' || { echo "Die Ausgabe enthält nicht Marios Pizza ist geöffnet!|Вивід не містить Marios Pizza ist geöffnet!|Çıktıda Marios Pizza ist geöffnet! yok."; exit 1; }
echo "$out" | grep -q '20[0-9][0-9]' || { echo "Das Datum fehlt noch in der Ausgabe.|У виводі ще бракує дати.|Çıktıda tarih hâlâ eksik."; exit 1; }
echo "Dein erstes Skript läuft! Ab jetzt öffnet der Laden mit einem Befehl.|Твій перший скрипт працює! Тепер піцерія відкривається однією командою.|İlk betiğin çalışıyor! Artık dükkân tek komutla açılıyor."; exit 0
