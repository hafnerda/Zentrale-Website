import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media, MenuCategory, MenuItem, OpeningHour } from '@/payload-types'
import type { OpeningHours } from './opening-hours'

export const getPayloadClient = cache(() => getPayload({ config }))

/** Adresse der Website, z.B. für Teilen-Vorschau und Google-Daten */
export const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)

/**
 * Stammdaten, Öffnungszeiten und Startseite – einmal pro Anfrage geladen.
 * `connection()` sorgt dafür, dass nichts beim Bauen eingefroren wird:
 * Admin-Änderungen und der Öffnungsstatus sind bei jedem Aufruf aktuell.
 */
export const getSiteData = cache(async () => {
  await connection()
  const payload = await getPayloadClient()
  const [settings, openingHours, homepage] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
    payload.findGlobal({ slug: 'opening-hours' }),
    payload.findGlobal({ slug: 'homepage', depth: 1 }),
  ])
  return { settings, hours: toOpeningHours(openingHours), homepage }
})

export const getFooterPages = cache(async () => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { showInFooter: { equals: true } },
    select: { title: true, slug: true },
    sort: 'title',
    limit: 20,
  })
  return docs
})

export type MenuSection = { category: MenuCategory; items: MenuItem[] }

/** Karte nach Kategorien, nur sichtbare Positionen, leere Kategorien fallen weg */
export const getMenu = cache(async () => {
  await connection()
  const payload = await getPayloadClient()
  const [categories, items] = await Promise.all([
    payload.find({ collection: 'menu-categories', sort: 'order', limit: 100 }),
    payload.find({
      collection: 'menu-items',
      where: { visible: { equals: true } },
      sort: 'order',
      depth: 0,
      limit: 500,
    }),
  ])

  const sections: MenuSection[] = categories.docs.map((category) => ({
    category,
    items: items.docs.filter((item) => item.category === category.id),
  }))
  const filled = sections.filter((section) => section.items.length > 0)

  return {
    food: filled.filter((section) => section.category.area === 'food'),
    drinks: filled.filter((section) => section.category.area === 'drinks'),
  }
})

export function toOpeningHours(doc: OpeningHour): OpeningHours {
  const weekly = doc.weekly ?? {}
  return {
    weekly: {
      monday: weekly.monday ?? {},
      tuesday: weekly.tuesday ?? {},
      wednesday: weekly.wednesday ?? {},
      thursday: weekly.thursday ?? {},
      friday: weekly.friday ?? {},
      saturday: weekly.saturday ?? {},
      sunday: weekly.sunday ?? {},
    },
    specialDays: doc.specialDays ?? [],
  }
}

/** Upload-Felder sind je nach Tiefe eine ID oder das Bild selbst */
export function asMedia(value: number | Media | null | undefined): Media | null {
  return value && typeof value === 'object' && value.url ? value : null
}
