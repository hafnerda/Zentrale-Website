// @vitest-environment node
// Läuft serverseitig: Die Anmeldung erzeugt ein Token, das im Browser-Nachbau (jsdom) nicht klappt.
import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'

import { beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

describe('Benutzer', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('lassen sich nur mit Benutzername und Passwort anlegen, ohne E-Mail', async () => {
    const user = await payload.create({
      collection: 'users',
      data: { username: 'jens', password: 'geheim-123' },
    })
    expect(user.username).toBe('jens')
    expect(user.email ?? null).toBeNull()
  })

  it('melden sich mit Benutzername an, Groß-/Kleinschreibung egal', async () => {
    await payload.create({
      collection: 'users',
      data: { username: 'wirtin', password: 'geheim-456' },
    })
    const result = await payload.login({
      collection: 'users',
      data: { username: 'Wirtin', password: 'geheim-456' },
    })
    expect(result.user?.username).toBe('wirtin')
    expect(result.token).toBeTruthy()
  })
})
