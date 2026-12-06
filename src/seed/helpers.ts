/**
 * Bausteine für `npm run seed` (frische Datenbank) und `npm run seed:update` (bestehende Datenbank).
 */
import path from 'path'
import { fileURLToPath } from 'url'
import type { Payload } from 'payload'

import { toDateKey } from '@/lib/opening-hours'
import { isUploadOf } from './files'
import { GALLERY_PHOTOS } from './galerie'
import { holidaySpecialDays } from './hinweise'
import { MENU } from './karte'
import type { richText } from './lexical'

export const ASSETS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../seed/assets',
)
export const PLACEHOLDER = '[PLATZHALTER]'

export const log = (message: string) => console.log(`  ${message}`)

export async function ensureMedia(
  payload: Payload,
  filename: string,
  alt: string,
): Promise<number> {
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

export async function ensurePage(
  payload: Payload,
  data: {
    title: string
    slug: string
    description: string
    content: ReturnType<typeof richText>
    showInFooter?: boolean
  },
) {
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: data.slug } },
    limit: 1,
  })
  if (existing.docs[0]) return

  await payload.create({ collection: 'pages', data: { showInFooter: true, ...data } })
  log(`Seite angelegt: /${data.slug}`)
}

// Karte

/** Legt die komplette Karte aus karte.ts an */
export async function createMenu(payload: Payload) {
  for (const [categoryIndex, { items, ...category }] of MENU.entries()) {
    const created = await payload.create({
      collection: 'menu-categories',
      data: { ...category, order: (categoryIndex + 1) * 10 },
    })
    for (const [index, item] of items.entries()) {
      await payload.create({
        collection: 'menu-items',
        data: { ...item, category: created.id, order: (index + 1) * 10, visible: true },
      })
    }
  }
  const count = MENU.reduce((sum, category) => sum + category.items.length, 0)
  log(`Karte angelegt: ${MENU.length} Kategorien, ${count} Positionen`)
}

/** Löscht alle Kartenpositionen und Kategorien */
export async function deleteMenu(payload: Payload) {
  const items = await payload.delete({ collection: 'menu-items', where: { id: { exists: true } } })
  const categories = await payload.delete({
    collection: 'menu-categories',
    where: { id: { exists: true } },
  })
  log(`Alte Karte gelöscht: ${categories.docs.length} Kategorien, ${items.docs.length} Positionen`)
}

// Galerie

const SCHNITZEL = {
  file: 'Unbenannt.jpg',
  alt: 'Schnitzel mit Bratkartoffeln und ein Schussenrieder Bier auf dem Holztisch der Zentrale',
  caption: 'Schnitzel mit Bratkartoffeln',
}

async function galleryFilenames(payload: Payload): Promise<string[]> {
  const { docs } = await payload.find({ collection: 'gallery', limit: 1000, depth: 0 })
  return docs.map((doc) => doc.filename ?? '')
}

/** Sind alle Fotos aus galerie.ts schon in der Galerie? */
export async function hasAllGalleryPhotos(payload: Payload): Promise<boolean> {
  const filenames = await galleryFilenames(payload)
  return GALLERY_PHOTOS.every(({ file }) => filenames.some((name) => isUploadOf(name, file)))
}

/** Hängt die Fotos aus galerie.ts an, die noch fehlen (in dieser Reihenfolge) */
export async function addGalleryPhotos(payload: Payload) {
  const filenames = await galleryFilenames(payload)
  let added = 0
  for (const { file, alt } of GALLERY_PHOTOS) {
    if (filenames.some((name) => isUploadOf(name, file))) continue
    await payload.create({
      collection: 'gallery',
      data: { alt },
      filePath: path.join(ASSETS, 'galerie', file),
    })
    added++
  }
  log(`Galerie: ${added} Fotos hinzugefügt`)
}

/** Das Schnitzel-Foto von der alten Website, als letztes Bild der Galerie */
export async function addSchnitzelPhoto(payload: Payload) {
  await payload.create({
    collection: 'gallery',
    data: { alt: SCHNITZEL.alt, caption: SCHNITZEL.caption },
    filePath: path.join(ASSETS, SCHNITZEL.file),
  })
  log('Galerie: Schnitzel-Foto ans Ende gestellt')
}

/**
 * Löscht Platzhalterbilder und das Schnitzel-Foto aus der Galerie.
 * Gibt zurück, ob das Schnitzel-Foto da war (dann wird es hinter den neuen Fotos wieder angelegt).
 */
export async function removePlaceholderAndSchnitzelPhotos(payload: Payload): Promise<boolean> {
  const placeholders = await payload.delete({
    collection: 'gallery',
    where: { alt: { contains: PLACEHOLDER } },
  })
  if (placeholders.docs.length > 0) {
    log(`Galerie: ${placeholders.docs.length} Platzhalterbilder gelöscht`)
  }

  const { docs } = await payload.find({ collection: 'gallery', limit: 1000, depth: 0 })
  const schnitzel = docs.filter((doc) => doc.filename && isUploadOf(doc.filename, SCHNITZEL.file))
  for (const doc of schnitzel) {
    await payload.delete({ collection: 'gallery', id: doc.id })
  }
  return schnitzel.length > 0
}

// Öffnungszeiten

type SpecialDayRow = { date: string }

/** Feiertage aus hinweise.ts, die in `existing` noch fehlen */
export function missingHolidays<T extends SpecialDayRow>(existing: T[]) {
  const known = new Set(existing.map((day) => toDateKey(day.date)))
  return holidaySpecialDays().filter((day) => !known.has(toDateKey(day.date)))
}
