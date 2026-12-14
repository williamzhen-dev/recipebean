import { describe, expect, it } from 'bun:test'
import { CATEGORY_COLORS, categoryHex, findCategoryColor } from '../../../shared/misc/category-colors'

describe('category colors', () => {
  it('offers 16 distinct colors', () => {
    expect(CATEGORY_COLORS).toHaveLength(16)
    expect(new Set(CATEGORY_COLORS.map(color => color.id)).size).toBe(16)
    expect(new Set(CATEGORY_COLORS.map(color => color.hex)).size).toBe(16)
  })

  it('resolves a stored id to its hex', () => {
    expect(categoryHex('sage')).toBe('#6ba368')
  })

  it('paints a raw hex from before the palette as it is', () => {
    expect(categoryHex('#3fa6a0')).toBe('#3fa6a0')
    expect(findCategoryColor('#3fa6a0')).toBeUndefined()
  })

  it('matches a raw hex that is in the palette to its entry', () => {
    expect(findCategoryColor('#FFB347')?.id).toBe('apricot')
  })

  it('falls back to a color outside the palette for an unknown id', () => {
    const fallback = categoryHex('retired')

    expect(fallback).toMatch(/^#[0-9a-f]{6}$/)
    expect(CATEGORY_COLORS.some(color => color.hex === fallback)).toBe(false)
  })
})
