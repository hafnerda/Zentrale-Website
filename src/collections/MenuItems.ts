import type { CollectionConfig } from 'payload'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Kartenposition', plural: 'Karte' },
  admin: {
    group: 'Karte',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'visible', 'order'],
    description: 'Alle Speisen und Getränke mit Preisen.',
  },
  defaultSort: 'order',
  access: { read: () => true },
  fields: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    {
      name: 'description',
      label: 'Beschreibung',
      type: 'textarea',
      admin: { description: 'Optional, z.B. Zutaten.' },
    },
    {
      name: 'additives',
      label: 'Zusatzstoffe (Nummern)',
      type: 'text',
      admin: {
        placeholder: 'z.B. 1, 3, 9',
        description:
          'Nummern von der Seite „Zusatzstoffe & Allergene“, mit Komma getrennt. Erscheinen klein hinter dem Namen.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          label: 'Kategorie',
          type: 'relationship',
          relationTo: 'menu-categories',
          required: true,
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
      name: 'prices',
      label: 'Preise',
      labels: { singular: 'Preis', plural: 'Preise' },
      type: 'array',
      minRows: 1,
      required: true,
      admin: { description: 'Mehrere Preise bei verschiedenen Größen, z.B. 0,3 l und 0,5 l.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'size',
              label: 'Größe',
              type: 'text',
              admin: { width: '50%', placeholder: 'z.B. 0,5 l (leer lassen, wenn egal)' },
            },
            {
              name: 'price',
              label: 'Preis in €',
              type: 'number',
              required: true,
              min: 0,
              admin: { width: '50%', step: 0.1 },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'vegetarian', label: 'vegetarisch', type: 'checkbox', defaultValue: false },
        {
          name: 'visible',
          label: 'auf der Website zeigen',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
}
