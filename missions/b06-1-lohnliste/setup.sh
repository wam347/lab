set -e
mkdir -p /home/azubi/buero
cat > /home/azubi/buero/loehne.csv <<'CSV'
Name;Aufgabe;Stundenlohn
Mario;Chef;-
Rosa;Küche;15,50
Tobi;Lieferung;13,90
Elif;Kasse;14,20
CSV
chown -R azubi:azubi /home/azubi/buero
chmod 755 /home/azubi/buero
chmod 666 /home/azubi/buero/loehne.csv
