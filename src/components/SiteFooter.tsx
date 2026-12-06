import Link from 'next/link'

import { telHref } from '@/lib/format'
import type { UpcomingSpecialDay, WeeklyRow } from '@/lib/opening-hours-display'
import type { SiteSetting } from '@/payload-types'
import { SpecialDays } from './OpeningHoursList'

type Props = {
  settings: SiteSetting
  weekly: WeeklyRow[]
  hoursNote: string | null
  specialDays: UpcomingSpecialDay[]
  pages: { title: string; slug: string }[]
}

export function SiteFooter({ settings, weekly, hoursNote, specialDays, pages }: Props) {
  const { address, contact, social } = settings

  return (
    <footer className="mt-24 bg-tresen">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        <div>
          <p className="font-display text-3xl font-extrabold">{settings.name}</p>
          <address className="mt-3 not-italic text-kreide">
            {address.street}
            <br />
            {address.postalCode} {address.city}
            {address.district ? ` (${address.district})` : ''}
          </address>
          {contact?.phone && (
            <p className="mt-3">
              <a
                href={telHref(contact.phone)}
                className="underline decoration-rot underline-offset-4"
              >
                {contact.phone}
              </a>
            </p>
          )}
          {contact?.email && (
            <p className="mt-1">
              <a
                href={`mailto:${contact.email}`}
                className="underline decoration-rot underline-offset-4"
              >
                {contact.email}
              </a>
            </p>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Öffnungszeiten</h2>
            <dl className="mt-2 space-y-1">
              {weekly.map((row) => (
                <div key={row.days} className="flex justify-between gap-6 text-kreide">
                  <dt>{row.days}</dt>
                  <dd className="tabular-nums">{row.hours}</dd>
                </div>
              ))}
            </dl>
            {hoursNote && <p className="mt-2 text-sm text-kreide">{hoursNote}</p>}
          </div>
          <SpecialDays days={specialDays} />
        </div>

        <div className="space-y-2">
          {social?.facebook && (
            <p>
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-rot underline-offset-4"
              >
                Zentrale auf Facebook
              </a>
            </p>
          )}
          {social?.instagram && (
            <p>
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-rot underline-offset-4"
              >
                Zentrale auf Instagram
              </a>
            </p>
          )}
          {pages.map((page) => (
            <p key={page.slug}>
              <Link href={`/${page.slug}`} className="text-kreide hover:text-schaum">
                {page.title}
              </Link>
            </p>
          ))}
        </div>
      </div>
    </footer>
  )
}
