import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { H3Event } from 'h3'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

export type Database = NodePgDatabase<typeof schema>

interface HyperdriveBinding {
  connectionString: string
}

// Outside a request, the caller must `await close()`.
export function createDb(connectionString: string): { db: Database, close: () => Promise<void> } {
  const pool = new Pool({ connectionString })
  const db = drizzle({ client: pool, schema, casing: 'snake_case' })

  return { db, close: () => pool.end() }
}

// Workers forbid reusing a connection across requests, so never cache this in
// module scope. Hyperdrive pools the real connection and closes the client when
// the request ends.
export function useDb(event: H3Event): Database {
  const cached = event.context.db as Database | undefined
  if (cached)
    return cached

  const cloudflare = event.context.cloudflare as
    | { env?: { HYPERDRIVE?: HyperdriveBinding } }
    | undefined

  const connectionString = cloudflare?.env?.HYPERDRIVE?.connectionString
  if (!connectionString)
    throw createError({ statusCode: 500, statusMessage: 'Hyperdrive binding is not available' })

  const { db } = createDb(connectionString)

  event.context.db = db
  return db
}
