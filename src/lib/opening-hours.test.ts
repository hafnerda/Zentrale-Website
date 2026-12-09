import { describe, expect, it } from 'vitest'

import {
  bundesligaWeekendDays,
  getOpeningStatus,
  withBundesligaOpening,
  type OpeningHours,
} from './opening-hours'

// Wochenplan der Zentrale (vom Nutzer bestätigt): Mo–Do 16–01, Fr/Sa 15–03, So 15–01
const weekly: OpeningHours['weekly'] = {
  monday: { open: true, from: '16:00', to: '01:00' },
  tuesday: { open: true, from: '16:00', to: '01:00' },
  wednesday: { open: true, from: '16:00', to: '01:00' },
  thursday: { open: true, from: '16:00', to: '01:00' },
  friday: { open: true, from: '15:00', to: '03:00' },
  saturday: { open: true, from: '15:00', to: '03:00' },
  sunday: { open: true, from: '15:00', to: '01:00' },
}

const hours = (specialDays: OpeningHours['specialDays'] = []): OpeningHours => ({
  weekly,
  specialDays,
})

// Zeitpunkte als Berliner Ortszeit mit festem Offset (Winter +01:00, Sommer +02:00).
// Kalender Dez. 2026: Do 03., Fr 04., Sa 05., So 06., Mo 07., Di 08. · Do 24.
describe('getOpeningStatus – Wochenplan', () => {
  it('Donnerstag 23:00 ist geöffnet bis 01:00', () => {
    expect(getOpeningStatus(new Date('2026-12-03T23:00:00+01:00'), hours())).toEqual({
      isOpen: true,
      closesAt: '01:00',
      reason: null,
    })
  })

  it('Samstag 02:30 ist noch geöffnet, weil Freitag bis 03:00 geht', () => {
    expect(getOpeningStatus(new Date('2026-12-05T02:30:00+01:00'), hours())).toEqual({
      isOpen: true,
      closesAt: '03:00',
      reason: null,
    })
  })

  it('Montag 00:30 ist noch geöffnet, weil Sonntag bis 01:00 geht', () => {
    expect(getOpeningStatus(new Date('2026-12-07T00:30:00+01:00'), hours())).toEqual({
      isOpen: true,
      closesAt: '01:00',
      reason: null,
    })
  })

  it('Montag genau 01:00 ist geschlossen und öffnet heute um 16:00', () => {
    expect(getOpeningStatus(new Date('2026-12-07T01:00:00+01:00'), hours())).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-07', dayOffset: 0, from: '16:00' },
    })
  })

  it('Dienstag 15:30 ist geschlossen und öffnet heute um 16:00', () => {
    expect(getOpeningStatus(new Date('2026-12-08T15:30:00+01:00'), hours())).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-08', dayOffset: 0, from: '16:00' },
    })
  })

  it('rechnet in Berliner Zeit, nicht in UTC (Sommerzeit: Mo 01:30 Berlin = So 23:30 UTC)', () => {
    expect(getOpeningStatus(new Date('2027-07-05T01:30:00+02:00'), hours())).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2027-07-05', dayOffset: 0, from: '16:00' },
    })
  })

  it('Ruhetag im Wochenplan: Dienstag zu → nächste Öffnung Mittwoch', () => {
    const withRuhetag: OpeningHours = {
      weekly: { ...weekly, tuesday: { open: false, from: null, to: null } },
      specialDays: [],
    }
    expect(getOpeningStatus(new Date('2026-12-08T18:00:00+01:00'), withRuhetag)).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-09', dayOffset: 1, from: '16:00' },
    })
  })
})

describe('getOpeningStatus – Sondertage', () => {
  it('Heiligabend geschlossen schlägt den Wochenplan (Do 16–01)', () => {
    const status = getOpeningStatus(
      new Date('2026-12-24T20:00:00+01:00'),
      hours([{ date: '2026-12-24', type: 'closed', reason: 'Heiligabend' }]),
    )
    expect(status).toEqual({
      isOpen: false,
      reason: 'Heiligabend',
      nextOpening: { dateKey: '2026-12-25', dayOffset: 1, from: '15:00' },
    })
  })

  it('erkennt das Datum, wie Payload es speichert (Mitternacht Berlin als UTC-Zeitstempel)', () => {
    const status = getOpeningStatus(
      new Date('2026-12-24T20:00:00+01:00'),
      hours([{ date: '2026-12-23T23:00:00.000Z', type: 'closed', reason: 'Heiligabend' }]),
    )
    expect(status.isOpen).toBe(false)
  })

  it('erkennt das Datum auch als Mittag-UTC-Zeitstempel', () => {
    const status = getOpeningStatus(
      new Date('2026-12-24T20:00:00+01:00'),
      hours([{ date: '2026-12-24T12:00:00.000Z', type: 'closed', reason: 'Heiligabend' }]),
    )
    expect(status.isOpen).toBe(false)
  })

  it('Topspiel: Samstag ab 13:00 statt 15:00 → 13:30 geöffnet', () => {
    expect(
      getOpeningStatus(
        new Date('2026-12-05T13:30:00+01:00'),
        hours([
          { date: '2026-12-05', type: 'custom', from: '13:00', to: '03:00', reason: 'Topspiel' },
        ]),
      ),
    ).toEqual({ isOpen: true, closesAt: '03:00', reason: 'Topspiel' })
  })

  it('Sondertag bis 02:00 gilt bis in den Folgetag: 01:30 noch geöffnet', () => {
    expect(
      getOpeningStatus(
        new Date('2026-12-05T01:30:00+01:00'),
        hours([{ date: '2026-12-04', type: 'custom', from: '15:00', to: '02:00', reason: null }]),
      ),
    ).toEqual({ isOpen: true, closesAt: '02:00', reason: null })
  })

  it('Sondertag bis 02:00: um 02:30 geschlossen, obwohl Freitag sonst bis 03:00 geht', () => {
    expect(
      getOpeningStatus(
        new Date('2026-12-05T02:30:00+01:00'),
        hours([{ date: '2026-12-04', type: 'custom', from: '15:00', to: '02:00', reason: null }]),
      ),
    ).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-05', dayOffset: 0, from: '15:00' },
    })
  })

  it('nächste Öffnung überspringt einen geschlossenen Sondertag', () => {
    // Mi 09.12. nachts geschlossen, Do 10.12. Sondertag zu → nächste Öffnung Fr 11.12. 15:00
    expect(
      getOpeningStatus(
        new Date('2026-12-10T02:00:00+01:00'),
        hours([{ date: '2026-12-10', type: 'closed', reason: 'Betriebsausflug' }]),
      ),
    ).toEqual({
      isOpen: false,
      reason: 'Betriebsausflug',
      nextOpening: { dateKey: '2026-12-11', dayOffset: 1, from: '15:00' },
    })
  })
})

describe('bundesligaWeekendDays', () => {
  it('nennt die Samstage und Sonntage mit Bundesligaspiel, jeden Tag einmal, nach deutscher Zeit', () => {
    const kickoffs = [
      '2026-12-11T19:30:00Z', // Fr 20:30
      '2026-12-12T14:30:00Z', // Sa 15:30
      '2026-12-12T17:30:00Z', // Sa 18:30
      '2026-12-13T14:30:00Z', // So 15:30
      '2026-12-15T19:30:00Z', // Di 20:30
    ]
    expect(bundesligaWeekendDays(kickoffs)).toEqual(['2026-12-12', '2026-12-13'])
  })

  it('Samstag 23:30 UTC ist in Deutschland schon Sonntag', () => {
    expect(bundesligaWeekendDays(['2026-12-12T23:30:00Z'])).toEqual(['2026-12-13'])
  })
})

describe('getOpeningStatus – Bundesliga-Wochenende', () => {
  // Wochenplan laut Canva-Karte: Sa 17–02, So 17–23 (Fr 17–02)
  const canva: OpeningHours['weekly'] = {
    ...weekly,
    friday: { open: true, from: '17:00', to: '02:00' },
    saturday: { open: true, from: '17:00', to: '02:00' },
    sunday: { open: true, from: '17:00', to: '23:00' },
  }
  const plan = (specialDays: OpeningHours['specialDays'] = []): OpeningHours => ({
    weekly: canva,
    specialDays,
  })
  // Kalender Dez. 2026: Fr 11., Sa 12., So 13.
  const bundesliga = ['2026-12-12', '2026-12-13']

  it('öffnet am Bundesliga-Samstag schon um 15:00, bis wie immer 02:00', () => {
    const hours = withBundesligaOpening(plan(), bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-12T15:30:00+01:00'), hours)).toEqual({
      isOpen: true,
      closesAt: '02:00',
      reason: 'Bundesliga',
    })
  })

  it('zeigt vor 15:00 die frühere Öffnung an', () => {
    const hours = withBundesligaOpening(plan(), bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-12T14:00:00+01:00'), hours)).toEqual({
      isOpen: false,
      reason: null,
      nextOpening: { dateKey: '2026-12-12', dayOffset: 0, from: '15:00' },
    })
  })

  it('öffnet am Bundesliga-Sonntag um 15:00, bis wie immer 23:00', () => {
    const hours = withBundesligaOpening(plan(), bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-13T16:00:00+01:00'), hours)).toEqual({
      isOpen: true,
      closesAt: '23:00',
      reason: 'Bundesliga',
    })
  })

  it('bleibt ohne Bundesligaspiel beim Wochenplan', () => {
    const hours = withBundesligaOpening(plan(), [], '15:00')
    expect(getOpeningStatus(new Date('2026-12-12T15:30:00+01:00'), hours).isOpen).toBe(false)
  })

  it('ändert unter der Woche nichts, auch wenn ein Spiel ansteht', () => {
    const hours = withBundesligaOpening(plan(), ['2026-12-11'], '15:00')
    expect(getOpeningStatus(new Date('2026-12-11T15:30:00+01:00'), hours).isOpen).toBe(false)
  })

  it('ein eingetragener Sondertag geht vor', () => {
    const geschlossen = plan([{ date: '2026-12-12', type: 'closed', reason: 'Betriebsausflug' }])
    const hours = withBundesligaOpening(geschlossen, bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-12T15:30:00+01:00'), hours)).toMatchObject({
      isOpen: false,
      reason: 'Betriebsausflug',
    })
  })

  it('ohne Uhrzeit im Admin ist die frühere Öffnung abgeschaltet', () => {
    for (const from of [null, '', 'quatsch']) {
      const hours = withBundesligaOpening(plan(), bundesliga, from)
      expect(getOpeningStatus(new Date('2026-12-12T15:30:00+01:00'), hours).isOpen).toBe(false)
    }
  })

  it('macht eine frühere Öffnung aus dem Wochenplan nicht später', () => {
    const frueh = { weekly: { ...canva, saturday: { open: true, from: '14:00', to: '02:00' } } }
    const hours = withBundesligaOpening(frueh, bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-12T14:30:00+01:00'), hours)).toEqual({
      isOpen: true,
      closesAt: '02:00',
      reason: null,
    })
  })

  it('lässt einen geschlossenen Wochentag geschlossen', () => {
    const zu = { weekly: { ...canva, sunday: { open: false } } }
    const hours = withBundesligaOpening(zu, bundesliga, '15:00')
    expect(getOpeningStatus(new Date('2026-12-13T16:00:00+01:00'), hours).isOpen).toBe(false)
  })

  it('verändert die eingetragenen Sondertage nicht (die stehen im Footer)', () => {
    const original = plan()
    withBundesligaOpening(original, bundesliga, '15:00')
    expect(original.specialDays).toEqual([])
  })
})
