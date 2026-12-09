import type { TaskConfig } from 'payload'

import { spielplanAbgleichen } from '@/lib/spielplan-abgleich'

export const SPIELPLAN_QUEUE = 'spielplan'

/**
 * Gleicht alle 6 Stunden die Liste „Spiele“ mit OpenLigaDB ab (Bundesliga, DFB-Pokal,
 * Champions League). Payload prüft alle 10 Minuten, ob der Abgleich fällig ist – siehe `jobs` in
 * `src/payload.config.ts`. Von Hand: `npm run spielplan`.
 */
export const spielplanTask: TaskConfig<{ input: object; output: object }> = {
  slug: 'spielplan',
  label: 'Spielplan abgleichen',
  // Um 0:05, 6:05, 12:05 und 18:05 Uhr
  schedule: [{ cron: '5 */6 * * *', queue: SPIELPLAN_QUEUE }],
  handler: async ({ req }) => {
    const { wettbewerbe, aufgeraeumt, fehler } = await spielplanAbgleichen(req.payload)
    req.payload.logger.info({ msg: 'Spielplan abgeglichen', wettbewerbe, aufgeraeumt })
    if (Object.keys(fehler).length > 0) {
      req.payload.logger.warn({ msg: 'Spielplan: Abruf teilweise fehlgeschlagen', fehler })
    }
    return { output: {} }
  },
}
