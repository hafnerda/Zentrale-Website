import { describe, expect, it } from 'vitest'

import {
  berlinDateTime,
  earliestVisibleKickoff,
  gamesForSchedulePage,
  gameTitle,
  groupGamesByDay,
  isLive,
  kickoffLabel,
  kickoffTime,
  upcomingGames,
} from './games'

// Kalender Dez. 2026: Do 03., Fr 04., Sa 05., So 06., Mo 07., Di 08. (Winterzeit, +01:00)
const at = (berlinTime: string) => new Date(`${berlinTime}+01:00`)
const game = (id: number, kickoff: string) => ({ id, kickoff: at(kickoff).toISOString() })

describe('upcomingGames', () => {
  it('blendet ein Spiel aus, das vor mehr als 3 Stunden angepfiffen wurde', () => {
    const games = [game(1, '2026-12-05T15:30:00'), game(2, '2026-12-05T18:30:00')]
    expect(upcomingGames(games, at('2026-12-05T19:00:00')).map((g) => g.id)).toEqual([2])
  })

  it('zeigt ein Spiel bis knapp 3 Stunden nach Anstoß, danach nicht mehr', () => {
    const games = [game(1, '2026-12-05T16:00:00'), game(2, '2026-12-05T16:01:00')]
    expect(upcomingGames(games, at('2026-12-05T19:00:00')).map((g) => g.id)).toEqual([2])
  })

  it('sortiert nach Anstoß, früheste zuerst', () => {
    const games = [
      game(1, '2026-12-08T21:00:00'),
      game(2, '2026-12-05T15:30:00'),
      game(3, '2026-12-05T18:30:00'),
    ]
    expect(upcomingGames(games, at('2026-12-03T12:00:00')).map((g) => g.id)).toEqual([2, 3, 1])
  })

  it('begrenzt auf die gewünschte Anzahl', () => {
    const games = [
      game(1, '2026-12-05T15:30:00'),
      game(2, '2026-12-05T18:30:00'),
      game(3, '2026-12-08T21:00:00'),
      game(4, '2026-12-09T21:00:00'),
    ]
    expect(upcomingGames(games, at('2026-12-03T12:00:00'), 3).map((g) => g.id)).toEqual([1, 2, 3])
  })

  it('stellt bei gleichem Anstoß Topspiele (VfB) nach vorn', () => {
    const games = [
      game(1, '2026-12-05T15:30:00'),
      { ...game(2, '2026-12-05T15:30:00'), highlight: true },
      game(3, '2026-12-05T15:00:00'),
    ]
    expect(upcomingGames(games, at('2026-12-03T12:00:00')).map((g) => g.id)).toEqual([3, 2, 1])
  })
})

describe('gamesForSchedulePage', () => {
  it('zeigt alle Spiele der nächsten 14 Tage, heute mitgezählt', () => {
    const games = [
      game(1, '2026-12-12T15:30:00'),
      game(2, '2026-12-20T15:30:00'),
      game(3, '2026-12-23T21:00:00'), // Tag 14
      game(4, '2026-12-24T15:30:00'), // Tag 15
    ]
    expect(gamesForSchedulePage(games, at('2026-12-09T12:00:00')).map((g) => g.id)).toEqual([
      1, 2, 3,
    ])
  })

  it('zeigt in langen Pausen trotzdem die nächsten 3 Spiele – mit ihrem ganzen Tag', () => {
    // Winterpause: am 22.12. liegt das nächste Spiel 17 Tage entfernt
    const games = [
      game(1, '2027-01-08T20:30:00'),
      game(2, '2027-01-09T15:30:00'),
      game(3, '2027-01-09T15:30:00'),
      game(4, '2027-01-09T18:30:00'),
      game(5, '2027-01-10T15:30:00'),
    ]
    expect(gamesForSchedulePage(games, at('2026-12-22T12:00:00')).map((g) => g.id)).toEqual([
      1, 2, 3, 4,
    ])
  })

  it('rechnet den Tag nach deutscher Zeit: 00:30 Uhr gehört zum nächsten Tag', () => {
    const games = [
      game(1, '2027-01-08T20:30:00'),
      game(2, '2027-01-09T15:30:00'),
      game(3, '2027-01-09T23:30:00'),
      game(4, '2027-01-10T00:30:00'),
    ]
    expect(gamesForSchedulePage(games, at('2026-12-22T12:00:00')).map((g) => g.id)).toEqual([
      1, 2, 3,
    ])
  })

  it('zeigt alles, wenn es weniger als 3 Spiele gibt', () => {
    const games = [game(1, '2027-02-01T20:30:00')]
    expect(gamesForSchedulePage(games, at('2026-12-22T12:00:00')).map((g) => g.id)).toEqual([1])
  })
})

describe('earliestVisibleKickoff', () => {
  it('liegt 3 Stunden vor jetzt', () => {
    expect(earliestVisibleKickoff(at('2026-12-05T19:00:00'))).toEqual(at('2026-12-05T16:00:00'))
  })
})

describe('groupGamesByDay', () => {
  const games = [
    game(1, '2026-12-05T15:30:00'),
    game(2, '2026-12-05T18:30:00'),
    // 00:30 Uhr in der Nacht gehört in Berlin schon zum Sonntag
    game(3, '2026-12-06T00:30:00'),
    game(4, '2026-12-08T21:00:00'),
  ]

  it('gruppiert nach Berliner Kalendertag mit Wochentag und Datum', () => {
    const days = groupGamesByDay(games, at('2026-12-03T12:00:00'))
    expect(days.map((day) => [day.dateKey, day.relative, day.weekday, day.date])).toEqual([
      ['2026-12-05', null, 'Samstag', '05.12.'],
      ['2026-12-06', null, 'Sonntag', '06.12.'],
      ['2026-12-08', null, 'Dienstag', '08.12.'],
    ])
    expect(days.map((day) => day.games.map((g) => g.id))).toEqual([[1, 2], [3], [4]])
  })

  it('nennt heute und morgen beim Namen', () => {
    const days = groupGamesByDay(games, at('2026-12-05T10:00:00'))
    expect(days.map((day) => day.relative)).toEqual(['Heute', 'Morgen', null])
  })
})

describe('kickoffTime', () => {
  it('zeigt die Berliner Uhrzeit im Winter', () => {
    expect(kickoffTime('2026-12-05T14:30:00.000Z')).toBe('15:30')
  })

  it('zeigt die Berliner Uhrzeit im Sommer', () => {
    expect(kickoffTime('2027-06-01T18:00:00.000Z')).toBe('20:00')
  })
})

describe('kickoffLabel', () => {
  const now = at('2026-12-04T12:00:00')

  it.each([
    ['2026-12-04T20:45:00', { day: 'Heute', time: '20:45' }],
    ['2026-12-05T15:30:00', { day: 'Morgen', time: '15:30' }],
    ['2026-12-08T21:00:00', { day: 'Di, 08.12.', time: '21:00' }],
  ])('%s → %j', (kickoff, expected) => {
    expect(kickoffLabel(at(kickoff).toISOString(), now)).toEqual(expected)
  })
})

describe('isLive', () => {
  const kickoff = at('2026-12-05T15:30:00').toISOString()

  it.each([
    ['2026-12-05T15:29:00', false],
    ['2026-12-05T15:30:00', true],
    ['2026-12-05T17:29:00', true],
    ['2026-12-05T17:30:00', false],
  ])('um %s → %s', (now, expected) => {
    expect(isLive(kickoff, at(now))).toBe(expected)
  })
})

describe('gameTitle', () => {
  it('verbindet Heim und Gast', () => {
    expect(gameTitle({ home: 'VfB Stuttgart', away: 'SC Freiburg' })).toBe(
      'VfB Stuttgart – SC Freiburg',
    )
  })

  it('zeigt nur den Namen, wenn es keinen Gast gibt (z.B. Formel 1)', () => {
    expect(gameTitle({ home: 'Formel 1: Großer Preis von Abu Dhabi', away: '  ' })).toBe(
      'Formel 1: Großer Preis von Abu Dhabi',
    )
    expect(gameTitle({ home: 'Darts-WM', away: null })).toBe('Darts-WM')
  })

  it('entfernt überflüssige Leerzeichen', () => {
    expect(gameTitle({ home: ' VfB Stuttgart ', away: ' SC Freiburg' })).toBe(
      'VfB Stuttgart – SC Freiburg',
    )
  })
})

describe('berlinDateTime', () => {
  it('rechnet Berliner Winterzeit in den richtigen Zeitpunkt um', () => {
    expect(berlinDateTime('2026-12-05', '15:30').toISOString()).toBe('2026-12-05T14:30:00.000Z')
  })

  it('rechnet Berliner Sommerzeit in den richtigen Zeitpunkt um', () => {
    expect(berlinDateTime('2027-06-01', '20:00').toISOString()).toBe('2027-06-01T18:00:00.000Z')
  })
})
