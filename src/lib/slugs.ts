/** Adressen, die feste Seiten oder Systempfade belegen */
export const RESERVED_SLUGS = [
  'admin',
  'api',
  'galerie',
  'karte',
  'kontakt',
  'media',
  'news',
  'spiele',
]

const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

/** „Über uns“ → „ueber-uns“ */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => UMLAUTS[char])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function validatePageSlug(slug: string | null | undefined): true | string {
  if (!slug) return 'Bitte eine Adresse eintragen.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return 'Nur Kleinbuchstaben, Zahlen und Bindestriche verwenden, z.B. ueber-uns.'
  }
  if (RESERVED_SLUGS.includes(slug)) {
    return `Die Adresse /${slug} gehört schon zu einer festen Seite. Bitte eine andere wählen.`
  }
  return true
}
