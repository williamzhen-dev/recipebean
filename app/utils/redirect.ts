export const DEFAULT_REDIRECT = '/dashboard'

/**
 * Open-redirect guard for `?r=`. Browsers read a leading `//` or `/\` as
 * protocol-relative, so only a single leading slash is allowed.
 */
export function safeRedirectPath(value: unknown, fallback: string = DEFAULT_REDIRECT): string {
  return typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : fallback
}
