import { UNICODE_FRACTIONS } from './constants'

export function normalizeInput(input: string): string {
  input = input.trim()

  input = input.replace(/[–—]/g, '-')

  // The leading space turns "1½" into "1 1/2".
  for (const [symbol, replacement] of Object.entries(UNICODE_FRACTIONS)) {
    input = input.replaceAll(symbol, ` ${replacement}`)
  }

  // "8-ounce" → "8 ounce"
  input = input.replace(/(\d[\d\s./]*)-(?=[a-z])/gi, '$1 ')

  input = input.replace(/\s+/g, ' ').trim()

  return input
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
