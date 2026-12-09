/**
 * Regeln für den automatischen Spielplan aus OpenLigaDB (https://api.openligadb.de).
 * Hier steht nur, WAS übernommen wird – das Abrufen und Speichern steht in `spielplan-abgleich.ts`.
 */
import { toBerlinParts, weekdayOf } from './opening-hours'

export type Wettbewerb = 'bl1' | 'dfb' | 'ucl'

export const WETTBEWERBE: Record<Wettbewerb, string> = {
  bl1: 'Bundesliga',
  dfb: 'DFB-Pokal',
  ucl: 'Champions League',
}

/** Nur die Felder der OpenLigaDB-Antwort, die wir nutzen */
export type OpenLigaMatch = {
  matchID: number
  matchDateTimeUTC: string
  matchIsFinished: boolean
  group: { groupName: string; groupOrderID: number }
  team1: { teamId: number; teamName: string }
  team2: { teamId: number; teamName: string }
}

/** So landet ein Spiel in der Liste „Spiele“ */
export type AutoSpiel = {
  source: Wettbewerb
  externalId: number
  kickoff: string
  home: string
  away: string
  competition: string
  channel: string
  highlight: boolean
}

/** VfB Stuttgart bei OpenLigaDB – seine Spiele werden als Topspiel hervorgehoben */
export const VFB_TEAM_ID = 16

/** Am letzten Bundesliga-Spieltag beginnen alle Spiele gleichzeitig */
const LETZTER_BUNDESLIGA_SPIELTAG = 34

/** Saison nach OpenLigaDB-Zählung: 2026 = Saison 2026/27, beginnt im Juli */
export function saisonFuer(now: Date): number {
  const [year, month] = toBerlinParts(now).dateKey.split('-').map(Number)
  return month >= 7 ? year : year - 1
}

/**
 * Wer das Spiel live zeigt. Rechte in Deutschland 2025/26 bis 2028/29 – danach neu prüfen:
 * - Bundesliga: Sky Freitag, Samstag (Einzelspiele 15:30, Topspiel 18:30) und die englischen Wochen
 *   (Di/Mi); DAZN alle Sonntagsspiele
 * - DFB-Pokal: Sky alle Spiele
 * - Champions League: DAZN; dienstags ein Topspiel nur bei Prime Video – das steht nicht in den
 *   Daten, deshalb lässt sich der Sender im Admin ändern
 */
export function senderFuer(wettbewerb: Wettbewerb, kickoff: string): string {
  if (wettbewerb === 'dfb') return 'Sky'
  if (wettbewerb === 'ucl') return 'DAZN'
  const sonntag = weekdayOf(toBerlinParts(new Date(kickoff)).dateKey) === 'sunday'
  return sonntag ? 'DAZN' : 'Sky'
}

/** „Bundesliga“, „DFB-Pokal, Achtelfinale“, „Champions League, Finale“ – Spieltage ohne Nummer */
function wettbewerbsName(wettbewerb: Wettbewerb, runde: string): string {
  const name = WETTBEWERBE[wettbewerb]
  const rundenName = runde.replace(/\s+/g, ' ').trim()
  if (wettbewerb === 'bl1' || !rundenName || /spieltag/i.test(rundenName)) return name
  return `${name}, ${rundenName}`
}

export function zuSpiel(wettbewerb: Wettbewerb, match: OpenLigaMatch): AutoSpiel {
  const kickoff = new Date(match.matchDateTimeUTC).toISOString()
  return {
    source: wettbewerb,
    externalId: match.matchID,
    kickoff,
    home: match.team1.teamName.trim(),
    away: match.team2.teamName.trim(),
    competition: wettbewerbsName(wettbewerb, match.group.groupName),
    channel: senderFuer(wettbewerb, kickoff),
    highlight: match.team1.teamId === VFB_TEAM_ID || match.team2.teamId === VFB_TEAM_ID,
  }
}

/**
 * Steht die Anstoßzeit einer Runde fest? Solange Liga oder DFB sie nicht festgelegt haben, beginnen
 * in den Daten alle Spiele der Runde zur selben Zeit (Platzhalter, z.B. Samstag 15:30).
 * Die Champions League ist anders: Die UEFA legt die Termine mit der Auslosung fest, und am letzten
 * Spieltag der Ligaphase beginnen alle 18 Spiele gleichzeitig.
 */
export function rundeSteht(wettbewerb: Wettbewerb, spiele: OpenLigaMatch[]): boolean {
  if (wettbewerb === 'ucl' || spiele.length <= 1) return true
  if (wettbewerb === 'bl1' && spiele[0].group.groupOrderID === LETZTER_BUNDESLIGA_SPIELTAG) {
    return true
  }
  const anstoesse = new Set(spiele.map((m) => Date.parse(m.matchDateTimeUTC)))
  return anstoesse.size > 1
}

/** Alle kommenden Spiele, deren Anstoß feststeht */
export function auswahl(wettbewerb: Wettbewerb, matches: OpenLigaMatch[], now: Date): AutoSpiel[] {
  const runden = new Map<number, OpenLigaMatch[]>()
  for (const match of matches) {
    const runde = runden.get(match.group.groupOrderID) ?? []
    runde.push(match)
    runden.set(match.group.groupOrderID, runde)
  }

  const spiele: AutoSpiel[] = []
  for (const runde of runden.values()) {
    if (!rundeSteht(wettbewerb, runde)) continue
    for (const match of runde) {
      if (Date.parse(match.matchDateTimeUTC) > now.getTime())
        spiele.push(zuSpiel(wettbewerb, match))
    }
  }
  return spiele
}
