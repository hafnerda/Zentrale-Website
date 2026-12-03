import { describe, expect, it } from 'vitest'

import { currentNews, isNewsExpired } from './news'

// Payload speichert einen Tag als Berliner Mitternacht in UTC:
// 03.12.2026 → '2026-12-02T23:00:00.000Z'
const day = (dateKey: string) => new Date(`${dateKey}T00:00:00+01:00`).toISOString()
const at = (berlinTime: string) => new Date(`${berlinTime}+01:00`)

describe('isNewsExpired', () => {
  it('läuft nie ab, wenn „anzeigen bis“ leer ist', () => {
    expect(isNewsExpired(null, at('2030-01-01T12:00:00'))).toBe(false)
    expect(isNewsExpired(undefined, at('2030-01-01T12:00:00'))).toBe(false)
  })

  it('bleibt am letzten Anzeigetag bis Mitternacht sichtbar', () => {
    expect(isNewsExpired(day('2026-12-03'), at('2026-12-03T23:59:00'))).toBe(false)
  })

  it('ist ab dem Folgetag abgelaufen', () => {
    expect(isNewsExpired(day('2026-12-03'), at('2026-12-04T00:00:30'))).toBe(true)
  })

  it('versteht auch ein reines Datum', () => {
    expect(isNewsExpired('2026-12-03', at('2026-12-03T20:00:00'))).toBe(false)
    expect(isNewsExpired('2026-12-03', at('2026-12-04T08:00:00'))).toBe(true)
  })
})

describe('currentNews', () => {
  const news = [
    { id: 1, publishedAt: day('2026-11-20'), showUntil: null },
    { id: 2, publishedAt: day('2026-12-01'), showUntil: day('2026-12-02') },
    { id: 3, publishedAt: day('2026-12-02'), showUntil: day('2026-12-24') },
    { id: 4, publishedAt: day('2026-11-28'), showUntil: undefined },
  ]
  const now = at('2026-12-03T12:00:00')

  it('lässt abgelaufene News weg und zeigt die neuesten zuerst', () => {
    expect(currentNews(news, now).map((n) => n.id)).toEqual([3, 4, 1])
  })

  it('begrenzt auf die gewünschte Anzahl', () => {
    expect(currentNews(news, now, 2).map((n) => n.id)).toEqual([3, 4])
  })
})
