import type { CategoryWithCount } from '~~/shared/schemas/categories'

/**
 * The signed-in user's categories, sorted by name.
 *
 * Gate on `data`, not `status`: a refresh sets `status` back to `pending`, which
 * would unmount an open category dialog.
 */
export function useCategories() {
  return useFetch<CategoryWithCount[]>('/api/categories', {
    key: 'categories',
    dedupe: 'defer',
  })
}
