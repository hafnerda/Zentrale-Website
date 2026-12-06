import { formatPrice } from '@/lib/format'
import type { MenuItem } from '@/payload-types'

/** Kartenpositionen im Stil einer Speisekarte: Name … Preis */
export function MenuList({ items }: { items: MenuItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.id} className="flex items-baseline gap-3">
          {/* Links Name und Beschreibung, rechts die Preise – die Beschreibung steht direkt unter dem Namen */}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-3">
              <span className="font-semibold">
                {item.name}
                {item.additives && (
                  <sup className="ml-0.5 text-xs font-medium text-kreide">
                    <span className="sr-only">Zusatzstoffe: </span>
                    {item.additives.replace(/\s+/g, '')}
                  </sup>
                )}
                {/* Hinweis nur, wenn der Name es nicht schon sagt */}
                {item.vegetarian && !/vegetarisch/i.test(item.name) && (
                  <span className="ml-2 text-sm font-medium text-gold">vegetarisch</span>
                )}
              </span>
              <span
                aria-hidden="true"
                className="min-w-6 flex-1 border-b border-dotted border-kreide/50"
              />
            </div>
            {item.description && (
              <p className="mt-0.5 max-w-[60ch] text-[0.95rem] whitespace-pre-line text-kreide">
                {item.description}
              </p>
            )}
          </div>
          <span className="text-right tabular-nums">
            {item.prices.map((price, index) => (
              <span key={price.id ?? index} className="block whitespace-nowrap">
                {price.size && <span className="mr-2 text-sm text-kreide">{price.size}</span>}
                {formatPrice(price.price)}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  )
}
