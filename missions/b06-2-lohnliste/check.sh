f=/home/azubi/buero/loehne.csv
if [ ! -f "$f" ]; then
  echo "Die Datei loehne.csv ist verschwunden! Notfalls Server zurücksetzen.|Файл loehne.csv зник! Якщо треба, скинь сервер.|loehne.csv dosyası kayboldu! Gerekirse sunucuyu sıfırla."; exit 1
fi
mode=$(stat -c %a "$f")
owner=$(stat -c %U "$f")
if [ "$owner" != "azubi" ]; then
  echo "Besitzer muss azubi bleiben (jetzt: $owner).|Власником має залишатися azubi (зараз: $owner).|Sahibi azubi kalmalı (şu an: $owner)."; exit 1
fi
if [ "$mode" = "600" ]; then
  echo "Sicher! Nur noch der Besitzer kommt an die Löhne.|Безпечно! Тепер тільки власник має доступ до зарплат.|Güvenli! Artık maaşlara sadece sahibi erişebiliyor."; exit 0
fi
if [ "${mode: -2}" != "00" ]; then
  echo "Gruppe oder Andere haben noch Rechte (jetzt: $mode).|Група або інші ще мають права (зараз: $mode).|Grup veya diğerlerinin hâlâ izni var (şu an: $mode)."; exit 1
fi
echo "Fast! Der Besitzer muss lesen UND schreiben dürfen (jetzt: $mode).|Майже! Власник має могти читати І писати (зараз: $mode).|Neredeyse! Sahibi okuyabilmeli VE yazabilmeli (şu an: $mode)."; exit 1
