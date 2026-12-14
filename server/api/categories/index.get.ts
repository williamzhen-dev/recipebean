import { count, eq, sql } from 'drizzle-orm'
import { useDb } from '~~/server/db'
import { categoriesTable, recipesCategoriesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  return await db
    .select({
      id: categoriesTable.id,
      name: categoriesTable.name,
      color: categoriesTable.color,
      // Counts the joined column, not rows, so an empty category reads 0.
      recipeCount: count(recipesCategoriesTable.recipeId),
    })
    .from(categoriesTable)
    .leftJoin(recipesCategoriesTable, eq(recipesCategoriesTable.categoryId, categoriesTable.id))
    .where(eq(categoriesTable.userId, user.id))
    .groupBy(categoriesTable.id)
    .orderBy(sql`lower(${categoriesTable.name})`)
})
