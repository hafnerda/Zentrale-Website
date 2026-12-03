import { toBerlinParts, toDateKey } from './opening-hours'

/**
 * „anzeigen bis“ gilt einschließlich: Die News ist an diesem Tag noch sichtbar
 * und verschwindet ab dem Folgetag (Berliner Zeit). Leer = läuft nie ab.
 */
export function isNewsExpired(showUntil: string | null | undefined, now: Date): boolean {
  if (!showUntil) return false
  return toBerlinParts(now).dateKey > toDateKey(showUntil)
}

/** Nicht abgelaufene News, neueste zuerst */
export function currentNews<T extends { publishedAt: string; showUntil?: string | null }>(
  news: T[],
  now: Date,
  limit?: number,
): T[] {
  const current = news
    .filter((item) => !isNewsExpired(item.showUntil, now))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  return limit === undefined ? current : current.slice(0, limit)
}
