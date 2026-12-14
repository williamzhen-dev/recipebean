<script setup lang="ts">
import type { CategoryColorId } from '~~/shared/misc/category-colors'
import type { CategorySummary } from '~~/shared/schemas/categories'
import { Check } from '@lucide/vue'
import { useRegleSchema } from '@regle/schemas'
import { CATEGORY_COLORS, findCategoryColor } from '~~/shared/misc/category-colors'
import { saveCategorySchema } from '~~/shared/schemas/categories'

// Seeded once at setup, like RecipeForm. CategoryDialog mounts this each time
// it opens, so every visit starts clean.
const props = defineProps<{
  /** The category being edited. Left out when adding one. */
  category?: CategorySummary
  /** Seeds the name when adding, e.g. what was typed into the picker. */
  initialName?: string
}>()

const emit = defineEmits<{
  saved: [category: CategorySummary]
}>()

// An older category can hold a hex that is not in the palette. Leave the color
// unpicked then, so a rename asks for one instead of quietly changing it.
const initialColor = props.category
  ? findCategoryColor(props.category.color)?.id
  : CATEGORY_COLORS[0].id

const { r$ } = useRegleSchema({
  name: props.category?.name ?? props.initialName ?? '',
  color: initialColor as CategoryColorId,
}, saveCategorySchema, {
  autoDirty: false,
})

const saving = ref(false)
const nameTaken = ref(false)
const error = ref<string | null>(null)

const colorLabel = computed(() =>
  CATEGORY_COLORS.find(color => color.id === r$.$value.color)?.label,
)

const nameErrors = computed(() =>
  nameTaken.value ? ['You already have a category with that name.'] : r$.name.$errors,
)

watch(() => r$.$value.name, () => {
  nameTaken.value = false
})

async function onSubmit() {
  const { valid, data } = await r$.$validate()

  if (!valid || saving.value)
    return

  saving.value = true
  nameTaken.value = false
  error.value = null

  try {
    const saved = props.category
      ? await $fetch<CategorySummary>(`/api/categories/${props.category.id}`, { method: 'PUT', body: data })
      : await $fetch<CategorySummary>('/api/categories', { method: 'POST', body: data })

    // A new category only changes the list. An edited one is also printed on
    // every recipe filed under it, so everything on screen has to be pulled.
    await refreshNuxtData(props.category ? undefined : 'categories')

    emit('saved', saved)
  }
  catch (err) {
    if ((err as { statusCode?: number }).statusCode === 409)
      nameTaken.value = true
    else
      error.value = 'That category could not be saved. Please try again.'
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="flex flex-col gap-6" @submit.prevent="onSubmit">
    <p v-if="error" class="rounded-lg border border-destructive/50 bg-destructive/5 py-3 px-4 text-sm text-destructive">
      {{ error }}
    </p>

    <Field :data-invalid="nameErrors.length > 0" class="gap-1">
      <FieldLabel for="category-form-name">
        Name
      </FieldLabel>
      <Input
        id="category-form-name"
        v-model="r$.$value.name"
        type="text"
        autocomplete="off"
        placeholder="e.g. Weeknight dinners"
        class="bg-white"
        :aria-invalid="nameErrors.length > 0"
        :aria-describedby="nameErrors.length > 0 ? 'category-form-name-error' : undefined"
      />
      <FieldError id="category-form-name-error" :errors="nameErrors" />
    </Field>

    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between text-sm">
        <span id="category-form-color-label" class="font-medium">Color</span>
        <span class="text-muted-foreground" aria-hidden="true">{{ colorLabel }}</span>
      </div>
      <div
        role="radiogroup"
        aria-labelledby="category-form-color-label"
        class="grid grid-cols-8 gap-2 sm:gap-3"
      >
        <!-- Real radios, visually hidden, for the same reason as the avatar
             picker in ProfileForm: the browser handles the arrow keys. -->
        <label
          v-for="color in CATEGORY_COLORS"
          :key="color.id"
          :title="color.label"
          :style="{ backgroundColor: color.hex }"
          class="relative flex aspect-square cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-background has-[:checked]:ring-2 has-[:checked]:ring-foreground has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring"
        >
          <input
            v-model="r$.$value.color"
            type="radio"
            name="category-color"
            class="sr-only"
            :value="color.id"
          >
          <!-- The check sits on white because no single ink reads on all 16. -->
          <span v-if="r$.$value.color === color.id" class="flex size-1/2 items-center justify-center rounded-full bg-white">
            <Check class="size-3 text-foreground" :stroke-width="3" />
          </span>
          <span class="sr-only">{{ color.label }}</span>
        </label>
      </div>
      <FieldError :errors="r$.color.$errors" />
    </div>

    <DialogFooter>
      <DialogClose as-child>
        <Button type="button" variant="outline" :disabled="saving">
          Cancel
        </Button>
      </DialogClose>
      <Button type="submit" :disabled="saving">
        <template v-if="saving">
          Saving…
        </template>
        <template v-else>
          {{ props.category ? "Save changes" : "Add category" }}
        </template>
      </Button>
    </DialogFooter>
  </form>
</template>
