export type UrlRejection = 'invalid' | 'protocol' | 'credentials' | 'port' | 'host'

export type UrlCheck
  = | { ok: true, url: URL }
    | { ok: false, reason: UrlRejection }

// Hostnames that resolve inside a network rather than on the internet.
const PRIVATE_SUFFIXES = ['.localhost', '.local', '.internal', '.home.arpa']

const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/

function isPrivateIpv4(a: number, b: number): boolean {
  if (a === 0 || a === 10 || a === 127)
    return true
  // Link-local, including the cloud metadata endpoint 169.254.169.254.
  if (a === 169 && b === 254)
    return true
  if (a === 172 && b >= 16 && b <= 31)
    return true
  if (a === 192 && b === 168)
    return true
  // Carrier-grade NAT, and everything from multicast upward.
  if (a === 100 && b >= 64 && b <= 127)
    return true

  return a >= 224
}

function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')

  if (host === 'localhost' || PRIVATE_SUFFIXES.some(suffix => host.endsWith(suffix)))
    return true

  const ipv4 = IPV4_RE.exec(host)
  if (ipv4) {
    const octets = ipv4.slice(1).map(Number)
    if (octets.some(octet => octet > 255))
      return true

    return isPrivateIpv4(octets[0]!, octets[1]!)
  }

  // IPv6 literal. Only global unicast (2000::/3) is public.
  if (host.includes(':'))
    return !/^[23]/.test(host)

  return false
}

/**
 * Server-side request forgery guard. The caller must check every redirect hop.
 *
 * It does not stop a public hostname that resolves to a private address. Deployed
 * Workers have no route to a private network, but `nuxt dev` runs on a machine
 * that can reach its LAN.
 */
export function checkImportableUrl(input: string): UrlCheck {
  let url: URL

  try {
    url = new URL(input.trim())
  }
  catch {
    return { ok: false, reason: 'invalid' }
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:')
    return { ok: false, reason: 'protocol' }

  if (url.username.length > 0 || url.password.length > 0)
    return { ok: false, reason: 'credentials' }

  // URL blanks a default port, so this rejects non-standard ones (port scans).
  if (url.port.length > 0)
    return { ok: false, reason: 'port' }

  if (isPrivateHost(url.hostname))
    return { ok: false, reason: 'host' }

  return { ok: true, url }
}
