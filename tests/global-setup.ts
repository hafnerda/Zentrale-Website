import { rmSync } from 'fs'
import path from 'path'

/**
 * Jeder Testlauf beginnt mit einer leeren Testdatenbank.
 *
 * Grund: Im Entwicklungsmodus gleicht Payload die Datenbank automatisch an (drizzle-kit „push“).
 * Kommt eine neue Liste dazu, scheitert der *zweite* Abgleich einer bestehenden Datenbank einmal mit
 * „index … already exists“ (drizzle-kit 0.31.7). Auf einer leeren Datenbank passiert das nie.
 */
export default function setup() {
  const db = path.resolve(import.meta.dirname, 'test.db')
  for (const suffix of ['', '-journal', '-shm', '-wal']) {
    rmSync(db + suffix, { force: true })
  }
}
