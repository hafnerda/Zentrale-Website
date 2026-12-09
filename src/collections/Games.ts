import type { CollectionConfig, FieldAccess } from 'payload'

import { gameTitle } from '@/lib/games'
import { TIME_ZONE } from '@/lib/opening-hours'

/**
 * Automatisch eingetragene Spiele: Anstoß, Teams und Wettbewerb kommen aus dem Spielplan und sind im
 * Admin gesperrt – der nächste Abgleich würde Änderungen sonst überschreiben. Der Abgleich selbst
 * schreibt mit `overrideAccess` und darf das.
 */
const onlyManual: FieldAccess = ({ doc }) => !doc?.source || doc.source === 'manual'

export const Games: CollectionConfig = {
  slug: 'games',
  labels: { singular: 'Spiel', plural: 'Spiele' },
  admin: {
    group: 'Aktuelles',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kickoff', 'competition', 'channel', 'hidden'],
    description:
      'Bundesliga, DFB-Pokal und Champions League kommen von selbst, sobald die Anstoßzeit feststeht (Abgleich alle 6 Stunden). Anderes – Formel 1, Darts, Länderspiele – hier selbst eintragen. Spiele stehen auf der Website bis 3 Stunden nach Anstoß und verschwinden dann von selbst.',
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
      access: { update: onlyManual },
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
          access: { update: onlyManual },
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
          access: { update: onlyManual },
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
          access: { update: onlyManual },
          admin: { width: '50%', placeholder: 'z.B. Bundesliga' },
        },
        {
          name: 'channel',
          label: 'Sender',
          type: 'text',
          admin: {
            width: '50%',
            placeholder: 'z.B. Sky',
            description:
              'Läuft ein Champions-League-Spiel bei Prime Video statt DAZN, hier ändern – der Abgleich lässt das stehen.',
          },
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
      admin: {
        description:
          'Wird auf der Website hervorgehoben. VfB-Spiele bekommen das beim automatischen Eintragen von selbst.',
      },
    },
    {
      name: 'hidden',
      label: 'Nicht auf der Website zeigen',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Für automatisch eingetragene Spiele, die ihr nicht zeigt. Löschen hilft da nicht – der nächste Abgleich trägt sie wieder ein.',
      },
    },
    {
      name: 'source',
      label: 'Herkunft',
      type: 'select',
      defaultValue: 'manual',
      index: true,
      options: [
        { label: 'Von Hand', value: 'manual' },
        { label: 'Automatisch: Bundesliga', value: 'bl1' },
        { label: 'Automatisch: DFB-Pokal', value: 'dfb' },
        { label: 'Automatisch: Champions League', value: 'ucl' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      // Spiel-ID bei OpenLigaDB, damit der Abgleich jedes Spiel wiederfindet
      name: 'externalId',
      type: 'number',
      unique: true,
      admin: { hidden: true },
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
