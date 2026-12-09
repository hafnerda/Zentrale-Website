import { describe, expect, it } from 'vitest'

import { heading, paragraph, richText } from './lexical'
import { hasOldImpressumPlaceholder, impressumPage } from './rechtliches'

const text = (content: unknown) => JSON.stringify(content)

describe('Impressum', () => {
  it('nennt Inhaber, Anschrift und Kontakt vom Türschild', () => {
    const page = impressumPage()
    expect(page.slug).toBe('impressum')
    for (const angabe of [
      'Angaben gemäß § 5 DDG',
      'Uwe Marchl',
      'Burgplatz 1',
      '72764 Reutlingen',
      'Telefon: 07121 1394604',
      'E-Mail: email@zentrale-rt.com',
    ]) {
      expect(text(page.content)).toContain(angabe)
    }
  })

  it('erkennt den alten Platzhalter aus den Startdaten', () => {
    // So stand das Impressum bis Dezember 2026 in jeder Datenbank
    const old = richText(
      heading('Angaben zum Betreiber'),
      paragraph(
        '[PLATZHALTER] Muss vor dem Livegang ausgefüllt werden: Name des Betreibers, Anschrift, Kontakt und ggf. Umsatzsteuer-ID.',
      ),
    )
    expect(hasOldImpressumPlaceholder(old)).toBe(true)
  })

  it('lässt das neue Impressum und Texte aus dem Admin in Ruhe', () => {
    expect(hasOldImpressumPlaceholder(impressumPage().content)).toBe(false)
    expect(hasOldImpressumPlaceholder(richText(paragraph('Inhaber: Uwe Marchl')))).toBe(false)
    expect(hasOldImpressumPlaceholder(null)).toBe(false)
  })
})
