import { defineConfig, devices } from '@playwright/test'

/**
 * Klick-Tests im Browser: `npm run test:e2e`
 *
 * Die Tests lesen nur und ändern keine Daten. Sie laufen gegen das, was gerade auf Port 3200 läuft
 * (`npm run dev` oder Docker); läuft dort nichts, wird `npm run dev` gestartet.
 * Andere Adresse: `E2E_BASE_URL=http://… npm run test:e2e`
 */
const baseURL = process.env.E2E_BASE_URL || 'http://localhost:3200'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'handy', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: 'npm run dev', reuseExistingServer: true, url: baseURL },
})
