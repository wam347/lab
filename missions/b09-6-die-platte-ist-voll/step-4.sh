a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in swap*) echo "Richtig! Wird viel geswappt, ist der RAM zu klein oder ein Programm frisst zu viel.|Правильно! Якщо багато свопу, RAM замало або програма з’їдає забагато.|Doğru! Çok swap yapılıyorsa RAM küçük ya da bir program çok tüketiyor."; exit 0;; esac
echo "Bei free -h gibt es zwei Zeilen: Mem und …?|У free -h є два рядки: Mem і …?|free -h içinde iki satır var: Mem ve …?"; exit 1
