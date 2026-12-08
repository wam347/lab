want=$(pgrep -u azubi -f 'ofen.sh' | tr '\n' ' ')
[ -n "$want" ] || { echo "Der Ofen läuft gerade nicht – starte ihn neu mit ./ofen.sh &|Піч зараз не працює – запусти знову: ./ofen.sh &|Fırın şu an çalışmıyor – ./ofen.sh & ile yeniden başlat"; exit 1; }
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
for p in $want; do [ "$a" = "$p" ] && { echo "Richtig! Mit dieser Nummer kannst du den Prozess gezielt ansprechen.|Правильно! З цим номером можна звертатися саме до цього процесу.|Doğru! Bu numarayla sürece doğrudan ulaşabilirsin."; exit 0; }; done
echo "Das ist nicht die PID von ofen.sh. Schau in die zweite Spalte von ps aux.|Це не PID ofen.sh. Подивись у другий стовпець ps aux.|Bu ofen.sh PID değil. ps aux ikinci sütununa bak."; exit 1
