import type { CollectionConfig } from 'payload'

import { slugify, validateSlug } from '@/lib/slugs'

const dayOnly = { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } as const

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'News', plural: 'News' },
  admin: {
    group: 'Aktuelles',
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'showUntil', '_status'],
    description:
      'Neuigkeiten und Aktionen. Erst „Veröffentlichen“ macht eine News auf der Website sichtbar.',
  },
  defaultSort: '-publishedAt',
  versions: { drafts: true },
  // Besucher sehen nur Veröffentlichtes, angemeldete Benutzer auch Entwürfe
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  fields: [
    { name: 'title', label: 'Titel', type: 'text', required: true },
    {
      name: 'excerpt',
      label: 'Kurztext',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: {
        description:
          'Ein, zwei Sätze. Stehen in der Übersicht, auf der Startseite und bei Google. Für kurze News reicht das.',
      },
    },
    {
      name: 'content',
      label: 'Mehr Text (optional)',
      type: 'richText',
      admin: { description: 'Erscheint nur auf der Seite der News, unter dem Kurztext.' },
    },
    {
      name: 'image',
      label: 'Bild',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'publishedAt',
      label: 'Datum',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: dayOnly,
        description: 'Steht über der News. Die neueste steht oben.',
      },
    },
    {
      name: 'showUntil',
      label: 'anzeigen bis',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: dayOnly,
        description:
          'Letzter Tag, an dem die News in den Listen steht. Leer lassen = bleibt stehen, bis du sie löschst.',
      },
    },
    {
      name: 'slug',
      label: 'Adresse',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Teil der Web-Adresse: /news/… Leer lassen = aus dem Titel.',
      },
      hooks: {
        beforeValidate: [
          ({ value, siblingData }) =>
            value
              ? value
              : typeof siblingData?.title === 'string'
                ? slugify(siblingData.title)
                : value,
        ],
      },
      validate: (value: string | null | undefined) => validateSlug(value),
    },
  ],
}
