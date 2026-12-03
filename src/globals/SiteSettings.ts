import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

const validateUrl: TextFieldSingleValidation = (value) =>
  !value ||
  /^https?:\/\/\S+$/.test(value) ||
  'Bitte die vollständige Adresse mit https:// eintragen.'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Stammdaten',
  admin: {
    group: 'Einstellungen',
    description:
      'Name, Adresse und Kontakt – erscheint auf allen Seiten, im Footer und bei Google.',
  },
  access: { read: () => true },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'slogan',
          label: 'Slogan',
          type: 'text',
          admin: { width: '50%', placeholder: 'z.B. Kneipe & Sportsbar am Burgplatz' },
        },
      ],
    },
    {
      name: 'description',
      label: 'Kurzbeschreibung',
      type: 'textarea',
      maxLength: 300,
      admin: {
        description: 'Erscheint bei Google und wenn jemand den Link teilt. Am besten 1–2 Sätze.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'logo',
          label: 'Logo für helle Hintergründe',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
        {
          name: 'logoOnDark',
          label: 'Logo für dunkle Hintergründe',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'shareImage',
      label: 'Vorschaubild zum Teilen',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Wird angezeigt, wenn jemand die Seite per WhatsApp oder Facebook teilt.',
      },
    },
    {
      name: 'address',
      label: 'Adresse',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'street', label: 'Straße und Hausnummer', type: 'text', required: true },
            { name: 'district', label: 'Stadtteil', type: 'text' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'postalCode', label: 'PLZ', type: 'text', required: true },
            { name: 'city', label: 'Ort', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'contact',
      label: 'Kontakt',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'phone', label: 'Telefon', type: 'text' },
            { name: 'email', label: 'E-Mail', type: 'email' },
          ],
        },
      ],
    },
    {
      name: 'social',
      label: 'Social Media',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'facebook', label: 'Facebook-Link', type: 'text', validate: validateUrl },
            { name: 'instagram', label: 'Instagram-Link', type: 'text', validate: validateUrl },
          ],
        },
      ],
    },
  ],
}
