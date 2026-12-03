import { routeUrl, telHref } from '@/lib/format'
import type { SiteSetting } from '@/payload-types'

/** Die zwei Dinge, die man am Handy wirklich braucht: hinkommen und anrufen */
export function ContactActions({
  settings,
  showPhone = true,
}: {
  settings: SiteSetting
  /** Aus, wenn die Nummer daneben schon als Link steht */
  showPhone?: boolean
}) {
  const phone = showPhone ? settings.contact?.phone : null

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={routeUrl(settings.address)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center rounded-md bg-rot px-5 font-semibold text-schaum hover:bg-[#c8140f]"
      >
        Route planen
      </a>
      {phone && (
        <a
          href={telHref(phone)}
          className="inline-flex min-h-12 items-center rounded-md border border-schaum/40 px-5 font-semibold hover:border-schaum"
        >
          Anrufen: {phone}
        </a>
      )}
    </div>
  )
}
