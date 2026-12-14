import type { H3Event } from 'h3'
import type { ImageMeta } from '~~/shared/lib/image-meta'
import { useDb } from '../db'
import { filesTable } from '../db/schema'

export function useMediaBucket(event: H3Event): R2Bucket {
  const cloudflare = event.context.cloudflare as
    | { env?: { MEDIA?: R2Bucket } }
    | undefined

  const bucket = cloudflare?.env?.MEDIA
  if (!bucket)
    throw createError({ statusCode: 500, statusMessage: 'R2 binding is not available' })

  return bucket
}

/**
 * Stores already-validated image bytes. The row stays `pending` until a recipe
 * claims it; otherwise the nightly sweep deletes it.
 */
export async function storeImage(
  event: H3Event,
  userId: string,
  bytes: Uint8Array,
  meta: ImageMeta,
) {
  const bucket = useMediaBucket(event)
  const db = useDb(event)

  const key = `recipes/${userId}/${crypto.randomUUID()}.${meta.extension}`

  await bucket.put(key, bytes, {
    httpMetadata: {
      contentType: meta.contentType,
      // Objects are never rewritten.
      cacheControl: 'public, max-age=31536000, immutable',
    },
  })

  const [file] = await db
    .insert(filesTable)
    .values({
      userId,
      key,
      contentType: meta.contentType,
      size: bytes.byteLength,
      width: meta.width,
      height: meta.height,
    })
    .returning()

  return {
    id: file!.id,
    key: file!.key,
    width: file!.width,
    height: file!.height,
  }
}
