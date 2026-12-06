import type { Metadata } from 'next'

import Link from 'next/link'

import { MenuList } from '@/components/MenuList'
import { getMenu, type MenuSection } from '@/lib/site-data'
import { ADDITIVES_PAGE_SLUG } from '@/lib/slugs'

export const metadata: Metadata = {
  title: 'Karte',
  description: 'Snacks und Getränke in der Zentrale am Burgplatz in Reutlingen – mit Preisen.',
}

function Area({ id, title, sections }: { id: string; title: string; sections: MenuSection[] }) {
  if (sections.length === 0) return null

  return (
    <section aria-labelledby={id} className="space-y-10">
      <h2 id={id} className="scroll-mt-6 font-display text-5xl font-black">
        {title}
      </h2>
      {sections.map(({ category, items }) => (
        <div key={category.id} className="space-y-4">
          <div>
            <h3 className="font-display text-3xl font-bold text-gold">{category.name}</h3>
            {category.note && <p className="mt-1 text-sm text-kreide">{category.note}</p>}
          </div>
          <MenuList items={items} />
        </div>
      ))}
    </section>
  )
}

export default async function MenuPage() {
  const { food, drinks } = await getMenu()
  const isEmpty = food.length === 0 && drinks.length === 0

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">Karte</h1>

      {food.length > 0 && drinks.length > 0 && (
        <nav aria-label="Bereiche der Karte" className="mt-4 flex gap-4">
          <a href="#speisen" className="font-semibold underline decoration-rot underline-offset-4">
            Speisen
          </a>
          <a
            href="#getraenke"
            className="font-semibold underline decoration-rot underline-offset-4"
          >
            Getränke
          </a>
        </nav>
      )}

      {isEmpty ? (
        <p className="mt-8 text-lg text-kreide">
          Die Karte wird gerade überarbeitet. Frag einfach am Tresen.
        </p>
      ) : (
        <div className="mt-12 space-y-16">
          <Area id="speisen" title="Speisen" sections={food} />
          <Area id="getraenke" title="Getränke" sections={drinks} />
          <p className="border-t border-maserung pt-6 text-kreide">
            Die kleinen Zahlen hinter den Namen stehen für Zusatzstoffe. Alle Hinweise findest du
            auf der Seite{' '}
            <Link
              href={`/${ADDITIVES_PAGE_SLUG}`}
              className="font-semibold text-schaum underline decoration-rot decoration-2 underline-offset-4"
            >
              Zusatzstoffe & Allergene
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  )
}
