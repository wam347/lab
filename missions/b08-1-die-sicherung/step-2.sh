want=$(tar -tzf /home/azubi/sicherung/rezepte.tar.gz 2>/dev/null | wc -l)
a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -cd '0-9')
if [ -n "$a" ] && [ "$a" = "$want" ]; then echo "Stimmt – der Ordner selbst und versteckte Dateien zählen auch mit.|Вірно – сама папка і приховані файли теж рахуються.|Doğru – klasörün kendisi ve gizli dosyalar da sayılır."; exit 0; fi
echo "Zähle die Zeilen von tar -tzf – mit der Pipe zu wc -l geht es schnell.|Порахуй рядки tar -tzf – з конвеєром до wc -l це швидко.|tar -tzf satırlarını say – wc -l komutuna boru ile hızlıca olur."; exit 1
