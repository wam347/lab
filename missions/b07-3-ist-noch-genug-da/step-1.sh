a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -cd '0-9')
if [ "$a" = 2 ]; then echo "Richtig: 2 heißt bei ls „Datei oder Ordner nicht gefunden“. Alles außer 0 ist ein Fehler.|Правильно: 2 у ls означає «файл або папку не знайдено». Усе, крім 0, – помилка.|Doğru: ls için 2 „dosya veya klasör bulunamadı“ demek. 0 dışındaki her şey hatadır."; exit 0; fi
echo "Tippe echo $? sofort nach dem ls-Befehl – ohne Befehl dazwischen.|Введи echo $? одразу після ls – без інших команд між ними.|echo $? komutunu ls komutundan hemen sonra yaz – arada başka komut olmadan."; exit 1
