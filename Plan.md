# Zentrale-Website: Neubau mit Payload CMS + Next.js (vorerst nur lokal)

Stand: 03.12.2026 · Fassung 2 · **Etappe 0–3 erledigt** (03.12.2026), wartet auf deine Abnahme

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
- Reservierungsformular / Mailversand, Facebook-/Instagram-Feed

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

- **Benutzer:** Login fürs Admin mit Benutzername und Passwort, ohne E-Mail (alle Benutzer volle Rechte;
  Rollen später möglich)
- **Medien:** Bilder mit Alt-Text, automatische Größen
- **Kartenkategorien:** Name, Bereich (Speisen/Getränke), Reihenfolge
- **Karte:** Name, Beschreibung, Kategorie, Preise je Größe (z.B. 0,3 l / 0,5 l), vegetarisch, sichtbar,
  Reihenfolge
- **News:** Titel, Datum, Titelbild, Text, Entwurf/veröffentlicht, **anzeigen bis** (optional)
- **Spiele:** Anstoß (Datum + Uhrzeit), Heim, Gast, Wettbewerb, Sender, Hinweis, Topspiel ja/nein,
  „Nicht auf der Website zeigen“, Herkunft (von Hand / automatisch aus dem Spielplan)
- **Galerie:** Bild, Bildunterschrift, Reihenfolge
- **Seiten:** Titel, Slug, Text (Impressum, Datenschutz, bei Bedarf weitere)

## Website-Seiten

- `/` **Start:** Logo/Titelbild, Status „Heute geöffnet bis 1 Uhr“ / „Jetzt geschlossen“ (berücksichtigt
  Sondertage), nächste 3 Spiele, aktuelle News, Öffnungszeiten, Anfahrt.
  Blöcke ohne Inhalt (keine Spiele, keine aktuellen News) werden ausgeblendet.
- Kommende Sondertage (nächste 14 Tage) erscheinen auf Start, `/kontakt` und im Footer
- `/spiele`: kommende Spiele nach Tagen gruppiert (nächste 14 Tage, mindestens die nächsten 3 Spiele);
  vergangene fallen automatisch raus.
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
- ~~3 Beispielspiele~~ entfallen seit dem automatischen Spielplan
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

**Fertig, wenn:** `npm run dev` startet, http://localhost:3100/admin zeigt die deutsche Anmeldung, erster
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

### Etappe 2 – Spiele und News ✅

> Erledigt am 03.12.2026. Admin-Listen „Spiele“ und „News“ (mit Entwurf/Veröffentlichen und „anzeigen
> bis“), Seiten `/spiele` (nach Tagen, „Heute“/„Morgen“, Topspiel in Gold, „Läuft gerade“ in den ersten
> 2 Stunden), `/news`, `/news/[slug]`; auf der Startseite „Nächste Spiele“ (3) und „Aktuelles“ (3),
> beide verschwinden ohne Inhalt. Navigation: Spiele, Karte, News, Kontakt (am Handy eigene Zeile).
> Ergänzungen: News haben einen Pflicht-„Kurztext“ (Übersicht, Startseite, Google) und optional „Mehr
> Text“; „Gast“ ist optional für Events ohne Gegner (Formel 1, Darts); der Anstoß gilt immer in
> deutscher Zeit, auch wenn der Admin aus einer anderen Zeitzone bedient wird; Admin-Gruppen neu:
> Aktuelles (Spiele, News, Öffnungszeiten), Karte, Inhalte, Einstellungen (Benutzer, Stammdaten).
> Seed: Bilder werden auch dann wiedererkannt, wenn Payload sie umbenannt hat (`Bild-1.jpg`).
> Beispielspiele kommen nur, solange gar keine Spiele eingetragen sind.
> Geprüft: 99 Tests grün, Lint ohne Fehler, TypeScript ohne Fehler, `npm run build` ok. Mit
> Wegwerf-Datenbank: Entwurf unsichtbar (Website und öffentliche API), veröffentlicht sichtbar, „anzeigen
> bis“ heute sichtbar, gestern weg (Detailseite mit „Diese Aktion ist vorbei“ und `noindex`); Spiel
> gestern weg, vor 1 Std. „Läuft gerade“, vor 2:46 Std. noch da, vor 3:03 Std. weg, morgen da; alle
> Spiele gelöscht → Ersatztext, Startseiten-Block weg; Spiel im Admin mit Browser auf New-York-Zeit
> eingetragen → 18:30 deutscher Zeit gespeichert; leere Adresse wird aus dem Titel gebildet.

1. Collections: Spiele, News (mit „anzeigen bis“)
2. Helfer + Tests: kommende Spiele filtern, aktuelle News filtern
3. Seiten: `/spiele`, `/news`, `/news/[slug]`; Spiele- und News-Block auf der Startseite
4. Ersatztexte für leere Spielliste, ausgeblendete leere Blöcke
5. Seed: Montagsessen-News, 3 Beispielspiele

**Fertig, wenn:** Spiele und News lassen sich im Admin anlegen und erscheinen bzw. verschwinden zur
richtigen Zeit.

### Zwischenschritt nach Etappe 2 – eigener Port und Docker ✅

> Erledigt am 03.12.2026 auf Wunsch: Port 3000 und 3010 sind auf dem Rechner belegt → `npm run dev` und
> `npm start` laufen auf **3100**. Docker (neu, ersetzt die entfernte MongoDB-Vorlage):
> `docker compose up --build -d` startet die Seite im Live-Modus auf **3200** mit eigener Datenbank und
> eigenen Bildern (Docker-Volumes); beim ersten Start legt eine Migration die Tabellen an und der Seed spielt die
> Startdaten ein. Neue Regel: nach Feldänderungen `npm run migrate:create`. Geprüft: Bauen, erster Start,
> Neustart ohne doppelte Startdaten, alle Seiten 200, Bilder, erster Benutzer und ein Spiel über den
> Admin angelegt → erscheint auf /spiele mit richtiger Uhrzeit.
> Damals offen, in Etappe 3 geklärt und behoben (siehe dort): Ein Testlauf ist zweimal einmalig
> ausgefallen (API-Test aus der Vorlage), in ~15 Wiederholungen nicht nachstellbar. Die
> Playwright-Tests der Vorlage prüften noch deren Startseite → in Etappe 3 ersetzt.

### Etappe 3 – Galerie und Feinschliff ✅

> Erledigt am 03.12.2026, Abnahme steht aus. Admin-Liste „Galerie“ (Inhalte): Fotos einzeln oder mit
> „Mehrere Dateien hochladen“, Pflicht-Bildbeschreibung, optionale Bildunterschrift, Reihenfolge per
> Ziehen (oder Tastatur); Fotos über 2400 px werden beim Hochladen verkleinert. `/galerie`: Raster, das
> erste Bild groß; Großansicht mit Blättern (Pfeile, Pfeiltasten, Wischen am Handy), „Bild X von N“,
> Schließen mit Esc; ohne JavaScript öffnet der Link das Bild direkt. Ohne Bilder: Ersatztext mit
> Facebook-Link. Seed: das Schnitzel-Foto plus 5 selbst erzeugte Platzhalterbilder (Farbflächen mit
> Stern, „[PLATZHALTER]“ in der Bildbeschreibung).
> Feinschliff: Das Titelbild der Startseite wird jetzt angezeigt (war im Admin, fehlte auf der Seite);
> `sitemap.xml` und `robots.txt` für Google (Admin und API ausgenommen); Navigation um „Galerie“
> ergänzt und für 320 px schmale Handys enger gesetzt („Kontakt“ wurde abgeschnitten); helles Rot
> `#ee6058` statt des alten Tons, damit roter Text auf dunklem Grund die Kontrastregel (WCAG AA)
> erfüllt; der Bierdeckel ragte beim Landen kurz über den Rand und machte die Seite am Handy kurz
> seitlich verschiebbar → abgeschnitten.
> Browser-Tests: Die Playwright-Tests der Vorlage (legten einen Testbenutzer in der echten Datenbank an
> und prüften die Vorlagen-Startseite) sind ersetzt durch 7 eigene, die nur lesen, je als Computer und
> als Handy: Navigation, alle Seiten, 320 px ohne seitliches Scrollen, Großansicht, 404-Seite, Admin
> auf Deutsch, Sitemap/robots/strukturierte Daten. Dafür musste der Testbrowser (Chromium) einmal
> heruntergeladen werden: ca. 550 MB statt der angekündigten ~300 MB, laufende Kosten keine.
> Geprüft: 105 Tests grün, 14 Browser-Tests grün gegen `npm run dev` und gegen Docker, Lint und
> TypeScript ohne Fehler, `npm run build` ok; Docker-Update einer bestehenden Datenbank um die Galerie
> per Migration ok; Reihenfolge im Admin geändert → Website folgt.
> Gefunden und eingegrenzt: Im Entwicklungsmodus (`npm run dev`) scheitert nach einer neuen Liste der
> zweite Start einmal mit „index … already exists“ (Fehler in drizzle-kit 0.31.7, auf Kopie
> nachgestellt: Start 1 ok, Start 2 einmal Fehler 500, danach ok). Steht in der README unter „Wenn
> etwas hakt“; Docker/Hosting nutzen Migrationen und sind nicht betroffen.
> Damit ist auch der einmalige Testausfall (siehe Zwischenschritt) erklärt: Die Testdatenbank blieb
> zwischen den Läufen liegen. Nachgestellt (Lauf 1 grün, Lauf 2 ein Fehler, Lauf 3 grün) und behoben:
> Jeder Testlauf beginnt jetzt mit leerer Testdatenbank; dieselbe Folge danach 3× grün.

1. Collection Galerie, `/galerie` mit Großansicht
2. Seed: Platzhalter-Galeriebilder
3. Design-Feinschliff, Handy-Ansicht prüfen
4. `npm run build` ohne Fehler
5. Abnahme mit dir

### Änderung bei der Abnahme – Anmeldung mit Benutzername ✅

> 03.12.2026 auf deinen Wunsch: Im Admin meldet man sich mit Benutzername und Passwort an, eine
> E-Mail braucht es nicht mehr (Payload-Standard war E-Mail – von der Vorlage übernommen, nie
> gefragt). Groß-/Kleinschreibung beim Benutzernamen ist egal. Passwort vergessen: Ein anderer
> Benutzer setzt es unter Einstellungen → Benutzer → „Passwort ändern“ neu (E-Mail-Versand gibt es
> ohnehin nicht).
> Dabei gefunden: Payload/drizzle-kit erzeugt für diese Änderung fehlerhaftes SQL (kopiert eine
> Spalte „username“, die es noch nicht gibt). In der Migration für Docker/Hosting von Hand behoben:
> Bestehende Benutzer bekommen ihre bisherige E-Mail als Benutzernamen. Auf einer Kopie mit zwei
> Benutzern geprüft (Anmelden ok, falsches Passwort abgelehnt). Im Entwicklungsmodus scheiterte der
> automatische Abgleich bei jedem Start; deine lokale Datenbank habe ich (nach Sicherung) mit
> denselben Schritten wie die Migration umgestellt, danach 3 Starts ohne Fehler.
> Geprüft: 107 Tests (neu: Anlegen ohne E-Mail, Anmelden mit Benutzername), 14 Browser-Tests gegen
> `npm run dev` und Docker (neu: Admin zeigt Benutzername, kein E-Mail-Feld), im Browser erster
> Benutzer angelegt, ab- und mit „JENS“ wieder angemeldet, „Passwort ändern“ bei anderem Benutzer
> sichtbar; Lint, TypeScript, `npm run build` ok.

### Passwort vergessen ohne E-Mail ✅

> 03.12.2026: Payloads Link „Passwort vergessen?“ versprach eine Mail, die nie ankommt → ausgeblendet,
> `/admin/forgot` leitet zur Anmeldung um. Unter dem Anmeldeformular steht stattdessen: Ein anderer
> Benutzer kann das Passwort im Admin neu setzen. Für den Fall, dass niemand mehr reinkommt:
> `npm run passwort-neu -- <name>` (auch in Docker), fragt das Passwort verdeckt zweimal ab und hebt
> die Sperre nach 5 Fehlversuchen auf.
> Geprüft: 110 Tests (neu: Passwort setzen, altes ungültig, Sperre aufgehoben, unbekannter Name),
> 16 Browser-Tests gegen `npm run dev` und Docker (neu: Umleitung), im Browser Anmeldeseite ohne Link
> mit Hinweis; Befehl auf Wegwerf-Kopie: ohne Namen, verschiedene Eingaben, falscher Name, Erfolg
> (altes Passwort 401, neues 200), im simulierten Terminal bleibt die Eingabe unsichtbar; im
> Docker-Container lauffähig; Lint, TypeScript, `npm run build` ok.

### Spielplan automatisch ✅

> 09.12.2026: Bundesliga, DFB-Pokal und Champions League kommen von selbst in die Liste „Spiele“ –
> aus OpenLigaDB (kostenlos, ohne Konto), alle 6 Stunden über Payloads Zeitplan, in Docker zusätzlich
> beim Start, von Hand mit `npm run spielplan`. Übernommen wird ein Spiel, sobald seine Anstoßzeit
> feststeht (Platzhalter-Spieltage, an denen alle gleichzeitig beginnen, werden übersprungen; Stand
> heute bis 24.01. Bundesliga, Champions League bis 27.01.). Sender nach den Rechten bis 2028/29:
> Bundesliga Fr/Sa/unter der Woche Sky, sonntags DAZN, Pokal Sky, Champions League DAZN.
> Admin: Anstoß, Teams und Wettbewerb automatischer Spiele gesperrt; Sender (z.B. „Prime Video“),
> Hinweis, Topspiel und „Nicht auf der Website zeigen“ bleiben frei und werden vom Abgleich nie
> überschrieben. VfB-Spiele sind Topspiel und stehen bei gleicher Anstoßzeit oben. Startseite: immer
> die nächsten 3 Spiele; `/spiele`: 14 Tage, in Pausen mindestens der erste Spieltag danach.
> Beispielspiele aus den Startdaten entfallen.
> Geprüft: 165 Tests (neu: Regeln mit gekürzten echten OpenLigaDB-Daten, Abgleich mit Testdatenbank,
> Sperre im Admin, Anzeige in der Winterpause), 20 Browser-Tests gegen `npm run dev` und Docker;
> Migrationen auf leerer Datenbank und in Docker; echter Abgleich zweimal (zweiter Lauf „nichts
> geändert“); im Browser Startseite, `/spiele` am Handy und gesperrte Felder im Admin; Lint,
> TypeScript, `npm run build` ok.

### Bierdeckel am Bundesliga-Wochenende ✅

> 09.12.2026: Steht samstags oder sonntags ein Bundesligaspiel im Spielplan, zeigt der Bierdeckel ab
> 15:00 „geöffnet“ (Anlass „Bundesliga“), geschlossen wird wie im Wochenplan. Die Uhrzeit ist im Admin
> unter Öffnungszeiten änderbar („An Bundesliga-Wochenenden geöffnet ab“, leer = aus); eingetragene
> Sondertage gehen vor; die Sondertag-Liste im Footer bleibt unberührt.
> Geprüft: 177 Tests (neu: Sa/So mit und ohne Spiel, vor 15:00, Sondertag geht vor, Feld leer,
> früherer Wochenplan bleibt, geschlossener Tag bleibt zu), mit echten Daten für 12./13.12. (geöffnet
> ab 15:00) und 26./27.12. (Winterpause, ab 17:00), 20 Browser-Tests gegen `npm run dev` und Docker,
> Migration auf leerer Datenbank und in Docker, `npm run build` ok.

---

## Überprüfung

- `npm run dev` → http://localhost:3200 (Website) und http://localhost:3200/admin
- `docker compose up --build -d` → http://localhost:3200 (Live-Modus mit eigener Datenbank)
- `npm run seed` → Snacks, Öffnungszeiten, Montagsessen-News sichtbar
- `npm test` → alle Logik-Tests grün
- `npm run test:e2e` → Browser-Tests als Computer und Handy grün (gegen Docker: `E2E_BASE_URL=http://localhost:3200`)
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
- Anmeldung im Admin mit Benutzername und Passwort, keine E-Mail
- Ein Port für alles: 3200 (Entwicklung und Docker, nicht gleichzeitig; seit 09.12.2026, vorher Entwicklung 3100)
- Bauweise Payload CMS + Next.js

## Meine Entscheidungen (zum Gegenlesen)

- Zeitzone überall Europe/Berlin
- News-Slugs werden automatisch aus dem Titel erzeugt
- Kartenkategorien sind im Admin änderbar
- Spiele verschwinden erst 3 Stunden nach Anstoß (laufendes Spiel bleibt sichtbar); „Läuft gerade“ steht
  in den ersten 2 Stunden dran
- Anstoßzeiten gelten immer in deutscher Zeit (Europe/Berlin), egal wo der Admin bedient wird
- News bekommen einen kurzen Pflichttext; längerer Text ist optional
- Abgelaufene News verschwinden aus allen Listen; ihre Detailseite bleibt mit dem Hinweis „Diese Aktion ist
  vorbei“ erreichbar, damit geteilte Links nicht ins Leere führen
- Seed zweimal ausführen löscht nichts (vorhandene Einträge bleiben)
- Seiten-Slugs, die mit festen Seiten kollidieren (spiele, karte, news, galerie, kontakt, admin), sind gesperrt
- Spielplan: alle Spiele von Bundesliga, DFB-Pokal und Champions League (von dir gewählt); VfB-Spiele als
  Topspiel; Abgleich alle 6 Stunden; ein Spiel erscheint, sobald seine Anstoßzeit feststeht
- `/spiele` zeigt 14 Tage im Voraus, mindestens aber die nächsten 3 Spiele mit ihrem ganzen Tag
- Automatische Spiele: Anstoß, Teams, Wettbewerb gesperrt; Sender bleibt änderbar (Prime Video)
- Bundesliga-Wochenende: früher geöffnet nur samstags/sonntags, schließen wie im Wochenplan, Sondertage gehen vor

## Risiken

- Payload/sharp hakt mit Node 26 (laut Prüfung unterstützt) → Fallback Node 24 LTS über nvm (kostenlos)
- Payload-Installer verhält sich im Zwischenordner anders als erwartet → Projekt direkt in neuem Unterordner
  anlegen und Struktur danach anpassen

## Checkliste vor dem Livegang

Stand 09.12.2026. Erledigtes abhaken (`[x]`). In Klammern steht, wer es machen muss.

### 1. Rechtliches (Pflicht)

- [ ] **Impressum mit echten Daten (§ 5 DDG):** Inhaber Uwe Marchl, Anschrift, Telefon und E-Mail stehen
  drin (vom Türschild). Offen, als „[PLATZHALTER]“ markiert: USt-ID, falls vorhanden, und ob die Behörde
  der Gaststättenerlaubnis genannt werden muss. *(Wirt)*
- [ ] **Datenschutzerklärung:** Entwurf liegt vor (Claude-Doc). Es fehlen Hoster mit Anschrift und
  Serverstandort, die Speicherdauer der Server-Logs und das Datum. Danach prüfen per Generator wie
  eRecht24 oder Anwalt und auf die Seite übernehmen. *(Hoster-Wahl, dann Claude)*
- [ ] **Auftragsverarbeitungsvertrag (AVV)** mit dem Hoster abschließen (meist per Klick).
- [ ] **Zusatzstoffe & Allergene** mit der echten Karte abgleichen – für falsche Angaben haftet der Wirt.
  *(Wirt/Ellen)*
- [ ] **Bildrechte der 22 Fotos:** Wer hat sie gemacht? Sind Personen erkennbar → Einverständnis.

### 2. Inhalte prüfen *(Wirt/Ellen)*

- [ ] Platzhaltertext auf `/spiele` ersetzen (Admin → Startseite → Sport-Text)
- [ ] Fakten gegenlesen: Telefon 07121 1394604, E-Mail email@zentrale-rt.com, Öffnungszeiten, Hinweis,
  Bundesliga-Wochenende ab 15:00
- [ ] Karte: Preise und Namen gegen die aktuelle Canva-Karte
- [ ] Begrüßungstext und News „Montags kocht Jens“ – stimmt das noch?
- [ ] Instagram ist leer – gibt es einen Account? Facebook-Link richtig?
- [ ] Die 3 alten Beispielspiele mit „[PLATZHALTER]“ im Admin löschen (auf der Website schon unsichtbar)

### 3. Admin und Zugänge

- [ ] **Mindestens zwei Benutzer** anlegen (z.B. Wirt + Vertretung). Mit nur einem hilft bei vergessenem
  Passwort nur der Notfall-Befehl auf dem Server.
- [ ] Starke Passwörter, je Person ein eigenes Konto
- [ ] Kurze Einweisung: Spiel ausblenden, „Prime Video“ als Sender, Sondertage, News mit „anzeigen bis“

### 4. Hosting und Domain *(Technik, Claude kann das vorbereiten)*

- [ ] **Server wählen:** kleiner Server mit Docker, ca. 5–10 €/Monat (z.B. Hetzner, Netcup). Das
  WordPress-Paket bei All-Inkl reicht nicht (Node nötig).
- [ ] **Live-Adresse setzen:** `NEXT_PUBLIC_SERVER_URL=https://zentrale-rt.com` – sonst zeigen Sitemap,
  Teilen-Vorschau und Google-Daten auf `localhost`
- [ ] **Eigenes `PAYLOAD_SECRET`** für den Server (nicht das lokale)
- [ ] **HTTPS:** Let's-Encrypt-Zertifikat, erneuert sich automatisch (z.B. über Caddy), kostenlos
- [ ] **Domain umstellen:** nur den Eintrag für die Website auf den neuen Server. **E-Mail (MX-Einträge)
  bei All-Inkl lassen**, sonst kommen keine Mails mehr an.
- [ ] `www` auf ohne `www` umleiten (oder umgekehrt)
- [ ] **Alte WordPress-Seite vorher sichern** und ihre Adressen auf die neuen Seiten umleiten, damit
  Google-Links nicht ins Leere führen
- [ ] **Welche Datenbank geht live?** Empfehlung: auf dem Server frisch anlegen (Migrationen +
  Startdaten), echte Inhalte dann im Live-Admin pflegen. Die lokale `zentrale.db` ist nur zum Entwickeln.

### 5. Laufender Betrieb *(Claude kann das einrichten)*

- [ ] **Tägliche Sicherung** von Datenbank und Bildern, außerhalb des Servers – Zurückspielen einmal testen
- [ ] **Erreichbarkeit überwachen** (kostenlose Dienste schicken eine Mail, wenn die Seite ausfällt)
- [ ] **Updates** von Payload und Next etwa monatlich, Sicherheitsupdates sofort
- [ ] Spielplan-Abgleich auf dem Server prüfen (Log nach dem Start)

### 6. Google

- [ ] Google Search Console: Domain bestätigen, Sitemap einreichen
- [ ] Google-Unternehmensprofil: Link zur Website, Öffnungszeiten gleich wie auf der Website
- [ ] Teilen-Vorschau testen (Link z.B. per WhatsApp verschicken)

### 7. Letzter Test vor dem Umschalten

- [ ] Auf echten Handys durchklicken (iPhone und Android)
- [ ] Browser-Tests gegen den Live-Server: `E2E_BASE_URL=https://zentrale-rt.com npm run test:e2e`
- [ ] Im Live-Admin anmelden, Spiel und News anlegen, Foto hochladen

**Laufende Kosten:** Server ca. 5–10 €/Monat. Domain und E-Mail bleiben wie bisher bei All-Inkl.
OpenLigaDB, Zertifikat und Search Console sind kostenlos.
