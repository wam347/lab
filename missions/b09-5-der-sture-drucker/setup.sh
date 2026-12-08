cat > /home/azubi/drucker.sh <<'DR'
#!/bin/bash
# Kassendrucker – Version 0.9 beta (reagiert nicht mehr auf kill)
trap '' TERM INT HUP
ende=$((SECONDS + 900))
while [ $SECONDS -lt $ende ]; do sleep 1; done
DR
chown azubi:azubi /home/azubi/drucker.sh; chmod 755 /home/azubi/drucker.sh
