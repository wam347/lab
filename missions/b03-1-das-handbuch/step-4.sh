want=$(which nano)
a=$(echo "$LAB_ANSWER" | tr -d ' ')
if [ "$a" = "$want" ]; then echo "Stimmt! Programme liegen meist in /usr/bin.|Вірно! Програми зазвичай лежать у /usr/bin.|Doğru! Programlar genelde /usr/bin içindedir."; exit 0; fi
echo "Tippe which nano und schreib den Pfad genau ab.|Введи which nano і точно перепиши шлях.|which nano yaz ve yolu aynen yaz."; exit 1
