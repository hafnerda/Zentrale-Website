import { describe, expect, it } from 'vitest'

import { stepIndex } from './gallery'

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
