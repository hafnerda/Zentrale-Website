# Zentrale-Website: Neubau mit Payload CMS + Next.js (vorerst nur lokal)

Stand: 03.12.2026 · Fassung 2 · **Etappe 0 und 1 erledigt** (03.12.2026)

## Neu gegenüber Fassung 1

1. Gegen veraltete Inhalte: News bekommen ein Feld „anzeigen bis“; leere Spielliste zeigt einen Ersatztext statt Leere
2. Bau in Etappen statt alles auf einmal; nach jeder Etappe läuft etwas Benutzbares
3. Schritt 1 angepasst: GitHub-Repo statt `git init`, Payload-Installer im Zwischenordner
4. Neu: Google-Grundlagen (Suchergebnis-Texte, Vorschaubild beim Teilen, strukturierte Daten mit Öffnungszeiten)
5. Öffnungszeiten als Text „16:00“ mit Prüfung statt Datumsfeld
6. Hosting-Folge ausdrücklich: später eigener kleiner Server nötig (kein Vercel & Co.)
7. Kleinkram: keine feste Payload-Versionsnummer; Platzhalterbilder selbst gemacht, keine Fotos aus dem Netz

---

## Kontext

Die Kneipe/Sportsbar „Zentrale“ (Café Kneipe Zentrale, Burgplatz 1, 72764 Reutlingen) braucht eine neue
Website. Die jetzige zentrale-rt.com ist ein halb eingerichtetes WordPress mit Theme-Platzhaltern (Adresse
in Italien, Lorem ipsum, kein Impressum) und einem fast ein Jahr alten Beitrag („Pause bis Januar“). Die neue
Seite wird mit Node.js gebaut und läuft zunächst nur lokal auf dem Mac. Kernwunsch: ein Admin-Panel, in dem
man Beiträge erstellt und fast alle Inhalte der Website selbst ändert, ohne Code anzufassen.

## Ziele

- Gäste finden schnell: Hat die Zentrale heute offen? Welches Spiel läuft? Was gibt's zu essen und trinken?
- Admin-Panel mit Login: News, Karte, Spiele, Galerie, Öffnungszeiten, Stammdaten, Rechtsseiten änderbar
- Mobil zuerst (Gäste schauen am Handy), schnell, auf Deutsch
- Bei Google gut auffindbar, mit Adresse und Öffnungszeiten
- Läuft lokal mit einem Befehl (`npm run dev`)

## Nicht-Ziele (jetzt)

- Livegang, Hosting, Domain, HTTPS
- Reservierungsformular / Mailversand, automatischer Spielplan-Import, Facebook-/Instagram-Feed

## Fehlschlag wäre

- Inhalte lassen sich doch nur im Code ändern
- Seite sieht nach Baukasten-Vorlage aus statt nach Zentrale
- Falsche oder veraltete Fakten stehen drauf (Öffnungszeiten, abgelaufene Aktionen, leere Spielliste)

---

## Bauweise (von dir gewählt: Payload)

- **Payload CMS + Next.js (gewählt):** Admin-Panel mit Login, Editor und Foto-Upload fertig dabei; ein
  Node-Projekt mit SQLite-Datenbankdatei.
- Astro + Keystatic (verworfen): Live bräuchte der Wirt einen GitHub-Account, Änderungen brauchen 1–2 Minuten.
- Eigenes Express + Admin (verworfen): Login, Upload, Editor selbst bauen = viel Arbeit + Sicherheitsrisiko.

**Folge fürs spätere Hosting:** Datenbank und hochgeladene Bilder liegen als Dateien auf der Festplatte.
Live braucht es deshalb einen kleinen eigenen Server mit Festplatte (VPS, ca. 5–10 €/Monat). Dienste wie
Vercel oder Netlify gehen nur mit Umbau (andere Datenbank + Bildspeicher). Das jetzige All-Inkl-Paket kann
keine Node-Anwendung betreiben, kann aber für Domain und E-Mail bleiben.

## Stack

- Payload, aktuelle 3.x-Version (geprüft: unterstützt Node 26), Next.js wie vom Installer vorgegeben
- `@payloadcms/db-sqlite`, Lexical-Editor, sharp für Bildgrößen
- Tailwind CSS fürs Frontend
- Vitest für die Logik-Tests
- npm (vorhanden, kein pnpm nötig)
- Kosten: alles Open Source, lokal 0 €

## Projekt und Git

- Ordner: `/Users/damian/Zentrale-Website`
- Git-Repo: https://github.com/hafnerda/Zentrale-Website.git (Branch `main`)
- `.gitignore`: `.env`, `*.db`, `media/`, `node_modules/`, `.next/`
- `.env` mit `PAYLOAD_SECRET` und `DATABASE_URL=file:./zentrale.db`; `.env.example` ohne Geheimnisse ins Repo
- Commits und Push nur, wenn du es sagst

---

## Datenmodell im Admin-Panel (Admin-Oberfläche auf Deutsch)

### Einzelne Einstellungen (Payload „Globals“)

- **Stammdaten:** Name, Slogan, Logo, Adresse, Telefon, E-Mail, Facebook-Link, Instagram-Link, Kurzbeschreibung
  (auch für Google), Vorschaubild fürs Teilen
- **Öffnungszeiten:**
  - je Wochentag: geöffnet ja/nein, von, bis
  - Zeiten als Text im Format `16:00`, wird beim Speichern geprüft; ist „bis“ kleiner als „von“, gilt es
    als nach Mitternacht (z.B. 16:00–01:00)
  - **Sondertage** als Liste: Datum, geschlossen ODER abweichend von/bis, Anlass (z.B. „Heiligabend“,
    „Topspiel 13:30“). Sondertage gehen vor dem Wochenplan; vergangene werden nicht mehr angezeigt.
- **Startseite:** Titelbild, Begrüßungstext, Abschnitt „Sport bei uns“ (welche Ligen, welche Sender)

### Listen (Payload „Collections“)

- **Benutzer:** Login fürs Admin (alle Benutzer volle Rechte; Rollen später möglich)
- **Medien:** Bilder mit Alt-Text, automatische Größen
- **Kartenkategorien:** Name, Bereich (Speisen/Getränke), Reihenfolge
- **Karte:** Name, Beschreibung, Kategorie, Preise je Größe (z.B. 0,3 l / 0,5 l), vegetarisch, sichtbar,
  Reihenfolge
- **News:** Titel, Datum, Titelbild, Text, Entwurf/veröffentlicht, **anzeigen bis** (optional)
- **Spiele:** Anstoß (Datum + Uhrzeit), Heim, Gast, Wettbewerb, Sender, Hinweis, Topspiel ja/nein
- **Galerie:** Bild, Bildunterschrift, Reihenfolge
- **Seiten:** Titel, Slug, Text (Impressum, Datenschutz, bei Bedarf weitere)

## Website-Seiten

- `/` **Start:** Logo/Titelbild, Status „Heute geöffnet bis 1 Uhr“ / „Jetzt geschlossen“ (berücksichtigt
  Sondertage), nächste 3 Spiele, aktuelle News, Öffnungszeiten, Anfahrt.
  Blöcke ohne Inhalt (keine Spiele, keine aktuellen News) werden ausgeblendet.
- Kommende Sondertage (nächste 14 Tage) erscheinen auf Start, `/kontakt` und im Footer
- `/spiele`: kommende Spiele nach Tagen gruppiert; vergangene fallen automatisch raus.
  Ohne eingetragene Spiele: Text „Sport bei uns“ + Hinweis auf Facebook statt leerer Liste.
- `/karte`: Speisen + Getränke nach Kategorien
- `/news`, `/news/[slug]`: nur veröffentlichte News, deren „anzeigen bis“ nicht abgelaufen ist
- `/galerie`: Raster + Großansicht
- `/kontakt`: Adresse, Telefon, E-Mail, Öffnungszeiten, Button „Route planen“ (Link zu Google Maps,
  keine eingebettete Karte → keine Cookies)
- `/[slug]`: Seiten aus der Liste „Seiten“ (Impressum, Datenschutz)
- Header mit Navigation, Footer mit Adresse, Telefon, Öffnungszeiten, Facebook

## Google und Teilen

- Jede Seite hat eigenen Titel und Beschreibung für die Suchergebnisse
- Vorschaubild + Text, wenn jemand den Link per WhatsApp oder Facebook teilt
- Strukturierte Daten für Google (schema.org `BarOrPub`): Name, Adresse, Telefon, Öffnungszeiten inkl.
  Sondertage — alles automatisch aus dem Admin, nichts doppelt pflegen
- Schriften lokal einbinden (keine Google-Fonts-Abrufe von außen)

---

## Startdaten (Seed-Skript `npm run seed`)

### Echte Daten

- Café Kneipe Zentrale, Burgplatz 1, 72764 Reutlingen (Innenstadt), Tel. 07121 1394604
- Facebook: https://www.facebook.com/people/Zentrale/100069226243568/
- Öffnungszeiten: Mo–Do 16:00–01:00, Fr/Sa 15:00–03:00, So 15:00–01:00 (von dir bestätigt)
- Snacks (Kategorie „Zentrale Snacks“):
  - Schinkenkäse Baguette – 7,00 €
  - Salamikäse Baguette – 7,00 €
  - Flammkuchen nach Elsässer Art – 9,00 €
  - Flammkuchen vegetarisch – 9,00 € (vegetarisch)
  - Currywurst mit Chips und Brötchen – 5,50 €
  - Currywurst spezial mit Mayo, Salsa, Zwiebeln, Chips und Brötchen – 5,50 €
  - Stadionrote im Brötchen – 4,00 €
  - Nüssle oder Chips – 2,50 €
- News: „Jeden Montag ab 18 Uhr: frisch gekochtes Essen von Jens“
- Logos und Foto einmal von der alten Seite herunterladen und unter `seed/assets/` ins Repo legen, damit der
  Seed auch nach Abschalten der alten Domain funktioniert:
  - http://zentrale-rt.com/wp-content/uploads/2026/01/Zentrale_mitStern_2farbig_1225.png
  - http://zentrale-rt.com/wp-content/uploads/2026/01/Zentrale_ohneStern_1farbig_1225.png
  - http://zentrale-rt.com/wp-content/uploads/2025/11/Zentrale-Bild-2.jpg

### Platzhalter (im Admin klar als „PLATZHALTER“ markiert)

- Getränkekarte (Beispiel-Bier, -Softdrinks)
- 3 Beispielspiele in der Zukunft
- Galeriebilder: selbst erzeugt und schlicht (Farbflächen mit Logo/Text), keine Fotos aus dem Netz
- Begrüßungstext
- E-Mail: leer lassen (golocal nennt email@zentrale-rt.com, unbestätigt)
- Impressum/Datenschutz: „Muss vor Livegang ausgefüllt werden“

## Design

Eigener Look nach der Zentrale, keine Vorlage: Farben aus dem Logo ableiten, Sportsbar-Stimmung, gut
lesbar am Handy, auch abends in der Kneipe. Umsetzung mit dem frontend-design-Skill.

---

## Umsetzung in Etappen

Nach jeder Etappe schauen wir gemeinsam drauf, bevor die nächste startet.

### Etappe 0 – Grundgerüst ✅

> Erledigt am 03.12.2026. Payload 3.94.2 + Next.js 16.4.6, Admin auf Deutsch, Tailwind 4, Vitest mit
> eigener Testdatenbank (`tests/test.db`). Geprüft: Website und Admin laufen, erster Benutzer ließ sich
> anlegen und einloggen (mit Wegwerf-Datenbank), Test grün, Lint ohne Fehler, TypeScript ohne Fehler.
> Abweichungen von der Vorlage: Docker-Dateien entfernt (waren auf MongoDB ausgelegt, kommen beim
> Hosting neu), Lint-Konfiguration auf das Format von eslint-config-next 16 umgestellt, sharp auf 0.35.6
> (Sicherheitsupdate). Offene Audit-Warnungen stecken in Payloads eigenen Abhängigkeiten → vor Livegang
> erneut prüfen.

1. Ordner als Git-Projekt einrichten und mit dem GitHub-Repo verbinden (`origin`, Branch `main`)
2. Payload-Projekt in einem Zwischenordner mit `npx create-payload-app` anlegen (Vorlage „blank“, SQLite,
   npm) und die Dateien in den Projektordner übernehmen; `Plan.md` bleibt erhalten
3. `.gitignore`, `.env`, `.env.example`
4. Admin-Oberfläche auf Deutsch, Tailwind einrichten, Vitest einrichten

**Fertig, wenn:** `npm run dev` startet, http://localhost:3000/admin zeigt die deutsche Anmeldung, erster
Benutzer lässt sich anlegen.

### Etappe 1 – Das Wichtigste: offen? essen? wo? ✅

> Erledigt am 03.12.2026. Startseite mit Öffnungsstatus als Bierdeckel (rot = offen), Öffnungszeiten,
> kommenden Sondertagen, Anfahrt, Snack-Vorschau und „Sport bei uns“; dazu `/karte`, `/kontakt`,
> `/[slug]` (Impressum, Datenschutz), Header, Footer, eigene 404-Seite, Favicon aus dem Logo-Stern,
> Google-Daten (Titel, Beschreibung, Vorschaubild, schema.org `BarOrPub` mit Sondertagen).
> Design: Farben Eiche/Tresen/Schaum mit Logo-Rot `#b30f0b` und Gold, Schriften Big Shoulders und
> Archivo, lokal ausgeliefert (keine Google-Server beim Seitenaufruf).
> Admin: Uhrzeiten dürfen locker eingegeben werden (`7.30`, `23` → `07:30`, `23:00`), falsche Zeiten
> und gleiche Von/Bis-Zeiten werden mit deutscher Meldung abgelehnt, Sondertage heißen in der Liste
> z.B. „Do, 24.12.2026 – geschlossen (Heiligabend)“, Seiten-Adressen wie `/karte` sind gesperrt.
> Abweichungen: `Zentrale-Bild-2.jpg` gibt es auf der alten Seite nicht mehr (404) → stattdessen das
> Schnitzel-Foto `Unbenannt.jpg`. Neues Feld „Bild beim Hinweis auf die Karte“ auf der Startseite.
> Helle Logo-Variante für den dunklen Hintergrund selbst erzeugt (schwarzes „kneipe“ → Schaum-Farbe).
> Noch zu prüfen/ersetzen: Begrüßungstext (Entwurf), Sport-Text, Getränke, Impressum, Datenschutz
> (alle „[PLATZHALTER]“), E-Mail bleibt leer bis bestätigt.
> Geprüft: 64 Tests grün, Lint ohne Fehler, TypeScript ohne Fehler, `npm run build` ok; Seed zweimal
> ausgeführt ohne Dubletten; Änderung im Admin (Zeit, Sondertag, ausgeblendeter Artikel) nach Neuladen
> sichtbar; unbekannte Adresse → 404; keine Fehler in der Browser-Konsole.

1. Globals: Stammdaten, Öffnungszeiten mit Sondertagen, Startseite
2. Collections: Benutzer, Medien, Kartenkategorien, Karte, Seiten
3. Helfer + Tests: Öffnungsstatus (über Mitternacht, Sondertage), Zeitformat-Prüfung
4. Seed: Stammdaten, Öffnungszeiten, Snacks, Platzhalter-Getränke, Logos, Foto, Impressum/Datenschutz-Platzhalter
5. Seiten: Start (ohne Spiele/News), `/karte`, `/kontakt`, `/[slug]`, Header, Footer
6. Google-Grundlagen: Titel/Beschreibung, Vorschaubild, strukturierte Daten

**Fertig, wenn:** Startseite zeigt den richtigen Öffnungsstatus, Karte und Kontakt kommen aus der Datenbank,
Änderungen im Admin sind nach Neuladen sichtbar, Tests laufen grün.

### Etappe 2 – Spiele und News

1. Collections: Spiele, News (mit „anzeigen bis“)
2. Helfer + Tests: kommende Spiele filtern, aktuelle News filtern
3. Seiten: `/spiele`, `/news`, `/news/[slug]`; Spiele- und News-Block auf der Startseite
4. Ersatztexte für leere Spielliste, ausgeblendete leere Blöcke
5. Seed: Montagsessen-News, 3 Beispielspiele

**Fertig, wenn:** Spiele und News lassen sich im Admin anlegen und erscheinen bzw. verschwinden zur
richtigen Zeit.

### Etappe 3 – Galerie und Feinschliff

1. Collection Galerie, `/galerie` mit Großansicht
2. Seed: Platzhalter-Galeriebilder
3. Design-Feinschliff, Handy-Ansicht prüfen
4. `npm run build` ohne Fehler
5. Abnahme mit dir

---

## Überprüfung

- `npm run dev` → http://localhost:3000 (Website) und http://localhost:3000/admin
- `npm run seed` → Snacks, Öffnungszeiten, Montagsessen-News sichtbar
- `npm test` → alle Logik-Tests grün
- Im Admin Öffnungszeit ändern → Website zeigt nach Neuladen die neue Zeit
- Ungültige Zeit wie `25:99` eintippen → Admin lehnt ab
- Im Admin Sondertag „morgen geschlossen“ anlegen → erscheint auf Start, Kontakt und im Footer
- News als Entwurf → nicht sichtbar; veröffentlichen → sichtbar; „anzeigen bis“ gestern → verschwindet
- Spiel mit Anstoß gestern → fehlt in `/spiele`; morgen → erscheint
- Alle Spiele löschen → `/spiele` zeigt Ersatztext, Startseite blendet Spiele-Block aus
- Bild in Galerie hochladen → erscheint auf `/galerie`
- Strukturierte Daten mit Googles Test für Rich-Suchergebnisse prüfen (Quelltext einfügen, da noch lokal)
- `npm run build` läuft ohne Fehler
- Handy-Ansicht im Browser prüfen

Testfälle Öffnungsstatus:

- Samstag 02:30 → geöffnet (Freitag bis 03:00)
- Dienstag 15:30 → geschlossen (öffnet 16:00)
- 24.12. als Sondertag geschlossen → geschlossen trotz Wochenplan
- Samstag-Sondertag ab 13:00 → 13:30 geöffnet
- Sondertag bis 02:00 → am Folgetag 01:30 noch geöffnet

---

## Deine Entscheidungen

- Öffnungszeiten Mo–Do 16–01, Fr/Sa 15–03, So 15–01
- Bereiche: Basis + Getränkekarte, Fotogalerie, News & Aktionen, Spiele
- Admin-Panel, in dem fast alles änderbar ist
- Sondertage als eigene Einträge
- Facebook-Material vorerst als Platzhalter
- Bauweise Payload CMS + Next.js

## Meine Entscheidungen (zum Gegenlesen)

- Zeitzone überall Europe/Berlin
- News-Slugs werden automatisch aus dem Titel erzeugt
- Kartenkategorien sind im Admin änderbar
- Spiele verschwinden erst 3 Stunden nach Anstoß (laufendes Spiel bleibt sichtbar)
- Abgelaufene News verschwinden aus allen Listen; ihre Detailseite bleibt mit dem Hinweis „Diese Aktion ist
  vorbei“ erreichbar, damit geteilte Links nicht ins Leere führen
- Seed zweimal ausführen löscht nichts (vorhandene Einträge bleiben)
- Seiten-Slugs, die mit festen Seiten kollidieren (spiele, karte, news, galerie, kontakt, admin), sind gesperrt

## Risiken

- Payload/sharp hakt mit Node 26 (laut Prüfung unterstützt) → Fallback Node 24 LTS über nvm (kostenlos)
- Payload-Installer verhält sich im Zwischenordner anders als erwartet → Projekt direkt in neuem Unterordner
  anlegen und Struktur danach anpassen

## Später (vor Livegang, nicht Teil dieses Plans)

- Hosting wählen (kleiner Server, ca. 5–10 €/Monat), Domain umstellen, HTTPS
- Impressum + Datenschutz mit echten Betreiberdaten
- Backups von Datenbank + Bildern
- Echte Fotos, Getränkekarte, Spiele eintragen
