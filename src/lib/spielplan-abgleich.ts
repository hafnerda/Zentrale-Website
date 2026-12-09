/**
 * Holt den Spielplan von OpenLigaDB und gleicht die Liste „Spiele“ damit ab.
 * Läuft alle 6 Stunden von selbst (src/jobs/spielplan.ts) und per `npm run spielplan`.
 */
import type { Payload } from 'payload'

import type { Game } from '@/payload-types'
import { TIME_ZONE } from './opening-hours'
import {
  WETTBEWERBE,
  auswahl,
  saisonFuer,
  senderFuer,
  type AutoSpiel,
  type OpenLigaMatch,
  type Wettbewerb,
} from './spielplan'

export const OPENLIGADB = 'https://api.openligadb.de'

/** Automatische Spiele, deren Anstoß länger her ist, werden gelöscht */
export const AUFRAEUMEN_NACH_TAGEN = 14

const WETTBEWERBS_KUERZEL = Object.keys(WETTBEWERBE) as Wettbewerb[]

export type Spielplaene = Partial<Record<Wettbewerb, OpenLigaMatch[]>>

export type WettbewerbsBericht = { angelegt: number; geaendert: number; geloescht: number }

export type Bericht = {
  /** Fehlt ein Wettbewerb, wurde er nicht abgeglichen (Abruf fehlgeschlagen) */
  wettbewerbe: Partial<Record<Wettbewerb, WettbewerbsBericht>>
  aufgeraeumt: number
}

function istSpiel(wert: unknown): wert is OpenLigaMatch {
  const m = wert as OpenLigaMatch
  return (
    typeof m?.matchID === 'number' &&
    typeof m.matchDateTimeUTC === 'string' &&
    !Number.isNaN(Date.parse(m.matchDateTimeUTC)) &&
    typeof m.group?.groupOrderID === 'number' &&
    typeof m.team1?.teamName === 'string' &&
    typeof m.team2?.teamName === 'string'
  )
}

/**
 * Ruft alle drei Wettbewerbe ab, jeden für sich. Eine kaputte oder leere Antwort landet unter
 * `fehler` – dieser Wettbewerb wird dann nicht abgeglichen, es wird also nichts gelöscht.
 */
export async function holeSpiele(
  saison: number,
  fetchFn: typeof fetch = fetch,
): Promise<{ spiele: Spielplaene; fehler: Partial<Record<Wettbewerb, string>> }> {
  const spiele: Spielplaene = {}
  const fehler: Partial<Record<Wettbewerb, string>> = {}

  await Promise.all(
    WETTBEWERBS_KUERZEL.map(async (wettbewerb) => {
      try {
        const antwort = await fetchFn(`${OPENLIGADB}/getmatchdata/${wettbewerb}/${saison}`, {
          cache: 'no-store',
          headers: { accept: 'application/json' },
          signal: AbortSignal.timeout(15_000),
        })
        if (!antwort.ok) throw new Error(`OpenLigaDB antwortet mit ${antwort.status}`)
        const daten: unknown = await antwort.json()
        if (!Array.isArray(daten) || daten.length === 0 || !daten.every(istSpiel)) {
          throw new Error('keine Spiele in der Antwort')
        }
        spiele[wettbewerb] = daten
      } catch (error) {
        fehler[wettbewerb] = error instanceof Error ? error.message : String(error)
      }
    }),
  )
  return { spiele, fehler }
}

/**
 * Was sich an einem vorhandenen Spiel ändern muss – oder `null`, wenn es aktuell ist.
 * Hinweis, Topspiel und „Nicht zeigen“ gehören dem Admin und werden nie angefasst. Den Sender nur,
 * wenn die Regel nach der Änderung etwas anderes ergibt (z.B. Verlegung auf Sonntag); sonst bleibt,
 * was im Admin steht, etwa „Prime Video“.
 */
function aenderung(doc: Game, spiel: AutoSpiel) {
  const neuerSender = senderFuer(spiel.source, doc.kickoff) !== spiel.channel
  const veraltet =
    Date.parse(doc.kickoff) !== Date.parse(spiel.kickoff) ||
    doc.home !== spiel.home ||
    (doc.away ?? '') !== spiel.away ||
    doc.competition !== spiel.competition ||
    neuerSender
  if (!veraltet) return null
  // Heim und Gast immer gemeinsam, daraus entsteht der Titel in der Admin-Liste
  return {
    kickoff: spiel.kickoff,
    home: spiel.home,
    away: spiel.away,
    competition: spiel.competition,
    ...(neuerSender ? { channel: spiel.channel } : {}),
  }
}

async function gleicheWettbewerbAb(
  payload: Payload,
  wettbewerb: Wettbewerb,
  soll: AutoSpiel[],
  now: Date,
): Promise<WettbewerbsBericht> {
  const bericht: WettbewerbsBericht = { angelegt: 0, geaendert: 0, geloescht: 0 }
  const { docs } = await payload.find({
    collection: 'games',
    where: { source: { equals: wettbewerb } },
    pagination: false,
    depth: 0,
  })
  const vorhanden = new Map(docs.map((doc) => [doc.externalId, doc]))

  for (const spiel of soll) {
    const doc = vorhanden.get(spiel.externalId)
    if (!doc) {
      await payload.create({ collection: 'games', data: { ...spiel, kickoff_tz: TIME_ZONE } })
      bericht.angelegt++
      continue
    }
    const data = aenderung(doc, spiel)
    if (data) {
      await payload.update({ collection: 'games', id: doc.id, data })
      bericht.geaendert++
    }
  }

  // Kommende Spiele, die nicht mehr in den Daten stehen (abgesagt, Anstoß wieder offen …)
  const sollIds = new Set(soll.map((spiel) => spiel.externalId))
  for (const doc of docs) {
    if (Date.parse(doc.kickoff) > now.getTime() && !sollIds.has(doc.externalId ?? -1)) {
      await payload.delete({ collection: 'games', id: doc.id })
      bericht.geloescht++
    }
  }
  return bericht
}

/** Gleicht die abgerufenen Wettbewerbe ab und räumt alte automatische Spiele auf */
export async function gleicheAb(
  payload: Payload,
  spielplaene: Spielplaene,
  now: Date,
): Promise<Bericht> {
  const bericht: Bericht = { wettbewerbe: {}, aufgeraeumt: 0 }

  for (const wettbewerb of WETTBEWERBS_KUERZEL) {
    const matches = spielplaene[wettbewerb]
    if (!matches) continue
    bericht.wettbewerbe[wettbewerb] = await gleicheWettbewerbAb(
      payload,
      wettbewerb,
      auswahl(wettbewerb, matches, now),
      now,
    )
  }

  const grenze = new Date(now.getTime() - AUFRAEUMEN_NACH_TAGEN * 24 * 60 * 60 * 1000)
  const { docs } = await payload.delete({
    collection: 'games',
    where: {
      and: [
        { source: { in: WETTBEWERBS_KUERZEL } },
        { kickoff: { less_than: grenze.toISOString() } },
      ],
    },
  })
  bericht.aufgeraeumt = docs.length
  return bericht
}

/** Ein ganzer Durchlauf: abrufen, abgleichen, berichten */
export async function spielplanAbgleichen(payload: Payload, now = new Date()) {
  const { spiele, fehler } = await holeSpiele(saisonFuer(now))
  const bericht = await gleicheAb(payload, spiele, now)
  return { ...bericht, fehler }
}
