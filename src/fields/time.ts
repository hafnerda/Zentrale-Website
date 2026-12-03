import type { TextField } from 'payload'

import { normalizeTime, validateTime } from '@/lib/opening-hours-display'

type Options = {
  name: 'from' | 'to'
  label: string
  /** Ist die Uhrzeit bei diesen Geschwisterdaten Pflicht? */
  requiredWhen: (siblingData: Record<string, unknown>) => boolean
}

/**
 * Uhrzeitfeld als Text im Format `HH:MM`.
 * Eingaben wie `9:00`, `16.30` oder `16` werden vor der Prüfung vereinheitlicht.
 */
export function timeField({ name, label, requiredWhen }: Options): TextField {
  return {
    name,
    label,
    type: 'text',
    admin: {
      placeholder: name === 'from' ? '16:00' : '01:00',
      width: '12rem',
    },
    hooks: {
      beforeValidate: [
        ({ value }) => (typeof value === 'string' ? (normalizeTime(value) ?? value) : value),
      ],
    },
    validate: (value, { siblingData }) => {
      const siblings = (siblingData ?? {}) as Record<string, unknown>
      return validateTime(value, {
        required: requiredWhen(siblings),
        mustDifferFrom: name === 'to' ? (siblings.from as string | null | undefined) : null,
      })
    },
  }
}
