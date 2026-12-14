import { useDb } from '~~/server/db'
import { categoriesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'
import { isUniqueViolation } from '~~/server/utils/db-errors'
import { saveCategorySchema } from '~~/shared/schemas/categories'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  const body = await readValidatedBody(event, saveCategorySchema.parse)

  try {
    const [category] = await db
      .insert(categoriesTable)
      .values({ userId: user.id, ...body })
      .returning({
        id: categoriesTable.id,
        name: categoriesTable.name,
        color: categoriesTable.color,
      })

    return category!
  }
  catch (err) {
    if (isUniqueViolation(err))
      throw createError({ statusCode: 409, statusMessage: 'Category name is taken' })
    throw err
  }
})
