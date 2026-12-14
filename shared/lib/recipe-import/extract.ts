import type { ImportedRecipe } from './types'
import { parseDurationMinutes } from './duration'
import { parseServings, pickImageUrl, toIngredientRows, toInstructionRows, toPlainText } from './fields'
import { findJsonLdBlocks } from './html'
import { findRecipeNode, parseJsonLdBlocks } from './json-ld'

/**
 * Returns null also for a Recipe node with no ingredients and no instructions:
 * category and index pages publish stubs with only a name and a photo.
 */
export function extractRecipe(html: string, sourceUrl: string): ImportedRecipe | null {
  const node = findRecipeNode(parseJsonLdBlocks(findJsonLdBlocks(html)))
  if (!node)
    return null

  const ingredients = toIngredientRows(node.recipeIngredient ?? node.ingredients)
  const instructions = toInstructionRows(node.recipeInstructions)
  if (ingredients.length === 0 && instructions.length === 0)
    return null

  const prepTime = parseDurationMinutes(node.prepTime) ?? 0
  const totalTime = parseDurationMinutes(node.totalTime)
  // Many sites publish prep and total but no cook time.
  const cookTime = parseDurationMinutes(node.cookTime)
    ?? (totalTime === null ? 0 : Math.max(0, totalTime - prepTime))

  return {
    name: toPlainText(node.name ?? node.headline),
    description: toPlainText(node.description),
    prepTime,
    cookTime,
    servings: parseServings(node.recipeYield),
    ingredients,
    instructions,
    // The recipes table has no source column.
    notes: `Imported from ${sourceUrl}`,
    imageUrl: pickImageUrl(node.image, sourceUrl),
  }
}
