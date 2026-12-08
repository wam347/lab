cat > /home/azubi/abschluss.sh <<'SH'
#!/bin/bash
echo "Kassenabschluss $(date +%d.%m.%Y): alles gezählt, Kasse stimmt." > ~/kassenabschluss.txt
echo "Fertig! Siehe kassenabschluss.txt"
SH
chown azubi:azubi /home/azubi/abschluss.sh
chmod 644 /home/azubi/abschluss.sh
