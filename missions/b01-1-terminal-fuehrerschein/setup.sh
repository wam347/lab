set -e
cd /home/azubi
mkdir -p rezepte lieferungen buero
n=${LAB_SECRET##*-}
g=$(( 100 + n % 150 ))
cat > rezepte/margherita.txt <<TXT
Pizza Margherita (Marios Originalrezept)
- 1 Teigling (250 g)
- 80 g Tomatensoße
- $g g Mozzarella
- 3 Blätter Basilikum
- 1 EL Olivenöl
TXT
cat > rezepte/salami.txt <<'TXT'
Pizza Salami
- 1 Teigling (250 g)
- 80 g Tomatensoße
- 120 g Mozzarella
- 12 Scheiben Salami
TXT
echo "Lieferliste Montag: Hauptstraße 3, Bahnhofstraße 12" > lieferungen/montag.txt
echo "Telefon Großhandel: 08331 123456" > buero/telefon.txt
chown -R azubi:azubi /home/azubi
