if [ -d /home/azubi/bestellungen ]; then
  echo "Führerschein bestanden! Jetzt kannst du Marios Aufträge erledigen.|Посвідчення отримано! Тепер ти можеш виконувати завдання Маріо.|Ehliyeti aldın! Artık Mario'nun görevlerini yapabilirsin."; exit 0
fi
if [ -d /home/azubi/rezepte/bestellungen ]; then
  echo "Der Ordner liegt in rezepte. Geh erst mit cd .. zurück, dann mkdir bestellungen.|Папка лежить у rezepte. Спочатку cd .., потім mkdir bestellungen.|Klasör rezepte içinde. Önce cd .. ile geri dön, sonra mkdir bestellungen."; exit 1
fi
echo "Den Ordner bestellungen gibt es in /home/azubi noch nicht.|Папки bestellungen у /home/azubi ще немає.|bestellungen klasörü /home/azubi içinde henüz yok."; exit 1
