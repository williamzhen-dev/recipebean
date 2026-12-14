import type { SerializedRecipe } from '~~/shared/schemas/recipes'

export interface CurrentUser {
  firstName: string | null
  lastName: string | null
  email: string
  pfpId: number
  recipeCount: number
}

/**
 * The signed-in user: name and email from Clerk, avatar from our own row, and
 * the recipe count. Null until all of that has loaded.
 */
export function useCurrentUser() {
  const { user, isLoaded } = useUser()
  // Same key as the account page, so a saved avatar shows in the menu.
  const { data: me } = useFetch('/api/me', { key: 'me' })

  // Same key as the dashboard list page, so the count follows adds and deletes.
  const { data: recipes } = useFetch('/api/recipes', {
    key: 'recipes',
    default: () => [] as SerializedRecipe[],
    dedupe: 'defer',
  })

  return computed<CurrentUser | null>(() =>
    isLoaded.value && user.value && me.value
      ? {
          firstName: user.value.firstName,
          lastName: user.value.lastName,
          email: user.value.primaryEmailAddress?.emailAddress ?? '',
          pfpId: me.value.pfpId,
          recipeCount: recipes.value.length,
        }
      : null,
  )
}
