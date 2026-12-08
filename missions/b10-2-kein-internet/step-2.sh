a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
[ "$a" = 100 ] && { echo "100 % Verlust – vom Gateway kommt keine einzige Antwort.|100 % втрат – від шлюзу не приходить жодної відповіді.|%100 kayıp – ağ geçidinden tek bir cevap gelmiyor."; exit 0; }
echo "Warte, bis ping fertig ist, und lies dann … % packet loss.|Зачекай, поки ping закінчиться, і прочитай … % packet loss.|ping bitene kadar bekle, sonra … % packet loss oku."; exit 1
