a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::')
[ "$a" = /etc/nginx ] && { echo "Richtig! Jeder Dienst hat seinen Unterordner in /etc.|Правильно! Кожна служба має свою підпапку в /etc.|Doğru! Her servisin /etc içinde kendi alt klasörü var."; exit 0; }
echo "Gesucht ist der ganze Pfad, er beginnt mit /etc/|Потрібен повний шлях, він починається з /etc/|Tam yol isteniyor, /etc/ ile başlıyor"; exit 1
