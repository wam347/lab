a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
[ "$a" = 0 ] && { echo "0 % Verlust – der Server selbst und sein Netzwerk-Programm funktionieren.|0 % втрат – сам сервер і його мережеве ПЗ працюють.|%0 kayıp – sunucunun kendisi ve ağ yazılımı çalışıyor."; exit 0; }
echo "Schau in die vorletzte Zeile der Ausgabe: … % packet loss|Подивись у передостанній рядок виводу: … % packet loss|Çıktının sondan ikinci satırına bak: … % packet loss"; exit 1
