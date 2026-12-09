import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { de } from '@payloadcms/translations/languages/de'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Gallery } from './collections/Gallery'
import { Games } from './collections/Games'
import { Media } from './collections/Media'
import { MenuCategories } from './collections/MenuCategories'
import { MenuItems } from './collections/MenuItems'
import { News } from './collections/News'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { Homepage } from './globals/Homepage'
import { OpeningHours } from './globals/OpeningHours'
import { SiteSettings } from './globals/SiteSettings'
import { SPIELPLAN_QUEUE, spielplanTask } from './jobs/spielplan'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '– Zentrale Admin',
    },
    components: {
      afterLogin: ['/components/admin/LoginHint#LoginHint'],
    },
  },
  i18n: {
    supportedLanguages: { de },
    fallbackLanguage: 'de',
  },
  // Reihenfolge = Reihenfolge der Gruppen im Admin: Häufig Gepflegtes zuerst
  collections: [Games, News, MenuItems, MenuCategories, Pages, Gallery, Media, Users],
  globals: [SiteSettings, OpeningHours, Homepage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  jobs: {
    tasks: [spielplanTask],
    // Prüft alle 10 Minuten, ob der Spielplan-Abgleich fällig ist (Zeitplan in src/jobs/spielplan.ts).
    // Läuft nur in einem dauerhaft laufenden Server (npm run dev, Docker, Node-Hosting) – und erst,
    // wenn Payload mit `cron: true` startet (siehe getPayloadClient in src/lib/site-data.ts).
    autoRun: [{ cron: '*/10 * * * *', queue: SPIELPLAN_QUEUE }],
  },
  plugins: [],
})
