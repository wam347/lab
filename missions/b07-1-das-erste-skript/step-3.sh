a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *notfound*|*nichtgefunden*|*befehl*|*command*) echo "Genau: Ohne ./ sucht Linux nur in den Programm-Ordnern (PATH) – nicht im aktuellen Ordner.|Саме так: без ./ Linux шукає лише в папках програм (PATH), а не в поточній папці.|Aynen: ./ olmadan Linux sadece program klasörlerinde (PATH) arar – bulunduğun klasörde değil."; exit 0;; esac
echo "Lies die Meldung genau – kommt dort command not found?|Прочитай повідомлення уважно – чи є там command not found?|Mesajı dikkatle oku – command not found yazıyor mu?"; exit 1
