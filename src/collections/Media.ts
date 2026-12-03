import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Bild',
    plural: 'Medien',
  },
  admin: {
    group: 'Inhalte',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      label: 'Bildbeschreibung (Alt-Text)',
      type: 'text',
      required: true,
      admin: {
        description: 'Kurz beschreiben, was zu sehen ist – wichtig für Google und Screenreader.',
      },
    },
  ],
  upload: true,
}
