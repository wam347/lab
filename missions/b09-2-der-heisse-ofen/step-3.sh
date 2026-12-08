n=$(echo "$LAB_ANSWER" | tr ',' '.' | grep -o '[0-9][0-9.]*' | head -n1)
n=${n%%.*}
if [ -n "$n" ] && [ "$n" -ge 15 ] && [ "$n" -le 110 ]; then echo "Genau – der Ofen nimmt sich so viel Rechenzeit, wie er bekommen kann. Dein Server darf höchstens einen halben Prozessorkern nutzen.|Саме так – піч бере стільки процесорного часу, скільки може. Твій сервер може використовувати щонайбільше половину ядра.|Aynen – fırın alabildiği kadar işlemci zamanı alıyor. Sunucun en fazla yarım çekirdek kullanabilir."; exit 0; fi
echo "Schau in top in die Spalte %CPU in der Zeile von ofen.sh (oder bash).|Подивись у top у стовпець %CPU в рядку ofen.sh (або bash).|top içinde ofen.sh (veya bash) satırındaki %CPU sütununa bak."; exit 1
