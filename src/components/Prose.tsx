import { RichText } from '@payloadcms/richtext-lexical/react'
import type { ComponentProps } from 'react'

/** Text aus dem Editor im Admin, mit den Lese-Stilen der Website */
export function Prose({
  data,
  className = '',
}: {
  data: ComponentProps<typeof RichText>['data']
  className?: string
}) {
  return (
    <RichText
      data={data}
      className={`max-w-[65ch] space-y-4 text-lg [&_a]:underline [&_a]:decoration-rot [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-extrabold [&_h3]:mt-8 [&_h3]:font-display [&_h3]:text-2xl [&_h3]:font-bold [&_li]:ml-6 [&_ol]:list-decimal [&_ul]:list-disc ${className}`}
    />
  )
}
