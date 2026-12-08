cat > /home/azubi/ofen.sh <<'OFEN'
#!/bin/bash
# Steuerung Pizzaofen – Version 2.0 (heizt leider ohne Pause)
ende=$((SECONDS + 300))   # Sicherung: nach 5 Minuten aus
while [ $SECONDS -lt $ende ]; do :; done
OFEN
chown azubi:azubi /home/azubi/ofen.sh; chmod 755 /home/azubi/ofen.sh
