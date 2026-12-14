import type { SerializedRecipe } from '~~/shared/schemas/recipes'
import { StorageSerializers } from '@vueuse/core'

interface CookingProgress {
  servings: number
  checked: number[]
  recipeUpdatedAt: string
  savedAt: number
}

/** Older progress belongs to an earlier cook. */
const STALE_AFTER_MS = 12 * 60 * 60 * 1000

/**
 * Keeps the servings and the ticked ingredients for one recipe in localStorage,
 * because mobile browsers unload a background tab while the phone sleeps.
 * An edit to the recipe drops the saved progress: ticks are keyed by position.
 */
export function useCookingProgress(
  recipeId: string,
  recipe: Pick<SerializedRecipe, 'servings' | 'updatedAt'> | null | undefined,
) {
  const stored = useLocalStorage<CookingProgress | null>(
    `recipebean:cooking:${recipeId}`,
    null,
    { serializer: StorageSerializers.object },
  )

  const recipeUpdatedAt = recipe?.updatedAt ?? ''
  const saved = stored.value
  const isCurrent = saved !== null
    && saved.recipeUpdatedAt === recipeUpdatedAt
    && Date.now() - saved.savedAt < STALE_AFTER_MS

  if (saved && !isCurrent)
    stored.value = null

  const servings = ref(isCurrent ? saved.servings : (recipe?.servings ?? 1))
  const checked = ref<number[]>(isCurrent ? saved.checked : [])

  watch([servings, checked], () => {
    stored.value = {
      servings: servings.value,
      checked: checked.value,
      recipeUpdatedAt,
      savedAt: Date.now(),
    }
  }, { deep: true })

  function isChecked(index: number) {
    return checked.value.includes(index)
  }

  function setChecked(index: number, value: boolean) {
    checked.value = value
      ? [...checked.value, index]
      : checked.value.filter(i => i !== index)
  }

  return { servings, isChecked, setChecked }
}
