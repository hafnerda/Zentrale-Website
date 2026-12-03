import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-16 sm:px-8">
      <h1 className="font-display text-6xl font-black">Diese Seite gibt es nicht</h1>
      <p className="mt-4 text-lg text-kreide">Vielleicht hat sich die Adresse geändert.</p>
      <p className="mt-6">
        <Link
          href="/"
          className="font-semibold underline decoration-rot decoration-2 underline-offset-4"
        >
          Zur Startseite
        </Link>
      </p>
    </div>
  )
}
