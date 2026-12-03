import type { MetadataRoute } from 'next'

import { siteUrl } from '@/lib/site-data'

/**
 * /robots.txt – Admin und Schnittstelle gehören nicht in die Suche.
 * Bilder bleiben erlaubt, sonst fehlt beim Teilen das Vorschaubild.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/media/file/', '/api/gallery/file/'],
      disallow: ['/admin', '/api'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
