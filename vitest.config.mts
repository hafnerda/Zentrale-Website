import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globalSetup: ['./tests/global-setup.ts'],
    include: ['tests/int/**/*.int.spec.ts', 'src/**/*.test.ts'],
    // Nacheinander statt gleichzeitig: Die Integrationstests richten sonst zur selben Zeit dieselbe
    // leere Testdatenbank ein, und SQLite meldet „database is locked“ (vor allem bei kaltem Cache)
    fileParallelism: false,
    // Eigene Testdatenbank, damit Tests nie die echte zentrale.db anfassen
    env: {
      DATABASE_URL: 'file:./tests/test.db',
    },
  },
})
