/**
 * Baut einfache Lexical-Inhalte (Payloads Editor-Format) für die Startdaten.
 * Nur Überschriften, Absätze und einfache Aufzählungen – mehr brauchen die Startseiten nicht.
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

const lineBreak = { type: 'linebreak', version: 1 }

/** Ein Absatz; mehrere Zeilen (z.B. eine Anschrift) stehen mit Zeilenumbruch untereinander */
export const paragraph = (...lines: [string, ...string[]]) => ({
  ...blockBase,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: lines.flatMap((line, index) =>
    index === 0 ? [textNode(line)] : [lineBreak, textNode(line)],
  ),
})

export const list = (items: string[]) => ({
  ...blockBase,
  type: 'list',
  listType: 'bullet' as const,
  start: 1,
  tag: 'ul' as const,
  children: items.map((text, index) => ({
    ...blockBase,
    type: 'listitem',
    value: index + 1,
    children: [textNode(text)],
  })),
})

export const richText = (
  ...children: ReturnType<typeof heading | typeof paragraph | typeof list>[]
) => ({
  root: { ...blockBase, type: 'root', children },
})
