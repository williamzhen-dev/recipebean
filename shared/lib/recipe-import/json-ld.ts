import { MAX_GRAPH_DEPTH, MAX_GRAPH_NODES } from './constants'

export type JsonLdNode = Record<string, unknown>

export function isNode(value: unknown): value is JsonLdNode {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function asArray(value: unknown): unknown[] {
  if (value == null)
    return []

  return Array.isArray(value) ? value : [value]
}

/** Sites often ship a malformed block next to a good one, so a bad block is skipped. */
export function parseJsonLdBlocks(blocks: string[]): unknown[] {
  const documents: unknown[] = []

  for (const block of blocks) {
    try {
      documents.push(JSON.parse(block))
    }
    catch {
      // A broken block must not hide a valid recipe.
    }
  }

  return documents
}

/**
 * `@type` can be a bare string, an array (`["Recipe", "NewsArticle"]`), or a full
 * IRI (`http://schema.org/Recipe`).
 */
export function hasType(value: unknown, wanted: string): boolean {
  if (!isNode(value))
    return false

  const target = wanted.toLowerCase()

  return asArray(value['@type']).some((entry) => {
    if (typeof entry !== 'string')
      return false

    const name = entry.split(/[/#]/).pop() ?? ''

    return name.toLowerCase() === target
  })
}

/**
 * Breadth-first on purpose: the shallowest Recipe describes the page itself, and a
 * nested one can be a "related recipes" card.
 */
export function findRecipeNode(documents: unknown[]): JsonLdNode | null {
  const queue: { value: unknown, depth: number }[] = documents.map(value => ({ value, depth: 0 }))
  let visits = 0

  while (queue.length > 0) {
    const { value, depth } = queue.shift()!

    if (++visits > MAX_GRAPH_NODES || depth > MAX_GRAPH_DEPTH)
      break

    if (Array.isArray(value)) {
      for (const item of value) {
        queue.push({ value: item, depth: depth + 1 })
      }
      continue
    }

    if (!isNode(value))
      continue

    if (hasType(value, 'Recipe'))
      return value

    // Only the containers that can wrap a Recipe.
    for (const key of ['@graph', 'mainEntity', 'mainEntityOfPage', 'itemListElement', 'item'] as const) {
      if (value[key] != null)
        queue.push({ value: value[key], depth: depth + 1 })
    }
  }

  return null
}
