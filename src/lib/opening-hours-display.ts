import {
  addDays,
  isValidTime,
  toBerlinParts,
  toDateKey,
  weekdayOf,
  type DayHours,
  type OpeningHours,
  type OpeningStatus,
  type SpecialDay,
  type WeekdayKey,
} from './opening-hours'

export type StatusText = { label: string; detail: string | null; reason: string | null }
export type WeeklyRow = { days: string; hours: string; dayKeys: WeekdayKey[] }
export type UpcomingSpecialDay = {
  dateKey: string
  date: string
  hours: string
  reason: string | null
}

export const WEEKDAY_ORDER: WeekdayKey[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

export const WEEKDAY_NAMES: Record<WeekdayKey, string> = {
  monday: 'Montag',
  tuesday: 'Dienstag',
  wednesday: 'Mittwoch',
  thursday: 'Donnerstag',
  friday: 'Freitag',
  saturday: 'Samstag',
  sunday: 'Sonntag',
}

export const WEEKDAY_SHORT: Record<WeekdayKey, string> = {
  monday: 'Mo',
  tuesday: 'Di',
  wednesday: 'Mi',
  thursday: 'Do',
  friday: 'Fr',
  saturday: 'Sa',
  sunday: 'So',
}

const CLOSED_DAY = 'Ruhetag'

/** `2026-12-24` → `24.12.` */
function dayMonth(dateKey: string): string {
  const [, month, day] = dateKey.split('-')
  return `${day}.${month}.`
}

function timeRange(from: string | null | undefined, to: string | null | undefined): string | null {
  return isValidTime(from) && isValidTime(to) && from !== to ? `${from}–${to} Uhr` : null
}

export function describeStatus(status: OpeningStatus): StatusText {
  if (status.isOpen) {
    return { label: 'Jetzt geöffnet', detail: `bis ${status.closesAt} Uhr`, reason: status.reason }
  }

  const next = status.nextOpening
  if (!next) return { label: 'Jetzt geschlossen', detail: null, reason: status.reason }

  const when =
    next.dayOffset === 0
      ? 'heute'
      : next.dayOffset === 1
        ? 'morgen'
        : next.dayOffset < 7
          ? `am ${WEEKDAY_NAMES[weekdayOf(next.dateKey)]}`
          : `am ${dayMonth(next.dateKey)}`

  return {
    label: 'Jetzt geschlossen',
    detail: `öffnet ${when} um ${next.from} Uhr`,
    reason: status.reason,
  }
}

function dayHoursText(day: DayHours | undefined): string {
  return (day?.open && timeRange(day.from, day.to)) || CLOSED_DAY
}

export function formatWeeklyHours(weekly: Record<WeekdayKey, DayHours>): WeeklyRow[] {
  const groups: { dayKeys: WeekdayKey[]; hours: string }[] = []

  for (const day of WEEKDAY_ORDER) {
    const hours = dayHoursText(weekly[day])
    const previous = groups.at(-1)
    if (previous && previous.hours === hours) {
      previous.dayKeys.push(day)
    } else {
      groups.push({ dayKeys: [day], hours })
    }
  }

  return groups.map(({ dayKeys, hours }) => {
    const first = WEEKDAY_SHORT[dayKeys[0]]
    const last = WEEKDAY_SHORT[dayKeys[dayKeys.length - 1]]
    return { days: dayKeys.length === 1 ? first : `${first}–${last}`, hours, dayKeys }
  })
}

export function getUpcomingSpecialDays(
  now: Date,
  specialDays: OpeningHours['specialDays'],
  days: number,
): UpcomingSpecialDay[] {
  const today = toBerlinParts(now).dateKey
  const lastDay = addDays(today, days)

  return (specialDays ?? [])
    .map((special) => ({ special, dateKey: toDateKey(special.date) }))
    .filter(({ dateKey }) => dateKey >= today && dateKey <= lastDay)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map(({ special, dateKey }) => ({
      dateKey,
      date: `${WEEKDAY_SHORT[weekdayOf(dateKey)]}, ${dayMonth(dateKey)}`,
      hours:
        special.type === 'closed'
          ? 'geschlossen'
          : (timeRange(special.from, special.to) ?? 'geschlossen'),
      reason: special.reason ?? null,
    }))
}

/** Macht aus Eingaben wie `9:00`, `16.30` oder `16` eine Uhrzeit im Format `HH:MM` */
export function normalizeTime(input: string): string | null {
  const match = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(input.trim())
  if (!match) return null

  const hours = Number(match[1])
  const minutes = Number(match[2] ?? '0')
  if (hours > 23 || minutes > 59) return null

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function validateTime(
  value: string | null | undefined,
  options: { required: boolean; mustDifferFrom?: string | null },
): true | string {
  const time = value?.trim() ?? ''
  if (!time) return options.required ? 'Bitte eine Uhrzeit eintragen.' : true
  if (!isValidTime(time)) return 'Bitte eine gültige Uhrzeit eintragen, z.B. 16:00.'
  if (options.mustDifferFrom && time === options.mustDifferFrom) {
    return 'Beginn und Ende dürfen nicht gleich sein.'
  }
  return true
}

/** Beschriftung eines Sondertags in der Admin-Liste, z.B. „Do, 24.12.2026 – geschlossen (Heiligabend)“ */
export function specialDayLabel(special: Partial<SpecialDay>): string {
  if (!special.date) return 'Neuer Sondertag'

  const dateKey = toDateKey(special.date)
  const [year] = dateKey.split('-')
  const hours =
    special.type === 'custom'
      ? (timeRange(special.from, special.to) ?? 'Zeiten fehlen')
      : 'geschlossen'
  const reason = special.reason ? ` (${special.reason})` : ''

  return `${WEEKDAY_SHORT[weekdayOf(dateKey)]}, ${dayMonth(dateKey)}${year} – ${hours}${reason}`
}
