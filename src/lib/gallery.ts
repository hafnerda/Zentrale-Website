import type { Gallery } from '@/payload-types'

export type GalleryImage = {
  id: number
  url: string
  width: number
  height: number
  alt: string
  caption: string | null
}

/** Galerie-Dokumente aus Payload → Bilder für das Raster; Einträge ohne Datei fallen weg */
export function toGalleryImages(docs: Gallery[]): GalleryImage[] {
  return docs
    .filter((doc): doc is Gallery & { url: string } => !!doc.url)
    .map((doc) => ({
      id: doc.id,
      url: doc.url,
      width: doc.width ?? 1600,
      height: doc.height ?? 1200,
      alt: doc.alt,
      caption: doc.caption ?? null,
    }))
}

/** Nächstes bzw. vorheriges Bild in der Großansicht; am Ende geht es von vorne los */
export function stepIndex(current: number, delta: 1 | -1, total: number): number {
  if (total <= 1) return 0
  return (current + delta + total) % total
}
