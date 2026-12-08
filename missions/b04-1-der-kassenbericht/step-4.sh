want=$(grep -c Salami /home/azubi/kasse/bestellungen.csv)
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
if [ "$a" = "$want" ]; then echo "Richtig! grep filtert, wc zählt.|Правильно! grep фільтрує, wc рахує.|Doğru! grep süzer, wc sayar."; exit 0; fi
echo "Noch nicht. grep Salami kasse/bestellungen.csv | wc -l|Ще ні. grep Salami kasse/bestellungen.csv | wc -l|Henüz değil. grep Salami kasse/bestellungen.csv | wc -l"; exit 1
