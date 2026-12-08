a=$(echo "$LAB_ANSWER" | tr -d ' "' | tr 'A-Z' 'a-z')
case "$a" in *gzip*|*zip*|*kompr*|*compr*|*стис*|*sıkış*|*sikis*|*packen*) echo "Richtig: z = gzip, das Archiv wird kleiner.|Правильно: z = gzip, архів стає меншим.|Doğru: z = gzip, arşiv küçülür."; exit 0;; esac
echo "Schau auf die Lernkarte: Welches Programm macht das Archiv kleiner?|Подивись на картку: яка програма робить архів меншим?|Öğrenme kartına bak: Arşivi hangi program küçültüyor?"; exit 1
