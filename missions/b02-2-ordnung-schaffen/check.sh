c=/home/azubi/chaos
if [ ! -d $c ]; then
  echo "Der Ordner chaos fehlt! Notfalls Server zurücksetzen.|Папки chaos немає! Якщо треба, скинь сервер.|chaos klasörü yok! Gerekirse sunucuyu sıfırla."; exit 1
fi
if [ ! -d $c/bestellungen ] || [ ! -d $c/rezepte ]; then
  echo "In chaos fehlen noch die Ordner bestellungen und rezepte.|У chaos ще бракує папок bestellungen і rezepte.|chaos içinde bestellungen ve rezepte klasörleri henüz yok."; exit 1
fi
for f in bestellung1.txt bestellung2.txt; do
  if [ ! -f $c/bestellungen/$f ]; then
    echo "$f liegt noch nicht in bestellungen.|$f ще не в bestellungen.|$f henüz bestellungen içinde değil."; exit 1
  fi
done
for f in margherita.txt salami.txt; do
  if [ ! -f $c/rezepte/$f ]; then
    echo "$f liegt noch nicht in rezepte.|$f ще не в rezepte.|$f henüz rezepte içinde değil."; exit 1
  fi
done
if ls $c/*.tmp >/dev/null 2>&1 || ls $c/*/*.tmp >/dev/null 2>&1; then
  echo "Es gibt noch .tmp-Dateien.|Ще є файли .tmp.|Hâlâ .tmp dosyaları var."; exit 1
fi
rest=$(find $c -mindepth 1 -maxdepth 1 ! -name bestellungen ! -name rezepte | head -1)
if [ -n "$rest" ]; then
  echo "In chaos liegt noch etwas anderes: $(basename "$rest")|У chaos ще лежить щось інше: $(basename "$rest")|chaos içinde başka bir şey daha var: $(basename "$rest")"; exit 1
fi
echo "Blitzblank! Mario findet endlich alles wieder.|Ідеально чисто! Маріо нарешті все знаходить.|Pırıl pırıl! Mario sonunda her şeyi buluyor."
