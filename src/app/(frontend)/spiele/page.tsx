import type { Metadata } from 'next'

import { GameSchedule } from '@/components/GameList'
import { telHref } from '@/lib/format'
import { gamesForSchedulePage, groupGamesByDay } from '@/lib/games'
import { getSiteData, getUpcomingGames } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'Spiele',
  description:
    'Welche Spiele live in der Zentrale am Burgplatz in Reutlingen laufen – mit Anstoß und Sender.',
}

export default async function GamesPage() {
  const now = new Date()
  const [{ settings, homepage }, upcoming] = await Promise.all([
    getSiteData(),
    getUpcomingGames(now),
  ])
  // Die nächsten 14 Tage, in langen Pausen mindestens der erste Spieltag danach
  const games = gamesForSchedulePage(upcoming, now)
  const facebook = settings.social?.facebook
  const phone = settings.contact?.phone

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">Spiele</h1>

      {games.length > 0 ? (
        <>
          {homepage.sportText && (
            <p className="mt-4 max-w-[60ch] text-lg whitespace-pre-line text-kreide">
              {homepage.sportText}
            </p>
          )}
          <div className="mt-10">
            <GameSchedule days={groupGamesByDay(games, now)} now={now} />
          </div>
        </>
      ) : (
        <div className="mt-8 max-w-3xl space-y-4 border-t-4 border-rot pt-6 text-lg">
          <p className="font-display text-3xl font-bold">Gerade stehen keine Spiele im Plan.</p>
          {homepage.sportText && (
            <p className="whitespace-pre-line text-kreide">{homepage.sportText}</p>
          )}
          {(facebook || phone) && (
            <p>
              Welche Spiele als Nächstes laufen, erfährst du
              {facebook && (
                <>
                  {' '}
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
                  >
                    auf Facebook
                  </a>
                </>
              )}
              {facebook && phone && ' oder'}
              {phone && (
                <>
                  {' '}
                  telefonisch unter{' '}
                  <a
                    href={telHref(phone)}
                    className="font-semibold whitespace-nowrap underline decoration-rot decoration-2 underline-offset-4"
                  >
                    {phone}
                  </a>
                </>
              )}
              .
            </p>
          )}
        </div>
      )}
    </div>
  )
}
