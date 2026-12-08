f=/home/azubi/bestellungen/tisch7.txt
if [ ! -d /home/azubi/bestellungen ]; then
  echo "Der Ordner bestellungen fehlt noch.|Папки bestellungen ще немає.|bestellungen klasörü henüz yok."; exit 1
fi
if [ ! -f "$f" ]; then
  if ls /home/azubi/bestellungen | grep -qi tisch; then
    echo "Fast! Prüfe den Dateinamen genau: tisch7.txt|Майже! Перевір назву файлу: tisch7.txt|Neredeyse! Dosya adını kontrol et: tisch7.txt"; exit 1
  fi
  echo "Ordner da – aber die Datei tisch7.txt fehlt.|Папка є, але файлу tisch7.txt немає.|Klasör var – ama tisch7.txt dosyası yok."; exit 1
fi
if ! grep -qi "2x margherita" "$f"; then
  echo "Datei gefunden – aber der Text stimmt noch nicht.|Файл знайдено, але текст ще неправильний.|Dosya bulundu – ama metin henüz doğru değil."; exit 1
fi
echo "Perfetto! Die Küche sieht die Bestellung.|Perfetto! Кухня бачить замовлення.|Perfetto! Mutfak siparişi görüyor."
