f=/home/azubi/personal/gehaelter.csv
if [ ! -f "$f" ]; then
  echo "Die Datei gehaelter.csv ist verschwunden! Notfalls Server zurücksetzen.|Файл gehaelter.csv зник! Якщо треба, скинь сервер."; exit 1
fi
mode=$(stat -c %a "$f")
owner=$(stat -c %U "$f")
if [ "$owner" != "azubi" ]; then
  echo "Besitzer muss azubi bleiben (jetzt: $owner).|Власником має залишатися azubi (зараз: $owner)."; exit 1
fi
if [ "$mode" = "600" ]; then
  echo "Sicher! Jetzt kommt nur noch der Besitzer an die Gehälter.|Безпечно! Тепер тільки власник має доступ до зарплат."; exit 0
fi
if [ "${mode: -2}" != "00" ]; then
  echo "Gruppe oder Andere haben noch Rechte (jetzt: $mode).|Група або інші ще мають права (зараз: $mode)."; exit 1
fi
echo "Fast! Der Besitzer muss lesen UND schreiben dürfen (jetzt: $mode).|Майже! Власник має могти читати І писати (зараз: $mode)."; exit 1
