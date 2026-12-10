# Live-Lab

Linux-Missionen im Browser für die Berufsschule. Jeder Schüler (oder jedes freiwillige 2er-Team) bekommt einen eigenen, abgeschotteten Linux-Server (Docker-Container) mit Terminal im Browser. Die Missionen sind kleine Kundenaufträge, die automatisch geprüft werden. Auf dem Beamer läuft eine Live-Rangliste.

- Sprache umschaltbar: **Deutsch**, **Deutsch + Ukrainisch**, **Deutsch + Türkisch** (Deutsch steht immer dabei)
- Läuft komplett im Schulnetz, ohne Internet und ohne Cloud
- Lehrerbereich wie im Kundenprojekt: Lehrkräfte, Klassen mit Klassencode, Auswertung, Freigabe, CSV-Export
- Hinweise kosten Punkte (aber nie mehr als die Hälfte einer Mission)
- Zerschossener Server? „Server zurücksetzen“ – die Punkte bleiben

## Seiten

| Adresse | Für wen |
|---|---|
| `http://SERVER:8080/` | Schüler: registrieren (mit Klassencode) und anmelden |
| `http://SERVER:8080/admin` | Lehrkräfte |
| Lehrerbereich → Klasse → „Rangliste für Beamer“ | Live-Rangliste der Klasse |

## Installation mit Portainer

Die Images baut GitHub Actions bei jedem Push auf `main` (`.github/workflows/images.yml`) und legt sie unter `ghcr.io/wam347/lab-server` und `ghcr.io/wam347/lab-azubi` ab. Danach trägt die Action die neue Version in `docker-compose.yml` ein. Portainer muss deshalb nichts bauen – das klappt auch über einen Portainer-Agent.

1. Portainer → **Stacks → Add stack → Repository**
2. Repository-URL `https://github.com/wam347/lab`, Reference `refs/heads/main`, Compose-Pfad `docker-compose.yml`
3. **GitOps updates** einschalten: Mechanism **Polling**, Intervall z. B. `5m`
4. Optionale Umgebungsvariablen: `LAB_PORT` (8080), `TEAM_MAX` (2), `LAB_MEMORY_MB` (256), `LAB_CPUS` (0.5), `LAB_IDLE_MINUTES` (45)
5. **Deploy**. Der Dienst `lab-image` lädt nur das Image für die Schüler-Server und beendet sich – Status „exited“ ist richtig so.

Updates: Nach einem Push baut GitHub die Images (ca. 3–5 Minuten), danach holt Portainer sie beim nächsten Polling automatisch. Die Daten liegen im Volume `lab-data` (`/data/db.json`) und bleiben erhalten. Laufende Schüler-Server nutzen das neue Image erst nach „Server neu“ bzw. „Alle löschen“. Vor einer Prüfung das Polling ausschalten.

Lokal bauen statt laden (Entwicklung): `docker compose -f docker-compose.build.yml up -d --build`

## Lehrkräfte

- Erste Anmeldung unter `/admin` mit Benutzername **`admin`** und Passwort **`lehrer`**. Danach muss sofort ein eigenes Passwort festgelegt werden – vorher geht nichts anderes.
- Administratoren legen weitere Lehrkräfte an, setzen Passwörter zurück und vergeben Admin-Rechte. Auch neue Lehrkräfte und zurückgesetzte Passwörter müssen bei der nächsten Anmeldung geändert werden.
- Jede Lehrkraft legt eigene Klassen an (Bezeichnung + Schuljahr) und kann weitere Lehrkräfte dazunehmen.
- Je Klasse:
  - **Übersicht**: Teams/Schüler × Missionen mit Uhrzeit, Hinweisen und Fehlversuchen (live). Klick auf einen Namen → Mission zum Wiederholen freigeben, Server neu
  - **Missions-Analyse**: wie viele haben welche Mission geschafft, Ø Hinweise und Versuche
  - **Teams** und **Schüler**: Passwort zurücksetzen, aus Team nehmen, Server neu, löschen
  - **Einstellungen**: Missionen freigeben (optional in fester Reihenfolge), Server der Klasse anhalten/löschen, Klassencode, Lehrkräfte, umbenennen, löschen
  - **CSV-Export** (Excel) und **Rangliste für den Beamer**

## Ablauf im Unterricht

1. Lehrkraft legt unter `/admin` eine Klasse an und gibt den Klassencode weiter.
2. Schüler registrieren sich mit Klassencode, Vor- und Nachname und Passwort. Den Benutzernamen bildet das Lab selbst: `vorname.n`, ist er vergeben, kommt der nächste Buchstabe des Nachnamens dazu (`vorname.na` …). Vom Nachnamen wird nur dieser Anfang gespeichert.
3. Wer will, gründet ein Team und gibt den Teamcode an den Partner weiter (max. `TEAM_MAX` Personen). Ein Team arbeitet auf einem gemeinsamen Server; die Einzel-Punkte bleiben gespeichert.
4. Stundenende: Klasse → Einstellungen → „Alle anhalten“ (Dateien bleiben) oder „Alle löschen“ (alles auf Anfang, Punkte bleiben). Unbenutzte Server werden nach `LAB_IDLE_MINUTES` ohnehin angehalten.

## Ressourcen

Ein Schüler-Server braucht im Leerlauf ca. 20–50 MB RAM, höchstens `LAB_MEMORY_MB`. 25 Schüler laufen locker auf einer Workstation mit 8–16 GB.

## Sicherheit

- Schüler-Server haben **kein Netzwerk nach außen**, CPU-, RAM- und Prozess-Limits und nur wenige Linux-Rechte. Der Benutzer `azubi` hat `sudo`, aber nur in seinem eigenen Container (kein `mount`, kein Docker).
- Für Block 10 bekommt jeder Container ein **simuliertes Firmennetz**: Netzwerkkarte `eth0` mit 192.168.10.20/24, Gateway 192.168.10.1 (antwortet absichtlich nicht) und einen eigenen DNS-Server (dnsmasq) für `marios.pizza` auf 127.0.0.53. Dafür haben die Container die Rechte `NET_ADMIN` und `NET_RAW` – sie wirken nur im eigenen, abgeschotteten Netz des Containers.
- Der Lab-Server selbst hat Zugriff auf den Docker-Socket und darf damit den Host steuern. **Deshalb nur im Schulnetz betreiben, nicht ins Internet freigeben.**
- Passwörter werden gehasht gespeichert (scrypt), Anmeldung per Cookie getrennt für Schüler und Lehrkräfte.

## Eigene Missionen schreiben

Jede Mission ist ein Ordner in `missions/` (sortiert nach Name):

```
missions/06-meine-mission/
├── mission.json   Titel, Story, Aufgabe, Punkte, Hinweise – je "de", "uk", "tr"
├── setup.sh       optional: stellt den Startzustand her (läuft als root beim Anlegen des Servers)
└── check.sh       prüft die Lösung (läuft als root): Exit-Code 0 = gelöst
```

- Die **letzte Ausgabezeile** von `check.sh` ist die Rückmeldung im Format `Deutsch|Українська|Türkçe`. So kann man gezielte Tipps geben („Ordner da, aber Datei fehlt“).
- `$LAB_SECRET` enthält einen zufälligen Code je Schüler/Team und Mission (z. B. `BERG-4821`), damit niemand abschreibt.
- Die Skripte liegen nicht im Container; Schüler können sie also auch mit `sudo` nicht lesen.
- In `mission.json` funktionieren `**fett**` und `` `code` ``. Vorlage: eine vorhandene Mission kopieren.
- `missions/boot.sh` läuft nach **jedem** Start eines Containers (auch nach dem Aufwachen aus dem Leerlauf): simuliertes Netz, DNS-Server, nginx starten, wenn seine Konfiguration stimmt.

## Missionen – Szenario „Marios Pizza“, gegliedert in Blöcke

Die Missionen sind nach den Blöcken des Linux-Kurses gegliedert (Namen in `missions/blocks.json`, Feld `"block"` in `mission.json`). Die Nummer (z. B. 2.1) ergibt sich aus Block und Reihenfolge der Ordnernamen. Jede Mission beginnt mit einer **Lernkarte** (📘), danach kommt der Auftrag (🛠).

| Nr. | Block | Mission | Inhalt |
|---|---|---|---|
| 1.1 | Orientieren | Terminal-Führerschein (geführt) | `pwd`, `ls`, `cd`, `cat`, `mkdir` |
| 1.2 | Orientieren | Wege durch den Server (geführt) | absolute und relative Pfade, `..`, `~` |
| 1.3 | Orientieren | Was will mir die Shell sagen? | `command not found`, `No such file`, `Permission denied` |
| 2.1 | Dateien und Ordner | Die erste Bestellung | `echo >`, `nano`, `cat` |
| 2.2 | Dateien und Ordner | Ordnung schaffen | `mkdir`, `mv`, `rm`, Platzhalter `*` |
| 2.3 | Dateien und Ordner | Das geheime Rezept | versteckte Dateien, `ls -a` |
| 2.4 | Dateien und Ordner | Rundgang durchs System | `/etc`, `/usr/bin`, `/var/log`, `/boot`, `which` |
| 2.5 | Dateien und Ordner | Wo ist der Speicher? | `lsblk`, `df -hT`, Einhängepunkte |
| 3.1 | Hilfe finden | Das Handbuch (geführt) | `--help`, `man`, `apropos`, `which`, `mkdir -p` |
| 4.1 | Texte auswerten | Der Kassenbericht (geführt) | `head`, `tail`, `wc`, `grep`, `cut`, `sort`, `uniq`, Pipes |
| 4.2 | Texte auswerten | Fehler sammeln | Umleitung `>` und `2>` |
| 4.3 | Texte auswerten | Challenge: Die Sortenliste | Pipes ohne Zwischendatei, `&&` (wie Challenge D) |
| 5.1 | Benutzer und Gruppen | Wer bin ich? (geführt) | `id`, /etc/passwd, /etc/shadow, `sudo` |
| 5.2 | Benutzer und Gruppen | Neue Kollegin an der Kasse | `useradd`, `groupadd`, `usermod -aG` |
| 5.3 | Benutzer und Gruppen | Personalwechsel | `userdel -r`, `useradd -m -s -c`, `passwd` |
| 5.4 | Benutzer und Gruppen | Umbenennen und wechseln | `usermod -l`, `usermod -d -m`, `gpasswd -d`, `su -` |
| 6.1 | Rechte und Besitz | Rechte lesen (geführt) | `ls -l` lesen, Zahlen, `chmod o-rx` |
| 6.2 | Rechte und Besitz | Die Lohnliste | `chmod 600` |
| 6.3 | Rechte und Besitz | Das Kassenskript | Ausführungsrecht `x`, `./programm` |
| 6.4 | Rechte und Besitz | Challenge: Neue Abteilungen | Gruppen, Benutzer, `chown`, Sticky Bit (wie Challenge A) |
| 6.5 | Rechte und Besitz | Challenge: Die Firmenordner | Gruppenordner, nur-lesen, Funktionstest, `setfacl` |
| 7.1 | Skripte | Das erste Skript | Shebang, `nano`, `chmod u+x`, `./` |
| 7.2 | Skripte | Der Bestellzettel | Variablen, Anführungszeichen, `$1` `$2` |
| 7.3 | Skripte | Ist noch genug da? | `$?`, `if [ -f … ]` |
| 7.4 | Skripte | Challenge: Das Mitarbeiter-Skript | Prüfen, `exit 1`, `useradd`, `chpasswd`, `chmod 1770` (wie Challenge B) |
| 8.1 | Sichern | Die Sicherung | `tar -czvf`, `tar -tzf` |
| 8.2 | Sichern | Hoppla, gelöscht! | `tar -x … -C`, `gzip` |
| 8.3 | Sichern | Challenge: Das Log-Archiv | `tar -cvf` ohne Pfade, `-tvf`, `-xvf -C` (wie Challenge C) |
| 9.1 | System und Dienste | Die Bestellseite ist down! | `curl`, `nginx -t`, `service` |
| 9.2 | System und Dienste | Der heiße Ofen | `&`, `jobs`, `ps aux`, `top`, `kill` |
| 9.3 | System und Dienste | Der Systemcheck | `lscpu`, `free -h`, `df -h`, `uname -r` |
| 9.4 | System und Dienste | Das Protokoll | `sudo tail`, `grep -c`, `sort`, `uniq -c` |
| 9.5 | System und Dienste | Der sture Drucker | `kill` vs. `kill -9` |
| 9.6 | System und Dienste | Die Platte ist voll! | `du -sh`, `sort -h`, `truncate`, Swap |
| 9.7 | System und Dienste | Challenge: Der Eindringling | verdächtige Prozesse, Autostart in `.bashrc`, `sha256sum`, Quarantäne |
| 10.1 | Netzwerk | Mein Platz im Netz | `ip a`, `ip r`, `/etc/resolv.conf` |
| 10.2 | Netzwerk | Kein Internet! | `ping -c`, Fehlersuche von innen nach außen, `/etc/hosts` |
| 10.3 | Netzwerk | Wer ist shop? | `dig`, MX, NXDOMAIN |
| 10.4 | Netzwerk | Challenge: Der Netzwerk-Steckbrief | alles aus Block 10 plus `ss -tln` |

Neue Mission anlegen: Ordner `bNN-K-name` (z. B. `b04-1-kassenbericht`), darin `mission.json` mit `"block": 4`.

Geführte Missionen: In `mission.json` ein Feld `"steps"` (Text je Sprache, `"input": true` für ein Antwortfeld) und je Schritt ein Prüfskript `step-1.sh`, `step-2.sh` … Die Antwort steht im Skript in `$LAB_ANSWER`.
Lernkarte: Feld `"learn"` mit `"intro"` und `"items"` (`cmd`, `abbr`, `what`, optional `ex`).

## Lokal entwickeln

```bash
docker build -t lab-azubi:latest lab-image
cd server && npm install
node src/server.js   # http://localhost:3000, Lehrer: /admin (admin / lehrer)
```

## Praktische Prüfung (Schulaufgabe)

Im Lehrerbereich gibt es je Klasse den Tab **📝 Prüfung**.

1. Prüfung und Dauer wählen, **Prüfung jetzt starten** – die Zeit läuft ab dem Klick.
2. Jeder Schüler bekommt einen **eigenen, frischen Prüfungs-Server** (`lab-x-…`). Die normalen Lab-Server bleiben unverändert.
3. Während der Prüfung: keine Lernkarten, keine Hinweise, keine Rückmeldung, keine Rangliste, kein `hilfe`. Erlaubt sind `man` und `--help`. Der Timer läuft oben rechts.
4. **Abgeben** (oder Zeit um) → der Server wird automatisch bewertet und angehalten. Die Dateien bleiben zur Kontrolle erhalten.
5. Die Lehrkraft sieht die Punkte je Teilaufgabe und trägt die Punkte vom Arbeitsblatt ein. Die Note wird nach dem Notenschlüssel aus `exam.json` berechnet. Ein Klick auf den Namen zeigt den Befehlsverlauf mit Uhrzeit und erlaubt Korrekturen von Hand.
6. Einzelnen Schülern Zeit geben (+10 Min.), versehentliche Abgabe wieder öffnen, neu prüfen, CSV exportieren. **Prüfung beenden** gibt für alle ab; **Prüfung löschen** entfernt die Prüfungs-Server.

Eine Prüfung ist ein Ordner unter `exams/` mit `exam.json` (Aufgaben, Punkte, Notenschlüssel), `setup.sh` (Startzustand, läuft einmal als root) und `check.sh` (gibt je Teilaufgabe eine Zeile `ID|Punkte|Kommentar` aus, dazu `INFO|…`).

| Prüfung | Dauer | Punkte | Themen |
| --- | --- | --- | --- |
| `sa1-filiale-memmingen` | 60 Min. | 32 Lab + 8 Arbeitsblatt | Dateien und Ordner, Benutzer und Gruppen, Rechte und Besitz, grep mit Umleitung, Prozess beenden, Skript mit Parameter |
