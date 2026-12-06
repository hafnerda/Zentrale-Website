/**
 * Startdaten für die Zentrale-Website.
 *
 * Aufruf: `npm run seed`
 *
 * Das Skript füllt nur, was noch leer ist bzw. fehlt. Zweimal ausführen löscht oder
 * überschreibt nichts – Änderungen aus dem Admin bleiben erhalten.
 * Erfundene Inhalte sind mit „[PLATZHALTER]“ markiert.
 */
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { berlinDateTime } from '@/lib/games'
import { addDays, toBerlinParts, weekdayOf, type WeekdayKey } from '@/lib/opening-hours'
import { HOURS_NOTE, WEEKLY_HOURS, additivesPage, holidaySpecialDays } from './hinweise'
import {
  PLACEHOLDER,
  addGalleryPhotos,
  addSchnitzelPhoto,
  createMenu,
  ensureMedia,
  ensurePage,
  log,
} from './helpers'
import { heading, paragraph, richText } from './lexical'

/** Nächster Tag mit diesem Wochentag ab morgen (Berliner Kalender) */
function nextWeekday(weekday: WeekdayKey): string {
  let dateKey = addDays(toBerlinParts(new Date()).dateKey, 1)
  while (weekdayOf(dateKey) !== weekday) dateKey = addDays(dateKey, 1)
  return dateKey
}

async function ensureNews(
  payload: Payload,
  data: { title: string; slug: string; excerpt: string; image?: number },
) {
  const existing = await payload.find({
    collection: 'news',
    where: { slug: { equals: data.slug } },
    draft: true,
    limit: 1,
  })
  if (existing.docs[0]) return

  await payload.create({
    collection: 'news',
    data: { ...data, publishedAt: new Date().toISOString(), _status: 'published' },
  })
  log(`News angelegt: ${data.title}`)
}

/** Beispielspiele nur, solange noch gar keine Spiele eingetragen sind */
async function ensureSampleGames(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'games' })
  if (totalDocs > 0) return

  const saturday = nextWeekday('saturday')
  const tuesday = nextWeekday('tuesday')
  const note = `${PLACEHOLDER} Beispielspiel, bitte im Admin löschen`
  const games = [
    {
      kickoff: berlinDateTime(saturday, '15:30'),
      home: 'Bundesliga-Konferenz',
      competition: 'Bundesliga',
      channel: 'Sky',
    },
    {
      kickoff: berlinDateTime(saturday, '18:30'),
      home: 'VfB Stuttgart',
      away: 'FC Bayern München',
      competition: 'Bundesliga',
      channel: 'Sky',
      highlight: true,
    },
    {
      kickoff: berlinDateTime(tuesday, '21:00'),
      home: 'Borussia Dortmund',
      away: 'Real Madrid',
      competition: 'Champions League',
      channel: 'Prime Video',
    },
  ]
  for (const game of games) {
    await payload.create({
      collection: 'games',
      data: { ...game, kickoff: game.kickoff.toISOString(), kickoff_tz: 'Europe/Berlin', note },
    })
  }
  log(`${games.length} Beispielspiele angelegt`)
}

/** Galerie: die Fotos der Zentrale, dahinter das Schnitzel-Foto – nur, solange sie leer ist */
async function ensureGallery(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'gallery' })
  if (totalDocs > 0) return

  await addGalleryPhotos(payload)
  await addSchnitzelPhoto(payload)
}

/** Karte aus karte.ts – nur, solange noch keine Positionen eingetragen sind */
async function ensureMenu(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'menu-items' })
  if (totalDocs > 0) return

  await createMenu(payload)
}

async function seed() {
  const payload = await getPayload({ config })
  console.log('Startdaten werden eingespielt …')

  // Bilder
  const logo = await ensureMedia(
    payload,
    'Zentrale_mitStern_2farbig_1225.png',
    'Logo der Zentrale Kneipe: roter Stern mit Z und Schriftzug',
  )
  const logoOnDark = await ensureMedia(
    payload,
    'Zentrale_mitStern_hell.png',
    'Logo der Zentrale Kneipe für dunkle Hintergründe',
  )
  const schnitzel = await ensureMedia(
    payload,
    'Unbenannt.jpg',
    'Schnitzel mit Bratkartoffeln und ein Schussenrieder Bier auf dem Holztisch der Zentrale',
  )

  // Stammdaten
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (!settings.name) {
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        name: 'Zentrale',
        slogan: 'Kneipe & Sportsbar am Burgplatz',
        description:
          'Die Zentrale am Burgplatz 1 in Reutlingen: Kneipe und Sportsbar mit kühlem Bier, Fußball live und Snacks – und montags kocht Jens.',
        logo,
        logoOnDark,
        shareImage: logo,
        address: {
          street: 'Burgplatz 1',
          district: 'Innenstadt',
          postalCode: '72764',
          city: 'Reutlingen',
        },
        // E-Mail bewusst leer: email@zentrale-rt.com ist nicht bestätigt
        contact: { phone: '07121 1394604', email: null },
        social: {
          facebook: 'https://www.facebook.com/people/Zentrale/100069226243568/',
          instagram: null,
        },
      },
    })
    log('Stammdaten eingetragen')
  }

  // Öffnungszeiten (aus der Canva-Karte, vom Nutzer bestätigt am 06.12.2026)
  const hours = await payload.findGlobal({ slug: 'opening-hours' })
  if (!hours.weekly?.monday?.from) {
    await payload.updateGlobal({
      slug: 'opening-hours',
      data: { weekly: WEEKLY_HOURS, note: HOURS_NOTE, specialDays: holidaySpecialDays() },
    })
    log('Öffnungszeiten eingetragen')
  }

  // Startseite
  const homepage = await payload.findGlobal({ slug: 'homepage' })
  if (!homepage.welcomeText) {
    await payload.updateGlobal({
      slug: 'homepage',
      data: {
        welcomeTitle: 'Servus in der Zentrale',
        welcomeText:
          'Mitten in der Reutlinger Innenstadt, direkt am Burgplatz: Hier gibt es kühles Bier, Fußball live und ehrliche Snacks. Und montags ab 18 Uhr kocht Jens.',
        menuImage: schnitzel,
        sportTitle: 'Sport bei uns',
        sportText: `${PLACEHOLDER} Hier steht, welche Ligen und Sender ihr zeigt – zum Beispiel Bundesliga, Champions League und Länderspiele.`,
      },
    })
    log('Startseite eingetragen')
  }

  // Karte (aus der Canva-Karte)
  await ensureMenu(payload)

  // News (echt, von der alten Website)
  await ensureNews(payload, {
    title: 'Montags kocht Jens',
    slug: 'montags-kocht-jens',
    excerpt: 'Jeden Montag ab 18 Uhr gibt es in der Zentrale frisch gekochtes Essen von Jens.',
    image: schnitzel,
  })

  // Spiele (Platzhalter – echte Spiele trägt die Zentrale selbst ein)
  await ensureSampleGames(payload)

  // Galerie (Fotos aus dem Ordner fotos/, verkleinert)
  await ensureGallery(payload)

  // Hinweisseite zur Karte
  await ensurePage(payload, additivesPage())

  // Rechtsseiten (Platzhalter – müssen vor dem Livegang ausgefüllt werden)
  await ensurePage(payload, {
    title: 'Impressum',
    slug: 'impressum',
    description: 'Impressum der Zentrale Kneipe in Reutlingen.',
    content: richText(
      heading('Angaben zum Betreiber'),
      paragraph(
        `${PLACEHOLDER} Muss vor dem Livegang ausgefüllt werden: Name des Betreibers, Anschrift, Kontakt und ggf. Umsatzsteuer-ID.`,
      ),
    ),
  })
  await ensurePage(payload, {
    title: 'Datenschutz',
    slug: 'datenschutz',
    description: 'Datenschutzerklärung der Zentrale Kneipe in Reutlingen.',
    content: richText(
      heading('Datenschutzerklärung'),
      paragraph(
        `${PLACEHOLDER} Muss vor dem Livegang erstellt werden. Die Website setzt keine Tracking-Cookies und bindet keine Karten oder Schriften von außen ein.`,
      ),
    ),
  })

  console.log('Fertig.')
}

await seed()
process.exit(0)
