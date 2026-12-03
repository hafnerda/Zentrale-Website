/**
 * Baut einfache Lexical-Inhalte (Payloads Editor-Format) für die Startdaten.
 * Nur Überschriften und Absätze – mehr brauchen die Platzhalterseiten nicht.
 */

const textNode = (text: string) => ({
  type: 'text',
  version: 1,
  text,
  format: 0,
  detail: 0,
  mode: 'normal',
  style: '',
})

const blockBase = { version: 1, direction: 'ltr' as const, format: '' as const, indent: 0 }

export const heading = (text: string, tag: 'h2' | 'h3' = 'h2') => ({
  ...blockBase,
  type: 'heading',
  tag,
  children: [textNode(text)],
})

export const paragraph = (text: string) => ({
  ...blockBase,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: [textNode(text)],
})

export const richText = (...children: ReturnType<typeof heading | typeof paragraph>[]) => ({
  root: { ...blockBase, type: 'root', children },
})
