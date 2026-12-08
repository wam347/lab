[ -f /home/azubi/protokoll.txt.gz ] || { echo "Es gibt noch keine protokoll.txt.gz.|Ще немає protokoll.txt.gz.|Henüz protokoll.txt.gz yok."; exit 1; }
[ -f /home/azubi/protokoll.txt ] && { echo "protokoll.txt.gz ist da, aber protokoll.txt auch noch. Nutze gzip statt eine Kopie zu machen.|protokoll.txt.gz є, але protokoll.txt теж ще є. Використай gzip замість копіювання.|protokoll.txt.gz var ama protokoll.txt de hâlâ var. Kopyalamak yerine gzip kullan."; exit 1; }
k=$(( $(stat -c %s /home/azubi/protokoll.txt.gz) / 1024 ))
echo "Komprimiert! Von rund 350 KB auf $k KB.|Стиснено! Приблизно з 350 КБ до $k КБ.|Sıkıştırıldı! Yaklaşık 350 KB'tan $k KB'a."; exit 0
