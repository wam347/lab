a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = root ]; then echo "Genau – mit sudo arbeitest du als root, der Administrator.|Саме так – з sudo ти працюєш як root, адміністратор.|Aynen – sudo ile root, yani yönetici olarak çalışırsın."; exit 0; fi
echo "Tippe sudo whoami und lies die Antwort.|Введи sudo whoami і прочитай відповідь.|sudo whoami yaz ve cevabı oku."; exit 1
