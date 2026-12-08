set -e
b=/home/azubi/buero
mkdir -p $b
printf 'Margherita 8,50\nSalami 9,50\nFunghi 9,00\n' > $b/speisekarte.txt
printf '#!/bin/bash\necho "Kasse geöffnet"\n' > $b/kasse.sh
echo "Tresor-Code: nur für Mario" > $b/geheim.txt
mkdir -p $b/aushang
chown azubi:azubi $b $b/speisekarte.txt $b/kasse.sh $b/aushang
chown root:root $b/geheim.txt
chmod 644 $b/speisekarte.txt; chmod 755 $b/kasse.sh; chmod 600 $b/geheim.txt; chmod 755 $b/aushang
