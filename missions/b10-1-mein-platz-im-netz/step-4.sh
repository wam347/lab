w=$(awk '/^nameserver/{print $2; exit}' /etc/resolv.conf)
a=$(echo "$LAB_ANSWER" | tr -d ' ')
[ -n "$w" ] && [ "$a" = "$w" ] && { echo "Stimmt! Dieser kleine DNS-Server läuft direkt auf deinem Server.|Вірно! Цей маленький DNS-сервер працює прямо на твоєму сервері.|Doğru! Bu küçük DNS sunucusu doğrudan senin sunucunda çalışıyor."; exit 0; }
echo "Die Adresse steht hinter nameserver.|Адреса стоїть після nameserver.|Adres nameserver’dan sonra yazıyor."; exit 1
