w=$(tail -n1 /var/log/pizza/server.log | awk '{print $2}')
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr '.' ':')
if [ -n "$a" ] && [ "${w#"$a"}" != "$w" ] && [ ${#a} -ge 5 ]; then echo "Genau – der neueste Eintrag steht immer ganz unten.|Саме так – найновіший запис завжди в самому низу.|Aynen – en yeni giriş her zaman en altta."; exit 0; fi
echo "Schau in die letzte Zeile: Nach dem Datum kommt die Uhrzeit.|Подивись в останній рядок: після дати йде час.|Son satıra bak: tarihten sonra saat gelir."; exit 1
