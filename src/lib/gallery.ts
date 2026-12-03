/** Nächstes bzw. vorheriges Bild in der Großansicht; am Ende geht es von vorne los */
export function stepIndex(current: number, delta: 1 | -1, total: number): number {
  if (total <= 1) return 0
  return (current + delta + total) % total
}
