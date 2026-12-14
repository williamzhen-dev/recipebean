import type { UrlRejection } from '~~/shared/lib/recipe-import'
import { checkImportableUrl } from '~~/shared/lib/recipe-import'

/** Honest on purpose, although some bot managers refuse it. */
const USER_AGENT = 'RecipebeanBot/1.0 (+https://recipebean.app)'

const DEFAULT_TIMEOUT_MS = 8000

// Recipe sites need two: http→https, then a canonical trailing slash.
const MAX_REDIRECTS = 3

const REJECTION_MESSAGES: Record<UrlRejection, string> = {
  invalid: 'That does not look like a web address.',
  protocol: 'Only http and https links can be imported.',
  credentials: 'Links with a username or password cannot be imported.',
  port: 'Links with a custom port cannot be imported.',
  host: 'That link points to a private address.',
}

export interface FetchCappedOptions {
  maxBytes: number
  /** Sent as the `Accept` header. */
  accept: string
  /** The response's content type must start with one of these. */
  contentTypes: string[]
  timeoutMs?: number
}

export interface CappedResponse {
  bytes: Uint8Array
  contentType: string
  /** After redirects. */
  finalUrl: URL
}

/** Throws a 400 for a URL that `checkImportableUrl` rejects. */
export function assertImportableUrl(input: string): URL {
  const checked = checkImportableUrl(input)

  if (!checked.ok) {
    throw createError({
      statusCode: 400,
      statusMessage: REJECTION_MESSAGES[checked.reason],
      data: { reason: 'bad-url' },
    })
  }

  return checked.url
}

async function readCapped(response: Response, maxBytes: number): Promise<Uint8Array> {
  const body = response.body
  if (!body) {
    throw createError({
      statusCode: 502,
      statusMessage: 'That site returned an empty page.',
      data: { reason: 'unreachable' },
    })
  }

  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break

      total += value.byteLength
      // Not from Content-Length, which can be absent or wrong.
      if (total > maxBytes) {
        throw createError({
          statusCode: 413,
          statusMessage: 'That page is too large to import.',
          data: { reason: 'too-large' },
        })
      }

      chunks.push(value)
    }
  }
  finally {
    await reader.cancel().catch(() => {})
  }

  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  return bytes
}

/**
 * Fetches a URL with a timeout and a byte cap. Never use `redirect: 'follow'`: a
 * public URL can redirect to a private one, so every hop must be checked.
 */
export async function fetchCapped(target: URL, options: FetchCappedOptions): Promise<CappedResponse> {
  let url = target

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let response: Response

    try {
      response = await fetch(url, {
        redirect: 'manual',
        signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
        headers: {
          'user-agent': USER_AGENT,
          'accept': options.accept,
          'accept-language': 'en-US,en;q=0.9',
        },
      })
    }
    catch (error) {
      // DNS, TLS and connection failures surface as TypeError.
      const timedOut = error instanceof Error
        && (error.name === 'TimeoutError' || error.name === 'AbortError')

      throw createError({
        statusCode: timedOut ? 504 : 502,
        statusMessage: timedOut
          ? 'That site took too long to respond.'
          : 'We could not reach that site.',
        data: { reason: timedOut ? 'timeout' : 'unreachable' },
      })
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) {
        throw createError({
          statusCode: 502,
          statusMessage: 'That site returned a broken redirect.',
          data: { reason: 'unreachable' },
        })
      }

      url = assertImportableUrl(new URL(location, url).toString())
      continue
    }

    if (!response.ok) {
      // The codes a bot manager uses to refuse us.
      const blocked = [401, 403, 429, 503].includes(response.status)
      const missing = response.status === 404 || response.status === 410

      throw createError({
        statusCode: missing ? 404 : 502,
        statusMessage: blocked
          ? 'That site blocked the import. You can still add the recipe by hand.'
          : missing
            ? 'There is no page at that link.'
            : 'That site returned an error.',
        data: { reason: blocked ? 'blocked' : missing ? 'not-found' : 'unreachable' },
      })
    }

    const contentType = response.headers.get('content-type') ?? ''
    if (!options.contentTypes.some(type => contentType.toLowerCase().startsWith(type))) {
      throw createError({
        statusCode: 415,
        statusMessage: 'That link is not a web page.',
        data: { reason: 'unsupported' },
      })
    }

    return {
      bytes: await readCapped(response, options.maxBytes),
      contentType,
      finalUrl: url,
    }
  }

  throw createError({
    statusCode: 502,
    statusMessage: 'That link redirects too many times.',
    data: { reason: 'unreachable' },
  })
}

/** Older food blogs still serve windows-1252, which breaks when decoded as UTF-8. */
export function decodeHtml(bytes: Uint8Array, contentType: string): string {
  const charset = /charset=["']?([\w-]+)/i.exec(contentType)?.[1]

  try {
    return new TextDecoder(charset ?? 'utf-8', { fatal: false }).decode(bytes)
  }
  catch {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
  }
}
