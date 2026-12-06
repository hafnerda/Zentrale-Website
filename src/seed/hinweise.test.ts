import { describe, expect, it } from 'vitest'

import { getOpeningStatus, toDateKey, weekdayOf } from '@/lib/opening-hours'
import { missingHolidays } from './helpers'
import { HOLIDAYS, WEEKLY_HOURS, holidaySpecialDays } from './hinweise'

// Öffnungszeiten laut Canva-Karte: Mo–Do 17–24, Fr+Sa 17–02, So + Feiertag 17–23
const hours = (specialDays = [] as ReturnType<typeof holidaySpecialDays>) => ({
  weekly: WEEKLY_HOURS,
  specialDays,
})

// Kalender Dez. 2026: Do 10., Fr 11., Sa 12., So 13. · Fr 25. (1. Weihnachtstag)
describe('Öffnungszeiten aus der Canva-Karte', () => {
  it('Donnerstag 23:30 ist geöffnet bis 00:00', () => {
    expect(getOpeningStatus(new Date('2026-12-10T23:30:00+01:00'), hours())).toEqual({
      isOpen: true,
      closesAt: '00:00',
      reason: null,
    })
  })

  it('Freitag 00:30 ist geschlossen und öffnet heute um 17:00', () => {
    expect(getOpeningStatus(new Date('2026-12-11T00:30:00+01:00'), hours())).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-11', dayOffset: 0, from: '17:00' },
    })
  })

  it('Samstag 01:30 ist noch geöffnet, weil Freitag bis 02:00 geht', () => {
    expect(getOpeningStatus(new Date('2026-12-12T01:30:00+01:00'), hours())).toEqual({
      isOpen: true,
      closesAt: '02:00',
      reason: null,
    })
  })

  it('Sonntag 23:30 ist geschlossen', () => {
    expect(getOpeningStatus(new Date('2026-12-13T23:30:00+01:00'), hours()).isOpen).toBe(false)
  })

  it('1. Weihnachtstag (Freitag) schließt wie sonntags um 23:00', () => {
    const withHolidays = hours(holidaySpecialDays())
    expect(getOpeningStatus(new Date('2026-12-25T22:00:00+01:00'), withHolidays)).toEqual({
      isOpen: true,
      closesAt: '23:00',
      reason: 'Feiertag (1. Weihnachtstag)',
    })
    expect(getOpeningStatus(new Date('2026-12-25T23:30:00+01:00'), withHolidays).isOpen).toBe(false)
  })
})

describe('Feiertage', () => {
  it('liegen auf den richtigen Wochentagen', () => {
    expect(weekdayOf('2027-03-26')).toBe('friday') // Karfreitag
    expect(weekdayOf('2027-03-29')).toBe('monday') // Ostermontag
    expect(weekdayOf('2027-05-06')).toBe('thursday') // Christi Himmelfahrt
    expect(weekdayOf('2027-05-17')).toBe('monday') // Pfingstmontag
    expect(weekdayOf('2027-05-27')).toBe('thursday') // Fronleichnam
  })

  it('Sondertage landen auf dem richtigen Kalendertag', () => {
    const days = holidaySpecialDays()
    expect(days.map((day) => toDateKey(day.date))).toEqual(HOLIDAYS.map(({ date }) => date))
  })

  it('missingHolidays ergänzt nur, was noch fehlt', () => {
    const all = holidaySpecialDays()
    expect(missingHolidays([])).toHaveLength(HOLIDAYS.length)
    expect(missingHolidays(all)).toHaveLength(0)
    // Ein im Admin eingetragener Tag (Mitternacht Berlin als UTC) zählt als vorhanden
    const missing = missingHolidays([{ date: '2026-12-24T23:00:00.000Z' }])
    expect(missing.map((day) => toDateKey(day.date))).not.toContain('2026-12-25')
    expect(missing).toHaveLength(HOLIDAYS.length - 1)
  })
})
