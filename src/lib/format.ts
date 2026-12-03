import { toDateKey } from './opening-hours'

const priceFormatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

/** 5.5 → „5,50 €“ */
export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

/** „07121 1394604“ → „tel:+4971211394604“ (deutsche Nummern, auch mit +49/0049) */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  const international = digits.startsWith('+')
    ? digits
    : digits.startsWith('00')
      ? `+${digits.slice(2)}`
      : `+49${digits.replace(/^0/, '')}`
  return `tel:${international}`
}

/** Google-Maps-Link, der die Route zur Adresse plant – ohne eingebettete Karte, also ohne Cookies */
export function routeUrl(address: { street: string; postalCode: string; city: string }): string {
  const destination = `${address.street}, ${address.postalCode} ${address.city}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}

/** Gespeichertes Datum → „03.12.2026“ (Berliner Kalendertag) */
export function formatDate(value: string): string {
  const [year, month, day] = toDateKey(value).split('-')
  return `${day}.${month}.${year}`
}
