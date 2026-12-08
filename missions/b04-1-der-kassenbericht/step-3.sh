want=$(wc -l < /home/azubi/kasse/bestellungen.csv)
a=$(echo "$LAB_ANSWER" | tr -cd '0-9')
if [ "$a" = "$want" ]; then echo "Genau! Achtung: Die Kopfzeile zählt mit – es gibt also eine Bestellung weniger als Zeilen.|Саме так! Увага: заголовок теж рахується – отже, замовлень на одне менше, ніж рядків.|Aynen! Dikkat: Başlık satırı da sayılır – yani sipariş sayısı satır sayısından bir eksik."; exit 0; fi
echo "Das stimmt noch nicht. wc -l kasse/bestellungen.csv|Ще неправильно. wc -l kasse/bestellungen.csv|Henüz doğru değil. wc -l kasse/bestellungen.csv"; exit 1
