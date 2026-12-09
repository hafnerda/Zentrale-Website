import type { Field, GlobalConfig } from 'payload'

import { timeField } from '@/fields/time'
import { WEEKDAY_NAMES, WEEKDAY_ORDER } from '@/lib/opening-hours-display'

const isOpen = (siblingData: Record<string, unknown>) => !!siblingData.open

const dayGroup = (day: (typeof WEEKDAY_ORDER)[number]): Field => ({
  name: day,
  label: WEEKDAY_NAMES[day],
  type: 'group',
  fields: [
    {
      name: 'open',
      label: 'geöffnet',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      type: 'row',
      admin: { condition: (_, siblingData) => !!siblingData?.open },
      fields: [
        timeField({ name: 'from', label: 'von', requiredWhen: isOpen }),
        timeField({ name: 'to', label: 'bis', requiredWhen: isOpen }),
      ],
    },
  ],
})

const isCustom = (siblingData: Record<string, unknown>) => siblingData.type === 'custom'

export const OpeningHours: GlobalConfig = {
  slug: 'opening-hours',
  label: 'Öffnungszeiten',
  admin: {
    group: 'Aktuelles',
    description:
      'Liegt „bis“ vor „von“ (z.B. 16:00 bis 01:00), gilt die Zeit bis in die Nacht hinein. Sondertage gehen immer vor dem Wochenplan.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'weekly',
      label: 'Wochenplan',
      type: 'group',
      fields: WEEKDAY_ORDER.map(dayGroup),
    },
    timeField({
      name: 'bundesligaFrom',
      label: 'An Bundesliga-Wochenenden geöffnet ab',
      defaultValue: '15:00',
      description:
        'Steht samstags oder sonntags ein Bundesligaspiel im Spielplan, zeigt die Startseite ab dieser Uhrzeit „geöffnet“; geschlossen wird wie im Wochenplan. Leer lassen schaltet das ab. Sondertage gehen vor.',
    }),
    {
      name: 'note',
      label: 'Hinweis unter den Öffnungszeiten',
      type: 'text',
      admin: {
        placeholder: 'z.B. Feiertags 17:00–23:00 Uhr. Bei Bundesliga Sa + So schon ab 15:00 Uhr.',
        description:
          'Steht im Footer und auf der Kontaktseite. Damit der Öffnungsstatus stimmt, abweichende Tage zusätzlich als Sondertag eintragen – Bundesliga-Wochenenden erkennt die Website selbst am Spielplan.',
      },
    },
    {
      name: 'specialDays',
      label: 'Sondertage',
      labels: { singular: 'Sondertag', plural: 'Sondertage' },
      type: 'array',
      admin: {
        description:
          'Zum Beispiel Heiligabend geschlossen oder früher auf für ein Topspiel. Vergangene Sondertage werden auf der Website nicht mehr angezeigt.',
        initCollapsed: true,
        components: {
          RowLabel: '/components/admin/SpecialDayRowLabel#SpecialDayRowLabel',
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'date',
              label: 'Datum',
              type: 'date',
              required: true,
              admin: {
                width: '50%',
                date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' },
              },
            },
            {
              name: 'type',
              label: 'Art',
              type: 'select',
              required: true,
              defaultValue: 'closed',
              options: [
                { label: 'Geschlossen', value: 'closed' },
                { label: 'Andere Öffnungszeiten', value: 'custom' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => siblingData?.type === 'custom' },
          fields: [
            timeField({ name: 'from', label: 'von', requiredWhen: isCustom }),
            timeField({ name: 'to', label: 'bis', requiredWhen: isCustom }),
          ],
        },
        {
          name: 'reason',
          label: 'Anlass',
          type: 'text',
          admin: { placeholder: 'z.B. Heiligabend, Topspiel, Betriebsausflug' },
        },
      ],
    },
  ],
}
