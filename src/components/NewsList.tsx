import Image from 'next/image'
import Link from 'next/link'

import { formatDate } from '@/lib/format'
import { asMedia } from '@/lib/site-data'
import type { News } from '@/payload-types'

/** News-Übersicht; `withImages` für /news, ohne Bilder kompakt für die Startseite */
export function NewsList({
  news,
  headingLevel = 'h2',
  withImages = false,
}: {
  news: News[]
  headingLevel?: 'h2' | 'h3'
  withImages?: boolean
}) {
  const Heading = headingLevel

  return (
    <ul className="divide-y divide-maserung border-y border-maserung">
      {news.map((item) => {
        const image = withImages ? asMedia(item.image) : null
        return (
          <li key={item.id}>
            <article
              className={`grid gap-x-6 gap-y-3 py-5 ${image?.url ? 'sm:grid-cols-[12rem_minmax(0,1fr)]' : ''}`}
            >
              {image?.url && (
                <Image
                  src={image.url}
                  alt={image.alt}
                  width={image.width ?? 640}
                  height={image.height ?? 480}
                  sizes="(min-width: 640px) 12rem, 100vw"
                  className="aspect-[4/3] w-full rounded-md object-cover"
                />
              )}
              <div className="min-w-0">
                <time dateTime={item.publishedAt} className="text-sm text-kreide">
                  {formatDate(item.publishedAt)}
                </time>
                <Heading className="mt-1 font-display text-2xl leading-tight font-bold text-balance sm:text-3xl">
                  <Link
                    href={`/news/${item.slug}`}
                    className="underline-offset-4 hover:underline hover:decoration-rot"
                  >
                    {item.title}
                  </Link>
                </Heading>
                <p className="mt-2 max-w-[60ch] text-kreide">{item.excerpt}</p>
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
