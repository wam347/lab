a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *denied*|*berechtigung*|*verweigert*|*permission*) echo "Richtig – Logs sind geschützt. Mit sudo kommst du dran.|Правильно – журнали захищені. З sudo ти до них доберешся.|Doğru – kayıtlar korunuyor. sudo ile erişebilirsin."; exit 0;; esac
echo "Lies die Fehlermeldung von cat genau.|Уважно прочитай повідомлення cat про помилку.|cat hata mesajını dikkatle oku."; exit 1
