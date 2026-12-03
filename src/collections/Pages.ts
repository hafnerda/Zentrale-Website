import type { CollectionConfig } from 'payload'

import { slugify, validatePageSlug } from '@/lib/slugs'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Seite', plural: 'Seiten' },
  admin: {
    group: 'Inhalte',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'showInFooter'],
    description: 'Freie Textseiten wie Impressum und Datenschutz.',
  },
  access: { read: () => true },
  fields: [
    { name: 'title', label: 'Titel', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Adresse',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Teil der Web-Adresse, z.B. „impressum“ → /impressum. Leer lassen = aus dem Titel.',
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
      validate: (value: string | null | undefined) => validatePageSlug(value),
    },
    {
      name: 'showInFooter',
      label: 'im Footer verlinken',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'description',
      label: 'Kurzbeschreibung für Google',
      type: 'textarea',
      maxLength: 300,
    },
    { name: 'content', label: 'Inhalt', type: 'richText' },
  ],
}
