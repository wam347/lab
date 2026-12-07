# Prüft Ordner, Datei und Inhalt. Letzte Ausgabezeile = Rückmeldung "Deutsch|Ukrainisch"
f=/home/azubi/kunden/mueller.txt
if [ ! -d /home/azubi/kunden ]; then
  echo "Der Ordner kunden fehlt noch in /home/azubi.|Папки kunden ще немає в /home/azubi."; exit 1
fi
if [ ! -f "$f" ]; then
  echo "Ordner gefunden – aber die Datei mueller.txt fehlt.|Папку знайдено, але файлу mueller.txt немає."; exit 1
fi
if ! grep -qi "auftrag angenommen" "$f"; then
  echo "Datei gefunden – aber der Text stimmt noch nicht.|Файл знайдено, але текст ще неправильний."; exit 1
fi
echo "Super! Die Notiz für Herrn Müller ist angelegt.|Чудово! Нотатку для пана Мюллера створено."
