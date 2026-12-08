run() { runuser -u azubi -- env HOME=/home/azubi USER=azubi LANG=C.UTF-8 PATH=/usr/local/bin:/usr/bin:/bin timeout 5 bash -c "cd /home/azubi && $1" </dev/null 2>&1; }

f=/home/azubi/lager.sh
[ -f $f ] || { echo "Es gibt noch keine Datei lager.sh in deinem Home-Ordner.|У твоїй домашній папці ще немає файлу lager.sh.|Ev klasöründe henüz lager.sh dosyası yok."; exit 1; }
[ -x $f ] || { echo "lager.sh ist noch nicht ausführbar.|lager.sh ще не виконуваний.|lager.sh henüz çalıştırılabilir değil."; exit 1; }
out=$(run './lager.sh hefe')
echo "$out" | grep -qi 'hefe ist da' && ! echo "$out" | grep -qi nachbestellen || { echo "Test mit hefe (ist im Lager): erwartet „hefe ist da“.|Тест з hefe (є на складі): очікується «hefe ist da».|hefe ile test (depoda var): beklenen „hefe ist da“."; exit 1; }
out=$(run './lager.sh salami')
echo "$out" | grep -qi 'salami nachbestellen' || { echo "hefe klappt. Test mit salami (fehlt): erwartet „salami nachbestellen!“.|hefe працює. Тест з salami (немає): очікується «salami nachbestellen!».|hefe çalışıyor. salami ile test (eksik): beklenen „salami nachbestellen!“."; exit 1; }
echo "Dein Skript entscheidet selbst – das Lager ist im Griff!|Твій скрипт сам ухвалює рішення – склад під контролем!|Betiğin kendi karar veriyor – depo kontrol altında!"; exit 0
