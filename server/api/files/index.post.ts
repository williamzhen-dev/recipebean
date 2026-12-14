import { requireAuth } from '~~/server/utils/auth'
import { storeImage } from '~~/server/utils/media'
import { readImageMeta } from '~~/shared/lib/image-meta'

// The client downscales to roughly 150-400KB, so our own form never nears this.
const MAX_BYTES = 5 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const body = await readRawBody(event, false)
  if (!body?.length)
    throw createError({ statusCode: 400, statusMessage: 'Empty request body' })

  if (body.length > MAX_BYTES)
    throw createError({ statusCode: 413, statusMessage: 'Image is larger than 5MB' })

  // Never from the Content-Type header, which a client can fake.
  const bytes = new Uint8Array(body)
  const meta = readImageMeta(bytes)
  if (!meta)
    throw createError({ statusCode: 415, statusMessage: 'Unsupported image type' })

  return await storeImage(event, user.id, bytes, meta)
})
