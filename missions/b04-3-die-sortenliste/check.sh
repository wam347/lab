f=/home/azubi/sorten.txt
src=/home/azubi/kasse/bestellungen.csv
if [ ! -f "$f" ]; then
  echo "~/sorten.txt gibt es noch nicht.|~/sorten.txt ще немає.|~/sorten.txt henüz yok."; exit 1
fi
want=$(tail -n +2 "$src" | cut -d';' -f3 | sort -u)
if grep -q ';' "$f"; then
  echo "In sorten.txt stehen noch ganze Zeilen – schneide nur die Spalte sorte aus (cut).|У sorten.txt ще цілі рядки – виріж лише стовпець sorte (cut).|sorten.txt içinde hâlâ tüm satırlar var – sadece sorte sütununu kes (cut)."; exit 1
fi
if grep -qx 'sorte' "$f"; then
  echo "Die Kopfzeile (sorte) ist noch drin.|Заголовок (sorte) ще є.|Başlık satırı (sorte) hâlâ içinde."; exit 1
fi
if [ "$(sort "$f" | uniq -d | wc -l)" -gt 0 ]; then
  echo "Es gibt noch doppelte Sorten (Tipp: uniq).|Ще є повтори сортів (порада: uniq).|Hâlâ tekrar eden çeşitler var (ipucu: uniq)."; exit 1
fi
if [ "$(cat "$f")" != "$(sort "$f")" ]; then
  echo "Die Liste ist noch nicht alphabetisch sortiert.|Список ще не відсортовано за алфавітом.|Liste henüz alfabetik sıralı değil."; exit 1
fi
if [ "$(cat "$f")" != "$want" ]; then
  echo "Fast – es fehlen Sorten oder es sind fremde Zeilen drin.|Майже – бракує сортів або є зайві рядки.|Neredeyse – eksik çeşitler var veya yabancı satırlar var."; exit 1
fi
echo "Challenge geschafft! Mario druckt die neue Speisekarte.|Челендж виконано! Маріо друкує нове меню.|Görev tamam! Mario yeni menüyü basıyor."
