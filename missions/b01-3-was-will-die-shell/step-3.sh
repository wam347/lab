a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *denied*|*verweigert*|*keineberechtigung*) echo "Richtig: Hier fehlen dir die Rechte – die Datei enthält die Passwörter.|Правильно: тут тобі бракує прав – файл містить паролі.|Doğru: Burada iznin yok – dosya şifreleri içeriyor."; exit 0;; esac
echo "Lies das Ende der Meldung genau.|Уважно прочитай кінець повідомлення.|Mesajın sonunu dikkatle oku."; exit 1
