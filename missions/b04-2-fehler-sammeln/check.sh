l=/home/azubi/liste.txt; f=/home/azubi/fehler.txt
if [ ! -f "$l" ]; then
  echo "~/liste.txt gibt es noch nicht.|~/liste.txt ще немає.|~/liste.txt henüz yok."; exit 1
fi
if ! grep -q bestellungen.csv "$l"; then
  echo "In liste.txt fehlt die normale Ausgabe von ls -R ~/kasse.|У liste.txt бракує звичайного виводу ls -R ~/kasse.|liste.txt içinde ls -R ~/kasse normal çıktısı eksik."; exit 1
fi
if grep -qi "denied" "$l"; then
  echo "In liste.txt stehen noch Fehler – die gehören nach fehler.txt.|У liste.txt ще є помилки – вони мають бути в fehler.txt.|liste.txt içinde hâlâ hatalar var – onlar fehler.txt içine ait."; exit 1
fi
if [ ! -f "$f" ] || ! grep -qi "denied" "$f"; then
  echo "liste.txt passt. Jetzt fehlen die Fehlermeldungen in fehler.txt (Tipp: 2>).|liste.txt гаразд. Тепер бракує помилок у fehler.txt (порада: 2>).|liste.txt tamam. Şimdi fehler.txt içinde hata mesajları eksik (ipucu: 2>)."; exit 1
fi
echo "Sauber getrennt! Normale Ausgabe und Fehler liegen in eigenen Dateien.|Чисто розділено! Вивід і помилки у власних файлах.|Temiz ayrıldı! Normal çıktı ve hatalar ayrı dosyalarda."
