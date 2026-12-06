import { describe, expect, it } from 'vitest'

import type { Gallery } from '@/payload-types'
import { stepIndex, toGalleryImages } from './gallery'

describe('stepIndex', () => {
  it('blättert vor und zurück', () => {
    expect(stepIndex(2, 1, 5)).toBe(3)
    expect(stepIndex(2, -1, 5)).toBe(1)
  })

  it('springt nach dem letzten Bild zum ersten und umgekehrt', () => {
    expect(stepIndex(4, 1, 5)).toBe(0)
    expect(stepIndex(0, -1, 5)).toBe(4)
  })

  it('bleibt bei einem einzigen Bild stehen', () => {
    expect(stepIndex(0, 1, 1)).toBe(0)
    expect(stepIndex(0, -1, 1)).toBe(0)
  })
})

describe('toGalleryImages', () => {
  const doc = (overrides: Partial<Gallery>): Gallery => ({
    id: 1,
    alt: 'Tresen',
    url: '/api/gallery/file/tresen.jpg',
    width: 2400,
    height: 1603,
    updatedAt: '',
    createdAt: '',
    ...overrides,
  })

  it('übernimmt Adresse, Maße, Alt-Text und Bildunterschrift', () => {
    expect(toGalleryImages([doc({ caption: 'Am Tresen' })])).toEqual([
      {
        id: 1,
        url: '/api/gallery/file/tresen.jpg',
        width: 2400,
        height: 1603,
        alt: 'Tresen',
        caption: 'Am Tresen',
      },
    ])
  })

  it('lässt Einträge ohne Datei weg und setzt fehlende Maße', () => {
    const images = toGalleryImages([
      doc({ id: 1, url: null }),
      doc({ id: 2, width: null, height: null }),
    ])
    expect(images).toHaveLength(1)
    expect(images[0]).toMatchObject({ id: 2, width: 1600, height: 1200, caption: null })
  })
})
