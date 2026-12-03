import Link from 'next/link'

// Platzhalter für Etappe 0 – die echte Startseite kommt in Etappe 1.
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-950 p-8 text-center text-neutral-100">
      <h1 className="text-4xl font-bold tracking-tight">Zentrale</h1>
      <p className="text-lg text-neutral-400">Neue Website im Aufbau.</p>
      <Link
        className="rounded-md bg-neutral-100 px-5 py-2 font-medium text-neutral-950 hover:bg-white"
        href="/admin"
      >
        Zum Admin-Bereich
      </Link>
    </div>
  )
}
