import config from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media, MenuCategory, MenuItem, OpeningHour } from '@/payload-types'
import { earliestVisibleKickoff, upcomingGames } from './games'
import { currentNews } from './news'
import { bundesligaWeekendDays, type OpeningHours } from './opening-hours'

/**
 * `cron: true` startet beim ersten Seitenaufruf den Zeitplan für Hintergrundaufgaben
 * (Spielplan-Abgleich). Ohne liefe er nur, nachdem jemand den Admin geöffnet hat.
 */
export const getPayloadClient = cache(() => getPayload({ config, cron: true }))

/** Adresse der Website, z.B. für Teilen-Vorschau und Google-Daten */
export const siteUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3100').replace(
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
  return {
    settings,
    hours: toOpeningHours(openingHours),
    hoursNote: openingHours.note || null,
    bundesligaFrom: openingHours.bundesligaFrom || null,
    homepage,
  }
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

/**
 * Kommende Spiele (und solche, die höchstens knapp 3 Stunden laufen), ohne die im Admin auf
 * „Nicht auf der Website zeigen“ gestellten. Die Datenbank filtert grob vor, die getestete
 * Funktion entscheidet.
 */
export const getUpcomingGames = cache(async (now: Date, limit?: number) => {
  await connection()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'games',
    where: { kickoff: { greater_than: earliestVisibleKickoff(now).toISOString() } },
    sort: 'kickoff',
    limit: 200,
  })
  return upcomingGames(
    docs.filter((game) => !game.hidden),
    now,
    limit,
  )
})

/**
 * Samstage und Sonntage mit Bundesligaspiel von gestern bis gut zwei Wochen voraus – für den
 * Öffnungsstatus („Bundesliga-Wochenende ab 15:00“). Auf „Nicht zeigen“ gestellte Spiele zählen nicht.
 */
export const getBundesligaDays = cache(async (now: Date) => {
  await connection()
  const payload = await getPayloadClient()
  const day = 24 * 60 * 60 * 1000
  const { docs } = await payload.find({
    collection: 'games',
    where: {
      and: [
        { source: { equals: 'bl1' } },
        { kickoff: { greater_than: new Date(now.getTime() - 2 * day).toISOString() } },
        { kickoff: { less_than: new Date(now.getTime() + 16 * day).toISOString() } },
      ],
    },
    pagination: false,
    depth: 0,
  })
  return bundesligaWeekendDays(docs.filter((game) => !game.hidden).map((game) => game.kickoff))
})

/** Veröffentlichte, nicht abgelaufene News, neueste zuerst */
export const getCurrentNews = cache(async (now: Date, limit?: number) => {
  await connection()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'news',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    depth: 1,
    limit: 100,
  })
  return currentNews(docs, now, limit)
})

/** Eine veröffentlichte News – auch abgelaufene, damit geteilte Links nicht ins Leere führen */
export const getNewsBySlug = cache(async (slug: string) => {
  await connection()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'news',
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

/** Galeriebilder in der Reihenfolge aus dem Admin */
export const getGallery = cache(async () => {
  await connection()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'gallery', sort: '_order', limit: 500 })
  return docs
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
