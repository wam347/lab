w=$(grep -c FEHLER /var/log/pizza/server.log)
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
[ "$a" = "$w" ] && { echo "Richtig! Drucker und Kasse machen Ärger – ein Fall für die Technik.|Правильно! Принтер і каса створюють проблеми – справа для техніків.|Doğru! Yazıcı ve kasa sorun çıkarıyor – teknik ekibin işi."; exit 0; }
echo "Zähle mit sudo grep -c FEHLER und dem Dateinamen.|Порахуй через sudo grep -c FEHLER і назву файлу.|sudo grep -c FEHLER ve dosya adıyla say."; exit 1
