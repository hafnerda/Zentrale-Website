import Image from 'next/image'
import Link from 'next/link'

import type { Media } from '@/payload-types'
import { NavLinks } from './NavLinks'

export function SiteHeader({ name, logo }: { name: string; logo: Media | null }) {
  return (
    <header className="border-b border-maserung">
      <nav
        aria-label="Hauptnavigation"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
      >
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md">
          {logo?.url ? (
            <Image
              src={logo.url}
              alt={`${name} – zur Startseite`}
              width={logo.width ?? 1181}
              height={logo.height ?? 472}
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
