set -e
n=${LAB_SECRET##*-}
RANDOM=$n
sorten=(Margherita Salami Funghi Tonno Hawaii Diavolo Vegetaria Calzone)
preise=(8.50 9.50 9.00 10.00 10.50 10.50 9.50 11.00)
arten=(Tisch Abholung Lieferung)
fav=$(( n % 8 ))
mkdir -p /home/azubi/kasse
f=/home/azubi/kasse/bestellungen.csv
echo "datum;uhrzeit;sorte;preis;art" > $f
for i in $(seq 0 67); do
  if [ $(( i % 4 )) -eq 0 ]; then s=$fav; else s=$(( RANDOM % 8 )); fi
  h=$(( 11 + i * 10 / 68 )); m=$(( RANDOM % 60 ))
  printf '2026-12-08;%02d:%02d;%s;%s;%s\n' $h $m "${sorten[$s]}" "${preise[$s]}" "${arten[$(( RANDOM % 3 ))]}" >> $f
done
mkdir -p /home/azubi/kasse/tresor
echo "Tageseinnahmen: geheim" > /home/azubi/kasse/tresor/einnahmen.txt
chown -R azubi:azubi /home/azubi/kasse
chown -R root:root /home/azubi/kasse/tresor
chmod 700 /home/azubi/kasse/tresor
