import { describe, expect, it } from 'bun:test'
import { CATEGORY_NAME_MAX, saveCategorySchema } from '../../../shared/schemas/categories'

describe('saveCategorySchema', () => {
  it('trims the name', () => {
    expect(saveCategorySchema.parse({ name: '  Dinner ', color: 'coral' }))
      .toEqual({ name: 'Dinner', color: 'coral' })
  })

  it('rejects a blank name', () => {
    expect(saveCategorySchema.safeParse({ name: '', color: 'coral' }).success).toBe(false)
    expect(saveCategorySchema.safeParse({ name: '   ', color: 'coral' }).success).toBe(false)
  })

  it('caps the name length after trimming', () => {
    const longest = 'a'.repeat(CATEGORY_NAME_MAX)

    expect(saveCategorySchema.safeParse({ name: ` ${longest} `, color: 'coral' }).success).toBe(true)
    expect(saveCategorySchema.safeParse({ name: `${longest}a`, color: 'coral' }).success).toBe(false)
  })

  it('rejects a color outside the palette', () => {
    expect(saveCategorySchema.safeParse({ name: 'Dinner', color: '#ff596d' }).success).toBe(false)
  })
})
