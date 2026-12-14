// The database stores the `id` rather than the hex, so a shade can be retuned
// here without touching any rows. Rows older than this palette hold a raw hex;
// the helpers below accept both.
export const CATEGORY_COLORS = [
  { id: 'cranberry', label: 'Cranberry', hex: '#b8324a' },
  { id: 'coral', label: 'Coral', hex: '#ff596d' },
  { id: 'peach', label: 'Peach', hex: '#ff8f6b' },
  { id: 'apricot', label: 'Apricot', hex: '#ffb347' },
  { id: 'honey', label: 'Honey', hex: '#f2c230' },
  { id: 'olive', label: 'Olive', hex: '#a3a847' },
  { id: 'sage', label: 'Sage', hex: '#6ba368' },
  { id: 'forest', label: 'Forest', hex: '#2f7d5b' },
  { id: 'teal', label: 'Teal', hex: '#2a9d9d' },
  { id: 'sky', label: 'Sky', hex: '#5db3e6' },
  { id: 'blueberry', label: 'Blueberry', hex: '#4a6fd0' },
  { id: 'lavender', label: 'Lavender', hex: '#9b8ae0' },
  { id: 'lilac', label: 'Lilac', hex: '#c58bd6' },
  { id: 'fig', label: 'Fig', hex: '#8a4b82' },
  { id: 'rose', label: 'Rose', hex: '#f08cb4' },
  { id: 'cocoa', label: 'Cocoa', hex: '#8b5e3c' },
] as const

export type CategoryColorId = (typeof CATEGORY_COLORS)[number]['id']

export const CATEGORY_COLOR_IDS = CATEGORY_COLORS.map(color => color.id) as [CategoryColorId, ...CategoryColorId[]]

const FALLBACK_HEX = '#8c857d'

/** The palette entry a stored color stands for, matched by id or by hex. */
export function findCategoryColor(stored: string) {
  return CATEGORY_COLORS.find(color => color.id === stored || color.hex === stored.toLowerCase())
}

/** Hex to paint a stored color with. Anything unrecognisable reads as gray. */
export function categoryHex(stored: string): string {
  return findCategoryColor(stored)?.hex
    ?? (/^#[0-9a-f]{6}$/i.test(stored) ? stored : FALLBACK_HEX)
}
