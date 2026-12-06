import type { StatusText } from '@/lib/opening-hours-display'

// Einmal rundherum; Großbuchstaben mit weitem Abstand füllen den Ring
const RING_TEXT = 'Zentrale Kneipe · Burgplatz 1 · Reutlingen ·'

/**
 * Öffnungsstatus als Bierdeckel: runder Karton, rote Randschrift, leicht schräg.
 * Offen = roter Doppelring, geschlossen = gedeckter Ring.
 */
export function StatusCoaster({ status, isOpen }: { status: StatusText; isOpen: boolean }) {
  const ring = isOpen ? 'var(--color-rot)' : '#8a7563'

  return (
    <div className="deckel relative aspect-square w-[17rem] shrink-0 rounded-full drop-shadow-[0_14px_22px_rgba(10,5,2,0.55)] sm:w-[19rem]">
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
          style={{ fontFamily: 'var(--font-body)', textTransform: 'uppercase' }}
          textLength="755"
          lengthAdjust="spacing"
        >
          <textPath href="#deckel-ring">{RING_TEXT}</textPath>
        </text>
      </svg>

      <div className="absolute inset-[18%] flex flex-col items-center justify-center text-center text-tinte">
        <p className="font-display text-[2.6rem] leading-[0.9] font-extrabold sm:text-5xl">
          {status.label}
        </p>
        {status.detail && (
          <p className="mt-2 text-[0.95rem] leading-snug font-medium text-balance sm:text-base">
            {status.detail}
          </p>
        )}
        {status.reason && (
          <p className="mt-1.5 text-sm leading-snug font-semibold text-rot">{status.reason}</p>
        )}
      </div>
    </div>
  )
}
