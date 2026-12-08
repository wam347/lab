w=$(grep fehlgeschlagen /var/log/pizza/server.log | awk '{print $NF}' | sort | uniq -c | sort -n | tail -n1 | awk '{print $2}')
a=$(echo "$LAB_ANSWER" | tr -d ' ')
[ "$a" = "$w" ] && { echo "Erwischt! Diese Adresse probiert immer wieder, sich als admin anzumelden – ein Angriff.|Спіймано! Ця адреса знову й знову намагається увійти як admin – це атака.|Yakalandı! Bu adres tekrar tekrar admin olarak girmeye çalışıyor – bu bir saldırı."; exit 0; }
echo "Tipp: Nur die IP am Zeilenende ausschneiden, dann sort, uniq -c, sort -n.|Порада: виріж лише IP в кінці рядка, потім sort, uniq -c, sort -n.|İpucu: Satır sonundaki IP’yi al, sonra sort, uniq -c, sort -n."; exit 1
