import type { Metadata, ResolvingMetadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Prose } from '@/components/Prose'
import { formatDate } from '@/lib/format'
import { isNewsExpired } from '@/lib/news'
import { asMedia, getNewsBySlug } from '@/lib/site-data'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const news = await getNewsBySlug((await params).slug)
  if (!news) return {}

  // openGraph wird nicht mit dem Layout zusammengeführt, sondern ersetzt → Grundwerte übernehmen
  const parentOpenGraph = (await parent).openGraph
  const image = asMedia(news.image)
  return {
    title: news.title,
    description: news.excerpt,
    openGraph: {
      type: 'article',
      locale: 'de_DE',
      siteName: parentOpenGraph?.siteName ?? undefined,
      title: news.title,
      description: news.excerpt,
      publishedTime: news.publishedAt,
      images: image?.url ? [{ url: image.url, alt: image.alt }] : (parentOpenGraph?.images ?? []),
    },
    // Abgelaufene Aktionen bleiben erreichbar, sollen aber nicht mehr bei Google auftauchen
    ...(isNewsExpired(news.showUntil, new Date()) ? { robots: { index: false } } : {}),
  }
}

export default async function NewsArticlePage({ params }: Props) {
  const news = await getNewsBySlug((await params).slug)
  if (!news) notFound()

  const image = asMedia(news.image)
  const expired = isNewsExpired(news.showUntil, new Date())

  return (
    <article className="mx-auto w-full max-w-3xl px-5 pt-10 sm:px-8 lg:pt-16">
      <p>
        <Link
          href="/news"
          className="inline-flex min-h-11 items-center font-semibold text-kreide underline-offset-4 hover:text-schaum hover:underline"
        >
          Alle News & Aktionen
        </Link>
      </p>
      <time dateTime={news.publishedAt} className="mt-4 block text-kreide">
        {formatDate(news.publishedAt)}
      </time>
      <h1 className="mt-1 font-display text-5xl leading-[0.95] font-black text-balance sm:text-6xl">
        {news.title}
      </h1>

      {expired && (
        <p role="status" className="mt-6 border-l-4 border-l-rot bg-tresen px-4 py-3">
          Diese Aktion ist vorbei.{' '}
          <Link href="/news" className="font-semibold underline decoration-rot underline-offset-4">
            Zu den aktuellen News
          </Link>
        </p>
      )}

      {image?.url && (
        <Image
          src={image.url}
          alt={image.alt}
          width={image.width ?? 1200}
          height={image.height ?? 800}
          sizes="(min-width: 768px) 48rem, 100vw"
          className="mt-8 h-auto max-h-[32rem] w-auto max-w-full rounded-md"
        />
      )}

      <p className="mt-8 max-w-[60ch] text-xl leading-relaxed">{news.excerpt}</p>
      {news.content && <Prose data={news.content} className="mt-6" />}
    </article>
  )
}
