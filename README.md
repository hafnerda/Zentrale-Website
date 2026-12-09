# Zentrale – Website

Website der Zentrale, Kneipe & Sportsbar am Burgplatz 1 in Reutlingen.
Gebaut mit [Payload CMS](https://payloadcms.com) und Next.js, Daten in einer SQLite-Datei.
Der Bauplan steht in [Plan.md](Plan.md).

## Einrichten (einmalig)

```bash
npm install
cp .env.example .env   # danach PAYLOAD_SECRET in .env auf einen langen Zufallswert setzen
```

## Befehle

| Befehl | Was passiert |
| --- | --- |
| `npm run dev` | Startet die Seite lokal: Website auf http://localhost:3200, Admin auf http://localhost:3200/admin |
| `npm test` | Führt die Tests aus (eigene Testdatenbank, die echten Daten bleiben unberührt) |
| `npm run test:e2e` | Klickt die Website im Browser durch, als Computer und als Handy. Ändert keine Daten. Prüft, was gerade auf Port 3200 läuft (Entwicklung oder Docker); läuft nichts, startet es `npm run dev` |
| `npm run build` | Baut die Seite wie für den Livebetrieb und zeigt dabei Fehler |
| `npm run spielplan` | Gleicht den Spielplan sofort ab, statt auf den nächsten automatischen Abgleich (alle 6 Stunden) zu warten, und zeigt, was neu, geändert oder gelöscht wurde |
| `npm run passwort-neu -- <name>` | Notfall: setzt das Passwort eines Benutzers neu, wenn sich niemand mehr anmelden kann |
| `npm run seed` | Spielt die Startdaten ein (Stammdaten, Öffnungszeiten, Karte, Galerie-Fotos, Logos …). Füllt nur, was leer ist – überschreibt nichts |
| `npm run seed:update` | Für eine ältere Datenbank: ersetzt die alte Karte durch die Canva-Karte, tauscht die Platzhalterbilder der Galerie gegen die Fotos, trägt die neuen Öffnungszeiten samt Feiertagen und die E-Mail-Adresse ein (wenn noch keine da ist), legt die Seite „Zusatzstoffe & Allergene“ an und füllt das Impressum mit Inhaber und Kontakt (nur wenn dort noch der alte Platzhalter steht). Ein zweiter Lauf ändert nichts mehr |
| `npm run generate:types` | Erzeugt die TypeScript-Typen neu, nachdem sich Felder im Admin geändert haben |
| `npm run generate:importmap` | Nötig, nachdem eigene Admin-Bausteine (z.B. unter `src/components/admin/`) dazukommen |
| `npm run migrate:create` | Nach jeder Änderung an Feldern im Admin: schreibt die Änderung als Migration fest, damit Docker und später das Hosting sie kennen |

Beim ersten Aufruf von http://localhost:3200/admin legst du den ersten Benutzer an – nur Benutzername
und Passwort, keine E-Mail.

**Passwort vergessen?** Ein anderer Benutzer setzt es im Admin unter Einstellungen → Benutzer →
„Passwort ändern“ neu. Kommt niemand mehr rein (z.B. nur ein Benutzer), im Projektordner:

```bash
npm run passwort-neu -- jens                          # lokal
docker compose exec web npm run passwort-neu -- jens  # in Docker
```

Das fragt das neue Passwort zweimal ab (die Eingabe bleibt unsichtbar) und hebt auch die Sperre nach
5 Fehlversuchen auf. Einen „Passwort vergessen“-Link per E-Mail gibt es bewusst nicht.

Port 3200 für alles, weil 3000 und 3010 auf diesem Rechner schon belegt sind. `npm run dev` und Docker
nutzen denselben Port und laufen deshalb nicht gleichzeitig: vor `npm run dev` erst `docker compose down`,
vor `docker compose up` den Entwicklungsserver mit Strg+C beenden.

Inhalte mit „[PLATZHALTER]“ sind erfunden und müssen vor dem Livegang ersetzt werden.

## Fotos in die Galerie

Admin → Inhalte → Galerie → „Mehrere Dateien hochladen“: Fotos auswählen, je Foto kurz beschreiben,
was zu sehen ist, speichern. Große Handyfotos werden beim Hochladen automatisch verkleinert.
Die Reihenfolge änderst du in der Liste am Griff links (ziehen, oder per Tastatur: Leertaste,
Pfeiltaste, Leertaste). Das erste Bild erscheint auf /galerie groß, die ersten neun stehen auch auf
der Startseite.

Die Original-Fotos liegen in `fotos/` (nicht in Git, zu groß). Verkleinerte Fassungen für die
Startdaten liegen in `seed/assets/galerie/`, die Liste mit Bildbeschreibungen in `src/seed/galerie.ts`.

Für Google gibt es automatisch `/sitemap.xml` und `/robots.txt`; der Admin-Bereich ist dort ausgenommen.

## Spielplan

Bundesliga, DFB-Pokal und Champions League kommen von selbst in die Liste „Spiele“, aus
[OpenLigaDB](https://www.openligadb.de) (kostenlos, ohne Konto). Die Website gleicht alle 6 Stunden
ab, Docker zusätzlich bei jedem Start. Formel 1, Darts, Länderspiele usw. tragt ihr weiter selbst ein.

- **Wann ein Spiel erscheint:** sobald seine Anstoßzeit feststeht. Die Liga legt die Zeiten einige
  Wochen vorher fest; bis dahin beginnen in den Daten alle Spiele eines Spieltags gleichzeitig
  (Platzhalter), solche Spieltage werden übersprungen. Die Startseite zeigt immer die nächsten 3
  Spiele, `/spiele` die nächsten 14 Tage (in langen Pausen mindestens den ersten Spieltag danach).
- **Sender:** Bundesliga freitags, samstags und unter der Woche Sky, sonntags DAZN; DFB-Pokal Sky;
  Champions League DAZN. Die Regel steht in `src/lib/spielplan.ts` und gilt für die Übertragungsrechte
  bis zur Saison 2028/29 – danach prüfen.
- **Prime Video:** Dienstags läuft ein Champions-League-Topspiel nur bei Prime Video. Das steht nicht
  in den Daten: im Admin beim Spiel den Sender ändern, der Abgleich lässt ihn stehen.
- **Ein Spiel nicht zeigen:** im Admin beim Spiel „Nicht auf der Website zeigen“ anhaken. Löschen
  hilft bei automatischen Spielen nicht, der nächste Abgleich trägt sie wieder ein.
- **Gesperrt:** Anstoß, Teams und Wettbewerb kommen aus dem Spielplan und lassen sich bei
  automatischen Spielen nicht ändern. Verlegt die Liga ein Spiel, zieht der Abgleich nach. Hinweis,
  Sender und Topspiel bleiben frei.
- **VfB-Spiele** sind automatisch als Topspiel markiert (gold) und stehen bei gleicher Anstoßzeit oben.
- **Fällt OpenLigaDB aus,** bleibt alles, wie es ist; der nächste Abgleich holt es nach.
- **Bierdeckel am Bundesliga-Wochenende:** Steht samstags oder sonntags ein Bundesligaspiel im
  Spielplan, zeigt die Startseite schon ab 15:00 „geöffnet“; geschlossen wird wie im Wochenplan. Die
  Uhrzeit steht im Admin unter Öffnungszeiten → „An Bundesliga-Wochenenden geöffnet ab“ (leer = aus).
  Eingetragene Sondertage gehen vor.

Sofort abgleichen: `npm run spielplan` (in Docker: `docker compose exec web npm run spielplan`).

## Testen im Live-Modus mit Docker

So läuft die Seite wie später beim Hosting – mit eigener Datenbank, unabhängig von `npm run dev`.
Voraussetzung: Docker Desktop läuft, `.env` mit `PAYLOAD_SECRET` ist da, `npm run dev` ist beendet
(gleicher Port 3200).

| Befehl | Was passiert |
| --- | --- |
| `docker compose up --build -d` | Baut und startet die Seite auf http://localhost:3200 (Admin: /admin). Beim allerersten Start werden die Startdaten eingespielt, bei jedem Start wird der Spielplan abgeglichen |
| `docker compose logs -f` | Zeigt, was im Container passiert (beenden mit Strg+C) |
| `docker compose down` | Stoppt die Seite, Daten und Bilder bleiben |
| `docker compose down -v` | Stoppt und löscht Daten und Bilder – nächster Start ist wie neu |

Nach Code-Änderungen wieder `docker compose up --build -d`. Läuft im Docker-Volume noch eine Datenbank
von vor dem 09.12.2026, danach einmal `docker compose exec web npm run seed:update`. Haben sich Felder geändert, vorher
`npm run migrate:create` ausführen – sonst fehlen in der Docker-Datenbank die neuen Spalten.
Im Log steht „Local: http://localhost:3000“ – das ist der Port *im* Container, von außen gilt 3200.

## Wo was liegt

| Ordner | Inhalt |
| --- | --- |
| `src/app/(frontend)/` | Die Seiten der Website (Start, Spiele, Karte, News, Galerie, Kontakt, Textseiten) |
| `src/collections/`, `src/globals/` | Was im Admin-Panel bearbeitet werden kann |
| `src/jobs/` | Aufgaben, die regelmäßig von selbst laufen (Spielplan-Abgleich alle 6 Stunden) |
| `src/lib/` | Logik mit Tests, z.B. Öffnungsstatus über Mitternacht und Sondertage |
| `src/components/` | Bausteine der Website, z.B. der Bierdeckel mit dem Öffnungsstatus |
| `src/seed/`, `seed/assets/` | Startdaten und Bilder dafür |
| `tests/e2e/` | Browser-Tests (`npm run test:e2e`) |
| `src/migrations/` | Bauanleitungen für die Datenbank im Live-Modus (werden erzeugt; nach dem Erzeugen kurz prüfen, `…_benutzername.ts` musste von Hand korrigiert werden) |
| `Dockerfile`, `docker-compose.yml`, `docker/` | Docker-Einrichtung |

## Wenn etwas hakt

- **Fehlerseite mit „index … already exists“ direkt nach einem Update** (nur bei `npm run dev`):
  Seite neu laden. Nach einer neuen Liste im Admin gleicht der Entwicklungsmodus die Datenbank
  beim zweiten Start einmal nach und stolpert dabei – ein Fehler im Werkzeug dahinter
  (drizzle-kit 0.31.7), nicht in diesem Projekt. Ab dem nächsten Aufruf läuft es. Umgebaut wird
  nur eine interne Tabelle (wer gerade was bearbeitet), Inhalte bleiben. Docker und später das
  Hosting nutzen Migrationen und sind nicht betroffen.

## Was nicht in Git landet

- `.env` (Geheimnisse)
- `*.db` (die Datenbank mit allen Inhalten)
- `media/` (hochgeladene Bilder)
