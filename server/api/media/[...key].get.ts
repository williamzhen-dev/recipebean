import * as z from 'zod'
import { useMediaBucket } from '~~/server/utils/media'

const paramsSchema = z.object({
  key: z.string().min(1),
})

/**
 * Local-development fallback: in production images come from the bucket's custom
 * domain. Deliberately unauthenticated, like that public domain; keys are
 * unguessable UUIDs.
 */
export default defineEventHandler(async (event) => {
  const bucket = useMediaBucket(event)

  const { key } = await getValidatedRouterParams(event, paramsSchema.parse)

  const object = await bucket.get(key)
  if (!object)
    throw createError({ statusCode: 404, statusMessage: 'File not found' })

  setResponseHeaders(event, {
    'content-type': object.httpMetadata?.contentType ?? 'application/octet-stream',
    'cache-control': object.httpMetadata?.cacheControl ?? 'public, max-age=31536000, immutable',
    'etag': object.httpEtag,
  })

  return object.body
})
