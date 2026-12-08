n=$(echo "$LAB_ANSWER" | tr ',' '.' | grep -o '[0-9][0-9.]*' | head -n1)
u=$(echo "$LAB_ANSWER" | tr 'a-z' 'A-Z' | tr -cd 'KMGT' | cut -c1)
kb=$(df -k / | awk 'NR==2{print $4}')
case "$u" in K) f=1;; M) f=1024;; T) f=1073741824;; *) f=1048576;; esac
if [ -n "$n" ] && awk -v v="$n" -v f="$f" -v k="$kb" 'BEGIN{x=v*f; exit !(x > k*0.85 && x < k*1.15)}'; then echo "Stimmt! Wird es unter 10 % frei, sollte ein Admin aufräumen.|Вірно! Якщо вільно менше 10 %, адміну варто прибрати.|Doğru! %10’un altına düşerse yönetici temizlik yapmalı."; exit 0; fi
echo "Schau bei df -h / in die Spalte Avail (verfügbar).|Подивись у df -h / стовпець Avail (доступно).|df -h / içinde Avail (kullanılabilir) sütununa bak."; exit 1
