'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/karte', label: 'Karte' },
  { href: '/kontakt', label: 'Kontakt' },
]

export function NavLinks() {
  const pathname = usePathname()

  return (
    <ul className="flex items-center gap-1 sm:gap-2">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-11 items-center rounded-md px-3 font-semibold underline-offset-[6px] hover:text-schaum ${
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
