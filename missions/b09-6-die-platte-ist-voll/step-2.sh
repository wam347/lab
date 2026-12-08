a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=$(basename "$a")
case "$a" in debug.log|debug.log.gz) echo "Erwischt: 20 MB immer dieselbe Zeile – ein Sensor, der Amok läuft.|Спіймано: 20 МБ одного й того самого рядка – датчик зійшов з розуму.|Yakalandı: 20 MB hep aynı satır – çıldırmış bir sensör."; exit 0;; esac
echo "Lass dir mit sudo ls -lh /var/log/pizza die Größen anzeigen.|Покажи розміри через sudo ls -lh /var/log/pizza.|Boyutları sudo ls -lh /var/log/pizza ile göster."; exit 1
