f=/home/azubi/abschluss.sh
if [ ! -x "$f" ]; then
  echo "abschluss.sh ist noch nicht ausführbar – schau mit ls -l nach dem x.|abschluss.sh ще не виконуваний – перевір x через ls -l.|abschluss.sh henüz çalıştırılabilir değil – ls -l ile x'e bak."; exit 1
fi
if [ ! -f /home/azubi/kassenabschluss.txt ]; then
  echo "Ausführbar ist es jetzt – starte es mit ./abschluss.sh|Тепер він виконуваний – запусти через ./abschluss.sh|Artık çalıştırılabilir – ./abschluss.sh ile başlat"; exit 1
fi
echo "Kasse abgeschlossen! Ohne x läuft kein Programm.|Касу закрито! Без x жодна програма не працює.|Kasa kapandı! x olmadan hiçbir program çalışmaz."
