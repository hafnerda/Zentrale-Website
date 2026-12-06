import type { Metadata } from 'next'
import { Archivo, Big_Shoulders } from 'next/font/google'
import React from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { formatWeeklyHours, getUpcomingSpecialDays } from '@/lib/opening-hours-display'
import { asMedia, getFooterPages, getSiteData, siteUrl } from '@/lib/site-data'
import { buildBarJsonLd } from '@/lib/structured-data'
import './styles.css'

// Schriften werden beim Bauen geladen und von der eigenen Seite ausgeliefert – kein Abruf bei Google
const display = Big_Shoulders({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-big-shoulders',
  display: 'swap',
})
const body = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData()
  const share = asMedia(settings.shareImage)
  const title = settings.slogan ? `${settings.name} – ${settings.slogan}` : settings.name

  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s – ${settings.name} ${settings.address.city}` },
    description: settings.description ?? undefined,
    openGraph: {
      type: 'website',
      locale: 'de_DE',
      siteName: settings.name,
      title,
      description: settings.description ?? undefined,
      images: share?.url
        ? [{ url: share.url, width: share.width ?? undefined, height: share.height ?? undefined }]
        : undefined,
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ settings, hours, hoursNote }, pages] = await Promise.all([
    getSiteData(),
    getFooterPages(),
  ])
  const now = new Date()
  const logoOnDark = asMedia(settings.logoOnDark) ?? asMedia(settings.logo)
  const logo = asMedia(settings.logo)

  const jsonLd = buildBarJsonLd({
    now,
    siteUrl,
    name: settings.name,
    description: settings.description,
    telephone: settings.contact?.phone,
    email: settings.contact?.email,
    street: settings.address.street,
    postalCode: settings.address.postalCode,
    city: settings.address.city,
    imageUrl: logo?.url ? new URL(logo.url, siteUrl).toString() : null,
    sameAs: [settings.social?.facebook, settings.social?.instagram],
    hours,
  })

  return (
    <html lang="de" className={`${display.variable} ${body.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-schaum focus:px-4 focus:py-2 focus:text-tinte"
        >
          Zum Inhalt springen
        </a>
        <SiteHeader name={settings.name} logo={logoOnDark} />
        <main id="inhalt" className="flex-1">
          {children}
        </main>
        <SiteFooter
          settings={settings}
          weekly={formatWeeklyHours(hours.weekly)}
          hoursNote={hoursNote}
          specialDays={getUpcomingSpecialDays(now, hours.specialDays, 14)}
          pages={pages}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  )
}
