import type { H3Event } from 'h3'
import { requireAuth } from '~~/server/utils/auth'
import { storeImage } from '~~/server/utils/media'
import { assertImportableUrl, decodeHtml, fetchCapped } from '~~/server/utils/remote'
import { readImageMeta } from '~~/shared/lib/image-meta'
import { extractRecipe } from '~~/shared/lib/recipe-import'
import { importRecipeSchema } from '~~/shared/schemas/recipes'

// Recipe pages are heavy with ads: a typical Skinnytaste page is 733KB.
const MAX_HTML_BYTES = 2 * 1024 * 1024

// Keep in sync with POST /api/files.
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const HTML_TYPES = ['text/html', 'application/xhtml+xml']

/**
 * Best effort: a missing or hotlink-protected photo must not fail the import.
 * Stored at its published size, because sharp cannot run on Workers.
 */
async function importImage(event: H3Event, userId: string, imageUrl: string) {
  try {
    const url = assertImportableUrl(imageUrl)
    const { bytes } = await fetchCapped(url, {
      maxBytes: MAX_IMAGE_BYTES,
      accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
      contentTypes: ['image/'],
    })

    // From the bytes, not the header, as the upload route does.
    const meta = readImageMeta(bytes)
    if (!meta)
      return null

    return await storeImage(event, userId, bytes, meta)
  }
  catch {
    return null
  }
}

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  // Not readValidatedBody: its error is a Zod dump, not a `reason` for the dialog.
  const body = await readBody(event)
  const parsed = importRecipeSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Enter a valid recipe link.',
      data: { reason: 'bad-url' },
    })
  }

  const url = assertImportableUrl(parsed.data.url)

  const page = await fetchCapped(url, {
    maxBytes: MAX_HTML_BYTES,
    accept: 'text/html,application/xhtml+xml;q=0.9',
    contentTypes: HTML_TYPES,
  })

  // After redirects, so relative image paths and the attribution are correct.
  const source = page.finalUrl.toString()
  const imported = extractRecipe(decodeHtml(page.bytes, page.contentType), source)

  if (!imported || imported.name.length === 0) {
    throw createError({
      statusCode: 422,
      statusMessage: 'We could not find a recipe on that page.',
      data: { reason: 'no-recipe' },
    })
  }

  const { imageUrl, ...recipe } = imported
  const image = imageUrl ? await importImage(event, user.id, imageUrl) : null

  return {
    ...recipe,
    imageFileId: image?.id ?? null,
    imageKey: image?.key ?? null,
  }
})
