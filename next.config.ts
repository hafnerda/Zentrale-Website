import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        pathname: '/api/gallery/file/**',
      },
    ],
  },
  // Payloads „Passwort vergessen“ verschickt eine E-Mail – Benutzer haben keine (Anmeldung mit
  // Benutzername). Statt in einer Sackgasse landet man wieder bei der Anmeldung; dort steht der Hinweis.
  redirects: async () => [
    { source: '/admin/forgot', destination: '/admin/login', permanent: false },
  ],
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
