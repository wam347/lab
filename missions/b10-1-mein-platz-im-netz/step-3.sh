w=$(ip r | awk '/^default/{print $3}')
a=$(echo "$LAB_ANSWER" | tr -d ' ')
[ -n "$w" ] && [ "$a" = "$w" ] && { echo "Richtig! Alles, was nicht im eigenen Netz ist, geht über das Gateway.|Правильно! Усе, що не в своїй мережі, іде через шлюз.|Doğru! Kendi ağında olmayan her şey ağ geçidinden geçer."; exit 0; }
echo "Schau bei ip r in die Zeile default via …|Подивись в ip r рядок default via …|ip r içinde default via … satırına bak"; exit 1
