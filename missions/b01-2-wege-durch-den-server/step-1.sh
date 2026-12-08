want=$(head -1 /home/azubi/lieferungen/heute/tour.txt | sed 's/ [0-9]*$//' | tr 'A-Z' 'a-z' | tr -d ' ')
a=$(echo "$LAB_ANSWER" | sed 's/ [0-9]*$//' | tr 'A-Z' 'a-z' | tr -d ' ' | sed 's/strasse/straße/g; s/str\.$/straße/')
if [ -n "$a" ] && [ "$a" = "$want" ]; then
  echo "Richtig! Der absolute Pfad hat dich direkt hingebracht.|Правильно! Абсолютний шлях привів тебе прямо туди.|Doğru! Mutlak yol seni doğrudan oraya götürdü."; exit 0
fi
echo "Noch nicht. Lies die erste Zeile von tour.txt genau ab.|Ще ні. Уважно прочитай перший рядок tour.txt.|Henüz değil. tour.txt dosyasının ilk satırını dikkatle oku."; exit 1
