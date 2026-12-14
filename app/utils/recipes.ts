import type { RecipeIngredient, RecipeInput, RecipeInstruction, SerializedRecipe } from '~~/shared/schemas/recipes'
import { formatIngredient, scaleIngredient } from '~~/shared/lib/ingredient-parser'

export function withInstructionSteps(instructions: RecipeInstruction[]) {
  let step = 0
  return instructions.map((instruction, index) =>
    instruction.type === 'header'
      ? { instruction, step: null as number | null, index }
      : { instruction, step: ++step, index },
  )
}

/** Headers get no text here — read `ingredient.title` for those. */
export function withScaledIngredients(ingredients: RecipeIngredient[], factor: number) {
  return ingredients.map((ingredient, index) =>
    ingredient.type === 'header'
      ? { ingredient, text: null as string | null, index }
      : { ingredient, text: formatIngredient(scaleIngredient(ingredient, factor)), index },
  )
}

/** Arrays are cloned so that editing the form never mutates the fetched recipe. */
export function toRecipeInput(recipe: SerializedRecipe): RecipeInput {
  return {
    name: recipe.name,
    imageFileId: recipe.imageFileId,
    description: recipe.description ?? '',
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    servings: recipe.servings,
    ingredients: structuredClone(toRaw(recipe.ingredients)),
    instructions: structuredClone(toRaw(recipe.instructions)),
    notes: recipe.notes ?? '',
    categoryIds: recipe.categories.map(category => category.id),
  }
}
