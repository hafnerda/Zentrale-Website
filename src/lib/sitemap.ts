import type { MetadataRoute } from 'next'

type Entry = { slug: string; updatedAt: string }

/** Feste Seiten der Website, in der Reihenfolge der Navigation */
const STATIC_PATHS = ['/', '/spiele', '/karte', '/news', '/galerie', '/kontakt']

/** Sitemap für Google: feste Seiten, Textseiten und aktuelle News */
export function buildSitemap({
  siteUrl,
  pages,
  news,
}: {
  siteUrl: string
  pages: Entry[]
  news: Entry[]
}): MetadataRoute.Sitemap {
  const base = siteUrl.replace(/\/$/, '')
  return [
    ...STATIC_PATHS.map((path) => ({ url: `${base}${path}` })),
    ...pages.map((page) => ({ url: `${base}/${page.slug}`, lastModified: page.updatedAt })),
    ...news.map((item) => ({ url: `${base}/news/${item.slug}`, lastModified: item.updatedAt })),
  ]
}
