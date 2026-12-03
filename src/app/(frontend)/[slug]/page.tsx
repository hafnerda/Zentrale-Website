import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { cache } from 'react'

import { Prose } from '@/components/Prose'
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
      {page.content && <Prose data={page.content} className="mt-8" />}
    </article>
  )
}
