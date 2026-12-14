import { and, eq } from 'drizzle-orm'
import * as z from 'zod'
import { useDb } from '~~/server/db'
import { recipesTable } from '~~/server/db/schema'
import { requireAuth } from '~~/server/utils/auth'
import { recipeRelations, withCategories } from '~~/server/utils/recipes'

const paramsSchema = z.object({
  id: z.string(),
})

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb(event)

  const params = await getValidatedRouterParams(event, paramsSchema.parse)

  const recipe = await db.query.recipesTable.findFirst({
    where: and(
      eq(recipesTable.userId, user.id),
      eq(recipesTable.id, params.id),
    ),
    with: recipeRelations,
  })

  if (!recipe) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Recipe not found',
    })
  }

  return withCategories(recipe)
})
