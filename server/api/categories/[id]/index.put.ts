import { and, eq } from 'drizzle-orm'
import * as z from 'zod'
import { useDb } from '~~/server/db'
import { categoriesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'
import { isUniqueViolation } from '~~/server/utils/db-errors'
import { saveCategorySchema } from '~~/shared/schemas/categories'

const paramsSchema = z.object({
  id: z.uuid(),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  const params = await getValidatedRouterParams(event, paramsSchema.parse)
  const body = await readValidatedBody(event, saveCategorySchema.parse)

  let category
  try {
    [category] = await db
      .update(categoriesTable)
      .set(body)
      .where(and(
        eq(categoriesTable.id, params.id),
        eq(categoriesTable.userId, user.id),
      ))
      .returning({
        id: categoriesTable.id,
        name: categoriesTable.name,
        color: categoriesTable.color,
      })
  }
  catch (err) {
    if (isUniqueViolation(err))
      throw createError({ statusCode: 409, statusMessage: 'Category name is taken' })
    throw err
  }

  if (!category)
    throw createError({ statusCode: 404, statusMessage: 'Category not found' })

  return category
})
