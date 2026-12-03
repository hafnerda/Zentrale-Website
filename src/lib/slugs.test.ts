import { describe, expect, it } from 'vitest'

import { slugify, validatePageSlug, validateSlug } from './slugs'

describe('slugify', () => {
  it.each([
    ['Impressum', 'impressum'],
    ['Über uns', 'ueber-uns'],
    ['Montagsessen: Jens kocht!', 'montagsessen-jens-kocht'],
    ['Straße & Größe', 'strasse-groesse'],
    ['  Viel   Platz  ', 'viel-platz'],
    ['Häkchen-Ärger', 'haekchen-aerger'],
  ])('%j → %j', (input, expected) => {
    expect(slugify(input)).toBe(expected)
  })
})

describe('validatePageSlug', () => {
  it('akzeptiert eine freie Adresse', () => {
    expect(validatePageSlug('impressum')).toBe(true)
  })

  it('lehnt Adressen fester Seiten ab', () => {
    expect(validatePageSlug('karte')).toBe(
      'Die Adresse /karte gehört schon zu einer festen Seite. Bitte eine andere wählen.',
    )
    expect(validatePageSlug('admin')).not.toBe(true)
    expect(validatePageSlug('spiele')).not.toBe(true)
  })

  it('lehnt Großbuchstaben, Leerzeichen und Sonderzeichen ab', () => {
    const message = 'Nur Kleinbuchstaben, Zahlen und Bindestriche verwenden, z.B. ueber-uns.'
    expect(validatePageSlug('Impressum')).toBe(message)
    expect(validatePageSlug('über uns')).toBe(message)
    expect(validatePageSlug('-impressum')).toBe(message)
  })

  it('verlangt eine Adresse', () => {
    expect(validatePageSlug('')).toBe('Bitte eine Adresse eintragen.')
    expect(validatePageSlug(null)).toBe('Bitte eine Adresse eintragen.')
  })
})

describe('validateSlug (News)', () => {
  it('akzeptiert Adressen, die bei Seiten gesperrt sind – News liegen unter /news/', () => {
    expect(validateSlug('karte')).toBe(true)
  })

  it('verlangt eine Adresse', () => {
    expect(validateSlug('')).toBe('Bitte eine Adresse eintragen.')
  })

  it('lehnt Leerzeichen und Großbuchstaben ab', () => {
    expect(validateSlug('Montag Essen')).toBe(
      'Nur Kleinbuchstaben, Zahlen und Bindestriche verwenden, z.B. ueber-uns.',
    )
  })
})
