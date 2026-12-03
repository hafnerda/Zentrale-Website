import { describe, expect, it } from 'vitest'

import { formatPrice, routeUrl, telHref } from './format'

describe('formatPrice', () => {
  // Intl setzt zwischen Betrag und € ein geschütztes Leerzeichen (U+00A0)
  it.each([
    [7, '7,00 €'],
    [5.5, '5,50 €'],
    [2.5, '2,50 €'],
    [12.9, '12,90 €'],
  ])('%d → %j', (input, expected) => {
    expect(formatPrice(input)).toBe(expected)
  })
})

describe('telHref', () => {
  it.each([
    ['07121 1394604', 'tel:+4971211394604'],
    ['(07121) 139 46 04', 'tel:+4971211394604'],
    ['+49 7121 1394604', 'tel:+4971211394604'],
    ['0049 7121 1394604', 'tel:+4971211394604'],
  ])('%j → %j', (input, expected) => {
    expect(telHref(input)).toBe(expected)
  })
})

describe('routeUrl', () => {
  it('baut einen Google-Maps-Routenlink zur Adresse', () => {
    expect(routeUrl({ street: 'Burgplatz 1', postalCode: '72764', city: 'Reutlingen' })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Burgplatz%201%2C%2072764%20Reutlingen',
    )
  })
})
