import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

import { GALLERY_PHOTOS } from './galerie'
import { ADDITIVES } from './hinweise'
import { MENU } from './karte'

const allItems = MENU.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.name })),
)

describe('Karte aus der Canva-Vorlage', () => {
  it('hat alle 89 Positionen in 12 Kategorien', () => {
    expect(MENU).toHaveLength(12)
    expect(allItems).toHaveLength(89)
  })

  it('jede Kategorie hat Einträge, keine Kategorie kommt doppelt vor', () => {
    for (const category of MENU) expect(category.items.length).toBeGreaterThan(0)
    expect(new Set(MENU.map((category) => category.name)).size).toBe(MENU.length)
  })

  it('keine doppelten Namen innerhalb einer Kategorie', () => {
    for (const category of MENU) {
      const names = category.items.map((item) => item.name)
      expect(new Set(names).size, category.name).toBe(names.length)
    }
  })

  it('jede Position hat mindestens einen Preis über 0 €', () => {
    for (const item of allItems) {
      expect(item.prices.length, item.name).toBeGreaterThan(0)
      for (const { price } of item.prices) expect(price, item.name).toBeGreaterThan(0)
    }
  })

  it('Zusatzstoffe sind Nummern, die es auf der Hinweisseite gibt', () => {
    for (const item of allItems.filter((entry) => entry.additives)) {
      expect(item.additives, item.name).toMatch(/^\d+(, \d+)*$/)
      for (const number of item.additives!.split(', ').map(Number)) {
        expect(number, item.name).toBeGreaterThanOrEqual(1)
        expect(number, item.name).toBeLessThanOrEqual(ADDITIVES.length)
      }
    }
  })

  it('Stichproben gegen die Canva-Karte', () => {
    const find = (name: string) => allItems.find((item) => item.name === name)
    expect(find('Augustiner Lagerbier Hell')?.prices).toEqual([
      { size: '0,25 l', price: 2.8 },
      { size: '0,5 l', price: 4.9 },
      { size: '1,0 l', price: 9.4 },
    ])
    expect(find('Mexikaner')?.prices).toEqual([
      { size: '2 cl', price: 2 },
      { size: '4 cl', price: 3.5 },
    ])
    expect(find('Wodka Red Bull')?.prices).toEqual([{ size: '5 cl', price: 8.5 }])
    expect(find('Eichstetter Grauburgunder Kiefer, trocken')?.prices.at(-1)).toEqual({
      size: '0,75 l',
      price: 30,
    })
    expect(find('Tagesessen am Montag')?.prices).toEqual([{ price: 13 }])
  })
})

describe('Galerie-Fotos', () => {
  const dir = path.resolve(process.cwd(), 'seed/assets/galerie')

  it('jedes Foto liegt als Datei vor und hat einen Alt-Text', () => {
    for (const { file, alt } of GALLERY_PHOTOS) {
      expect(fs.existsSync(path.join(dir, file)), file).toBe(true)
      expect(alt.length, file).toBeGreaterThan(20)
    }
  })

  it('alle 22 Fotos, keines doppelt', () => {
    expect(GALLERY_PHOTOS).toHaveLength(22)
    expect(new Set(GALLERY_PHOTOS.map(({ file }) => file)).size).toBe(22)
  })
})
