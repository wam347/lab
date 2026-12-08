w=$(awk '/^nameserver/{print $2; exit}' /etc/resolv.conf)
a=$(echo "$LAB_ANSWER" | tr -d ' ' | cut -d'#' -f1)
[ "$a" = "$w" ] && { echo "Genau – das ist der DNS-Server aus /etc/resolv.conf.|Саме так – це DNS-сервер з /etc/resolv.conf.|Aynen – bu /etc/resolv.conf içindeki DNS sunucusu."; exit 0; }
echo "Ganz unten steht ;; SERVER: … – nimm die IP vor dem #.|У самому низу стоїть ;; SERVER: … – візьми IP перед #.|En altta ;; SERVER: … yazıyor – # işaretinden önceki IP’yi al."; exit 1
