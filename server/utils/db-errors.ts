const UNIQUE_VIOLATION = '23505'

/** Drizzle wraps the driver's error, so the Postgres code is on `cause`. */
export function isUniqueViolation(err: unknown): boolean {
  if (!(err instanceof Error))
    return false

  const { cause } = err
  return typeof cause === 'object'
    && cause !== null
    && 'code' in cause
    && cause.code === UNIQUE_VIOLATION
}
