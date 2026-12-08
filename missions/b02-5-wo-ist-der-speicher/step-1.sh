w=$(lsblk -dbn -o NAME,TYPE,SIZE 2>/dev/null | awk '$2=="disk"' | sort -k3 -n | tail -n1 | awk '{print $1}')
a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:^/dev/::')
[ -z "$w" ] && { echo "lsblk zeigt hier keine Festplatten – das ist bei manchen Servern so. Gut, dass du nachgeschaut hast!|lsblk тут не показує дисків – на деяких серверах так буває. Добре, що ти перевірив!|lsblk burada disk göstermiyor – bazı sunucularda böyle. Kontrol etmen iyi oldu!"; exit 0; }
[ "$a" = "$w" ] && { echo "Richtig! Das ist die Festplatte des echten Rechners im Lab. Unter Linux heißt sie /dev/$w.|Правильно! Це диск справжнього комп’ютера в лабораторії. У Linux він називається /dev/$w.|Doğru! Bu, laboratuvardaki gerçek bilgisayarın diski. Linux’ta adı /dev/$w."; exit 0; }
echo "Vergleiche in der Spalte SIZE nur die Zeilen mit TYPE disk.|Порівняй у стовпці SIZE лише рядки з TYPE disk.|SIZE sütununda sadece TYPE disk satırlarını karşılaştır."; exit 1
