<script setup lang="ts">
import type { ImportedRecipeResponse, RecipeInput } from '~~/shared/schemas/recipes'
import { Link2 } from '@lucide/vue'
import * as z from 'zod'

const loading = ref(false)
const error = ref<string | null>(null)

const importOpen = ref(false)

// Set by the "Add recipe" links on a category page.
const fromCategory = z.uuid().safeParse(useRoute().query.category).data
const cancelTo = fromCategory ? `/dashboard/collections/${fromCategory}` : '/dashboard'

const initialValue = ref<Partial<RecipeInput>>({
  categoryIds: fromCategory ? [fromCategory] : [],
})
const initialImageUrl = ref<string | null>(null)

// RecipeForm is seeded once at setup, so an import bumps this key to remount it.
// Above 0 also means that something was imported.
const formKey = ref(0)
const form = useTemplateRef('form')

const { mediaUrl } = useMediaUrl()

function onImported(recipe: ImportedRecipeResponse) {
  const { imageKey, ...values } = recipe

  // An import never carries categories, so keep the ones already picked.
  initialValue.value = { ...values, categoryIds: form.value?.categoryIds ?? [] }
  initialImageUrl.value = mediaUrl(imageKey) ?? null
  formKey.value++
}

async function onSubmit(values: RecipeInput) {
  if (loading.value)
    return

  loading.value = true
  error.value = null

  try {
    const recipeId = await $fetch('/api/recipes', {
      method: 'POST',
      body: values,
    })
    await navigateTo(`/dashboard/${recipeId}`)
  }
  catch {
    error.value = 'That recipe could not be saved. Please try again.'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <RecipeForm
      :key="formKey"
      ref="form"
      title="New Recipe"
      submit-label="Save recipe"
      :cancel-to="cancelTo"
      :initial-value="initialValue"
      :initial-image-url="initialImageUrl"
      :submitting="loading"
      :error-message="error"
      @submit="onSubmit"
    >
      <template #header-actions>
        <Button type="button" variant="outline" @click="importOpen = true">
          <Link2 :size="16" />
          <span class="sr-only sm:not-sr-only">Import from link</span>
        </Button>
      </template>
    </RecipeForm>

    <!-- Outside RecipeForm: the header-actions slot is destroyed by the remount. -->
    <RecipeImportDialog
      v-model:open="importOpen"
      :form-has-content="formKey > 0"
      @imported="onImported"
    />
  </div>
</template>
