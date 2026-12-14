const UNIQUE_VIOLATION = '23505'

/**
 * Whether a failed query hit a unique index. Drizzle wraps the driver's error,
 * so the Postgres code sits on `cause` rather than on the error itself.
 */
export function isUniqueViolation(err: unknown): boolean {
  if (!(err instanceof Error))
    return false

  const { cause } = err
  return typeof cause === 'object'
    && cause !== null
    && 'code' in cause
    && cause.code === UNIQUE_VIOLATION
}
