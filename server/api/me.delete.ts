import { eq } from 'drizzle-orm'
import { useDb } from '~~/server/db'
import { filesTable, usersTable } from '~~/server/db/schema'
import { requireAuth, useClerkApi } from '~~/server/utils/auth'
import { useMediaBucket } from '~~/server/utils/media'

// R2 accepts up to 1000 keys per delete call.
const DELETE_BATCH_SIZE = 500

/**
 * Closes the account for good. The order fails safest: R2 first, because only
 * the file rows name those keys; then Clerk, whose `user.deleted` webhook removes
 * the user row if the last step never runs; then the row, which cascades.
 */
export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)
  const bucket = useMediaBucket(event)

  const files = await db
    .select({ key: filesTable.key })
    .from(filesTable)
    .where(eq(filesTable.userId, user.id))

  for (let i = 0; i < files.length; i += DELETE_BATCH_SIZE) {
    const batch = files.slice(i, i + DELETE_BATCH_SIZE)
    await bucket.delete(batch.map(file => file.key))
  }

  await useClerkApi(event).users.deleteUser(user.clerkId)

  await db.delete(usersTable).where(eq(usersTable.id, user.id))

  setResponseStatus(event, 204)
})
