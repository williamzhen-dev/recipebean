import type { Database } from '~~/server/db'
import type { CategorySummary } from '~~/shared/schemas/categories'
import { and, eq, inArray } from 'drizzle-orm'
import { categoriesTable } from '~~/server/db/schema'

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

export const recipeRelations = {
  image: true,
  recipesCategories: {
    columns: {},
    with: {
      category: { columns: { id: true, name: true, color: true } },
    },
  },
} as const

/** Flattens the join rows from `recipeRelations` into a sorted `categories`. */
export function withCategories<T extends { recipesCategories: { category: CategorySummary }[] }>(recipe: T) {
  const { recipesCategories, ...rest } = recipe

  return {
    ...rest,
    categories: recipesCategories
      .map(row => row.category)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }
}

/**
 * Narrows ids to categories the user owns. Others are dropped, not rejected, so
 * a category deleted in another tab does not stop the recipe from saving.
 */
export async function ownedCategoryIds(tx: Transaction, userId: string, ids: string[]) {
  if (ids.length === 0)
    return []

  const rows = await tx
    .select({ id: categoriesTable.id })
    .from(categoriesTable)
    .where(and(
      eq(categoriesTable.userId, userId),
      inArray(categoriesTable.id, ids),
    ))

  return rows.map(row => row.id)
}
