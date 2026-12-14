import { describe, expect, it } from 'bun:test'
import { DrizzleQueryError } from 'drizzle-orm'
import { isUniqueViolation } from '../../../server/utils/db-errors'

function queryError(code: string) {
  return new DrizzleQueryError('insert', [], Object.assign(new Error('pg'), { code }))
}

describe('isUniqueViolation', () => {
  it('recognises a wrapped unique violation', () => {
    expect(isUniqueViolation(queryError('23505'))).toBe(true)
  })

  it('ignores other database errors', () => {
    expect(isUniqueViolation(queryError('23503'))).toBe(false)
  })

  it('ignores errors without a cause and non-errors', () => {
    expect(isUniqueViolation(new Error('nope'))).toBe(false)
    expect(isUniqueViolation(null)).toBe(false)
  })
})
