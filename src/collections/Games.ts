import type { CollectionConfig } from 'payload'

import { gameTitle } from '@/lib/games'
import { TIME_ZONE } from '@/lib/opening-hours'

export const Games: CollectionConfig = {
  slug: 'games',
  labels: { singular: 'Spiel', plural: 'Spiele' },
  admin: {
    group: 'Aktuelles',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kickoff', 'competition', 'channel'],
    description:
      'Spiele, die ihr zeigt. Sie stehen auf der Website bis 3 Stunden nach Anstoß und verschwinden dann von selbst.',
  },
  defaultSort: '-kickoff',
  access: { read: () => true },
  fields: [
    {
      name: 'kickoff',
      label: 'Anstoß',
      type: 'date',
      required: true,
      index: true,
      // Immer deutsche Zeit, auch wenn der Admin auf einem Gerät mit anderer Zeitzone geöffnet wird.
      // Das Feld „Zeitzone: Deutschland“ erscheint ausgegraut unter dem Anstoß.
      timezone: {
        defaultTimezone: TIME_ZONE,
        supportedTimezones: [{ label: 'Deutschland', value: TIME_ZONE }],
      },
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          timeFormat: 'HH:mm',
          timeIntervals: 15,
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
        description:
          'Liegt der Anstoß außerhalb der Öffnungszeiten, bitte unter „Öffnungszeiten“ einen Sondertag eintragen.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'home',
          label: 'Heim',
          type: 'text',
          required: true,
          admin: {
            width: '50%',
            placeholder: 'z.B. VfB Stuttgart',
            description: 'Ohne Gegner (Formel 1, Darts …) hier einfach den Namen eintragen.',
          },
        },
        {
          name: 'away',
          label: 'Gast',
          type: 'text',
          admin: { width: '50%', placeholder: 'z.B. SC Freiburg' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'competition',
          label: 'Wettbewerb',
          type: 'text',
          admin: { width: '50%', placeholder: 'z.B. Bundesliga' },
        },
        {
          name: 'channel',
          label: 'Sender',
          type: 'text',
          admin: { width: '50%', placeholder: 'z.B. Sky' },
        },
      ],
    },
    {
      name: 'note',
      label: 'Hinweis',
      type: 'text',
      admin: { placeholder: 'z.B. Reservieren empfohlen' },
    },
    {
      name: 'highlight',
      label: 'Topspiel',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Wird auf der Website hervorgehoben.' },
    },
    {
      // Für die Liste im Admin, wird beim Speichern aus Heim und Gast gebildet
      name: 'title',
      label: 'Spiel',
      type: 'text',
      admin: { hidden: true },
      hooks: {
        beforeChange: [({ siblingData }) => gameTitle(siblingData)],
      },
    },
  ],
}
