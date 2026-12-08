n=$(echo "$LAB_ANSWER" | tr ',' '.' | grep -o '[0-9][0-9.]*' | head -n1)
u=$(echo "$LAB_ANSWER" | tr 'A-Z' 'a-z' | tr -cd 'a-z')
mib=$(free -m | awk '/^Mem/{print $2}')
[ -n "$n" ] || { echo "Gib eine Zahl mit Einheit an, z. B. 15Gi.|Введи число з одиницею, напр. 15Gi.|Birimli bir sayı yaz, örn. 15Gi."; exit 1; }
case "$u" in m*) f=1;; t*) f=1048576;; *) f=1024;; esac
val=$(awk -v n="$n" -v f="$f" 'BEGIN{print n*f}')
if awk -v v="$val" -v m="$mib" 'BEGIN{exit !(v > m*0.85 && v < m*1.15)}'; then echo "Stimmt! Das ist der ganze RAM des Rechners – dein Container darf davon aber nur einen kleinen Teil nutzen.|Вірно! Це вся RAM комп’ютера – але твій контейнер може використовувати лише невелику частину.|Doğru! Bu bilgisayarın tüm RAM’i – ama konteynerin sadece küçük bir kısmını kullanabilir."; exit 0; fi
echo "Schau bei free -h in die Zeile Mem und die Spalte total.|Подивись у free -h рядок Mem і стовпець total.|free -h içinde Mem satırına ve total sütununa bak."; exit 1
