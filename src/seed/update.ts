/**
 * Umbau Dezember 2026 für eine bestehende Datenbank: neue Karte, Fotos in der Galerie,
 * Öffnungszeiten laut Canva-Karte, die Seite „Zusatzstoffe & Allergene“, die E-Mail-Adresse
 * und das Impressum mit Inhaber.
 *
 * Aufruf: `npm run seed:update` (im Docker-Container: `docker compose exec web npm run seed:update`)
 *
 * Jeder Schritt prüft erst, ob er schon erledigt ist. Ein zweiter Lauf ändert nichts mehr.
 * Achtung: Der erste Lauf ersetzt die alte Karte komplett.
 */
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { CONTACT_EMAIL, HOURS_NOTE, WEEKLY_HOURS, additivesPage } from './hinweise'
import {
  addGalleryPhotos,
  addSchnitzelPhoto,
  createMenu,
  deleteMenu,
  ensurePage,
  hasAllGalleryPhotos,
  log,
  missingHolidays,
  removePlaceholderAndSchnitzelPhotos,
} from './helpers'
import { hasOldImpressumPlaceholder, impressumPage } from './rechtliches'

/** Erkennungszeichen der neuen Karte */
const NEW_MENU_CATEGORY = 'Fassbier'

async function updateMenu(payload: Payload) {
  const existing = await payload.count({
    collection: 'menu-categories',
    where: { name: { equals: NEW_MENU_CATEGORY } },
  })
  if (existing.totalDocs > 0) {
    log('Karte ist schon die neue – nichts zu tun')
    return
  }
  await deleteMenu(payload)
  await createMenu(payload)
}

async function updateGallery(payload: Payload) {
  if (await hasAllGalleryPhotos(payload)) {
    log('Galerie hat schon alle Fotos – nichts zu tun')
    return
  }
  const hadSchnitzel = await removePlaceholderAndSchnitzelPhotos(payload)
  await addGalleryPhotos(payload)
  if (hadSchnitzel) await addSchnitzelPhoto(payload)
}

async function updateOpeningHours(payload: Payload) {
  const hours = await payload.findGlobal({ slug: 'opening-hours' })
  const monday = hours.weekly?.monday
  // Nur die alten Zeiten von Anfang Dezember ersetzen, nie etwas aus dem Admin
  const hasOldWeekly = monday?.from === '16:00' && monday?.to === '01:00'
  const specialDays = hours.specialDays ?? []
  const holidays = missingHolidays(specialDays)

  if (!hasOldWeekly && hours.note && holidays.length === 0) {
    log('Öffnungszeiten sind schon aktuell – nichts zu tun')
    return
  }

  await payload.updateGlobal({
    slug: 'opening-hours',
    data: {
      ...(hasOldWeekly ? { weekly: WEEKLY_HOURS } : {}),
      ...(hours.note ? {} : { note: HOURS_NOTE }),
      specialDays: [...specialDays, ...holidays],
    },
  })
  if (hasOldWeekly) log('Öffnungszeiten: neuer Wochenplan eingetragen')
  if (!hours.note) log('Öffnungszeiten: Hinweis eingetragen')
  if (holidays.length > 0) log(`Öffnungszeiten: ${holidays.length} Feiertage eingetragen`)
}

async function updateEmail(payload: Payload) {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (settings.contact?.email) {
    log('E-Mail ist schon eingetragen – nichts zu tun')
    return
  }
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { contact: { ...settings.contact, email: CONTACT_EMAIL } },
  })
  log(`E-Mail eingetragen: ${CONTACT_EMAIL}`)
}

async function updateImpressum(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'impressum' } },
    limit: 1,
  })
  const page = docs[0]
  if (!page) {
    await ensurePage(payload, impressumPage())
    return
  }
  // Nur den alten Platzhalter ersetzen, nie einen Text aus dem Admin
  if (!hasOldImpressumPlaceholder(page.content)) {
    log('Impressum ist schon ausgefüllt – nichts zu tun')
    return
  }
  await payload.update({
    collection: 'pages',
    id: page.id,
    data: { content: impressumPage().content },
  })
  log('Impressum: Inhaber und Kontakt eingetragen')
}

async function update() {
  const payload = await getPayload({ config })
  console.log('Umbau Dezember 2026 wird eingespielt …')

  await updateMenu(payload)
  await updateGallery(payload)
  await updateOpeningHours(payload)
  await ensurePage(payload, additivesPage())
  await updateEmail(payload)
  await updateImpressum(payload)

  console.log('Fertig.')
}

await update()
process.exit(0)
