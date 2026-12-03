/**
 * Startdaten für die Zentrale-Website.
 *
 * Aufruf: `npm run seed`
 *
 * Das Skript füllt nur, was noch leer ist bzw. fehlt. Zweimal ausführen löscht oder
 * überschreibt nichts – Änderungen aus dem Admin bleiben erhalten.
 * Erfundene Inhalte sind mit „[PLATZHALTER]“ markiert.
 */
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { berlinDateTime } from '@/lib/games'
import { addDays, toBerlinParts, weekdayOf, type WeekdayKey } from '@/lib/opening-hours'
import { isUploadOf } from './files'
import { heading, paragraph, richText } from './lexical'

const ASSETS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../seed/assets')
const PLACEHOLDER = '[PLATZHALTER]'

const log = (message: string) => console.log(`  ${message}`)

async function ensureMedia(payload: Payload, filename: string, alt: string): Promise<number> {
  const base = filename.slice(0, filename.lastIndexOf('.'))
  const candidates = await payload.find({
    collection: 'media',
    where: { filename: { like: base } },
    limit: 50,
  })
  const existing = candidates.docs.find((doc) => doc.filename && isUploadOf(doc.filename, filename))
  if (existing) return existing.id

  const created = await payload.create({
    collection: 'media',
    data: { alt },
    filePath: path.join(ASSETS, filename),
  })
  log(`Bild hochgeladen: ${filename}`)
  return created.id
}

async function ensureCategory(
  payload: Payload,
  data: { name: string; area: 'food' | 'drinks'; order: number; note?: string },
): Promise<number> {
  const existing = await payload.find({
    collection: 'menu-categories',
    where: { name: { equals: data.name } },
    limit: 1,
  })
  if (existing.docs[0]) return existing.docs[0].id

  const created = await payload.create({ collection: 'menu-categories', data })
  log(`Kategorie angelegt: ${data.name}`)
  return created.id
}

type ItemSeed = {
  name: string
  description?: string
  prices: { size?: string; price: number }[]
  vegetarian?: boolean
}

async function ensureItems(payload: Payload, category: number, items: ItemSeed[]) {
  for (const [index, item] of items.entries()) {
    const existing = await payload.find({
      collection: 'menu-items',
      where: { and: [{ name: { equals: item.name } }, { category: { equals: category } }] },
      limit: 1,
    })
    if (existing.docs[0]) continue

    await payload.create({
      collection: 'menu-items',
      data: { ...item, category, order: (index + 1) * 10, visible: true },
    })
    log(`Karte: ${item.name}`)
  }
}

async function ensurePage(
  payload: Payload,
  data: { title: string; slug: string; description: string; content: ReturnType<typeof richText> },
) {
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: data.slug } },
    limit: 1,
  })
  if (existing.docs[0]) return

  await payload.create({ collection: 'pages', data: { ...data, showInFooter: true } })
  log(`Seite angelegt: /${data.slug}`)
}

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

/** Galerie: das echte Foto von der alten Website plus Platzhalter – nur, solange sie leer ist */
async function ensureGallery(payload: Payload) {
  const { totalDocs } = await payload.count({ collection: 'gallery' })
  if (totalDocs > 0) return

  const items = [
    {
      file: 'Unbenannt.jpg',
      alt: 'Schnitzel mit Bratkartoffeln und ein Schussenrieder Bier auf dem Holztisch der Zentrale',
      caption: 'Schnitzel mit Bratkartoffeln',
    },
    ...[1, 2, 3, 4, 5].map((number) => ({
      file: `galerie/platzhalter-${number}.jpg`,
      alt: `${PLACEHOLDER} Platzhalterbild ${number}`,
      caption:
        number === 1 ? `${PLACEHOLDER} Hier steht die Bildunterschrift, z.B. „Derby-Abend“` : null,
    })),
  ]
  for (const item of items) {
    await payload.create({
      collection: 'gallery',
      data: { alt: item.alt, caption: item.caption },
      filePath: path.join(ASSETS, item.file),
    })
  }
  log(`Galerie: ${items.length} Bilder angelegt`)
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

  // Öffnungszeiten (vom Nutzer bestätigt am 02.12.2026)
  const hours = await payload.findGlobal({ slug: 'opening-hours' })
  if (!hours.weekly?.monday?.from) {
    const day = (from: string, to: string) => ({ open: true, from, to })
    await payload.updateGlobal({
      slug: 'opening-hours',
      data: {
        weekly: {
          monday: day('16:00', '01:00'),
          tuesday: day('16:00', '01:00'),
          wednesday: day('16:00', '01:00'),
          thursday: day('16:00', '01:00'),
          friday: day('15:00', '03:00'),
          saturday: day('15:00', '03:00'),
          sunday: day('15:00', '01:00'),
        },
      },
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

  // Karte: Snacks (echt, von der alten Website)
  const snacks = await ensureCategory(payload, { name: 'Zentrale Snacks', area: 'food', order: 10 })
  await ensureItems(payload, snacks, [
    { name: 'Schinkenkäse Baguette', prices: [{ price: 7 }] },
    { name: 'Salamikäse Baguette', prices: [{ price: 7 }] },
    { name: 'Flammkuchen nach Elsässer Art', prices: [{ price: 9 }] },
    { name: 'Flammkuchen vegetarisch', prices: [{ price: 9 }], vegetarian: true },
    { name: 'Currywurst', description: 'mit Chips und Brötchen', prices: [{ price: 5.5 }] },
    {
      name: 'Currywurst spezial',
      description: 'mit Mayo, Salsa, Zwiebeln, Chips und Brötchen',
      prices: [{ price: 5.5 }],
    },
    { name: 'Stadionrote im Brötchen', prices: [{ price: 4 }] },
    { name: 'Nüssle oder Chips', prices: [{ price: 2.5 }], vegetarian: true },
  ])

  // Karte: Getränke (Platzhalter – echte Getränkekarte folgt)
  const placeholderNote = `${PLACEHOLDER} Sorten und Preise sind Beispiele, die echte Karte folgt.`
  const beer = await ensureCategory(payload, {
    name: 'Bier',
    area: 'drinks',
    order: 20,
    note: placeholderNote,
  })
  await ensureItems(payload, beer, [
    {
      name: 'Pils vom Fass',
      description: PLACEHOLDER,
      prices: [
        { size: '0,3 l', price: 3.5 },
        { size: '0,5 l', price: 4.8 },
      ],
    },
    { name: 'Hefeweizen', description: PLACEHOLDER, prices: [{ size: '0,5 l', price: 5 }] },
  ])
  const softDrinks = await ensureCategory(payload, {
    name: 'Alkoholfrei',
    area: 'drinks',
    order: 30,
    note: placeholderNote,
  })
  await ensureItems(payload, softDrinks, [
    { name: 'Cola', description: PLACEHOLDER, prices: [{ size: '0,4 l', price: 3.8 }] },
    { name: 'Apfelschorle', description: PLACEHOLDER, prices: [{ size: '0,4 l', price: 3.8 }] },
  ])

  // News (echt, von der alten Website)
  await ensureNews(payload, {
    title: 'Montags kocht Jens',
    slug: 'montags-kocht-jens',
    excerpt: 'Jeden Montag ab 18 Uhr gibt es in der Zentrale frisch gekochtes Essen von Jens.',
    image: schnitzel,
  })

  // Spiele (Platzhalter – echte Spiele trägt die Zentrale selbst ein)
  await ensureSampleGames(payload)

  // Galerie (1 echtes Foto, Rest Platzhalter)
  await ensureGallery(payload)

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
