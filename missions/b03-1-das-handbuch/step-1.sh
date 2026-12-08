a=$(echo "$LAB_ANSWER" | tr -d ' ')
case "$a" in -h|h|--human-readable) echo "Richtig: -h steht für human-readable.|Правильно: -h означає human-readable.|Doğru: -h, human-readable demek."; exit 0;; esac
echo "Noch nicht. Suche in ls --help nach dem Wort human.|Ще ні. Шукай у ls --help слово human.|Henüz değil. ls --help içinde human kelimesini ara."; exit 1
