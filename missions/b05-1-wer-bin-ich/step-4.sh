a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
case "$a" in *denied*|*berechtigung*|*verweigert*|*permission*) echo "Richtig – Passwörter sind geschützt, nur root darf /etc/shadow lesen.|Правильно – паролі захищені, лише root може читати /etc/shadow.|Doğru – şifreler korunuyor, /etc/shadow dosyasını sadece root okuyabilir."; exit 0;; esac
echo "Lies die Fehlermeldung von cat /etc/shadow genau.|Уважно прочитай повідомлення про помилку cat /etc/shadow.|cat /etc/shadow hata mesajını dikkatle oku."; exit 1
