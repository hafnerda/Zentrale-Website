const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Ist `stored` die hochgeladene Fassung von `original`?
 * Liegt schon eine Datei gleichen Namens im Medien-Ordner, hängt Payload `-1`, `-2` … an.
 */
export function isUploadOf(stored: string, original: string): boolean {
  const dot = original.lastIndexOf('.')
  const base = dot === -1 ? original : original.slice(0, dot)
  const extension = dot === -1 ? '' : original.slice(dot)
  return new RegExp(`^${escapeRegExp(base)}(-\\d+)?${escapeRegExp(extension)}$`).test(stored)
}
