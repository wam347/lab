a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
pgrep -u azubi -f drucker.sh >/dev/null || { echo "Der Drucker läuft gerade gar nicht – starte ihn neu und versuche erst kill ohne -9.|Принтер зараз взагалі не працює – запусти знову і спробуй спочатку kill без -9.|Yazıcı şu an hiç çalışmıyor – yeniden başlat ve önce -9 olmadan kill dene."; exit 1; }
case "$a" in ja|j|yes|y|так|evet|e) echo "Genau – das Programm ignoriert die höfliche Bitte.|Саме так – програма ігнорує ввічливе прохання.|Aynen – program kibar ricayı görmezden geliyor."; exit 0;; esac
echo "Schau nach dem kill noch einmal mit ps aux nach – ist er noch in der Liste?|Після kill ще раз перевір через ps aux – він ще в списку?|kill sonrası ps aux ile tekrar bak – hâlâ listede mi?"; exit 1
