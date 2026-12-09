import { describe, expect, it } from 'vitest'

import { paragraph } from './lexical'

describe('paragraph', () => {
  it('mit einer Zeile ist ein einziger Textknoten', () => {
    expect(paragraph('Burgplatz 1').children).toEqual([
      expect.objectContaining({ type: 'text', text: 'Burgplatz 1' }),
    ])
  })

  it('mit mehreren Zeilen setzt Zeilenumbrüche dazwischen', () => {
    expect(paragraph('Burgplatz 1', '72764 Reutlingen').children).toEqual([
      expect.objectContaining({ type: 'text', text: 'Burgplatz 1' }),
      { type: 'linebreak', version: 1 },
      expect.objectContaining({ type: 'text', text: '72764 Reutlingen' }),
    ])
  })
})
