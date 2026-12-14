import { and, eq } from 'drizzle-orm'
import * as z from 'zod'
import { useDb } from '~~/server/db'
import { categoriesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'

const paramsSchema = z.object({
  id: z.uuid(),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  const params = await getValidatedRouterParams(event, paramsSchema.parse)

  // The cascade takes the `recipes_categories` rows; the recipes stay.
  const [category] = await db
    .delete(categoriesTable)
    .where(and(
      eq(categoriesTable.id, params.id),
      eq(categoriesTable.userId, user.id),
    ))
    .returning({ id: categoriesTable.id })

  if (!category)
    throw createError({ statusCode: 404, statusMessage: 'Category not found' })

  setResponseStatus(event, 204)
})
