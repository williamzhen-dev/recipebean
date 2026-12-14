import { eq } from 'drizzle-orm'
import { useDb } from '~~/server/db'
import { usersTable } from '~~/server/db/schema'
import { requireAuth, useClerkApi } from '~~/server/utils/auth'
import { updateAccountSchema } from '~~/shared/schemas/account'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readValidatedBody(event, updateAccountSchema.parse)

  // Not atomic with the row update below. Clerk goes first because it is the half
  // that can be rejected.
  await useClerkApi(event).users.updateUser(user.clerkId, {
    firstName: body.firstName,
    lastName: body.lastName,
  })

  const db = useDb(event)
  await db
    .update(usersTable)
    .set({ pfpId: body.pfpId })
    .where(eq(usersTable.id, user.id))

  // Same shape as GET /api/me.
  return { pfpId: body.pfpId }
})
