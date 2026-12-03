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
| `npm run dev` | Startet die Seite lokal: Website auf http://localhost:3000, Admin auf http://localhost:3000/admin |
| `npm test` | Führt die Tests aus (eigene Testdatenbank, die echten Daten bleiben unberührt) |
| `npm run build` | Baut die Seite wie für den Livebetrieb und zeigt dabei Fehler |
| `npm run seed` | Spielt die Startdaten ein (Stammdaten, Öffnungszeiten, Snackkarte, Logos …). Füllt nur, was leer ist – überschreibt nichts |
| `npm run generate:types` | Erzeugt die TypeScript-Typen neu, nachdem sich Felder im Admin geändert haben |
| `npm run generate:importmap` | Nötig, nachdem eigene Admin-Bausteine (z.B. unter `src/components/admin/`) dazukommen |

Beim ersten Aufruf von http://localhost:3000/admin legst du den ersten Benutzer an.

Inhalte mit „[PLATZHALTER]“ sind erfunden und müssen vor dem Livegang ersetzt werden.

## Wo was liegt

| Ordner | Inhalt |
| --- | --- |
| `src/app/(frontend)/` | Die Seiten der Website (Start, Karte, Kontakt, Textseiten) |
| `src/collections/`, `src/globals/` | Was im Admin-Panel bearbeitet werden kann |
| `src/lib/` | Logik mit Tests, z.B. Öffnungsstatus über Mitternacht und Sondertage |
| `src/components/` | Bausteine der Website, z.B. der Bierdeckel mit dem Öffnungsstatus |
| `src/seed/`, `seed/assets/` | Startdaten und Bilder dafür |

## Was nicht in Git landet

- `.env` (Geheimnisse)
- `*.db` (die Datenbank mit allen Inhalten)
- `media/` (hochgeladene Bilder)
