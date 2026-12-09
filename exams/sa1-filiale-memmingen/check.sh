# Bewertung der praktischen Schulaufgabe – jede Zeile: ID|Punkte|Kommentar
H=/home/azubi; F=$H/filiale; E=$H/eingang
p() { echo "$1|$2|$3"; }
as() { runuser -u "$1" -- bash -c "$2" >/dev/null 2>&1; }

# ---------- Aufgabe 1: Ordner und Dateien ----------
if [ -d $F/kueche ] && [ -d $F/kasse ] && [ -d $F/lager ]; then p 1a 2 'alle drei Ordner da'
else n=0; for d in kueche kasse lager; do [ -d $F/$d ] && n=$((n+1)); done; p 1a $(( n >= 2 ? 1 : 0 )) "$n von 3 Ordnern"; fi
k=0; for f in speisekarte.txt preise.txt; do [ -f $F/kasse/$f ] && [ -f $E/$f ] && cmp -s $F/kasse/$f $E/$f 2>/dev/null && k=$((k+1)); done
p 1b $k "$k von 2 Dateien kopiert (Original muss in eingang bleiben)"
m=0; for f in rezept_margherita.txt rezept_salami.txt rezept_funghi.txt; do [ -f $F/kueche/$f ] && [ ! -e $E/$f ] && m=$((m+1)); done
p 1c $(( m == 3 ? 2 : (m >= 1 ? 1 : 0) )) "$m von 3 Rezepten verschoben"
t=$(ls $E/*.tmp 2>/dev/null | wc -l); rest=0; for f in speisekarte.txt preise.txt geheim.txt bestellungen.csv; do [ -e $E/$f ] || rest=1; done
[ $t = 0 ] && [ $rest = 0 ] && p 1d 1 '.tmp gelöscht, Rest unversehrt' || p 1d 0 "noch $t .tmp-Dateien oder falsche Dateien gelöscht"
grep -qx 'Inventur Filiale Memmingen' $F/lager/inventur.txt 2>/dev/null && p 1e 1 'Inhalt stimmt' || p 1e 0 'inventur.txt fehlt oder Inhalt falsch'

# ---------- Aufgabe 2: Benutzer und Gruppen ----------
g=0; getent group kueche >/dev/null && g=$((g+1)); getent group kasse >/dev/null && g=$((g+1)); p 2a $g "$g von 2 Gruppen"
if id marco >/dev/null 2>&1; then
  e=$(getent passwd marco); pts=0; c=''
  [ -d "$(echo "$e" | cut -d: -f6)" ] && pts=$((pts+1)) || c="$c kein Home;"
  [ "$(echo "$e" | cut -d: -f7)" = /bin/bash ] && [ "$(id -gn marco)" = kueche ] && pts=$((pts+1)) || c="$c Shell/Hauptgruppe falsch;"
  p 2b $pts "marco:${c:- ok}"
  h=$(getent shadow marco | cut -d: -f2); case "$h" in ''|'!'*|'*'*) p 2c 0 'kein Passwort';; *) p 2c 1 'Passwort gesetzt';; esac
else p 2b 0 'marco fehlt'; p 2c 0 'marco fehlt'; fi
if id sofia >/dev/null 2>&1; then
  e=$(getent passwd sofia); pts=0
  [ -d "$(echo "$e" | cut -d: -f6)" ] && [ "$(echo "$e" | cut -d: -f7)" = /bin/bash ] && pts=$((pts+1))
  id -nG sofia | tr ' ' '\n' | grep -qx kasse && pts=$((pts+1))
  p 2d $pts "sofia: $(id -nG sofia)"
else p 2d 0 'sofia fehlt'; fi
if id praktikant >/dev/null 2>&1; then p 2e 0 'praktikant gibt es noch'
elif [ -d /home/praktikant ]; then p 2e 1 'Konto gelöscht, Home-Ordner noch da (-r fehlt)'
else p 2e 2 'samt Home gelöscht'; fi

# ---------- Aufgabe 3: Rechte ----------
pts=0; c=''
if [ -d /srv/kasse ]; then
  [ "$(stat -c %U:%G /srv/kasse)" = sofia:kasse ] && pts=$((pts+1)) || c="$c Besitz $(stat -c %U:%G /srv/kasse);"
  [ "$(stat -c %a /srv/kasse)" = 770 ] && pts=$((pts+1)) || c="$c Rechte $(stat -c %a /srv/kasse);"
  id marco >/dev/null 2>&1 && ! as marco 'ls /srv/kasse' && id sofia >/dev/null 2>&1 && as sofia 'touch /srv/kasse/.t && rm /srv/kasse/.t' && pts=$((pts+1)) || c="$c Test sofia/marco nicht bestanden;"
fi
p 3a $pts "/srv/kasse:${c:- ok}"
pts=0; c=''
if [ -d /srv/kueche ]; then
  [ "$(stat -c %G /srv/kueche)" = kueche ] && pts=$((pts+1)) || c="$c Gruppe $(stat -c %G /srv/kueche);"
  [ "$(stat -c %a /srv/kueche)" = 750 ] && pts=$((pts+1)) || c="$c Rechte $(stat -c %a /srv/kueche);"
fi
p 3b $pts "/srv/kueche:${c:- ok}"
[ "$(stat -c %a $F/kasse/preise.txt 2>/dev/null)" = 640 ] && p 3c 1 'preise.txt 640' || p 3c 0 "preise.txt: $(stat -c %a $F/kasse/preise.txt 2>/dev/null || echo fehlt)"
[ "$(stat -c %a $E/geheim.txt 2>/dev/null)" = 600 ] && p 3d 1 'geheim.txt 600' || p 3d 0 "geheim.txt: $(stat -c %a $E/geheim.txt 2>/dev/null || echo fehlt)"
[ "$(stat -c %G $F/lager/inventur.txt 2>/dev/null)" = kueche ] && p 3e 1 'Gruppe kueche' || p 3e 0 "Gruppe: $(stat -c %G $F/lager/inventur.txt 2>/dev/null || echo fehlt)"

# ---------- Aufgabe 4: Texte und Prozesse ----------
want=$(grep Lieferung $E/bestellungen.csv 2>/dev/null)
got=$(cat $F/kasse/lieferungen.txt 2>/dev/null)
if [ -n "$want" ] && [ "$got" = "$want" ]; then p 4a 2 'genau die Lieferungen'
elif [ -n "$got" ] && echo "$got" | grep -q Lieferung; then p 4a 1 'Datei da, Inhalt nicht exakt'
else p 4a 0 'lieferungen.txt fehlt oder falsch'; fi
boot=$(stat -c %Y /proc/1)
hb=$(cat /var/lib/filiale/fritteuse.hb 2>/dev/null || echo 0)
fp=$(cat /var/lib/filiale/fritteuse.pid 2>/dev/null)
if [ -n "$fp" ] && cat /proc/$fp/cmdline 2>/dev/null | tr '\0' ' ' | grep -q sbin/fritteuse; then p 4b 0 'Fritteuse läuft noch'
elif [ -f /var/lib/filiale/fritteuse.beendet ] || [ "$hb" -gt "$boot" ]; then p 4b 2 'Fritteuse beendet'; touch /var/lib/filiale/fritteuse.beendet
else p 4b 0 'Fritteuse nicht mehr da, aber nicht beendet (Server-Neustart?) – Verlauf prüfen'; fi

# ---------- Aufgabe 5: Skript ----------
s=$F/oeffnen.sh
if [ -f $s ] && [ "$(head -n1 $s | tr -d '\r ')" = '#!/bin/bash' ] && [ -x $s ]; then p 5a 1 'Shebang und ausführbar'; else p 5a 0 'fehlt, kein Shebang oder nicht ausführbar'; fi
o1=$(cd $F 2>/dev/null && runuser -u azubi -- timeout 5 ./oeffnen.sh Memmingen 2>/dev/null </dev/null)
o2=$(cd $F 2>/dev/null && runuser -u azubi -- timeout 5 ./oeffnen.sh Ulm 2>/dev/null </dev/null)
if echo "$o1" | grep -q 'Filiale Memmingen ist geöffnet' && echo "$o2" | grep -q 'Filiale Ulm ist geöffnet'; then p 5b 2 'Parameter funktioniert'
elif echo "$o1" | grep -q 'Filiale Memmingen ist geöffnet'; then p 5b 1 'nur mit Memmingen richtig ($1 fehlt?)'
else p 5b 0 "Ausgabe: $(echo "$o1" | head -n1 | tr -d '|' | cut -c1-60)"; fi

# ---------- Werte für das Arbeitsblatt ----------
echo "INFO|PID Fritteuse: $(cat /var/lib/filiale/fritteuse.pid 2>/dev/null) · Lieferungen: $(grep -c Lieferung $E/bestellungen.csv 2>/dev/null)"
