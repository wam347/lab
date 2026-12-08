a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::' | sed 's:^/var/log/::')
w=$(du -s /var/log/* 2>/dev/null | sort -n | tail -n1 | awk '{print $2}' | sed 's:^/var/log/::')
[ "$a" = "$w" ] && { echo "Richtig! Dort steckt der Platzfresser.|Правильно! Там і сидить пожирач місця.|Doğru! Yer yiyici orada."; exit 0; }
echo "Der größte Eintrag steht bei sort -h ganz unten.|Найбільший запис при sort -h – у самому низу.|sort -h ile en büyük girdi en altta."; exit 1
