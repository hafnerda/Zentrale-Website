'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/spiele', label: 'Spiele' },
  { href: '/karte', label: 'Karte' },
  { href: '/news', label: 'News' },
  { href: '/galerie', label: 'Galerie' },
  { href: '/kontakt', label: 'Kontakt' },
]

export function NavLinks() {
  const pathname = usePathname()

  return (
    <ul className="-mx-1.5 flex w-[calc(100%+0.75rem)] min-[380px]:-mx-2 min-[380px]:w-[calc(100%+1rem)] items-center justify-between sm:mx-0 sm:w-auto sm:justify-end sm:gap-2">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center rounded-md px-1.5 text-[0.9375rem] font-semibold min-[380px]:px-2 min-[380px]:text-base sm:px-3 underline-offset-[6px] hover:text-schaum ${
                active ? 'text-schaum underline decoration-rot decoration-[3px]' : 'text-kreide'
              }`}
            >
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
