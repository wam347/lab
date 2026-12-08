a=$(echo "$LAB_ANSWER" | tr -d ' ' | tr 'A-Z' 'a-z')
a=$(echo "$a" | tr -cd '0-9')
if [ "$a" = 755 ]; then echo "Richtig: rwx r-x r-x = 7 5 5.|Правильно: rwx r-x r-x = 7 5 5.|Doğru: rwx r-x r-x = 7 5 5."; exit 0; fi
echo "Rechne je drei Zeichen: r=4, w=2, x=1.|Рахуй по три символи: r=4, w=2, x=1.|Üçer karakter hesapla: r=4, w=2, x=1."; exit 1
