a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *notfound*|*nichtgefunden*) echo "Richtig: Diesen Befehl gibt es nicht – Tippfehler! Richtig wäre ls.|Правильно: такої команди немає – описка! Правильно: ls.|Doğru: Böyle bir komut yok – yazım hatası! Doğrusu ls."; exit 0;; esac
echo "Lies das Ende der Meldung genau.|Уважно прочитай кінець повідомлення.|Mesajın sonunu dikkatle oku."; exit 1
