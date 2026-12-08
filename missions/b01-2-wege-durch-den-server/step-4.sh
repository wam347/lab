if [ -f /home/azubi/touren/heute.txt ]; then
  echo "Super – mit ~ findest du immer nach Hause!|Чудово – з ~ ти завжди знайдеш дорогу додому!|Harika – ~ ile her zaman eve dönersin!"; exit 0
fi
if [ -d /home/azubi/touren ]; then
  echo "Ordner da – jetzt fehlt noch die Datei heute.txt darin.|Папка є – тепер бракує файлу heute.txt у ній.|Klasör var – şimdi içinde heute.txt dosyası eksik."; exit 1
fi
echo "Den Ordner ~/touren gibt es noch nicht.|Папки ~/touren ще немає.|~/touren klasörü henüz yok."; exit 1
