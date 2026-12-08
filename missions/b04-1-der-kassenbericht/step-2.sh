want=$(tail -1 /home/azubi/kasse/bestellungen.csv | cut -d';' -f3 | tr 'A-Z' 'a-z')
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
if [ "$a" = "$want" ]; then echo "Stimmt! tail zeigt das Ende einer Datei.|Вірно! tail показує кінець файлу.|Doğru! tail dosyanın sonunu gösterir."; exit 0; fi
echo "Nicht ganz. tail -1 kasse/bestellungen.csv zeigt die letzte Zeile.|Не зовсім. tail -1 kasse/bestellungen.csv показує останній рядок.|Tam değil. tail -1 kasse/bestellungen.csv son satırı gösterir."; exit 1
