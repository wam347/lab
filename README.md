# Live-Lab

Linux-Missionen im Browser für die Berufsschule. Jedes Team (2 Personen) bekommt einen eigenen, abgeschotteten Linux-Server (Docker-Container) mit Terminal im Browser. Die Teams lösen kleine Kundenaufträge, die automatisch geprüft werden. Auf dem Beamer läuft eine Live-Rangliste.

- Texte auf **Deutsch, Ukrainisch oder beides** umschaltbar
- Läuft komplett im Schulnetz, ohne Internet und ohne Cloud
- Hinweise kosten Punkte (aber nie mehr als die Hälfte einer Mission)
- Zerschossener Server? Ein Klick auf „Server zurücksetzen“ – die Punkte bleiben

## Seiten

| Adresse | Für wen |
|---|---|
| `http://SERVER:8080/` | Schüler: Anmeldung mit Teamname, 4-stelliger PIN und Klassencode |
| `http://SERVER:8080/beamer.html` | Rangliste für den Beamer |
| `http://SERVER:8080/lehrer.html` | Lehreransicht: Fortschritt, PINs, Server zurücksetzen, Stundenende-Aufräumen |

Partner/in im Team meldet sich einfach mit **gleichem Teamnamen und gleicher PIN** an und arbeitet auf demselben Server.

## Installation mit Portainer

1. Portainer → **Stacks → Add stack → Repository**
2. Repository-URL: `https://github.com/wam347/lab`, Compose-Pfad: `docker-compose.yml`
3. Umgebungsvariablen setzen:
   - `TEACHER_PASSWORD` – Passwort für die Lehreransicht (**unbedingt setzen!**)
   - `CLASS_CODE` – z. B. `tai1` (leer lassen = kein Code nötig)
   - optional `LAB_PORT` (Standard 8080), `MAX_TEAMS` (20), `LAB_MEMORY_MB` (256), `LAB_CPUS` (0.5)
4. **Deploy**. Der Dienst `lab-image` baut nur das Image für die Team-Server und beendet sich danach – Status „exited“ ist richtig so.

**Updates:** Nach Änderungen am Code in `docker-compose.yml` die Versionsnummern der Images erhöhen (`lab-azubi:1` → `lab-azubi:2` an **beiden** Stellen, `lab-server:1` → `lab-server:2`) und den Stack neu bereitstellen. Sonst nimmt Docker das alte Image.

## Ressourcen

Ein Team-Server braucht im Leerlauf ca. 20–50 MB RAM, höchstens 256 MB (einstellbar). 15 Teams laufen also locker auf einer Workstation mit 8–16 GB.

## Sicherheit

- Team-Server haben **kein Netzwerk** (nur `localhost`), CPU-, RAM- und Prozess-Limits und nur wenige Linux-Rechte. Der Benutzer `azubi` hat `sudo`, aber nur innerhalb seines eigenen Containers (kein `mount`, keine Netzwerkänderungen, kein Zugriff auf Docker).
- Der Lab-Server selbst hat Zugriff auf den Docker-Socket und darf damit den Host steuern. **Deshalb nur im Schulnetz betreiben, nicht ins Internet freigeben.** Am besten auf einer Maschine, auf der sonst nichts Wichtiges läuft.
- Die Lab-Container tragen das Label `lab.managed=1`. „Stundenende“ in der Lehreransicht löscht alle.

## Eigene Missionen schreiben

Jede Mission ist ein Ordner in `missions/` (sortiert nach Name):

```
missions/06-meine-mission/
├── mission.json   Titel, Story, Aufgabe, Punkte, Hinweise (de + uk)
├── setup.sh       optional: stellt den Startzustand her (läuft als root beim Anlegen des Servers)
└── check.sh       prüft die Lösung (läuft als root): Exit-Code 0 = gelöst
```

- Die **letzte Ausgabezeile** von `check.sh` ist die Rückmeldung an die Schüler im Format `Deutscher Text|Український текст`. So kann man gezielte Tipps geben („Ordner da, aber Datei fehlt“).
- `$LAB_SECRET` enthält einen zufälligen Code je Team und Mission (z. B. `BERG-4821`) – praktisch, damit Teams nicht voneinander abschreiben.
- Die Skripte werden nicht im Container gespeichert; Schüler können sie also auch mit `sudo` nicht lesen.
- In `mission.json` funktionieren `**fett**` und `` `code` ``. Vorlage: eine der vorhandenen Missionen kopieren.

Danach Versionsnummer `lab-server` erhöhen und neu bereitstellen.

## Missionen (Stufe 1, für TAI)

1. **Erster Arbeitstag** – Ordner und Datei anlegen (10 P.)
2. **Der versteckte Zugangscode** – versteckte Dateien finden (10 P.)
3. **Geheime Gehaltsliste** – Dateirechte mit `chmod` (15 P.)
4. **Neue Kollegin Lisa** – Benutzer und Gruppen mit `sudo` (15 P.)
5. **Die Webseite ist down!** – nginx-Konfiguration reparieren und starten (20 P.)

## Lokal entwickeln

```bash
docker build -t lab-azubi:1 lab-image
cd server && npm install
LAB_IMAGE=lab-azubi:1 TEACHER_PASSWORD=test node src/server.js   # http://localhost:3000
```
