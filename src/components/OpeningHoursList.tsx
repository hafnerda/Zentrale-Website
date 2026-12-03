import type { WeekdayKey } from '@/lib/opening-hours'
import type { UpcomingSpecialDay, WeeklyRow } from '@/lib/opening-hours-display'

/** Wochenplan; die Zeile mit dem heutigen Tag ist hervorgehoben */
export function WeeklyHours({ rows, today }: { rows: WeeklyRow[]; today: WeekdayKey }) {
  return (
    <dl className="divide-y divide-maserung border-y border-maserung">
      {rows.map((row) => {
        const isToday = row.dayKeys.includes(today)
        return (
          <div
            key={row.days}
            className={`flex items-baseline justify-between gap-6 py-2.5 ${
              isToday
                ? 'border-l-4 border-l-gold pl-3 font-semibold text-schaum'
                : 'pl-4 text-kreide'
            }`}
          >
            <dt>
              {row.days}
              {isToday && <span className="sr-only"> (heute)</span>}
            </dt>
            <dd className="tabular-nums">{row.hours}</dd>
          </div>
        )
      })}
    </dl>
  )
}

/** Kommende Sondertage; ohne Einträge wird nichts angezeigt */
export function SpecialDays({
  days,
  title = 'Abweichende Zeiten',
}: {
  days: UpcomingSpecialDay[]
  title?: string
}) {
  if (days.length === 0) return null

  return (
    <div>
      <h3 className="font-display text-2xl font-bold text-gold">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {days.map((day) => (
          <li key={day.dateKey} className="flex flex-wrap gap-x-3">
            <span className="font-semibold">{day.date}</span>
            <span>{day.hours}</span>
            {day.reason && <span className="text-kreide">({day.reason})</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
