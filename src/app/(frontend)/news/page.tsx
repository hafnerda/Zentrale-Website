import type { Metadata } from 'next'
import Link from 'next/link'

import { NewsList } from '@/components/NewsList'
import { getCurrentNews } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'News & Aktionen',
  description: 'Neuigkeiten und Aktionen aus der Zentrale am Burgplatz in Reutlingen.',
}

export default async function NewsPage() {
  const news = await getCurrentNews(new Date())

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">News & Aktionen</h1>

      {news.length > 0 ? (
        <div className="mt-10">
          <NewsList news={news} withImages />
        </div>
      ) : (
        <p className="mt-8 max-w-3xl border-t-4 border-rot pt-6 text-lg">
          Gerade gibt es keine Neuigkeiten. Schau dir solange an,{' '}
          <Link
            href="/spiele"
            className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
          >
            welche Spiele laufen
          </Link>
          .
        </p>
      )}
    </div>
  )
}
