w=$(ip -4 -o addr show eth0 | awk '{print $4}' | cut -d/ -f1)
a=$(echo "$LAB_ANSWER" | tr -d ' ' | cut -d/ -f1)
[ -n "$w" ] && [ "$a" = "$w" ] && { echo "Richtig! Unter dieser Adresse ist der Server im Firmennetz erreichbar.|Правильно! За цією адресою сервер доступний у мережі фірми.|Doğru! Sunucuya şirket ağında bu adresten ulaşılır."; exit 0; }
echo "Bei eth0 hinter inet steht die Adresse – ohne /24 reicht.|В eth0 після inet стоїть адреса – без /24 достатньо.|eth0 altında inet’ten sonra adres var – /24 olmadan yeterli."; exit 1
