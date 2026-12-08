a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
case "$a" in kasse.sh|buero/kasse.sh|kasse) echo "Genau – das x am Ende bei Andere heißt: ausführen für alle.|Саме так – x в кінці для інших означає: виконувати можуть усі.|Aynen – diğerleri için sondaki x: herkes çalıştırabilir."; exit 0;; esac
echo "Suche die Datei mit x in allen drei Gruppen.|Шукай файл з x у всіх трьох групах.|Üç grubun hepsinde x olan dosyayı ara."; exit 1
