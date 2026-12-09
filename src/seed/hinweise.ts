/**
 * Öffnungszeiten, Feiertage und die Seite „Zusatzstoffe & Allergene“,
 * übernommen aus der Canva-Karte (Stand 06.12.2026).
 */
import { ADDITIVES_PAGE_SLUG } from '@/lib/slugs'
import { heading, list, paragraph, richText } from './lexical'

/** Vom Schild im Schaufenster, vom Nutzer bestätigt am 06.12.2026 (auf der Canva-Seite steht keine) */
export const CONTACT_EMAIL = 'email@zentrale-rt.com'

/** Vom selben Schild (Foto DSC01804), zusammen mit „Inhaber: Uwe Marchl“ */
export const CONTACT_PHONE = '07121 1394604'

const day = (from: string, to: string) => ({ open: true, from, to })

/** Wochenplan laut Canva: Mo–Do 17–24, Fr+Sa 17–02, So 17–23 Uhr */
export const WEEKLY_HOURS = {
  monday: day('17:00', '00:00'),
  tuesday: day('17:00', '00:00'),
  wednesday: day('17:00', '00:00'),
  thursday: day('17:00', '00:00'),
  friday: day('17:00', '02:00'),
  saturday: day('17:00', '02:00'),
  sunday: day('17:00', '23:00'),
}

export const HOURS_NOTE = 'Feiertags 17:00–23:00 Uhr. Bei Bundesliga Sa + So schon ab 15:00 Uhr.'

/** Gesetzliche Feiertage in Baden-Württemberg bis Ende 2027 – geöffnet wie sonntags */
export const HOLIDAYS: { date: string; reason: string }[] = [
  { date: '2026-12-25', reason: '1. Weihnachtstag' },
  { date: '2026-12-26', reason: '2. Weihnachtstag' },
  { date: '2027-01-01', reason: 'Neujahr' },
  { date: '2027-01-06', reason: 'Heilige Drei Könige' },
  { date: '2027-03-26', reason: 'Karfreitag' },
  { date: '2027-03-29', reason: 'Ostermontag' },
  { date: '2027-05-01', reason: 'Tag der Arbeit' },
  { date: '2027-05-06', reason: 'Christi Himmelfahrt' },
  { date: '2027-05-17', reason: 'Pfingstmontag' },
  { date: '2027-05-27', reason: 'Fronleichnam' },
  { date: '2027-10-03', reason: 'Tag der Deutschen Einheit' },
  { date: '2027-11-01', reason: 'Allerheiligen' },
  { date: '2027-12-25', reason: '1. Weihnachtstag' },
  { date: '2027-12-26', reason: '2. Weihnachtstag' },
]

export const HOLIDAY_HOURS = { from: '17:00', to: '23:00' }

/** Sondertag-Einträge für das Feld `specialDays`; mittags UTC liegt in jeder Zeitzone am selben Tag */
export const holidaySpecialDays = () =>
  HOLIDAYS.map(({ date, reason }) => ({
    date: `${date}T12:00:00.000Z`,
    type: 'custom' as const,
    ...HOLIDAY_HOURS,
    reason: `Feiertag (${reason})`,
  }))

/** Zusatzstoffe in der Reihenfolge der Nummern auf der Karte (Nummer = Position + 1) */
export const ADDITIVES = [
  'mit Farbstoff',
  'mit Konservierungsstoff',
  'koffeinhaltig',
  'chininhaltig',
  'geschwefelt',
  'mit Phosphat',
  'enthält Milch',
  'geschwärzt',
  'mit Süßungsmittel(n)',
  'enthält eine Phenylalaninquelle',
  'Nährwert je 100 ml: Brennwert < 1,0 kJ (< 0,25 kcal), Eiweiß < 0,1 g, Kohlenhydrate 0,5 g, Fett < 0,1 g',
  'mit Antioxidationsmittel',
  'Formfleisch',
  'mit Geschmacksverstärker',
  'hergestellt mit fein zerkleinertem Fleisch',
  'mit Eiklar',
  'mit Taurin',
]

const ALLERGENS = [
  'Glutenhaltiges Getreide',
  'Krebstiere und daraus gewonnene Erzeugnisse',
  'Eier und daraus gewonnene Erzeugnisse',
  'Fische und daraus gewonnene Erzeugnisse',
  'Erdnüsse und daraus gewonnene Erzeugnisse',
  'Sojabohnen und daraus gewonnene Erzeugnisse',
  'Milch und daraus gewonnene Erzeugnisse (einschließlich Laktose)',
  'Schalenfrüchte (Nüsse)',
  'Sellerie und daraus gewonnene Erzeugnisse',
  'Senf und daraus gewonnene Erzeugnisse',
  'Sesam und daraus gewonnene Erzeugnisse',
  'Sulfite',
  'Lupinen und daraus gewonnene Erzeugnisse',
  'Weichtiere und daraus gewonnene Erzeugnisse',
]

export const additivesPage = () => ({
  title: 'Zusatzstoffe & Allergene',
  slug: ADDITIVES_PAGE_SLUG,
  description: 'Zusatzstoffe und Allergene auf der Karte der Zentrale am Burgplatz in Reutlingen.',
  showInFooter: false,
  content: richText(
    heading('Zusatzstoffe'),
    paragraph('Die Zahlen hinter den Namen auf unserer Karte bedeuten:'),
    list(ADDITIVES.map((text, index) => `${index + 1}) ${text}`)),
    heading('Allergene'),
    paragraph('Unsere Speisen können folgende allergene Stoffe enthalten:'),
    list(ALLERGENS),
    paragraph('Alle Biere sind von Natur aus glutenhaltig.'),
    paragraph('… und wenn nicht, dann weisen wir separat darauf hin!'),
  ),
})
