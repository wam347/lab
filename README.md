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

1. Portainer → **Stacks → Add stack → Repository**
2. Repository-URL `https://github.com/wam347/lab`, Branch `main`, Compose-Pfad `docker-compose.yml`
3. Optionale Umgebungsvariablen: `LAB_PORT` (8080), `TEAM_MAX` (2), `LAB_MEMORY_MB` (256), `LAB_CPUS` (0.5), `LAB_IDLE_MINUTES` (45)
4. **Deploy**. Der Dienst `lab-image` baut nur das Image für die Schüler-Server und beendet sich danach – Status „exited“ ist richtig so.

Updates: „Pull and redeploy“ – beide Images werden aus dem Git-Stand neu gebaut (`pull_policy: build`). Die Daten liegen im Volume `lab-data` (`/data/db.json`) und bleiben erhalten. Laufende Schüler-Server nutzen das neue Image erst nach „Server neu“ bzw. „Alle löschen“.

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
2. Schüler registrieren sich (Klassencode, Vor- und Nachname, Benutzername, Passwort) und legen los.
3. Wer will, gründet ein Team und gibt den Teamcode an den Partner weiter (max. `TEAM_MAX` Personen). Ein Team arbeitet auf einem gemeinsamen Server; die Einzel-Punkte bleiben gespeichert.
4. Stundenende: Klasse → Einstellungen → „Alle anhalten“ (Dateien bleiben) oder „Alle löschen“ (alles auf Anfang, Punkte bleiben). Unbenutzte Server werden nach `LAB_IDLE_MINUTES` ohnehin angehalten.

## Ressourcen

Ein Schüler-Server braucht im Leerlauf ca. 20–50 MB RAM, höchstens `LAB_MEMORY_MB`. 25 Schüler laufen locker auf einer Workstation mit 8–16 GB.

## Sicherheit

- Schüler-Server haben **kein Netzwerk** (nur `localhost`), CPU-, RAM- und Prozess-Limits und nur wenige Linux-Rechte. Der Benutzer `azubi` hat `sudo`, aber nur in seinem eigenen Container (kein `mount`, keine Netzwerkänderungen, kein Docker).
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

## Missionen (Stufe 1, für TAI) – Szenario „Marios Pizza“

Jede Mission beginnt mit einer **Lernkarte** (📘 Lernen): Befehl, englische Herkunft (z. B. `ls` = list), Erklärung und Beispiel zum Anklicken – auf Deutsch plus Ukrainisch oder Türkisch. Danach kommt der Auftrag (🛠).

0. **Terminal-Führerschein** – geführt in 4 Schritten: `pwd`, `ls`, `cd`, `cat`, `mkdir` (10 P.)
1. **Die erste Bestellung** – Datei mit `echo` / `nano` anlegen (10 P.)
2. **Das geheime Rezept** – versteckte Dateien mit `ls -a` finden (10 P.)
3. **Die Lohnliste** – Dateirechte mit `ls -l` und `chmod` (15 P.)
4. **Neue Kollegin an der Kasse** – Benutzer und Gruppen mit `sudo` (15 P.)
5. **Die Bestellseite ist down!** – nginx-Konfiguration reparieren und starten (20 P.)

Geführte Missionen: In `mission.json` ein Feld `"steps"` (Text je Sprache, `"input": true` für ein Antwortfeld) und je Schritt ein Prüfskript `step-1.sh`, `step-2.sh` … Die Antwort steht im Skript in `$LAB_ANSWER`.
Lernkarte: Feld `"learn"` mit `"intro"` und `"items"` (`cmd`, `abbr`, `what`, optional `ex`).

## Lokal entwickeln

```bash
docker build -t lab-azubi:latest lab-image
cd server && npm install
node src/server.js   # http://localhost:3000, Lehrer: /admin (admin / lehrer)
```
