import { createClient, type QueryParams } from "next-sanity"

import { apiVersion, dataset, projectId } from "../env"

const isDev = process.env.NODE_ENV === "development"

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: !isDev,
  stega: {
    studioUrl: "/studio",
  },
})

export async function sanityFetch<const QueryString extends string>({
  query,
  params = {},
  revalidate = 3600,
  tags = [],
}: {
  query: QueryString
  params?: QueryParams
  revalidate?: number | false
  tags?: string[]
}) {
  return client.fetch(query, params, {
    next: isDev ? { revalidate: 0 } : { revalidate, tags },
  })
}
