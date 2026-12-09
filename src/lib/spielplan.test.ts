import { describe, expect, it } from 'vitest'

import bl1 from '../../tests/fixtures/openligadb-bl1.json'
import dfb from '../../tests/fixtures/openligadb-dfb.json'
import ucl from '../../tests/fixtures/openligadb-ucl.json'
import { kickoffTime } from './games'
import {
  auswahl,
  rundeSteht,
  saisonFuer,
  senderFuer,
  zuSpiel,
  type OpenLigaMatch,
} from './spielplan'

// Gekürzte echte Antworten von OpenLigaDB (Stand 09.12.2026)
const bundesliga = bl1 as OpenLigaMatch[]
const pokal = dfb as OpenLigaMatch[]
const championsLeague = ucl as OpenLigaMatch[]

const spiel = (matches: OpenLigaMatch[], matchID: number) => {
  const match = matches.find((m) => m.matchID === matchID)
  if (!match) throw new Error(`Spiel ${matchID} fehlt in den Testdaten`)
  return match
}
const runde = (matches: OpenLigaMatch[], groupOrderID: number) =>
  matches.filter((m) => m.group.groupOrderID === groupOrderID)

/** Ein Spiel zum Abwandeln, z.B. für Runden, die es in den Testdaten nicht gibt */
const erfunden = (matchID: number, matchDateTimeUTC: string, groupName: string): OpenLigaMatch => ({
  matchID,
  matchDateTimeUTC,
  matchIsFinished: false,
  group: { groupName, groupOrderID: 99 },
  team1: { teamId: 1, teamName: 'Heim' },
  team2: { teamId: 2, teamName: 'Gast' },
})

describe('saisonFuer', () => {
  it('nimmt ab Juli das laufende Jahr', () => {
    expect(saisonFuer(new Date('2026-12-09T12:00:00Z'))).toBe(2026)
    expect(saisonFuer(new Date('2027-07-01T12:00:00Z'))).toBe(2027)
  })

  it('nimmt bis Ende Juni das Vorjahr, nach deutscher Zeit', () => {
    expect(saisonFuer(new Date('2027-03-01T12:00:00Z'))).toBe(2026)
    // 30.06. 23:30 Uhr in Deutschland ist noch Juni
    expect(saisonFuer(new Date('2027-06-30T21:30:00Z'))).toBe(2026)
    // 01.07. 00:30 Uhr in Deutschland ist schon Juli
    expect(saisonFuer(new Date('2027-06-30T22:30:00Z'))).toBe(2027)
  })
})

describe('senderFuer', () => {
  it('Bundesliga am Freitag, Samstag und in der englischen Woche läuft auf Sky', () => {
    expect(senderFuer('bl1', '2026-12-11T19:30:00Z')).toBe('Sky') // Fr 20:30
    expect(senderFuer('bl1', '2026-12-12T14:30:00Z')).toBe('Sky') // Sa 15:30
    expect(senderFuer('bl1', '2026-12-12T17:30:00Z')).toBe('Sky') // Sa 18:30
    expect(senderFuer('bl1', '2027-01-12T17:30:00Z')).toBe('Sky') // Di 18:30
    expect(senderFuer('bl1', '2027-01-13T19:30:00Z')).toBe('Sky') // Mi 20:30
  })

  it('Bundesliga am Sonntag läuft auf DAZN', () => {
    expect(senderFuer('bl1', '2026-12-13T14:30:00Z')).toBe('DAZN') // So 15:30
    expect(senderFuer('bl1', '2026-12-13T18:30:00Z')).toBe('DAZN') // So 19:30
  })

  it('richtet sich nach deutscher Zeit: Samstag 23:30 UTC ist schon Sonntag', () => {
    expect(senderFuer('bl1', '2026-12-12T23:30:00Z')).toBe('DAZN')
  })

  it('DFB-Pokal läuft auf Sky, Champions League auf DAZN', () => {
    expect(senderFuer('dfb', '2026-12-13T14:30:00Z')).toBe('Sky')
    expect(senderFuer('ucl', '2026-12-08T20:00:00Z')).toBe('DAZN')
  })
})

describe('zuSpiel', () => {
  it('macht aus einem Bundesligaspiel ein Spiel für die Website', () => {
    expect(zuSpiel('bl1', spiel(bundesliga, 83268))).toEqual({
      source: 'bl1',
      externalId: 83268,
      kickoff: '2026-12-12T17:30:00.000Z',
      home: 'Borussia Mönchengladbach',
      away: 'Eintracht Frankfurt',
      competition: 'Bundesliga',
      channel: 'Sky',
      highlight: false,
    })
  })

  it('markiert VfB-Spiele als Topspiel', () => {
    expect(zuSpiel('bl1', spiel(bundesliga, 83265)).highlight).toBe(true) // VfB – Union
    expect(zuSpiel('bl1', spiel(bundesliga, 83292)).highlight).toBe(true) // Leipzig – VfB
  })

  it('nennt im Pokal die Runde', () => {
    const vfb = zuSpiel('dfb', spiel(pokal, 88750))
    expect(vfb.competition).toBe('DFB-Pokal, Achtelfinale')
    expect(vfb.channel).toBe('Sky')
  })

  it('nennt in der Champions League die K.-o.-Runde, aber keinen Spieltag der Ligaphase', () => {
    expect(zuSpiel('ucl', spiel(championsLeague, 87495)).competition).toBe('Champions League')
    expect(zuSpiel('ucl', erfunden(1, '2027-03-09T20:00:00Z', 'Achtelfinale')).competition).toBe(
      'Champions League, Achtelfinale',
    )
  })

  it('entfernt überflüssige Leerzeichen aus Teamnamen', () => {
    expect(zuSpiel('ucl', spiel(championsLeague, 87483)).home).toBe('SSC Napoli')
  })

  it('übernimmt den Anstoß richtig, im Sommer wie im Winter', () => {
    expect(kickoffTime(zuSpiel('bl1', spiel(bundesliga, 83156)).kickoff)).toBe('20:30') // August
    expect(kickoffTime(zuSpiel('bl1', spiel(bundesliga, 83269)).kickoff)).toBe('20:30') // Dezember
  })
})

describe('rundeSteht', () => {
  it('erkennt einen festgelegten Spieltag an verschiedenen Anstoßzeiten', () => {
    expect(rundeSteht('bl1', runde(bundesliga, 13))).toBe(true)
  })

  it('erkennt Platzhalter: alle Spiele zur selben Zeit', () => {
    expect(rundeSteht('bl1', runde(bundesliga, 19))).toBe(false)
    const viertelfinale = [1, 2, 3, 4].map((id) =>
      erfunden(id, '2027-02-02T17:00:00Z', 'Viertelfinale'),
    )
    expect(rundeSteht('dfb', viertelfinale)).toBe(false)
  })

  it('am letzten Bundesliga-Spieltag spielen alle gleichzeitig – der steht trotzdem', () => {
    expect(rundeSteht('bl1', runde(bundesliga, 34))).toBe(true)
  })

  it('eine Runde mit nur einem Spiel (Finale) steht', () => {
    expect(rundeSteht('dfb', [erfunden(1, '2027-05-29T18:00:00Z', 'Finale')])).toBe(true)
  })

  it('in der Champions League stehen die Termine mit der Auslosung fest – auch wenn alle gleichzeitig spielen', () => {
    // Letzter Spieltag der Ligaphase: alle 18 Spiele am 27.01. um 21 Uhr
    const letzterSpieltag = Array.from({ length: 18 }, (_, i) =>
      erfunden(i + 1, '2027-01-27T20:00:00Z', '8. Spieltag'),
    )
    expect(rundeSteht('ucl', letzterSpieltag)).toBe(true)
  })
})

describe('auswahl', () => {
  it('nimmt alle kommenden Spiele, deren Anstoß feststeht', () => {
    const ids = auswahl('bl1', bundesliga, new Date('2026-12-09T12:00:00Z')).map(
      (s) => s.externalId,
    )
    // Spieltag 13, 16 und 34 stehen fest; 19 ist noch Platzhalter, 1 ist vorbei
    const erwartet = [...runde(bundesliga, 13), ...runde(bundesliga, 16), ...runde(bundesliga, 34)]
    expect(ids.sort()).toEqual(erwartet.map((m) => m.matchID).sort())
  })

  it('lässt angepfiffene Spiele weg', () => {
    const ids = auswahl('ucl', championsLeague, new Date('2026-12-09T12:00:00Z')).map(
      (s) => s.externalId,
    )
    expect(ids).toHaveLength(9) // nur Mittwoch, Dienstag ist vorbei
    expect(ids).toContain(87495)
  })

  it('setzt Sky und DAZN passend zum Wochentag', () => {
    const spiele = auswahl('bl1', bundesliga, new Date('2026-12-09T12:00:00Z'))
    const sender = (id: number) => spiele.find((s) => s.externalId === id)?.channel
    expect(sender(83265)).toBe('Sky') // Sa 15:30
    expect(sender(83267)).toBe('DAZN') // So 15:30
  })

  it('nimmt im Pokal alle Spiele, nicht nur die des VfB', () => {
    expect(auswahl('dfb', pokal, new Date('2026-11-30T12:00:00Z'))).toHaveLength(8)
  })
})
