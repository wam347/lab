want=$(grep -o 'verkauft: [0-9]*' /var/log/pizza/kasse.log | grep -o '[0-9]*')
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
if [ "$a" = "$want" ]; then
  echo "Stimmt! Mit einem absoluten Pfad kannst du Dateien lesen, ohne hinzugehen.|Вірно! Абсолютним шляхом можна читати файли, не переходячи до них.|Doğru! Mutlak yolla dosyalara gitmeden okuyabilirsin."; exit 0
fi
echo "Das stimmt noch nicht. Lies die letzte Zeile von kasse.log.|Ще неправильно. Прочитай останній рядок kasse.log.|Henüz doğru değil. kasse.log dosyasının son satırını oku."; exit 1
