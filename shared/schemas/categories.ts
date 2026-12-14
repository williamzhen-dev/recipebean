import * as z from 'zod'
// Relative, not `~~/`: the unit tests run under plain Bun, which does not know
// the Nuxt aliases.
import { CATEGORY_COLOR_IDS } from '../misc/category-colors'

export const CATEGORY_NAME_MAX = 40

// Request body of POST /api/categories and PUT /api/categories/[id].
export const saveCategorySchema = z.object({
  name: z.string()
    .trim()
    .min(1, { error: 'Give your category a name.' })
    .max(CATEGORY_NAME_MAX, { error: `Keep the name to ${CATEGORY_NAME_MAX} characters.` }),
  color: z.enum(CATEGORY_COLOR_IDS, { error: 'Pick a color.' }),
})

export type SaveCategoryInput = z.infer<typeof saveCategorySchema>

/** A category as it rides along on a recipe. */
export interface CategorySummary {
  id: string
  name: string
  color: string
}

/** A row of GET /api/categories. */
export interface CategoryWithCount extends CategorySummary {
  recipeCount: number
}
