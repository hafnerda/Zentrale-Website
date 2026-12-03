import { describe, expect, it } from 'vitest'

import { isUploadOf } from './files'

describe('isUploadOf', () => {
  it('erkennt die Datei unter ihrem eigenen Namen', () => {
    expect(isUploadOf('Unbenannt.jpg', 'Unbenannt.jpg')).toBe(true)
  })

  it('erkennt die Datei, wenn Payload sie wegen eines vorhandenen Namens umbenannt hat', () => {
    expect(isUploadOf('Unbenannt-1.jpg', 'Unbenannt.jpg')).toBe(true)
    expect(isUploadOf('Zentrale_mitStern_hell-12.png', 'Zentrale_mitStern_hell.png')).toBe(true)
  })

  it('verwechselt keine ähnlich benannten Dateien', () => {
    expect(isUploadOf('Unbenannt-neu.jpg', 'Unbenannt.jpg')).toBe(false)
    expect(isUploadOf('Unbenannt-1.png', 'Unbenannt.jpg')).toBe(false)
    expect(isUploadOf('Mein-Unbenannt.jpg', 'Unbenannt.jpg')).toBe(false)
  })
})
