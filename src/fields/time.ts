import type { TextField } from 'payload'

import { normalizeTime, validateTime } from '@/lib/opening-hours-display'

type Options = {
  name: string
  label: string
  /** Ist die Uhrzeit bei diesen Geschwisterdaten Pflicht? Ohne Angabe: freiwillig */
  requiredWhen?: (siblingData: Record<string, unknown>) => boolean
  defaultValue?: string
  description?: string
}

/**
 * Uhrzeitfeld als Text im Format `HH:MM`.
 * Eingaben wie `9:00`, `16.30` oder `16` werden vor der Prüfung vereinheitlicht.
 */
export function timeField({
  name,
  label,
  requiredWhen = () => false,
  defaultValue,
  description,
}: Options): TextField {
  return {
    name,
    label,
    type: 'text',
    defaultValue,
    admin: {
      placeholder: defaultValue ?? (name === 'to' ? '01:00' : '16:00'),
      width: '12rem',
      description,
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
