a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *nosuch*|*nichtgefunden*|*keinesolche*|*nichtvorhanden*) echo "Richtig: Die Datei gibt es an diesem Ort nicht. Mit ls rezepte siehst du, was es gibt.|Правильно: такого файлу в цьому місці немає. Через ls rezepte побачиш, що є.|Doğru: Bu konumda böyle bir dosya yok. ls rezepte ile neler olduğunu görürsün."; exit 0;; esac
echo "Lies das Ende der Meldung genau.|Уважно прочитай кінець повідомлення.|Mesajın sonunu dikkatle oku."; exit 1
