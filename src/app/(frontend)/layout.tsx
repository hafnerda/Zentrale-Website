import React from 'react'
import './styles.css'

export const metadata = {
  title: 'Zentrale – Kneipe & Sportsbar in Reutlingen',
  description: 'Die Zentrale am Burgplatz 1 in Reutlingen: Kneipe, Sportsbar, Snacks und Fußball live.',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="de">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
