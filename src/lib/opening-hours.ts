export const TIME_ZONE = 'Europe/Berlin'

export type DayHours = {
  open?: boolean | null
  from?: string | null
  to?: string | null
}

export type SpecialDay = {
  /** Datum als `YYYY-MM-DD` oder als ISO-Zeitstempel, wie Payload ihn speichert */
  date: string
  type: 'closed' | 'custom'
  from?: string | null
  to?: string | null
  reason?: string | null
}

export type WeekdayKey =
  'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export type OpeningHours = {
  weekly: Record<WeekdayKey, DayHours>
  specialDays?: SpecialDay[] | null
}

export type OpeningStatus =
  | { isOpen: true; closesAt: string; reason: string | null }
  | {
      isOpen: false
      reason: string | null
      nextOpening: { dateKey: string; dayOffset: number; from: string } | null
    }

/** Reihenfolge wie `Date.getUTCDay()`: 0 = Sonntag */
const WEEKDAYS_BY_INDEX: WeekdayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Wie weit nach vorne nach der nächsten Öffnung gesucht wird */
const LOOKAHEAD_DAYS = 14

const MINUTES_PER_DAY = 24 * 60

const berlinFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Kalendertag (`YYYY-MM-DD`) und Minuten seit Mitternacht in Berliner Ortszeit */
export function toBerlinParts(date: Date): { dateKey: string; minutes: number } {
  const parts = Object.fromEntries(
    berlinFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  )
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

/** Normalisiert ein gespeichertes Datum auf den Berliner Kalendertag */
export function toDateKey(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  return toBerlinParts(new Date(value)).dateKey
}

export function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

export function weekdayOf(dateKey: string): WeekdayKey {
  const [year, month, day] = dateKey.split('-').map(Number)
  return WEEKDAYS_BY_INDEX[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
}

/** Streng: nur `HH:MM` zwischen 00:00 und 23:59 */
export function isValidTime(value: string | null | undefined): value is string {
  return !!value && TIME_PATTERN.test(value)
}

function parseTime(value: string | null | undefined): number | null {
  const match = value ? TIME_PATTERN.exec(value) : null
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

type Session =
  | { open: false; reason: string | null }
  | {
      open: true
      /** Minuten ab Mitternacht des Tages; `to` liegt nach Mitternacht über 1440 */
      from: number
      to: number
      fromText: string
      toText: string
      reason: string | null
    }

function findSpecialDay(dateKey: string, hours: OpeningHours): SpecialDay | undefined {
  return hours.specialDays?.find((special) => toDateKey(special.date) === dateKey)
}

/** Öffnungsfenster eines Kalendertags: Sondertag vor Wochenplan */
function sessionFor(dateKey: string, hours: OpeningHours): Session {
  const special = findSpecialDay(dateKey, hours)
  if (special) {
    const reason = special.reason ?? null
    return special.type === 'closed'
      ? { open: false, reason }
      : toSession(special.from, special.to, reason)
  }

  const day = hours.weekly[weekdayOf(dateKey)]
  return day?.open ? toSession(day.from, day.to, null) : { open: false, reason: null }
}

/** Ungültige oder fehlende Zeiten gelten als geschlossen, damit nie eine falsche Zeit angezeigt wird */
function toSession(
  fromText: string | null | undefined,
  toText: string | null | undefined,
  reason: string | null,
): Session {
  const from = parseTime(fromText)
  const to = parseTime(toText)
  if (from === null || to === null || from === to) return { open: false, reason }

  return {
    open: true,
    from,
    to: to < from ? to + MINUTES_PER_DAY : to,
    fromText: fromText!,
    toText: toText!,
    reason,
  }
}

export function getOpeningStatus(now: Date, hours: OpeningHours): OpeningStatus {
  const { dateKey: today, minutes } = toBerlinParts(now)

  // Läuft noch die Öffnung von gestern über Mitternacht?
  const yesterday = sessionFor(addDays(today, -1), hours)
  if (yesterday.open && minutes < yesterday.to - MINUTES_PER_DAY) {
    return { isOpen: true, closesAt: yesterday.toText, reason: yesterday.reason }
  }

  const current = sessionFor(today, hours)
  if (current.open && minutes >= current.from && minutes < current.to) {
    return { isOpen: true, closesAt: current.toText, reason: current.reason }
  }

  return {
    isOpen: false,
    reason: current.open ? null : current.reason,
    nextOpening: findNextOpening(today, minutes, hours),
  }
}

function findNextOpening(
  today: string,
  minutes: number,
  hours: OpeningHours,
): { dateKey: string; dayOffset: number; from: string } | null {
  for (let dayOffset = 0; dayOffset <= LOOKAHEAD_DAYS; dayOffset++) {
    const dateKey = addDays(today, dayOffset)
    const session = sessionFor(dateKey, hours)
    if (session.open && (dayOffset > 0 || minutes < session.from)) {
      return { dateKey, dayOffset, from: session.fromText }
    }
  }
  return null
}

/** Samstage und Sonntage (Berliner Kalender), an denen ein Bundesligaspiel angepfiffen wird */
export function bundesligaWeekendDays(kickoffs: string[]): string[] {
  const days = new Set<string>()
  for (const kickoff of kickoffs) {
    const { dateKey } = toBerlinParts(new Date(kickoff))
    const weekday = weekdayOf(dateKey)
    if (weekday === 'saturday' || weekday === 'sunday') days.add(dateKey)
  }
  return [...days].sort()
}

/**
 * An Bundesliga-Samstagen und -Sonntagen öffnet die Zentrale früher (Uhrzeit aus dem Admin, z.B.
 * 15:00), geschlossen wird wie im Wochenplan. Ergänzt dafür Sondertage – nur für den Öffnungsstatus,
 * die Liste der Sondertage im Footer bleibt unberührt. Eingetragene Sondertage gehen vor.
 */
export function withBundesligaOpening(
  hours: OpeningHours,
  bundesligaDays: string[],
  from: string | null | undefined,
): OpeningHours {
  const opensAt = parseTime(from)
  if (opensAt === null) return hours

  const extra: SpecialDay[] = []
  for (const dateKey of bundesligaDays) {
    const weekday = weekdayOf(dateKey)
    if (weekday !== 'saturday' && weekday !== 'sunday') continue
    if (findSpecialDay(dateKey, hours)) continue

    const day = hours.weekly[weekday]
    const usual = parseTime(day?.from)
    if (!day?.open || usual === null || !isValidTime(day.to) || usual <= opensAt) continue
    extra.push({ date: dateKey, type: 'custom', from, to: day.to, reason: 'Bundesliga' })
  }
  if (extra.length === 0) return hours
  return { ...hours, specialDays: [...(hours.specialDays ?? []), ...extra] }
}
