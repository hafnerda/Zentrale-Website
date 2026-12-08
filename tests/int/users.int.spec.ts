// @vitest-environment node
// Läuft serverseitig: Die Anmeldung erzeugt ein Token, das im Browser-Nachbau (jsdom) nicht klappt.
import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { setzePasswort } from '@/lib/passwort'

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

  describe('Notfall-Befehl „passwort-neu“', () => {
    it('setzt ein neues Passwort, das alte gilt danach nicht mehr', async () => {
      await payload.create({
        collection: 'users',
        data: { username: 'notfall', password: 'altes-passwort-1' },
      })

      expect(await setzePasswort(payload, 'Notfall', 'neues-passwort-2')).toBe('gesetzt')

      const result = await payload.login({
        collection: 'users',
        data: { username: 'notfall', password: 'neues-passwort-2' },
      })
      expect(result.token).toBeTruthy()
      await expect(
        payload.login({
          collection: 'users',
          data: { username: 'notfall', password: 'altes-passwort-1' },
        }),
      ).rejects.toThrow()
    })

    it('hebt die Sperre nach zu vielen Fehlversuchen sofort auf', async () => {
      await payload.create({
        collection: 'users',
        data: { username: 'gesperrt', password: 'richtig-123' },
      })
      // Payload sperrt nach 5 Fehlversuchen für 10 Minuten
      for (let i = 0; i < 5; i++) {
        await payload
          .login({ collection: 'users', data: { username: 'gesperrt', password: 'falsch' } })
          .catch(() => {})
      }
      await expect(
        payload.login({
          collection: 'users',
          data: { username: 'gesperrt', password: 'richtig-123' },
        }),
      ).rejects.toThrow()

      await setzePasswort(payload, 'gesperrt', 'neues-passwort-3')

      const result = await payload.login({
        collection: 'users',
        data: { username: 'gesperrt', password: 'neues-passwort-3' },
      })
      expect(result.token).toBeTruthy()
    })

    it('meldet unbekannte Benutzernamen', async () => {
      expect(await setzePasswort(payload, 'gibt-es-nicht', 'egal-123')).toBe('nicht-gefunden')
    })
  })
})
