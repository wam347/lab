want=$(getent passwd mario | cut -d: -f6)
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
a=${a%/}
if [ "$a" = "$want" ]; then echo "Stimmt! Feld 6 ist der Home-Ordner.|Вірно! Поле 6 – домашня папка.|Doğru! 6. alan ev klasörüdür."; exit 0; fi
echo "Zähle die Felder: Der Home-Ordner ist das sechste.|Порахуй поля: домашня папка – шосте.|Alanları say: ev klasörü altıncı."; exit 1
