import type { CollectionConfig } from 'payload'

export const Gallery: CollectionConfig = {
  slug: 'gallery',
  labels: { singular: 'Galeriebild', plural: 'Galerie' },
  admin: {
    group: 'Inhalte',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'caption'],
    description:
      'Fotos für /galerie. Viele auf einmal: „Mehrere Dateien hochladen“. Reihenfolge: in der Liste am Griff links ziehen – das erste Bild erscheint auf der Website groß.',
  },
  // Reihenfolge per Ziehen in der Liste
  orderable: true,
  access: { read: () => true },
  upload: {
    // Liegt im Medien-Ordner, damit Sicherung und Docker-Volume beides abdecken
    staticDir: 'media/galerie',
    mimeTypes: ['image/*'],
    // Handyfotos sind oft 4000 px groß – für die Website reicht weniger, spart Platz
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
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
    {
      name: 'caption',
      label: 'Bildunterschrift',
      type: 'text',
      admin: { description: 'Optional, steht unter dem Bild, z.B. „Derby-Abend im Oktober“.' },
    },
  ],
}
