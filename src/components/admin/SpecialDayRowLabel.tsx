'use client'

import { useRowLabel } from '@payloadcms/ui'

import type { SpecialDay } from '@/lib/opening-hours'
import { specialDayLabel } from '@/lib/opening-hours-display'

/** Zeigt in der Sondertage-Liste z.B. „Do, 24.12.2026 – geschlossen (Heiligabend)“ statt „Sondertag 01“ */
export function SpecialDayRowLabel() {
  const { data } = useRowLabel<Partial<SpecialDay>>()
  return <span>{specialDayLabel(data ?? {})}</span>
}
