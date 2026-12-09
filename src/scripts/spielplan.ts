/**
 * Spielplan von Hand abgleichen – sonst läuft das alle 6 Stunden von selbst.
 *
 * Aufruf: `npm run spielplan` (im Docker-Container: `docker compose exec web npm run spielplan`)
 */
import { getPayload } from 'payload'

import config from '@payload-config'
import { WETTBEWERBE, type Wettbewerb } from '@/lib/spielplan'
import { spielplanAbgleichen } from '@/lib/spielplan-abgleich'

const payload = await getPayload({ config })
console.log('Spielplan wird mit OpenLigaDB abgeglichen …')
const { wettbewerbe, aufgeraeumt, fehler } = await spielplanAbgleichen(payload)

for (const [kuerzel, name] of Object.entries(WETTBEWERBE) as [Wettbewerb, string][]) {
  const bericht = wettbewerbe[kuerzel]
  if (!bericht) {
    console.log(`${name}: nicht abgeglichen, nichts geändert (${fehler[kuerzel]})`)
    continue
  }
  const { angelegt, geaendert, geloescht } = bericht
  console.log(
    angelegt + geaendert + geloescht === 0
      ? `${name}: nichts geändert`
      : `${name}: ${angelegt} neu, ${geaendert} geändert, ${geloescht} gelöscht`,
  )
}
if (aufgeraeumt > 0) console.log(`${aufgeraeumt} vergangene Spiele aufgeräumt`)

process.exit(Object.keys(fehler).length > 0 ? 1 : 0)
