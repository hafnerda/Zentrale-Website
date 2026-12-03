import Image from 'next/image'
import Link from 'next/link'

import type { Media } from '@/payload-types'
import { NavLinks } from './NavLinks'

export function SiteHeader({ name, logo }: { name: string; logo: Media | null }) {
  return (
    <header className="border-b border-maserung">
      <nav
        aria-label="Hauptnavigation"
        className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 sm:flex-nowrap sm:px-8"
      >
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md">
          {logo?.url ? (
            <Image
              src={logo.url}
              alt={`${name} – zur Startseite`}
              width={logo.width ?? 1181}
              height={logo.height ?? 472}
              sizes="160px"
              className="h-14 w-auto sm:h-16"
              priority
            />
          ) : (
            <span className="font-display text-3xl font-extrabold">{name}</span>
          )}
        </Link>
        <NavLinks />
      </nav>
    </header>
  )
}
