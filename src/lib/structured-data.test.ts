import { describe, expect, it } from 'vitest'

import { buildBarJsonLd } from './structured-data'
import type { OpeningHours } from './opening-hours'

const hours: OpeningHours = {
  weekly: {
    monday: { open: true, from: '16:00', to: '01:00' },
    tuesday: { open: true, from: '16:00', to: '01:00' },
    wednesday: { open: false },
    thursday: { open: true, from: '16:00', to: '01:00' },
    friday: { open: true, from: '15:00', to: '03:00' },
    saturday: { open: true, from: '15:00', to: '03:00' },
    sunday: { open: true, from: '15:00', to: '01:00' },
  },
  specialDays: [
    { date: '2026-12-01', type: 'closed', reason: 'vorbei' },
    { date: '2026-12-23T23:00:00.000Z', type: 'closed', reason: 'Heiligabend' },
    { date: '2026-12-31', type: 'custom', from: '15:00', to: '04:00', reason: 'Silvester' },
  ],
}

describe('buildBarJsonLd', () => {
  it('baut die Google-Daten aus Stammdaten und Öffnungszeiten', () => {
    expect(
      buildBarJsonLd({
        now: new Date('2026-12-10T12:00:00+01:00'),
        siteUrl: 'http://localhost:3000',
        name: 'Café Kneipe Zentrale',
        description: 'Kneipe und Sportsbar am Burgplatz in Reutlingen.',
        telephone: '07121 1394604',
        email: '',
        street: 'Burgplatz 1',
        postalCode: '72764',
        city: 'Reutlingen',
        imageUrl: 'http://localhost:3000/api/media/file/logo.png',
        sameAs: ['https://www.facebook.com/people/Zentrale/100069226243568/', ''],
        hours,
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BarOrPub',
      name: 'Café Kneipe Zentrale',
      description: 'Kneipe und Sportsbar am Burgplatz in Reutlingen.',
      url: 'http://localhost:3000',
      telephone: '07121 1394604',
      image: 'http://localhost:3000/api/media/file/logo.png',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Burgplatz 1',
        postalCode: '72764',
        addressLocality: 'Reutlingen',
        addressCountry: 'DE',
      },
      sameAs: ['https://www.facebook.com/people/Zentrale/100069226243568/'],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Thursday'],
          opens: '16:00',
          closes: '01:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Friday', 'Saturday'],
          opens: '15:00',
          closes: '03:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday'],
          opens: '15:00',
          closes: '01:00',
        },
      ],
      specialOpeningHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          validFrom: '2026-12-24',
          validThrough: '2026-12-24',
          opens: '00:00',
          closes: '00:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          validFrom: '2026-12-31',
          validThrough: '2026-12-31',
          opens: '15:00',
          closes: '04:00',
        },
      ],
    })
  })
})
