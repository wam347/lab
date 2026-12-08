top=$(tail -n +2 /home/azubi/kasse/bestellungen.csv | cut -d';' -f3 | sort | uniq -c | sort -nr | head -1 | awk '{print $1}')
best=$(tail -n +2 /home/azubi/kasse/bestellungen.csv | cut -d';' -f3 | sort | uniq -c | awk -v t=$top '$1==t {print tolower($2)}')
a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
for b in $best; do if [ "$a" = "$b" ]; then echo "Bravo! Das ist Marios Bestseller – fünf Befehle, eine Antwort.|Браво! Це бестселер Маріо – п’ять команд, одна відповідь.|Bravo! Bu Mario'nun en çok satanı – beş komut, bir cevap."; exit 0; fi; done
echo "Nicht ganz. Die Sorte mit der größten Zahl steht bei sort -n ganz unten.|Не зовсім. Сорт з найбільшим числом у sort -n – в самому низу.|Tam değil. En büyük sayılı çeşit sort -n ile en altta."; exit 1
