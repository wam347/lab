a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
for w in $(nproc) $(nproc --all) $(lscpu | awk -F: '/^CPU\(s\)/{gsub(/ /,"",$2); print $2}'); do [ "$a" = "$w" ] && { echo "Richtig! Jeder Kern kann gleichzeitig einen Prozess bearbeiten.|Правильно! Кожне ядро може одночасно обробляти один процес.|Doğru! Her çekirdek aynı anda bir süreç işleyebilir."; exit 0; }; done
echo "Schau bei lscpu in die Zeile CPU(s) – oder tippe nproc.|Подивись у lscpu рядок CPU(s) – або введи nproc.|lscpu içinde CPU(s) satırına bak – veya nproc yaz."; exit 1
