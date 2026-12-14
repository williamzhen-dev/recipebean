import type { Ingredient } from '../ingredient-parser'

/**
 * Declared here so this module depends only on its sibling parser. Keep the row
 * shapes in sync with `shared/schemas/recipes.ts`.
 */
export interface ImportedHeader {
  type: 'header'
  title: string
}

export type ImportedIngredient = { type: 'ingredient' } & Ingredient

export interface ImportedInstruction {
  type: 'instruction'
  raw: string
}

export interface ImportedRecipe {
  name: string
  description: string
  prepTime: number
  cookTime: number
  servings: number
  ingredients: (ImportedHeader | ImportedIngredient)[]
  instructions: (ImportedHeader | ImportedInstruction)[]
  notes: string
  /** Absolute URL of the source page's lead photo. */
  imageUrl: string | null
}
