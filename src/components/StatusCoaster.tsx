import type { StatusText } from '@/lib/opening-hours-display'

// Randschrift gleichmäßig auf der oberen Hälfte: von links (9 Uhr) über oben bis rechts (3 Uhr),
// oben mittig. Großbuchstaben stehen im Text selbst: text-transform ändert die Breite der
// Zeichen, die Browser beim Vermessen nicht einheitlich berücksichtigen.
const RING_TEXT = 'ZENTRALE KNEIPE · BURGPLATZ 1 · REUTLINGEN'
const RING_RADIUS = 124
// Natürliche Länge in Archivo 14/600, gemessen in Chrome und Safari: 337 Einheiten.
// Der Buchstabenabstand streckt sie auf 172° Bogen, an beiden Enden bleiben je 4° Luft.
// Fester Abstand statt textLength, weil Safari textLength auf einem textPath nicht kann.
const RING_TEXT_LENGTH = 337
const RING_ARC = Math.PI * RING_RADIUS * (172 / 180)
const RING_LETTER_SPACING = ((RING_ARC - RING_TEXT_LENGTH) / (RING_TEXT.length - 1)).toFixed(2)

/**
 * Öffnungsstatus als Bierdeckel: runder Karton, rote Randschrift, leicht schräg.
 * Offen = roter Doppelring, geschlossen = gedeckter Ring.
 */
export function StatusCoaster({ status, isOpen }: { status: StatusText; isOpen: boolean }) {
  const ring = isOpen ? 'var(--color-rot)' : '#8a7563'

  return (
    <div className="deckel @container relative aspect-square w-[17rem] shrink-0 rounded-full drop-shadow-[0_14px_22px_rgba(10,5,2,0.55)] sm:w-[19rem]">
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          {/* Obere Hälfte des Rings, von links nach rechts */}
          <path
            id="deckel-ring"
            d={`M${150 - RING_RADIUS},150 A${RING_RADIUS},${RING_RADIUS} 0 0,1 ${150 + RING_RADIUS},150`}
          />
        </defs>
        <circle cx="150" cy="150" r="149" fill="var(--color-deckel)" />
        <circle cx="150" cy="150" r="140" fill="none" stroke={ring} strokeWidth="2.5" />
        <circle cx="150" cy="150" r="108" fill="none" stroke={ring} strokeWidth="1" />
        <text
          fill={ring}
          fontSize="14"
          fontWeight="600"
          letterSpacing={RING_LETTER_SPACING}
          textAnchor="middle"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          <textPath href="#deckel-ring" startOffset="50%">
            {RING_TEXT}
          </textPath>
        </text>
      </svg>

      {/* Textfeld = innerer Ring (r 108 von 150 → 14 % Rand). Schriftgrößen in cqw wachsen mit dem
          Deckel, damit „geschlossen“ bei jeder Breite hineinpasst; was trotzdem zu lang ist, schneidet
          der runde Rand ab, statt über den Ring zu ragen. */}
      <div className="absolute inset-[14%] flex flex-col items-center justify-center overflow-hidden rounded-full px-[6%] text-center text-tinte">
        <p className="font-display text-[12.5cqw] leading-[0.9] font-extrabold">{status.label}</p>
        {status.detail && (
          <p className="mt-[3cqw] text-[5.2cqw] leading-snug font-medium text-balance">
            {status.detail}
          </p>
        )}
        {status.reason && (
          <p className="mt-[2cqw] text-[4.6cqw] leading-snug font-semibold text-balance text-rot">
            {status.reason}
          </p>
        )}
      </div>
    </div>
  )
}
