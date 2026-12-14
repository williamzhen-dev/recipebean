import { and, eq, inArray, lt } from 'drizzle-orm'
import { createDb } from '~~/server/db'
import { filesTable } from '~~/server/db/schema'

const PENDING_TTL_MS = 7 * 24 * 60 * 60 * 1000

// R2 accepts up to 1000 keys per delete call. Leftovers go on the next night.
const BATCH_SIZE = 500

interface ScheduledEnv {
  HYPERDRIVE?: { connectionString: string }
  MEDIA?: R2Bucket
}

/**
 * Deletes uploads that no recipe claimed within 7 days. Runs from
 * `triggers.crons` in wrangler.jsonc. The hook gets no H3 event, hence `createDb`
 * rather than `useDb`.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('cloudflare:scheduled', async ({ env }) => {
    const { HYPERDRIVE, MEDIA } = env as ScheduledEnv

    if (!HYPERDRIVE?.connectionString || !MEDIA) {
      console.error('[cleanup-pending-files] missing HYPERDRIVE or MEDIA binding')
      return
    }

    const { db, close } = createDb(HYPERDRIVE.connectionString)

    try {
      const expired = await db
        .select({ id: filesTable.id, key: filesTable.key })
        .from(filesTable)
        .where(and(
          eq(filesTable.status, 'pending'),
          lt(filesTable.createdAt, new Date(Date.now() - PENDING_TTL_MS)),
        ))
        .limit(BATCH_SIZE)

      if (expired.length === 0)
        return

      // R2 first: if this throws, the rows survive and the next run retries.
      await MEDIA.delete(expired.map(file => file.key))

      await db.delete(filesTable).where(inArray(filesTable.id, expired.map(file => file.id)))

      console.warn(`[cleanup-pending-files] removed ${expired.length} abandoned upload(s)`)
    }
    catch (error) {
      console.error('[cleanup-pending-files] sweep failed', error)
    }
    finally {
      await close()
    }
  })
})
