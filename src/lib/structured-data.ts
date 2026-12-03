import { isValidTime, toBerlinParts, toDateKey, type OpeningHours } from './opening-hours'
import { WEEKDAY_ORDER } from './opening-hours-display'

export type BarJsonLdInput = {
  now: Date
  siteUrl: string
  name: string
  description?: string | null
  telephone?: string | null
  email?: string | null
  street: string
  postalCode: string
  city: string
  imageUrl?: string | null
  sameAs?: (string | null | undefined)[]
  hours: OpeningHours
}

type HoursSpec = {
  '@type': 'OpeningHoursSpecification'
  dayOfWeek?: string[]
  validFrom?: string
  validThrough?: string
  opens: string
  closes: string
}

const SCHEMA_DAY_NAMES: Record<(typeof WEEKDAY_ORDER)[number], string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

/** Wochenplan → schema.org; Tage mit gleichen Zeiten werden zusammengefasst, Ruhetage weggelassen */
function weeklySpecs(weekly: OpeningHours['weekly']): HoursSpec[] {
  const specs: HoursSpec[] = []
  for (const day of WEEKDAY_ORDER) {
    const { open, from, to } = weekly[day] ?? {}
    if (!open || !isValidTime(from) || !isValidTime(to) || from === to) continue

    const existing = specs.find((spec) => spec.opens === from && spec.closes === to)
    if (existing) {
      existing.dayOfWeek!.push(SCHEMA_DAY_NAMES[day])
    } else {
      specs.push({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [SCHEMA_DAY_NAMES[day]],
        opens: from,
        closes: to,
      })
    }
  }
  return specs
}

/** Heutige und kommende Sondertage; „geschlossen“ heißt bei schema.org 00:00–00:00 */
function specialSpecs(specialDays: OpeningHours['specialDays'], today: string): HoursSpec[] {
  return (specialDays ?? [])
    .map((special) => ({ special, dateKey: toDateKey(special.date) }))
    .filter(({ dateKey }) => dateKey >= today)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map(({ special, dateKey }) => {
      const custom =
        special.type === 'custom' &&
        isValidTime(special.from) &&
        isValidTime(special.to) &&
        special.from !== special.to
      return {
        '@type': 'OpeningHoursSpecification' as const,
        validFrom: dateKey,
        validThrough: dateKey,
        opens: custom ? special.from! : '00:00',
        closes: custom ? special.to! : '00:00',
      }
    })
}

/** Strukturierte Daten für Google (schema.org `BarOrPub`); leere Angaben werden weggelassen */
export function buildBarJsonLd(input: BarJsonLdInput): Record<string, unknown> {
  const today = toBerlinParts(input.now).dateKey
  const sameAs = (input.sameAs ?? []).filter((link): link is string => !!link)
  const specials = specialSpecs(input.hours.specialDays, today)

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BarOrPub',
    name: input.name,
    description: input.description || undefined,
    url: input.siteUrl,
    telephone: input.telephone || undefined,
    email: input.email || undefined,
    image: input.imageUrl || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: input.street,
      postalCode: input.postalCode,
      addressLocality: input.city,
      addressCountry: 'DE',
    },
    sameAs: sameAs.length ? sameAs : undefined,
    openingHoursSpecification: weeklySpecs(input.hours.weekly),
    specialOpeningHoursSpecification: specials.length ? specials : undefined,
  }

  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined))
}
