/**
 * Rechtliche Seiten. Inhaber und Kontakt stehen auf dem Türschild der Zentrale
 * (Foto DSC01804, aufgenommen Dezember 2026).
 */
import { PLACEHOLDER } from './helpers'
import { CONTACT_EMAIL, CONTACT_PHONE } from './hinweise'
import { heading, paragraph, richText } from './lexical'

export const OWNER = 'Uwe Marchl'

export const impressumPage = () => ({
  title: 'Impressum',
  slug: 'impressum',
  description: 'Impressum der Zentrale Kneipe in Reutlingen.',
  content: richText(
    heading('Angaben gemäß § 5 DDG'),
    paragraph(OWNER, 'Zentrale', 'Burgplatz 1', '72764 Reutlingen'),
    heading('Kontakt'),
    paragraph(`Telefon: ${CONTACT_PHONE}`, `E-Mail: ${CONTACT_EMAIL}`),
    paragraph(
      `${PLACEHOLDER} Vor dem Livegang prüfen: Umsatzsteuer-ID (falls vorhanden) und ob die Behörde, die die Gaststättenerlaubnis erteilt hat, genannt werden muss.`,
    ),
  ),
})

/** Text des Platzhalters, mit dem das Impressum bis Dezember 2026 angelegt wurde */
const OLD_PLACEHOLDER = 'Muss vor dem Livegang ausgefüllt werden: Name des Betreibers'

/** Steht noch der alte Platzhalter drin? Dann hat niemand das Impressum im Admin bearbeitet. */
export const hasOldImpressumPlaceholder = (content: unknown) =>
  JSON.stringify(content ?? null).includes(OLD_PLACEHOLDER)
