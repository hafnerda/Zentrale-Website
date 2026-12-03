import type { GlobalConfig } from 'payload'

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Startseite',
  admin: {
    group: 'Inhalte',
    description: 'Texte und Bild für die Startseite.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'heroImage',
      label: 'Titelbild',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Breites Foto unter der Begrüßung, z.B. ein Blick in die Kneipe. Querformat wirkt am besten. Ohne Bild bleibt die Stelle leer.',
      },
    },
    {
      name: 'welcomeTitle',
      label: 'Überschrift Begrüßung',
      type: 'text',
    },
    {
      name: 'welcomeText',
      label: 'Begrüßungstext',
      type: 'textarea',
    },
    {
      name: 'menuImage',
      label: 'Bild beim Hinweis auf die Karte',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'sportTitle',
      label: 'Überschrift Sport',
      type: 'text',
      defaultValue: 'Sport bei uns',
    },
    {
      name: 'sportText',
      label: 'Text „Sport bei uns“',
      type: 'textarea',
      admin: {
        description: 'Welche Ligen und Sender ihr zeigt. Erscheint auf der Startseite.',
      },
    },
  ],
}
