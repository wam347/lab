set -e
n=${LAB_SECRET##*-}
streets=(Bahnhofstraße Hauptstraße Kalchstraße Lindauer\ Straße Augsburger\ Straße Benninger\ Straße Kemptener\ Straße Buxacher\ Straße)
s=${streets[$(( n % ${#streets[@]} ))]}
mkdir -p /home/azubi/lieferungen/heute /home/azubi/rezepte
cat > /home/azubi/lieferungen/heute/tour.txt <<TXT
$s $(( n % 40 + 1 ))
Marktplatz 3
Am Bach 12
TXT
chown -R azubi:azubi /home/azubi/lieferungen
mkdir -p /var/log/pizza
cat > /var/log/pizza/kasse.log <<TXT
Kasse geöffnet 11:00
Bestellung Tisch 4: 2 Pizzen
Bestellung Lieferung: 3 Pizzen
Heute verkauft: $(( 20 + n % 60 )) Pizzen
TXT
chmod 755 /var/log/pizza
chmod 644 /var/log/pizza/kasse.log
