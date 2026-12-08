cd /var/log
printf '08:01 Kasse geöffnet\n12:15 Bargeld 230 EUR\n23:02 Kasse geöffnet ?!\n' > kasse.log
printf '11:30 Bestellung 1 Salami\n11:42 Bestellung 2 Funghi\n' > bestellungen.log
printf '18:00 Tour 1 Hauptstraße\n18:40 Tour 2 Bahnhof\n' > lieferung.log
printf '22:58 Login azubi\n23:01 Login unbekannt\n' > anmeldungen.log
chmod 644 *.log
