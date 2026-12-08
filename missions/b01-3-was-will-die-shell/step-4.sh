a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in b|b\)*|*nosuch*) echo "Genau! Jetzt kannst du jede dieser Meldungen selbst deuten.|Саме так! Тепер ти можеш сам розуміти кожне з цих повідомлень.|Aynen! Artık bu mesajların her birini kendin yorumlayabilirsin."; exit 0;; esac
echo "Bei welcher Meldung findet Linux die Datei oder den Ordner nicht?|При якому повідомленні Linux не знаходить файл або папку?|Hangi mesajda Linux dosyayı veya klasörü bulamıyor?"; exit 1
