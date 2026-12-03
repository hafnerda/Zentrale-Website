import type { CollectionConfig } from 'payload'

export const MenuCategories: CollectionConfig = {
  slug: 'menu-categories',
  labels: { singular: 'Kartenkategorie', plural: 'Kartenkategorien' },
  admin: {
    group: 'Karte',
    useAsTitle: 'name',
    defaultColumns: ['name', 'area', 'order'],
    description: 'Abschnitte der Karte, z.B. Snacks, Bier vom Fass, Alkoholfrei.',
  },
  defaultSort: 'order',
  access: { read: () => true },
  fields: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'area',
          label: 'Bereich',
          type: 'select',
          required: true,
          defaultValue: 'drinks',
          options: [
            { label: 'Speisen', value: 'food' },
            { label: 'Getränke', value: 'drinks' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'order',
          label: 'Reihenfolge',
          type: 'number',
          defaultValue: 10,
          admin: { width: '50%', description: 'Kleinere Zahl = weiter oben.' },
        },
      ],
    },
    {
      name: 'note',
      label: 'Hinweis',
      type: 'text',
      admin: { description: 'Erscheint klein unter der Überschrift, z.B. „Nur montags“.' },
    },
  ],
}
