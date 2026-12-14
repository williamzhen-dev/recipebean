import type { Ingredient } from './schemas'

/** `raw` stays as the user typed it; render the result with `formatIngredient`. */
export function scaleIngredient(ingredient: Ingredient, factor: number): Ingredient {
  if (!Number.isFinite(factor) || factor <= 0 || factor === 1 || !ingredient.quantity)
    return ingredient

  const { min, max } = ingredient.quantity

  return {
    ...ingredient,
    quantity: {
      min: min * factor,
      max: max == null ? null : max * factor,
    },
  }
}
