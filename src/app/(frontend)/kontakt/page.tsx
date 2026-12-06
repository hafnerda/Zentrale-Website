import type { Metadata } from 'next'

import { ContactActions } from '@/components/ContactActions'
import { SpecialDays, WeeklyHours } from '@/components/OpeningHoursList'
import { telHref } from '@/lib/format'
import { toBerlinParts, weekdayOf } from '@/lib/opening-hours'
import { formatWeeklyHours, getUpcomingSpecialDays } from '@/lib/opening-hours-display'
import { getSiteData } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'Kontakt & Anfahrt',
  description: 'Adresse, Telefon und Öffnungszeiten der Zentrale am Burgplatz 1 in Reutlingen.',
}

export default async function ContactPage() {
  const { settings, hours, hoursNote } = await getSiteData()
  const now = new Date()
  const { address, contact } = settings

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">Kontakt & Anfahrt</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="adresse" className="space-y-5">
          <h2 id="adresse" className="font-display text-4xl font-extrabold">
            Adresse
          </h2>
          <address className="space-y-3 text-lg not-italic">
            <p>
              {settings.name}
              <br />
              {address.street}
              <br />
              {address.postalCode} {address.city}
              {address.district ? ` (${address.district})` : ''}
            </p>
            {contact?.phone && (
              <p>
                Telefon:{' '}
                <a
                  href={telHref(contact.phone)}
                  className="underline decoration-rot underline-offset-4"
                >
                  {contact.phone}
                </a>
              </p>
            )}
            {contact?.email && (
              <p>
                E-Mail:{' '}
                <a
                  href={`mailto:${contact.email}`}
                  className="underline decoration-rot underline-offset-4"
                >
                  {contact.email}
                </a>
              </p>
            )}
          </address>
          <ContactActions settings={settings} showPhone={false} />
        </section>

        <section aria-labelledby="zeiten" className="space-y-6">
          <h2 id="zeiten" className="font-display text-4xl font-extrabold">
            Öffnungszeiten
          </h2>
          <WeeklyHours
            rows={formatWeeklyHours(hours.weekly)}
            today={weekdayOf(toBerlinParts(now).dateKey)}
          />
          {hoursNote && <p className="text-kreide">{hoursNote}</p>}
          <SpecialDays
            days={getUpcomingSpecialDays(now, hours.specialDays, 14)}
            title="Abweichende Zeiten in den nächsten zwei Wochen"
          />
        </section>
      </div>
    </div>
  )
}
