'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { stepIndex, type GalleryImage } from '@/lib/gallery'

const SWIPE_DISTANCE = 50

/**
 * Bilderraster mit Großansicht. Ohne JavaScript öffnen die Links das Bild direkt,
 * mit JavaScript eine Großansicht zum Blättern (Pfeiltasten, Wischen, Esc schließt).
 */
export function GalleryGrid({
  images,
  priority = true,
}: {
  images: GalleryImage[]
  /** Aus, wenn das Raster weiter unten auf der Seite steht */
  priority?: boolean
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const touchStartX = useRef<number | null>(null)
  const [current, setCurrent] = useState<number | null>(null)

  const open = (index: number) => {
    setCurrent(index)
    dialogRef.current?.showModal()
  }

  const close = () => dialogRef.current?.close()

  const step = useCallback(
    (delta: 1 | -1) =>
      setCurrent((index) => (index === null ? index : stepIndex(index, delta, images.length))),
    [images.length],
  )

  // Nach dem Schließen zurück zum Bild, von dem aus geöffnet wurde
  const handleClose = () => {
    if (current !== null) triggerRefs.current[current]?.focus()
    setCurrent(null)
  }

  useEffect(() => {
    if (current === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [current, step])

  const image = current === null ? null : images[current]

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {images.map((item, index) => (
          <li key={item.id} className={index === 0 ? 'col-span-2 row-span-2' : undefined}>
            <a
              ref={(element) => {
                triggerRefs.current[index] = element
              }}
              href={item.url}
              onClick={(event) => {
                event.preventDefault()
                open(index)
              }}
              className="group relative block aspect-square overflow-hidden rounded-md bg-tresen"
            >
              <Image
                src={item.url}
                alt={item.alt}
                fill
                sizes={
                  index === 0
                    ? '(min-width: 1024px) 50vw, (min-width: 640px) 66vw, 100vw'
                    : '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw'
                }
                priority={priority && index < 3}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </a>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Großansicht"
        onClose={handleClose}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current
          const end = event.changedTouches[0]?.clientX
          touchStartX.current = null
          if (start === null || end === undefined) return
          if (end - start > SWIPE_DISTANCE) step(-1)
          if (start - end > SWIPE_DISTANCE) step(1)
        }}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-eiche p-0 text-schaum backdrop:bg-eiche"
      >
        {image && current !== null && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-2 sm:px-8">
              <p aria-live="polite" className="text-kreide tabular-nums">
                Bild {current + 1} von {images.length}
              </p>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold hover:bg-tresen"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
                Schließen
              </button>
            </div>

            <figure className="flex min-h-0 flex-1 flex-col">
              <div className="relative min-h-0 flex-1">
                <Image
                  key={image.id}
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
              {image.caption && (
                <figcaption className="px-4 pt-3 text-center text-lg text-balance sm:px-8">
                  {image.caption}
                </figcaption>
              )}
            </figure>

            {images.length > 1 && (
              <div className="flex justify-center gap-4 px-4 py-3">
                <StepButton direction={-1} onClick={() => step(-1)} />
                <StepButton direction={1} onClick={() => step(1)} />
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}

function StepButton({ direction, onClick }: { direction: 1 | -1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex size-12 items-center justify-center rounded-full border border-maserung hover:bg-tresen"
    >
      <span className="sr-only">{direction === 1 ? 'Nächstes Bild' : 'Vorheriges Bild'}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={direction === 1 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} />
      </svg>
    </button>
  )
}
