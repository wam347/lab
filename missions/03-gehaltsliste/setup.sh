set -e
mkdir -p /home/azubi/personal
cat > /home/azubi/personal/gehaelter.csv <<'CSV'
Name;Abteilung;Gehalt
Meier;Vertrieb;3450
Schmid;Technik;3820
Huber;Buchhaltung;3100
CSV
chown -R azubi:azubi /home/azubi/personal
chmod 755 /home/azubi/personal
chmod 666 /home/azubi/personal/gehaelter.csv
