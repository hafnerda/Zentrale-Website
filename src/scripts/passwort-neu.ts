/**
 * Notfall: Passwort neu setzen, wenn sich niemand mehr im Admin anmelden kann.
 *
 *   npm run passwort-neu -- <benutzername>
 *   In Docker: docker compose exec web npm run passwort-neu -- <benutzername>
 *
 * Fragt das neue Passwort zweimal ab (Eingabe bleibt unsichtbar) und hebt eine Sperre nach zu vielen
 * Fehlversuchen gleich mit auf.
 */
import { createInterface } from 'readline'
import { Writable } from 'stream'

import { getPayload } from 'payload'
import config from '@payload-config'
import { setzePasswort } from '@/lib/passwort'

const benutzername = process.argv[2]
if (!benutzername) {
  console.error('Bitte den Benutzernamen angeben: npm run passwort-neu -- <benutzername>')
  process.exit(1)
}

// Getippte Zeichen nicht anzeigen: readline schreibt sein Echo hierhin, solange „stumm“ gilt
let stumm = false
const echo = new Writable({
  write(chunk, _encoding, callback) {
    if (!stumm) process.stdout.write(chunk)
    callback()
  },
})
const eingabe = createInterface({
  input: process.stdin,
  output: echo,
  terminal: Boolean(process.stdin.isTTY),
})
// Der Iterator puffert Zeilen – so klappt es auch, wenn die Eingabe auf einmal kommt
const zeilen = eingabe[Symbol.asyncIterator]()

async function frageVerdeckt(frage: string): Promise<string> {
  process.stdout.write(frage)
  stumm = true
  const { value } = await zeilen.next()
  stumm = false
  process.stdout.write('\n')
  return typeof value === 'string' ? value : ''
}

const passwort = await frageVerdeckt(`Neues Passwort für „${benutzername}“: `)
const wiederholung = await frageVerdeckt('Noch einmal zur Kontrolle: ')
eingabe.close()

if (!passwort) {
  console.error('Leeres Passwort – nichts geändert.')
  process.exit(1)
}
if (passwort !== wiederholung) {
  console.error('Die beiden Eingaben sind verschieden – nichts geändert.')
  process.exit(1)
}

const payload = await getPayload({ config })
const ergebnis = await setzePasswort(payload, benutzername, passwort)

if (ergebnis === 'nicht-gefunden') {
  const { docs } = await payload.find({ collection: 'users', limit: 100, depth: 0 })
  const vorhanden = docs.map((user) => user.username).join(', ') || 'noch keine'
  console.error(`Benutzer „${benutzername}“ gibt es nicht. Vorhanden: ${vorhanden}`)
  process.exit(1)
}

console.log(`Fertig: Das Passwort für „${benutzername.toLowerCase().trim()}“ ist neu gesetzt.`)
process.exit(0)
