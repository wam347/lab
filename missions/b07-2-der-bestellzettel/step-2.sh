run() { runuser -u azubi -- env HOME=/home/azubi USER=azubi LANG=C.UTF-8 PATH=/usr/local/bin:/usr/bin:/bin timeout 5 bash -c "cd /home/azubi && $1" </dev/null 2>&1; }

f=/home/azubi/bestellung.sh
[ -f $f ] || { echo "Es gibt noch keine Datei bestellung.sh in deinem Home-Ordner.|У твоїй домашній папці ще немає файлу bestellung.sh.|Ev klasöründe henüz bestellung.sh dosyası yok."; exit 1; }
[ -x $f ] || { echo "bestellung.sh ist noch nicht ausführbar.|bestellung.sh ще не виконуваний.|bestellung.sh henüz çalıştırılabilir değil."; exit 1; }
out=$(run './bestellung.sh Tonno 3')
echo "$out" | grep -q 'Bestellung: 3x Tonno' || { echo "Test ./bestellung.sh Tonno 3 ergab: $(echo "$out" | head -n1 | tr -d "|") – erwartet: Bestellung: 3x Tonno|Тест ./bestellung.sh Tonno 3 дав: $(echo "$out" | head -n1 | tr -d "|") – очікується: Bestellung: 3x Tonno|./bestellung.sh Tonno 3 testi: $(echo "$out" | head -n1 | tr -d "|") – beklenen: Bestellung: 3x Tonno"; exit 1; }
out=$(run './bestellung.sh Hawaii 1')
echo "$out" | grep -q 'Bestellung: 1x Hawaii' || { echo "Mit Tonno klappt es, mit Hawaii 1 nicht. Steht etwas fest im Skript?|З Tonno працює, з Hawaii 1 – ні. Чи щось жорстко записано в скрипті?|Tonno ile çalışıyor, Hawaii 1 ile çalışmıyor. Betikte sabit bir şey mi var?"; exit 1; }
echo "Der Bestellzettel funktioniert mit jeder Pizza!|Бланк замовлення працює з будь-якою піцою!|Sipariş fişi her pizzayla çalışıyor!"; exit 0
