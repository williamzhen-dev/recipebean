import type { Database } from '~~/server/db'
import type { CategorySummary } from '~~/shared/schemas/categories'
import { and, eq, inArray } from 'drizzle-orm'
import { categoriesTable } from '~~/server/db/schema'

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

/** Relational-query `with` shared by the recipe GET routes. */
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
 * Narrows ids from a request body to categories the user owns, so a recipe can
 * never be filed under someone else's. Ids that do not match are dropped rather
 * than rejected: the usual cause is a category deleted in another tab, and that
 * should not stop the recipe from saving.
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
