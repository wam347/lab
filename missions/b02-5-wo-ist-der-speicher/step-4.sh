a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z' | sed 's:/*$::')
case "$a" in /media|/media/*|/mnt|/run/media*) echo "Richtig! Der Stick hängt dann als Ordner im Baum – zum Beispiel /media/usb.|Правильно! Тоді флешка висить у дереві як папка – напр. /media/usb.|Doğru! Bellek ağaçta bir klasör olarak görünür – örn. /media/usb."; exit 0;; esac
echo "Schau auf die Lernkarte: zwei Ordner kommen infrage.|Подивись на картку: підходять дві папки.|Öğrenme kartına bak: iki klasör olabilir."; exit 1
