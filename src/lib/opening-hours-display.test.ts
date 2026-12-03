import { describe, expect, it } from 'vitest'

import {
  describeStatus,
  formatWeeklyHours,
  getUpcomingSpecialDays,
  normalizeTime,
  specialDayLabel,
  validateTime,
} from './opening-hours-display'
import type { OpeningHours } from './opening-hours'

describe('describeStatus', () => {
  it('geöffnet: zeigt, bis wann', () => {
    expect(describeStatus({ isOpen: true, closesAt: '01:00', reason: null })).toEqual({
      label: 'Jetzt geöffnet',
      detail: 'bis 01:00 Uhr',
      reason: null,
    })
  })

  it('geöffnet an einem Sondertag: reicht den Anlass durch', () => {
    expect(describeStatus({ isOpen: true, closesAt: '03:00', reason: 'Topspiel' })).toEqual({
      label: 'Jetzt geöffnet',
      detail: 'bis 03:00 Uhr',
      reason: 'Topspiel',
    })
  })

  it('geschlossen, öffnet heute', () => {
    expect(
      describeStatus({
        isOpen: false,
        reason: null,
        nextOpening: { dateKey: '2026-12-08', dayOffset: 0, from: '16:00' },
      }),
    ).toEqual({ label: 'Jetzt geschlossen', detail: 'öffnet heute um 16:00 Uhr', reason: null })
  })

  it('geschlossen, öffnet morgen', () => {
    expect(
      describeStatus({
        isOpen: false,
        reason: 'Heiligabend',
        nextOpening: { dateKey: '2026-12-25', dayOffset: 1, from: '15:00' },
      }),
    ).toEqual({
      label: 'Jetzt geschlossen',
      detail: 'öffnet morgen um 15:00 Uhr',
      reason: 'Heiligabend',
    })
  })

  it('geschlossen, öffnet in ein paar Tagen: nennt den Wochentag', () => {
    // 09.12.2026 ist ein Mittwoch
    expect(
      describeStatus({
        isOpen: false,
        reason: null,
        nextOpening: { dateKey: '2026-12-09', dayOffset: 3, from: '16:00' },
      }).detail,
    ).toBe('öffnet am Mittwoch um 16:00 Uhr')
  })

  it('geschlossen, öffnet erst in über einer Woche: nennt das Datum', () => {
    expect(
      describeStatus({
        isOpen: false,
        reason: 'Betriebsferien',
        nextOpening: { dateKey: '2027-01-04', dayOffset: 9, from: '16:00' },
      }).detail,
    ).toBe('öffnet am 04.01. um 16:00 Uhr')
  })

  it('geschlossen ohne bekannte nächste Öffnung: kein Detail', () => {
    expect(describeStatus({ isOpen: false, reason: null, nextOpening: null }).detail).toBeNull()
  })
})

describe('formatWeeklyHours', () => {
  it('fasst aufeinanderfolgende Tage mit gleichen Zeiten zusammen', () => {
    expect(
      formatWeeklyHours({
        monday: { open: true, from: '16:00', to: '01:00' },
        tuesday: { open: true, from: '16:00', to: '01:00' },
        wednesday: { open: true, from: '16:00', to: '01:00' },
        thursday: { open: true, from: '16:00', to: '01:00' },
        friday: { open: true, from: '15:00', to: '03:00' },
        saturday: { open: true, from: '15:00', to: '03:00' },
        sunday: { open: true, from: '15:00', to: '01:00' },
      }),
    ).toEqual([
      {
        days: 'Mo–Do',
        hours: '16:00–01:00 Uhr',
        dayKeys: ['monday', 'tuesday', 'wednesday', 'thursday'],
      },
      { days: 'Fr–Sa', hours: '15:00–03:00 Uhr', dayKeys: ['friday', 'saturday'] },
      { days: 'So', hours: '15:00–01:00 Uhr', dayKeys: ['sunday'] },
    ])
  })

  it('zeigt Ruhetage und trennt Gruppen, die nicht direkt aufeinander folgen', () => {
    expect(
      formatWeeklyHours({
        monday: { open: false },
        tuesday: { open: true, from: '16:00', to: '01:00' },
        wednesday: { open: false },
        thursday: { open: true, from: '16:00', to: '01:00' },
        friday: { open: true, from: '16:00', to: '01:00' },
        saturday: { open: true, from: '16:00', to: '01:00' },
        sunday: { open: true, from: '16:00', to: '25:00' },
      }),
    ).toEqual([
      { days: 'Mo', hours: 'Ruhetag', dayKeys: ['monday'] },
      { days: 'Di', hours: '16:00–01:00 Uhr', dayKeys: ['tuesday'] },
      { days: 'Mi', hours: 'Ruhetag', dayKeys: ['wednesday'] },
      { days: 'Do–Sa', hours: '16:00–01:00 Uhr', dayKeys: ['thursday', 'friday', 'saturday'] },
      // ungültige Zeit → lieber „Ruhetag“ als eine falsche Zeit
      { days: 'So', hours: 'Ruhetag', dayKeys: ['sunday'] },
    ])
  })
})

describe('getUpcomingSpecialDays', () => {
  const specialDays: OpeningHours['specialDays'] = [
    { date: '2026-12-31', type: 'custom', from: '15:00', to: '04:00', reason: 'Silvester' },
    { date: '2026-12-23T23:00:00.000Z', type: 'closed', reason: 'Heiligabend' },
    { date: '2026-12-01', type: 'closed', reason: 'vorbei' },
    { date: '2027-01-20', type: 'closed', reason: 'zu weit weg' },
  ]

  it('liefert heutige und kommende Sondertage im Zeitraum, sortiert, lesbar formatiert', () => {
    expect(getUpcomingSpecialDays(new Date('2026-12-24T10:00:00+01:00'), specialDays, 14)).toEqual([
      { dateKey: '2026-12-24', date: 'Do, 24.12.', hours: 'geschlossen', reason: 'Heiligabend' },
      { dateKey: '2026-12-31', date: 'Do, 31.12.', hours: '15:00–04:00 Uhr', reason: 'Silvester' },
    ])
  })

  it('kommt mit fehlender Liste zurecht', () => {
    expect(getUpcomingSpecialDays(new Date('2026-12-24T10:00:00+01:00'), null, 14)).toEqual([])
  })
})

describe('normalizeTime', () => {
  it.each([
    ['16:00', '16:00'],
    ['9:00', '09:00'],
    ['16.30', '16:30'],
    ['16', '16:00'],
    [' 1:5 ', null],
    ['00:00', '00:00'],
    ['24:00', null],
    ['25:99', null],
    ['abc', null],
    ['', null],
  ])('%j → %j', (input, expected) => {
    expect(normalizeTime(input)).toBe(expected)
  })
})

describe('validateTime', () => {
  it('akzeptiert eine gültige Uhrzeit', () => {
    expect(validateTime('16:00', { required: true })).toBe(true)
  })

  it('lehnt ungültige Uhrzeiten mit verständlicher Meldung ab', () => {
    expect(validateTime('25:99', { required: true })).toBe(
      'Bitte eine gültige Uhrzeit eintragen, z.B. 16:00.',
    )
  })

  it('verlangt eine Uhrzeit, wenn der Tag geöffnet ist', () => {
    expect(validateTime('', { required: true })).toBe('Bitte eine Uhrzeit eintragen.')
  })

  it('lässt das Feld leer zu, wenn keine Uhrzeit nötig ist', () => {
    expect(validateTime(null, { required: false })).toBe(true)
  })

  it('lehnt gleiche Uhrzeit für Beginn und Ende ab', () => {
    expect(validateTime('16:00', { required: true, mustDifferFrom: '16:00' })).toBe(
      'Beginn und Ende dürfen nicht gleich sein.',
    )
  })
})

describe('specialDayLabel', () => {
  it('geschlossener Sondertag mit Anlass', () => {
    expect(
      specialDayLabel({ date: '2026-12-23T23:00:00.000Z', type: 'closed', reason: 'Heiligabend' }),
    ).toBe('Do, 24.12.2026 – geschlossen (Heiligabend)')
  })

  it('Sondertag mit anderen Zeiten', () => {
    expect(
      specialDayLabel({
        date: '2026-12-05',
        type: 'custom',
        from: '13:00',
        to: '03:00',
        reason: 'Topspiel',
      }),
    ).toBe('Sa, 05.12.2026 – 13:00–03:00 Uhr (Topspiel)')
  })

  it('noch ohne Datum', () => {
    expect(specialDayLabel({ type: 'closed' })).toBe('Neuer Sondertag')
  })
})
