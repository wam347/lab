a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
a=${a%.}
[ "$a" = mail.marios.pizza ] && { echo "Richtig! An diesen Server gehen alle E-Mails für @marios.pizza.|Правильно! На цей сервер ідуть усі листи для @marios.pizza.|Doğru! @marios.pizza için tüm e-postalar bu sunucuya gider."; exit 0; }
echo "In der ANSWER SECTION steht hinter MX eine Zahl (Priorität) und dann der Name.|В ANSWER SECTION після MX стоїть число (пріоритет), а потім ім’я.|ANSWER SECTION’da MX’ten sonra bir sayı (öncelik), sonra ad gelir."; exit 1
