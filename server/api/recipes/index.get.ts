import type { SQL } from 'drizzle-orm'
import { and, eq, inArray } from 'drizzle-orm'
import * as z from 'zod'
import { useDb } from '~~/server/db'
import { recipesCategoriesTable, recipesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'
import { recipeRelations, withCategories } from '~~/server/utils/recipes'

const querySchema = z.object({
  favorite: z.coerce.boolean().optional(),
  category: z.uuid().optional(),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  const query = await getValidatedQuery(event, querySchema.parse)

  const filters: SQL[] = []

  if (query.favorite) {
    filters.push(eq(recipesTable.isFavorite, true))
  }

  if (query.category) {
    filters.push(inArray(
      recipesTable.id,
      db
        .select({ id: recipesCategoriesTable.recipeId })
        .from(recipesCategoriesTable)
        .where(eq(recipesCategoriesTable.categoryId, query.category)),
    ))
  }

  const recipes = await db.query.recipesTable.findMany({
    where: and(
      eq(recipesTable.userId, user.id),
      ...filters,
    ),
    with: recipeRelations,
  })

  return recipes.map(withCategories)
})
