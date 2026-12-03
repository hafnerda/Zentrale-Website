import { describe, expect, it } from 'vitest'

import { buildSitemap } from './sitemap'

describe('buildSitemap', () => {
  const build = () =>
    buildSitemap({
      siteUrl: 'https://zentrale-rt.com',
      pages: [{ slug: 'impressum', updatedAt: '2026-12-01T10:00:00.000Z' }],
      news: [{ slug: 'montags-kocht-jens', updatedAt: '2026-12-02T10:00:00.000Z' }],
    })

  it('enthält die festen Seiten, die Textseiten und die News', () => {
    expect(build().map((entry) => entry.url)).toEqual([
      'https://zentrale-rt.com/',
      'https://zentrale-rt.com/spiele',
      'https://zentrale-rt.com/karte',
      'https://zentrale-rt.com/news',
      'https://zentrale-rt.com/galerie',
      'https://zentrale-rt.com/kontakt',
      'https://zentrale-rt.com/impressum',
      'https://zentrale-rt.com/news/montags-kocht-jens',
    ])
  })

  it('übernimmt das Änderungsdatum von Textseiten und News', () => {
    const sitemap = build()
    expect(sitemap.find((entry) => entry.url.endsWith('/impressum'))?.lastModified).toBe(
      '2026-12-01T10:00:00.000Z',
    )
    expect(sitemap.find((entry) => entry.url.endsWith('/montags-kocht-jens'))?.lastModified).toBe(
      '2026-12-02T10:00:00.000Z',
    )
  })

  it('verträgt eine Adresse mit Schrägstrich am Ende', () => {
    const urls = buildSitemap({ siteUrl: 'http://localhost:3100/', pages: [], news: [] }).map(
      (entry) => entry.url,
    )
    expect(urls[1]).toBe('http://localhost:3100/spiele')
  })
})
