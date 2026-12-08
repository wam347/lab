a=$(echo "$LAB_ANSWER" | tr -d ' ' | sed 's:/*$::')
[ "$a" = /boot ] && { echo "Richtig! Wer /boot löscht, startet den Rechner nie wieder.|Правильно! Хто видалить /boot, більше не запустить комп’ютер.|Doğru! /boot silen, bilgisayarı bir daha başlatamaz."; exit 0; }
echo "Der Ordner heißt wie der englische Start eines Rechners.|Папка називається як англійський «старт» комп’ютера.|Klasör, bilgisayarın başlatılmasının İngilizcesiyle aynı adı taşıyor."; exit 1
