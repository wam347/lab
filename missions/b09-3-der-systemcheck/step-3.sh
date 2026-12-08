a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
w=$(df -P / | awk 'NR==2{gsub(/%/,"",$5); print $5}')
if [ -n "$a" ] && [ $((a - w)) -ge -3 ] && [ $((a - w)) -le 3 ]; then echo "Richtig! Ab etwa 90 % sollte ein Admin aufräumen.|Правильно! Приблизно від 90 % адміністратору варто прибрати.|Doğru! Yaklaşık %90’dan sonra yönetici temizlik yapmalı."; exit 0; fi
echo "Schau bei df -h / in die Spalte Use%.|Подивись у df -h / стовпець Use%.|df -h / içinde Use% sütununa bak."; exit 1
