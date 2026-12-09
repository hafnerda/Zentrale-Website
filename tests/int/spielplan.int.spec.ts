// @vitest-environment node
// Läuft serverseitig mit der Testdatenbank. Kein Netz: Die Antworten von OpenLigaDB kommen aus
// tests/fixtures (gekürzte echte Daten vom 09.12.2026).
import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { gleicheAb, holeSpiele } from '@/lib/spielplan-abgleich'
import type { OpenLigaMatch } from '@/lib/spielplan'

import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

import bl1 from '../fixtures/openligadb-bl1.json'
import ucl from '../fixtures/openligadb-ucl.json'

let payload: Payload

const jetzt = new Date('2026-12-09T12:00:00Z')
const bundesliga = () => structuredClone(bl1) as OpenLigaMatch[]
const championsLeague = () => structuredClone(ucl) as OpenLigaMatch[]

/** Ein Spiel in den (kopierten) Testdaten ändern */
function aendere(matches: OpenLigaMatch[], matchID: number, aenderung: Partial<OpenLigaMatch>) {
  const match = matches.find((m) => m.matchID === matchID)
  if (!match) throw new Error(`Spiel ${matchID} fehlt in den Testdaten`)
  Object.assign(match, aenderung)
  return matches
}

async function spielMitId(externalId: number) {
  const { docs } = await payload.find({
    collection: 'games',
    where: { externalId: { equals: externalId } },
    depth: 0,
  })
  return docs[0]
}

const anzahl = async () => (await payload.count({ collection: 'games' })).totalDocs

describe('Spielplan-Abgleich', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  beforeEach(async () => {
    await payload.delete({ collection: 'games', where: { id: { exists: true } } })
  })

  it('legt beim ersten Lauf alle Spiele mit fester Anstoßzeit an, beim zweiten nichts doppelt', async () => {
    const erster = await gleicheAb(payload, { bl1: bundesliga(), ucl: championsLeague() }, jetzt)
    // Bundesliga: Spieltag 13, 16 und 34 (19 ist Platzhalter); Champions League: Mittwoch
    expect(erster.wettbewerbe.bl1).toEqual({ angelegt: 27, geaendert: 0, geloescht: 0 })
    expect(erster.wettbewerbe.ucl).toEqual({ angelegt: 9, geaendert: 0, geloescht: 0 })

    const vfb = await spielMitId(83265)
    expect(vfb).toMatchObject({
      title: 'VfB Stuttgart – 1. FC Union Berlin',
      competition: 'Bundesliga',
      channel: 'Sky',
      highlight: true,
      source: 'bl1',
    })

    const zweiter = await gleicheAb(payload, { bl1: bundesliga(), ucl: championsLeague() }, jetzt)
    expect(zweiter.wettbewerbe.bl1).toEqual({ angelegt: 0, geaendert: 0, geloescht: 0 })
    expect(zweiter.wettbewerbe.ucl).toEqual({ angelegt: 0, geaendert: 0, geloescht: 0 })
    expect(await anzahl()).toBe(36)
  })

  it('übernimmt einen verlegten Anstoß', async () => {
    await gleicheAb(payload, { bl1: bundesliga() }, jetzt)
    const verlegt = aendere(bundesliga(), 83268, { matchDateTimeUTC: '2026-12-12T14:30:00Z' })

    const bericht = await gleicheAb(payload, { bl1: verlegt }, jetzt)

    expect(bericht.wettbewerbe.bl1?.geaendert).toBe(1)
    const spiel = await spielMitId(83268)
    expect(spiel.kickoff).toBe('2026-12-12T14:30:00.000Z')
    expect(spiel.title).toBe('Borussia Mönchengladbach – Eintracht Frankfurt')
  })

  it('lässt Sender, Hinweis, Topspiel und „Nicht zeigen“ aus dem Admin stehen', async () => {
    await gleicheAb(payload, { ucl: championsLeague() }, jetzt)
    const vfb = await spielMitId(87495)
    const arsenal = await spielMitId(87489)
    await payload.update({
      collection: 'games',
      id: vfb.id,
      data: { channel: 'Prime Video', note: 'Reservieren empfohlen', highlight: false },
    })
    await payload.update({ collection: 'games', id: arsenal.id, data: { hidden: true } })

    // Anstoß um 15 Minuten verschoben: Der Abgleich ändert das Spiel, aber nur den Anstoß
    const verschoben = aendere(championsLeague(), 87495, {
      matchDateTimeUTC: '2026-12-09T20:15:00Z',
    })
    const bericht = await gleicheAb(payload, { ucl: verschoben }, jetzt)

    expect(bericht.wettbewerbe.ucl?.geaendert).toBe(1)
    expect(await spielMitId(87495)).toMatchObject({
      kickoff: '2026-12-09T20:15:00.000Z',
      channel: 'Prime Video',
      note: 'Reservieren empfohlen',
      highlight: false,
    })
    expect((await spielMitId(87489)).hidden).toBe(true)
  })

  it('sperrt im Admin Anstoß und Teams automatischer Spiele, Hinweis und Sender bleiben frei', async () => {
    await gleicheAb(payload, { bl1: bundesliga() }, jetzt)
    const vfb = await spielMitId(83265)
    const user = await payload.create({
      collection: 'users',
      data: { username: 'tresen', password: 'geheim-789' },
    })

    await payload.update({
      collection: 'games',
      id: vfb.id,
      data: {
        kickoff: '2026-12-12T17:30:00.000Z',
        home: 'Falsch',
        note: 'Mit Pyro-Verbot',
        channel: 'Sky Sport 1',
      },
      overrideAccess: false,
      user,
    })

    expect(await spielMitId(83265)).toMatchObject({
      kickoff: '2026-12-12T14:30:00.000Z',
      home: 'VfB Stuttgart',
      note: 'Mit Pyro-Verbot',
      channel: 'Sky Sport 1',
    })
  })

  it('lässt bei eigenen Einträgen alles änderbar', async () => {
    const eigenes = await payload.create({
      collection: 'games',
      data: { kickoff: '2026-12-13T13:00:00.000Z', kickoff_tz: 'Europe/Berlin', home: 'Formel 1' },
    })
    const user = (await payload.find({ collection: 'users', limit: 1 })).docs[0]

    const geaendert = await payload.update({
      collection: 'games',
      id: eigenes.id,
      data: { kickoff: '2026-12-13T14:00:00.000Z', home: 'Formel 1, Abu Dhabi' },
      overrideAccess: false,
      user,
    })

    expect(geaendert).toMatchObject({
      kickoff: '2026-12-13T14:00:00.000Z',
      home: 'Formel 1, Abu Dhabi',
    })
  })

  it('macht aus Sky DAZN, wenn ein Spiel auf Sonntag verlegt wird', async () => {
    await gleicheAb(payload, { bl1: bundesliga() }, jetzt)
    const sonntag = aendere(bundesliga(), 83265, { matchDateTimeUTC: '2026-12-13T16:30:00Z' })

    await gleicheAb(payload, { bl1: sonntag }, jetzt)

    expect((await spielMitId(83265)).channel).toBe('DAZN')
  })

  it('löscht ein Spiel, das aus den Daten verschwindet – eigene Einträge bleiben', async () => {
    const eigenes = await payload.create({
      collection: 'games',
      data: { kickoff: '2026-12-13T13:00:00.000Z', kickoff_tz: 'Europe/Berlin', home: 'Formel 1' },
    })
    await gleicheAb(payload, { bl1: bundesliga() }, jetzt)
    const ohneHsv = bundesliga().filter((m) => m.matchID !== 83269)

    const bericht = await gleicheAb(payload, { bl1: ohneHsv }, jetzt)

    expect(bericht.wettbewerbe.bl1?.geloescht).toBe(1)
    expect(await spielMitId(83269)).toBeUndefined()
    expect((await payload.findByID({ collection: 'games', id: eigenes.id })).source).toBe('manual')
  })

  it('lässt einen Wettbewerb unangetastet, wenn sein Abruf fehlgeschlagen ist', async () => {
    await gleicheAb(payload, { bl1: bundesliga(), ucl: championsLeague() }, jetzt)

    const bericht = await gleicheAb(payload, { bl1: bundesliga() }, jetzt)

    expect(bericht.wettbewerbe.ucl).toBeUndefined()
    expect(await anzahl()).toBe(36)
  })

  it('räumt automatische Spiele auf, deren Anstoß mehr als 14 Tage her ist', async () => {
    const eigenes = await payload.create({
      collection: 'games',
      data: { kickoff: '2026-12-01T19:00:00.000Z', kickoff_tz: 'Europe/Berlin', home: 'Darts-WM' },
    })
    await gleicheAb(payload, { bl1: bundesliga(), ucl: championsLeague() }, jetzt)

    // Ende Januar: Spieltag 13 und 16 und der Champions-League-Abend sind lange vorbei
    const bericht = await gleicheAb(payload, {}, new Date('2027-01-30T12:00:00Z'))

    expect(bericht.aufgeraeumt).toBe(27)
    expect(await anzahl()).toBe(10) // Spieltag 34 und das eigene Spiel
    expect(await payload.findByID({ collection: 'games', id: eigenes.id })).toBeTruthy()
  })
})

describe('holeSpiele', () => {
  it('holt jeden Wettbewerb einzeln und meldet kaputte oder leere Antworten als Fehler', async () => {
    const adressen: string[] = []
    const fakeFetch = (async (url: string) => {
      adressen.push(url)
      if (url.includes('/bl1/')) return Response.json(bl1)
      if (url.includes('/dfb/')) return new Response('Wartung', { status: 503 })
      return Response.json([])
    }) as unknown as typeof fetch

    const { spiele, fehler } = await holeSpiele(2026, fakeFetch)

    expect(adressen.sort()).toEqual([
      'https://api.openligadb.de/getmatchdata/bl1/2026',
      'https://api.openligadb.de/getmatchdata/dfb/2026',
      'https://api.openligadb.de/getmatchdata/ucl/2026',
    ])
    expect(spiele.bl1).toHaveLength(45)
    expect(spiele.dfb).toBeUndefined()
    expect(spiele.ucl).toBeUndefined()
    expect(fehler.dfb).toMatch(/503/)
    expect(fehler.ucl).toMatch(/keine Spiele/)
  })

  it('nimmt keine Antwort, in der Spiele unvollständig sind', async () => {
    const fakeFetch = (async () =>
      Response.json([{ matchID: 1, team1: { teamName: 'A' } }])) as unknown as typeof fetch

    const { spiele, fehler } = await holeSpiele(2026, fakeFetch)

    expect(spiele.bl1).toBeUndefined()
    expect(fehler.bl1).toMatch(/keine Spiele/)
  })
})
