f=/home/azubi/oeffnen.sh
[ -f $f ] || { echo "Es gibt noch keine Datei oeffnen.sh in deinem Home-Ordner.|У твоїй домашній папці ще немає файлу oeffnen.sh.|Ev klasöründe henüz oeffnen.sh dosyası yok."; exit 1; }
[ "$(head -n1 $f | tr -d '\r ')" = '#!/bin/bash' ] || { echo "Die erste Zeile muss genau #!/bin/bash sein.|Перший рядок має бути саме #!/bin/bash.|İlk satır tam olarak #!/bin/bash olmalı."; exit 1; }
grep -q 'echo' $f && grep -q 'date' $f || { echo "Die Shebang-Zeile stimmt. Es fehlen noch echo und date.|Рядок shebang правильний. Ще бракує echo і date.|Shebang satırı doğru. echo ve date hâlâ eksik."; exit 1; }
echo "Sieht gut aus! Jetzt muss das Skript noch laufen dürfen.|Виглядає добре! Тепер скрипту ще треба дозволити запуск.|İyi görünüyor! Şimdi betiğin çalışmasına izin verilmeli."; exit 0
