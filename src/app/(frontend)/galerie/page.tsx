import type { Metadata } from 'next'

import { GalleryGrid, type GalleryImage } from '@/components/GalleryGrid'
import { getGallery, getSiteData } from '@/lib/site-data'

export const metadata: Metadata = {
  title: 'Galerie',
  description: 'Bilder aus der Zentrale am Burgplatz in Reutlingen.',
}

export default async function GalleryPage() {
  const [{ settings }, docs] = await Promise.all([getSiteData(), getGallery()])
  const images: GalleryImage[] = docs
    .filter((doc) => doc.url)
    .map((doc) => ({
      id: doc.id,
      url: doc.url as string,
      width: doc.width ?? 1600,
      height: doc.height ?? 1200,
      alt: doc.alt,
      caption: doc.caption ?? null,
    }))
  const facebook = settings.social?.facebook

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">Galerie</h1>

      {images.length > 0 ? (
        <div className="mt-8">
          <GalleryGrid images={images} />
        </div>
      ) : (
        <p className="mt-8 max-w-3xl border-t-4 border-rot pt-6 text-lg">
          Hier kommen bald Bilder aus der Zentrale hin.
          {facebook && (
            <>
              {' '}
              Bis dahin findest du uns{' '}
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
              >
                auf Facebook
              </a>
              .
            </>
          )}
        </p>
      )}
    </div>
  )
}
