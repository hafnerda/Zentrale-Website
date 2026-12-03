import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Benutzer',
    plural: 'Benutzer',
  },
  admin: {
    group: 'Einstellungen',
    useAsTitle: 'username',
    defaultColumns: ['username', 'updatedAt'],
    description:
      'Wer sich im Admin anmelden darf – mit Benutzername und Passwort, ohne E-Mail. Passwort vergessen? Ein anderer Benutzer öffnet den Eintrag und klickt „Passwort ändern“.',
  },
  // Anmeldung mit Benutzername statt E-Mail; Payload blendet das E-Mail-Feld dann aus.
  // Groß-/Kleinschreibung beim Benutzernamen ist egal.
  auth: { loginWithUsername: true },
  fields: [
    // Benutzername und Passwort legt Payload automatisch an
  ],
}
