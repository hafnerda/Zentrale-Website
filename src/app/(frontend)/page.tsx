import Image from 'next/image'
import Link from 'next/link'

import { ContactActions } from '@/components/ContactActions'
import { MenuList } from '@/components/MenuList'
import { SpecialDays, WeeklyHours } from '@/components/OpeningHoursList'
import { StatusCoaster } from '@/components/StatusCoaster'
import { routeUrl } from '@/lib/format'
import { getOpeningStatus, toBerlinParts, weekdayOf } from '@/lib/opening-hours'
import {
  describeStatus,
  formatWeeklyHours,
  getUpcomingSpecialDays,
} from '@/lib/opening-hours-display'
import { asMedia, getMenu, getSiteData } from '@/lib/site-data'

export default async function HomePage() {
  const [{ settings, hours, homepage }, menu] = await Promise.all([getSiteData(), getMenu()])
  const now = new Date()
  const status = getOpeningStatus(now, hours)
  const today = weekdayOf(toBerlinParts(now).dateKey)
  const specialDays = getUpcomingSpecialDays(now, hours.specialDays, 14)
  const menuImage = asMedia(homepage.menuImage)
  const snacks = menu.food[0]?.items.slice(0, 4) ?? []
  const { address } = settings

  return (
    <>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:pt-16">
        <div>
          <h1 className="font-display text-[3.4rem] leading-[0.92] font-black text-balance sm:text-7xl lg:text-8xl">
            {homepage.welcomeTitle || settings.name}
          </h1>
          {homepage.welcomeText && (
            <p className="mt-6 max-w-[58ch] text-lg text-kreide">{homepage.welcomeText}</p>
          )}
          <div className="mt-8">
            <ContactActions settings={settings} />
          </div>
        </div>
        <div className="justify-self-center lg:justify-self-end">
          <StatusCoaster status={describeStatus(status)} isOpen={status.isOpen} />
        </div>
      </section>

      <section
        aria-labelledby="oeffnungszeiten"
        className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2"
      >
        <div className="space-y-6">
          <h2 id="oeffnungszeiten" className="font-display text-4xl font-extrabold">
            Öffnungszeiten
          </h2>
          <WeeklyHours rows={formatWeeklyHours(hours.weekly)} today={today} />
          <SpecialDays days={specialDays} title="Abweichende Zeiten in den nächsten zwei Wochen" />
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-4xl font-extrabold">So findest du uns</h2>
          <address className="text-lg not-italic">
            {address.street}
            <br />
            {address.postalCode} {address.city}
            {address.district ? ` (${address.district})` : ''}
          </address>
          <p>
            <a
              href={routeUrl(address)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
            >
              Route in Google Maps planen
            </a>
          </p>
        </div>
      </section>

      {snacks.length > 0 && (
        <section
          aria-labelledby="kueche"
          className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-12 sm:px-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        >
          {menuImage?.url && (
            <Image
              src={menuImage.url}
              alt={menuImage.alt}
              width={menuImage.width ?? 451}
              height={menuImage.height ?? 510}
              sizes="(min-width: 768px) 40vw, 100vw"
              className="h-auto w-full max-w-md rounded-md"
            />
          )}
          <div>
            <h2 id="kueche" className="font-display text-4xl font-extrabold">
              Aus der Küche
            </h2>
            <p className="mt-2 mb-6 text-kreide">
              Zum Bier gibt es Snacks, und montags ab 18 Uhr kocht Jens frisch.
            </p>
            <MenuList items={snacks} />
            <p className="mt-6">
              <Link
                href="/karte"
                className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
              >
                Ganze Karte ansehen
              </Link>
            </p>
          </div>
        </section>
      )}

      {homepage.sportText && (
        <section aria-labelledby="sport" className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
          <div className="max-w-3xl border-t-4 border-rot pt-6">
            <h2 id="sport" className="font-display text-4xl font-extrabold">
              {homepage.sportTitle || 'Sport bei uns'}
            </h2>
            <p className="mt-3 text-lg whitespace-pre-line text-kreide">{homepage.sportText}</p>
          </div>
        </section>
      )}
    </>
  )
}
