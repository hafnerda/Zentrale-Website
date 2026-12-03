import { gameTitle, isLive, kickoffLabel, kickoffTime, type GameDay } from '@/lib/games'
import type { Game } from '@/payload-types'

/** Umbruch am Handy lieber nach dem Strich als mitten im Vereinsnamen */
function Teams({ game }: { game: Game }) {
  const away = game.away?.trim()
  if (!away) return <>{gameTitle(game)}</>
  return (
    <>
      <span className="inline-block">{game.home.trim()} –</span>{' '}
      <span className="inline-block">{away}</span>
    </>
  )
}

function GameRow({ game, now, showDay }: { game: Game; now: Date; showDay: boolean }) {
  const label = kickoffLabel(game.kickoff, now)
  const live = isLive(game.kickoff, now)
  const meta = [game.competition, game.channel && `auf ${game.channel}`].filter(Boolean).join(', ')

  return (
    <li
      className={`grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 py-4 sm:grid-cols-[6.5rem_minmax(0,1fr)] ${
        game.highlight ? 'border-l-4 border-l-gold pl-3' : 'pl-4'
      }`}
    >
      <time dateTime={game.kickoff} className="leading-none">
        {showDay && (
          <span className="mb-1 block text-sm font-semibold text-kreide">{label.day}</span>
        )}
        <span
          className={`font-display text-3xl font-extrabold tabular-nums sm:text-4xl ${
            game.highlight ? 'text-gold' : ''
          }`}
        >
          {showDay ? label.time : kickoffTime(game.kickoff)}
        </span>
        <span className="sr-only"> Uhr</span>
      </time>
      <div className="min-w-0 space-y-1">
        <p className="text-lg leading-snug font-semibold sm:text-xl">
          <Teams game={game} />
        </p>
        {(meta || game.highlight || live) && (
          <p className="flex flex-wrap gap-x-3 text-kreide">
            {meta && <span>{meta}</span>}
            {game.highlight && <span className="font-semibold text-gold">Topspiel</span>}
            {live && <span className="font-semibold text-rot-hell">Läuft gerade</span>}
          </p>
        )}
        {game.note && <p className="text-[0.95rem] text-kreide">{game.note}</p>}
      </div>
    </li>
  )
}

/** Kompakte Liste, z.B. für die Startseite: Tag und Uhrzeit in jeder Zeile */
export function NextGames({ games, now }: { games: Game[]; now: Date }) {
  return (
    <ol className="divide-y divide-maserung border-y border-maserung">
      {games.map((game) => (
        <GameRow key={game.id} game={game} now={now} showDay />
      ))}
    </ol>
  )
}

/** Spielplan nach Tagen, für /spiele */
export function GameSchedule({ days, now }: { days: GameDay<Game>[]; now: Date }) {
  return (
    <div className="space-y-10">
      {days.map((day) => (
        <section key={day.dateKey} aria-labelledby={`tag-${day.dateKey}`}>
          <h2
            id={`tag-${day.dateKey}`}
            className="font-display text-3xl font-extrabold sm:text-4xl"
          >
            {day.relative ?? day.weekday}
            <span className="ml-3 font-body text-lg font-semibold text-kreide">
              {day.relative ? `${day.weekday}, ${day.date}` : day.date}
            </span>
          </h2>
          <ol className="mt-3 divide-y divide-maserung border-y border-maserung">
            {day.games.map((game) => (
              <GameRow key={game.id} game={game} now={now} showDay={false} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
