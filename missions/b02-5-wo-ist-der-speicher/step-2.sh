w=$(df -T / | awk 'NR==2{print $2}')
a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
[ "$a" = "$w" ] && { echo "Richtig! overlay ist das Dateisystem von Containern: Schichten übereinander. Ein normaler PC hat meist ext4 (Linux) oder NTFS (Windows).|Правильно! overlay – файлова система контейнерів: шари один над одним. Звичайний ПК зазвичай має ext4 (Linux) або NTFS (Windows).|Doğru! overlay konteynerlerin dosya sistemi: üst üste katmanlar. Normal bir PC’de genelde ext4 (Linux) veya NTFS (Windows) olur."; exit 0; }
echo "Schau in die Spalte Type.|Подивись у стовпець Type.|Type sütununa bak."; exit 1
