want=$(id -u azubi)
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -cd '0-9')
if [ "$a" = "$want" ]; then echo "Richtig! Der erste normale Benutzer bekommt meist die Nummer 1000.|Правильно! Перший звичайний користувач зазвичай отримує номер 1000.|Doğru! İlk normal kullanıcı genelde 1000 numarasını alır."; exit 0; fi
echo "Schau bei id auf uid=…|Подивись в id на uid=…|id çıktısında uid=… kısmına bak"; exit 1
