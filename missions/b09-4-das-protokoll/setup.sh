mkdir -p /var/log/pizza
f=/var/log/pizza/server.log
d=$(date +%F)
pz=(Margherita Salami Funghi Tonno Hawaii Diavolo)
{
s=$((10*3600))
for i in $(seq 1 240); do
  s=$((s + 97 + (i * 37) % 211))
  t=$(printf '%02d:%02d:%02d' $((s/3600 % 24)) $((s/60 % 60)) $((s % 60)))
  if [ $((i % 17)) = 0 ]; then echo "$d $t FEHLER Drucker drucker.marios.pizza antwortet nicht"
  elif [ $((i % 29)) = 0 ]; then echo "$d $t FEHLER Kasse: Verbindung zur Datenbank verloren"
  elif [ $i -gt 150 ] && [ $((i % 3)) = 0 ]; then echo "$d $t WARNUNG Anmeldung fehlgeschlagen: admin von 203.0.113.7"
  elif [ $i -gt 150 ] && [ $((i % 7)) = 1 ]; then echo "$d $t WARNUNG Anmeldung fehlgeschlagen: root von 198.51.100.23"
  elif [ $((i % 41)) = 5 ]; then echo "$d $t WARNUNG Anmeldung fehlgeschlagen: rosa von 192.168.10.30"
  else echo "$d $t INFO Bestellung $((1000 + i)) angenommen (${pz[$((i % 6))]})"
  fi
done
} > $f
chown root:adm $f 2>/dev/null || chown root:root $f
chmod 640 $f
