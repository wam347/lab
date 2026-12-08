a=$(echo "$LAB_ANSWER" | tr -d ' ')
case "$a" in -t|t) echo "Genau – ls -t sortiert nach Zeit.|Саме так – ls -t сортує за часом.|Aynen – ls -t zamana göre sıralar."; exit 0;; esac
echo "Nicht ganz. Suche in man ls mit /time und lies genau.|Не зовсім. Шукай у man ls через /time і читай уважно.|Tam değil. man ls içinde /time ile ara ve dikkatle oku."; exit 1
