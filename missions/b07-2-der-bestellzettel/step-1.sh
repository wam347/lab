a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -d "'")
if [ "$a" = '$pizza' ]; then echo "Richtig! Einfache Anführungszeichen schützen alles – die Variable wird nicht ersetzt.|Правильно! Одинарні лапки захищають усе – змінна не замінюється.|Doğru! Tek tırnak her şeyi korur – değişken değiştirilmez."; exit 0; fi
echo "Schau genau: Bei einfachen Anführungszeichen erscheint nicht Funghi.|Подивись уважно: з одинарними лапками не з’являється Funghi.|Dikkatli bak: Tek tırnakla Funghi görünmüyor."; exit 1
