r=/home/azubi/rezepte
mkdir -p $r
[ -f $r/margherita.txt ] || echo 'Margherita: Teig, Tomatensoße, 125 g Mozzarella, Basilikum' > $r/margherita.txt
chown -R azubi:azubi $r
