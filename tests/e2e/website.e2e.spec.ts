import { expect, test } from '@playwright/test'

// Diese Tests lesen nur – sie legen nichts an und ändern keine Daten.

test('Startseite zeigt den Öffnungsstatus und die Navigation', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/Jetzt (geöffnet|geschlossen)/)).toBeVisible()

  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' })
  for (const label of ['Spiele', 'Karte', 'News', 'Galerie', 'Kontakt']) {
    await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible()
  }
})

test('Startseite zeigt die Galerie und keinen eigenen Öffnungszeiten-Abschnitt mehr', async ({
  page,
}) => {
  await page.goto('/')
  const gallery = page.getByRole('region', { name: 'Galerie' })
  await expect(gallery).toBeVisible()
  await expect(gallery.getByRole('link', { name: 'Alle Bilder' })).toHaveAttribute(
    'href',
    '/galerie',
  )
  await expect(page.getByRole('heading', { name: 'So findest du uns' })).toHaveCount(0)
  await expect(page.locator('main').getByRole('heading', { name: 'Öffnungszeiten' })).toHaveCount(0)
})

test('Karte: Getränke aus der Canva-Karte und Link zu den Zusatzstoffen', async ({ page }) => {
  await page.goto('/karte')
  await expect(page.getByRole('heading', { level: 3, name: 'Fassbier' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'Unsere Standards' })).toBeVisible()

  await page.getByRole('link', { name: 'Zusatzstoffe & Allergene' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Zusatzstoffe & Allergene' }),
  ).toBeVisible()
  await expect(page.getByText('mit Konservierungsstoff')).toBeVisible()
})

test('Navigation führt zu allen Hauptseiten', async ({ page }) => {
  const pages = [
    ['Spiele', 'Spiele'],
    ['Karte', 'Karte'],
    ['News', 'News & Aktionen'],
    ['Galerie', 'Galerie'],
    ['Kontakt', 'Kontakt & Anfahrt'],
  ]
  await page.goto('/')
  for (const [link, heading] of pages) {
    await page
      .getByRole('navigation', { name: 'Hauptnavigation' })
      .getByRole('link', { name: link, exact: true })
      .click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(
      page
        .getByRole('link', { name: link, exact: true })
        .and(page.locator('[aria-current="page"]')),
    ).toBeVisible()
  }
})

test('Seite passt aufs Handy, ohne seitlich zu scrollen', async ({ page }) => {
  // Schmalste übliche Handybreite. Hinweis: Im Projekt „handy“ zoomt der Browser heraus und
  // verdeckt Überbreite – der Lauf im Projekt „desktop“ mit 320 px fängt sie zuverlässig.
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of [
    '/',
    '/spiele',
    '/karte',
    '/news',
    '/galerie',
    '/kontakt',
    '/zusatzstoffe-allergene',
  ]) {
    await page.goto(path)
    const tooWide = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(tooWide, `${path} ist breiter als der Bildschirm`).toBe(false)
  }
})

test('Galerie: Großansicht öffnen, blättern und mit Esc schließen', async ({ page }) => {
  await page.goto('/galerie')
  const images = page.locator('main ul a')
  const count = await images.count()
  test.skip(count < 2, 'Für diesen Test braucht die Galerie mindestens zwei Bilder')

  await images.first().click()
  const dialog = page.getByRole('dialog', { name: 'Großansicht' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(`Bild 1 von ${count}`)).toBeVisible()

  await dialog.getByRole('button', { name: 'Nächstes Bild' }).click()
  await expect(dialog.getByText(`Bild 2 von ${count}`)).toBeVisible()

  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByText(`Bild ${count} von ${count}`)).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('Unbekannte Adresse zeigt die eigene Fehlerseite', async ({ page }) => {
  const response = await page.goto('/gibt-es-nicht')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Diese Seite gibt es nicht' })).toBeVisible()
})

test('Admin ist auf Deutsch, Anmeldung mit Benutzername statt E-Mail', async ({ page }) => {
  await page.goto('/admin')
  // Je nach Stand: Anmeldung oder „ersten Benutzer anlegen“
  await expect(
    page.getByRole('button', { name: /Anmelden|Benutzer erstellen|Erstellen/ }),
  ).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Benutzername/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /E-Mail/ })).toHaveCount(0)
})

test('„Passwort vergessen“ (braucht E-Mail, gibt es nicht) leitet zur Anmeldung um', async ({
  request,
}) => {
  const response = await request.get('/admin/forgot', { maxRedirects: 0 })
  expect(response.status()).toBe(307)
  expect(response.headers()['location']).toBe('/admin/login')
})

test('Google-Grundlagen: Sitemap, robots.txt und strukturierte Daten', async ({
  page,
  request,
}) => {
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain('/galerie</loc>')

  const robots = await request.get('/robots.txt')
  expect(await robots.text()).toContain('Disallow: /admin')

  await page.goto('/')
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent()
  expect(JSON.parse(jsonLd ?? '{}')['@type']).toBe('BarOrPub')
})
