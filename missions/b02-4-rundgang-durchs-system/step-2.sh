a=$(echo "$LAB_ANSWER" | tr -d ' ')
case "$a" in /usr/bin/cp|/bin/cp) echo "Genau – hier liegen die Programme für alle Benutzer.|Саме так – тут лежать програми для всіх користувачів.|Aynen – tüm kullanıcılar için programlar burada."; exit 0;; esac
echo "Tippe which cp und übernimm die Ausgabe.|Введи which cp і перепиши вивід.|which cp yaz ve çıktıyı al."; exit 1
