import type { Payload } from 'payload'

export type PasswortErgebnis = 'gesetzt' | 'nicht-gefunden'

/**
 * Setzt das Passwort eines Benutzers neu – für den Notfall-Befehl `npm run passwort-neu`, wenn sich
 * niemand mehr im Admin anmelden kann. Hebt auch eine Sperre nach zu vielen Fehlversuchen auf.
 */
export async function setzePasswort(
  payload: Payload,
  benutzername: string,
  passwort: string,
): Promise<PasswortErgebnis> {
  const username = benutzername.toLowerCase().trim()
  const { docs } = await payload.find({
    collection: 'users',
    where: { username: { equals: username } },
    limit: 1,
    depth: 0,
  })
  const user = docs[0]
  if (!user) return 'nicht-gefunden'

  await payload.update({ collection: 'users', id: user.id, data: { password: passwort } })
  await payload.unlock({ collection: 'users', data: { username }, overrideAccess: true })
  return 'gesetzt'
}
