import type { StatusText } from '@/lib/opening-hours-display'

// Einmal rundherum. Das Leerzeichen am Ende hält zwischen „·“ und „Z“ denselben Abstand wie
// zwischen den Wörtern. Großbuchstaben stehen im Text selbst: text-transform ändert die
// Breite der Zeichen, die Browser beim Vermessen nicht einheitlich berücksichtigen.
const RING_TEXT = 'ZENTRALE KNEIPE · BURGPLATZ 1 · REUTLINGEN · '
// Natürliche Länge in Archivo 14/600: 344 Einheiten, Ring (r 124): 779 Einheiten.
// (779 − 344) / 45 Zeichen ≈ 9,6. Fester Buchstabenabstand statt textLength,
// weil Safari textLength auf einem textPath nicht kann.
const RING_LETTER_SPACING = 9.6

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
          <path id="deckel-ring" d="M150,150 m-124,0 a124,124 0 1,1 248,0 a124,124 0 1,1 -248,0" />
        </defs>
        <circle cx="150" cy="150" r="149" fill="var(--color-deckel)" />
        <circle cx="150" cy="150" r="140" fill="none" stroke={ring} strokeWidth="2.5" />
        <circle cx="150" cy="150" r="108" fill="none" stroke={ring} strokeWidth="1" />
        <text
          fill={ring}
          fontSize="14"
          fontWeight="600"
          letterSpacing={RING_LETTER_SPACING}
          style={{ fontFamily: 'var(--font-body)' }}
        >
          <textPath href="#deckel-ring">{RING_TEXT}</textPath>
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
