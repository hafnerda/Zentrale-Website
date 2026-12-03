import type { MetadataRoute } from 'next'

import { buildSitemap } from '@/lib/sitemap'
import { getCurrentNews, getPayloadClient, siteUrl } from '@/lib/site-data'

/** /sitemap.xml – wird bei jedem Abruf aus der Datenbank gebaut, damit neue News gleich drin sind */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const [pages, news] = await Promise.all([
    payload.find({ collection: 'pages', select: { slug: true, updatedAt: true }, limit: 100 }),
    getCurrentNews(new Date()),
  ])
  return buildSitemap({ siteUrl, pages: pages.docs, news })
}
