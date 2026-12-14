import type { CategoryWithCount } from '~~/shared/schemas/categories'

/**
 * The signed-in user's categories, sorted by name. The sidebar, the collections
 * pages and the recipe form's picker all call this; the explicit key makes them
 * share one entry, so a category added anywhere shows up everywhere after a
 * `refreshNuxtData('categories')`.
 *
 * `data` is undefined until the first load. Gate on that rather than on
 * `status`, which drops back to `pending` during a refresh and would unmount an
 * open category dialog.
 */
export function useCategories() {
  return useFetch<CategoryWithCount[]>('/api/categories', {
    key: 'categories',
    dedupe: 'defer',
  })
}
