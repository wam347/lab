set -e
c=/home/azubi/chaos
mkdir -p $c
echo "Tisch 3: 1x Salami" > $c/bestellung1.txt
echo "Lieferung Marktplatz 3: 2x Margherita" > $c/bestellung2.txt
printf 'Pizza Margherita\nTeig, Tomaten, Mozzarella, Basilikum\n' > $c/margherita.txt
printf 'Pizza Salami\nTeig, Tomaten, Mozzarella, Salami\n' > $c/salami.txt
echo "test" > $c/test.tmp
echo "alt" > $c/alt.tmp
chown -R azubi:azubi $c
