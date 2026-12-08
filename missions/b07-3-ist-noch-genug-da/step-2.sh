a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -cd '0-9')
if [ "$a" = 0 ]; then echo "Genau: 0 bedeutet Erfolg. Genau das prüft if.|Саме так: 0 означає успіх. Саме це перевіряє if.|Aynen: 0 başarı demek. if tam olarak bunu kontrol eder."; exit 0; fi
echo "ls ~/lager hat geklappt – welche Zahl zeigt echo $? jetzt?|ls ~/lager спрацював – яке число тепер показує echo $??|ls ~/lager çalıştı – echo $? şimdi hangi sayıyı gösteriyor?"; exit 1
