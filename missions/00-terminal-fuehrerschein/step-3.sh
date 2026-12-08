want=$(grep -o '[0-9]* g Mozzarella' /home/azubi/rezepte/margherita.txt 2>/dev/null | grep -o '^[0-9]*')
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
if [ -n "$want" ] && [ "$a" = "$want" ]; then
  echo "Lecker! Du kannst Dateien öffnen und lesen.|Смачно! Ти вмієш відкривати й читати файли.|Afiyet olsun! Dosyaları açıp okuyabiliyorsun."; exit 0
fi
echo "Das stimmt noch nicht. Öffne die Datei mit cat margherita.txt und lies genau.|Ще неправильно. Відкрий файл cat margherita.txt і уважно прочитай.|Henüz doğru değil. Dosyayı cat margherita.txt ile aç ve dikkatle oku."; exit 1
