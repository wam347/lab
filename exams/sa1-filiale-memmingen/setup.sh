# Startzustand der praktischen Schulaufgabe „Filiale Memmingen“ (läuft einmal als root beim Anlegen des Prüfungs-Servers)
set -e
# Lernhilfe des Labs ist in der Prüfung nicht erlaubt (man und --help schon)
rm -f /usr/local/bin/hilfe
sed -i '/hilfe/d' /etc/profile.d/lab.sh 2>/dev/null || true
cat > /etc/lab-motd <<'MOTD'

  +--------------------------------------------------+
  |   PRÜFUNG  ·  Filial-Server Memmingen            |
  +--------------------------------------------------+
   Erlaubt: man befehl  ·  befehl --help
MOTD
# Verlauf sofort mitschreiben, mit Uhrzeit – die Lehrkraft sieht ihn in der Auswertung
cat >> /home/azubi/.bashrc <<'RC'
HISTTIMEFORMAT='%H:%M:%S '
HISTSIZE=5000; HISTFILESIZE=5000
PROMPT_COMMAND='history -a'
RC

E=/home/azubi/eingang
mkdir -p $E
echo 'Speisekarte Filiale Memmingen: Margherita, Salami, Funghi, Tonno, Hawaii' > $E/speisekarte.txt
printf 'Margherita;8.50\nSalami;9.50\nFunghi;9.00\nTonno;10.00\nHawaii;10.50\n' > $E/preise.txt
echo 'Teig, Tomatensoße, Mozzarella, Basilikum' > $E/rezept_margherita.txt
echo 'Teig, Tomatensoße, Mozzarella, Salami' > $E/rezept_salami.txt
echo 'Teig, Tomatensoße, Mozzarella, Champignons' > $E/rezept_funghi.txt
echo 'alte Notiz' > $E/notiz.tmp
echo 'Zwischenstand' > $E/kasse_alt.tmp
echo 'Testdruck' > $E/druck.tmp
echo 'Zugangsdaten Lieferant: nur für Mario' > $E/geheim.txt
chmod 644 $E/geheim.txt
# Bestellungen: Anzahl der Lieferungen ist je Server verschieden
sorten=(Margherita Salami Funghi Tonno Hawaii)
arten=(Tisch Abholung Lieferung)
n=$(( 20 + RANDOM % 15 ))
{
  echo 'uhrzeit;sorte;art'
  for i in $(seq 1 $n); do
    printf '%02d:%02d;%s;%s\n' $(( 11 + i * 10 / n )) $(( RANDOM % 60 )) "${sorten[$((RANDOM % 5))]}" "${arten[$((RANDOM % 3))]}"
  done
} > $E/bestellungen.csv
chown -R azubi:azubi $E

# Ein Praktikant, der wieder gehen soll
useradd -m -s /bin/bash -c 'Praktikant' praktikant
echo 'Praktikumsbericht' > /home/praktikant/bericht.txt; chown praktikant: /home/praktikant/bericht.txt

# Ordner für die Abteilungen
mkdir -p /srv/kasse /srv/kueche
chmod 755 /srv/kasse /srv/kueche

# Die Fritteuse: läuft als root und meldet sich jede Sekunde
mkdir -p /var/lib/filiale && chmod 700 /var/lib/filiale
cat > /usr/local/sbin/fritteuse <<'FR'
#!/bin/bash
# Steuerung Fritteuse – heizt ohne Thermostat
echo $$ > /var/lib/filiale/fritteuse.pid
while :; do date +%s > /var/lib/filiale/fritteuse.hb; sleep 1; done
FR
chmod 755 /usr/local/sbin/fritteuse
setsid nohup /usr/local/sbin/fritteuse >/dev/null 2>&1 < /dev/null &
sleep 1
