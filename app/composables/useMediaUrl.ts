/**
 * Resolves an R2 object key to a URL. `mediaBaseUrl` is the bucket's custom
 * domain in production and blank locally, where /api/media serves the object.
 */
export function useMediaUrl() {
  const config = useRuntimeConfig()

  function mediaUrl(key: string | null | undefined): string | undefined {
    if (!key)
      return undefined

    const base = config.public.mediaBaseUrl

    return base ? `${base.replace(/\/$/, '')}/${key}` : `/api/media/${key}`
  }

  return { mediaUrl }
}
