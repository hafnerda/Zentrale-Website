import { addDays, toBerlinParts, weekdayOf } from './opening-hours'
import { WEEKDAY_NAMES, WEEKDAY_SHORT } from './opening-hours-display'

const HOUR = 60 * 60 * 1000

/** So lange nach Anstoß bleibt ein Spiel in der Liste – ein laufendes Spiel soll nicht verschwinden */
export const SHOW_AFTER_KICKOFF_HOURS = 3

/** So lange gilt ein Spiel als „läuft gerade“ (Fußball inkl. Pause und Nachspielzeit) */
export const LIVE_HOURS = 2

/** So viele Tage im Voraus zeigt /spiele alle Spiele (heute + 14 Tage) */
export const SCHEDULE_PAGE_DAYS = 14

/** Mindestens so viele Spiele zeigt /spiele – auch in der Winter- oder Länderspielpause */
export const SCHEDULE_PAGE_MIN_GAMES = 3

type WithKickoff = { kickoff: string; highlight?: boolean | null }

export type GameDay<T> = {
  dateKey: string
  relative: 'Heute' | 'Morgen' | null
  weekday: string
  date: string
  games: T[]
}

/** Ab diesem Anstoß wird ein Spiel noch angezeigt (für die Datenbankabfrage) */
export function earliestVisibleKickoff(now: Date): Date {
  return new Date(now.getTime() - SHOW_AFTER_KICKOFF_HOURS * HOUR)
}

/**
 * Spiele, die noch anstehen oder höchstens knapp 3 Stunden laufen, früheste zuerst.
 * Bei gleichem Anstoß kommen Topspiele (VfB) zuerst – sonst rutschen sie z.B. samstags um 15:30
 * auf der Startseite aus den „Nächsten Spielen“.
 */
export function upcomingGames<T extends WithKickoff>(games: T[], now: Date, limit?: number): T[] {
  const earliest = earliestVisibleKickoff(now).getTime()
  const upcoming = games
    .filter((game) => Date.parse(game.kickoff) > earliest)
    .sort(
      (a, b) =>
        Date.parse(a.kickoff) - Date.parse(b.kickoff) ||
        Number(Boolean(b.highlight)) - Number(Boolean(a.highlight)),
    )
  return limit === undefined ? upcoming : upcoming.slice(0, limit)
}

/**
 * Was /spiele zeigt (Spiele bereits sortiert, z.B. aus `upcomingGames`): alles bis 14 Tage voraus,
 * mindestens aber die nächsten 3 Spiele – und deren letzten Tag vollständig. So steht in der
 * Winterpause der erste Spieltag danach da statt einer leeren Seite.
 */
export function gamesForSchedulePage<T extends WithKickoff>(games: T[], now: Date): T[] {
  const dayOf = (game: T) => toBerlinParts(new Date(game.kickoff)).dateKey
  let lastDay = addDays(toBerlinParts(now).dateKey, SCHEDULE_PAGE_DAYS)
  const minimum = games[SCHEDULE_PAGE_MIN_GAMES - 1] ?? games.at(-1)
  if (minimum && dayOf(minimum) > lastDay) lastDay = dayOf(minimum)
  return games.filter((game) => dayOf(game) <= lastDay)
}

function relativeDay(dateKey: string, now: Date): 'Heute' | 'Morgen' | null {
  const today = toBerlinParts(now).dateKey
  if (dateKey === today) return 'Heute'
  if (dateKey === addDays(today, 1)) return 'Morgen'
  return null
}

/** `2026-12-05` → `05.12.` */
function dayMonth(dateKey: string): string {
  const [, month, day] = dateKey.split('-')
  return `${day}.${month}.`
}

/** Gruppiert (bereits sortierte) Spiele nach Berliner Kalendertag */
export function groupGamesByDay<T extends WithKickoff>(games: T[], now: Date): GameDay<T>[] {
  const days: GameDay<T>[] = []
  for (const game of games) {
    const dateKey = toBerlinParts(new Date(game.kickoff)).dateKey
    let day = days.find((entry) => entry.dateKey === dateKey)
    if (!day) {
      day = {
        dateKey,
        relative: relativeDay(dateKey, now),
        weekday: WEEKDAY_NAMES[weekdayOf(dateKey)],
        date: dayMonth(dateKey),
        games: [],
      }
      days.push(day)
    }
    day.games.push(game)
  }
  return days
}

/** Anstoß als Berliner Uhrzeit, z.B. `15:30` */
export function kickoffTime(kickoff: string): string {
  const { minutes } = toBerlinParts(new Date(kickoff))
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

/** Kurzform für Listen: „Heute“, „Morgen“ oder „Di, 08.12.“ plus Uhrzeit */
export function kickoffLabel(kickoff: string, now: Date): { day: string; time: string } {
  const dateKey = toBerlinParts(new Date(kickoff)).dateKey
  const day =
    relativeDay(dateKey, now) ?? `${WEEKDAY_SHORT[weekdayOf(dateKey)]}, ${dayMonth(dateKey)}`
  return { day, time: kickoffTime(kickoff) }
}

export function isLive(kickoff: string, now: Date): boolean {
  const start = Date.parse(kickoff)
  return now.getTime() >= start && now.getTime() < start + LIVE_HOURS * HOUR
}

/** „Heim – Gast“, bei Events ohne Gegner (Formel 1, Darts) nur der Name */
export function gameTitle(game: { home?: string | null; away?: string | null }): string {
  const home = game.home?.trim() ?? ''
  const away = game.away?.trim() ?? ''
  return away ? `${home} – ${away}` : home
}

/** Berliner Ortszeit (`2026-12-05`, `15:30`) → Zeitpunkt; berücksichtigt Sommer- und Winterzeit */
export function berlinDateTime(dateKey: string, time: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const wanted = Date.UTC(year, month - 1, day, hour, minute)

  // Erst so tun, als wäre Berlin UTC, dann um den tatsächlichen Versatz korrigieren
  let guess = wanted
  for (let i = 0; i < 2; i++) {
    const parts = toBerlinParts(new Date(guess))
    const [y, m, d] = parts.dateKey.split('-').map(Number)
    const shown = Date.UTC(y, m - 1, d) + parts.minutes * 60 * 1000
    guess += wanted - shown
  }
  return new Date(guess)
}
