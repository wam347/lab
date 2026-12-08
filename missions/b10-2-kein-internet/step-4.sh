w=$(getent hosts ofen | awk '{print $1}')
[ "$w" = 127.0.0.20 ] && { echo "ofen ist eingetragen – jetzt reicht ping ofen statt der Zahlenkolonne.|ofen додано – тепер вистачить ping ofen замість цифр.|ofen eklendi – artık sayılar yerine ping ofen yeterli."; exit 0; }
[ -n "$w" ] && { echo "ofen zeigt auf $w – richtig ist 127.0.0.20.|ofen вказує на $w – правильно 127.0.0.20.|ofen $w adresini gösteriyor – doğrusu 127.0.0.20."; exit 1; }
echo "Den Namen ofen kenne ich noch nicht. Format in /etc/hosts: 127.0.0.20 ofen|Ім’я ofen ще невідоме. Формат у /etc/hosts: 127.0.0.20 ofen|ofen adını henüz tanımıyorum. /etc/hosts biçimi: 127.0.0.20 ofen"; exit 1
