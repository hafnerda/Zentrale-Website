import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { cache } from 'react'

import { getPayloadClient } from '@/lib/site-data'

type Props = { params: Promise<{ slug: string }> }

const getPage = cache(async (slug: string) => {
  await connection()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  return docs[0] ?? null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug)
  return page ? { title: page.title, description: page.description ?? undefined } : {}
}

export default async function TextPage({ params }: Props) {
  const page = await getPage((await params).slug)
  if (!page) notFound()

  return (
    <article className="mx-auto w-full max-w-3xl px-5 pt-10 sm:px-8 lg:pt-16">
      <h1 className="font-display text-6xl font-black sm:text-7xl">{page.title}</h1>
      {page.content && (
        <RichText
          data={page.content}
          className="mt-8 max-w-[65ch] space-y-4 text-lg [&_a]:underline [&_a]:decoration-rot [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-extrabold [&_h3]:mt-8 [&_h3]:font-display [&_h3]:text-2xl [&_h3]:font-bold [&_li]:ml-6 [&_ol]:list-decimal [&_ul]:list-disc"
        />
      )}
    </article>
  )
}
