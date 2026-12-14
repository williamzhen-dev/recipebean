<script setup lang="ts">
import type { SerializedRecipe } from '~~/shared/schemas/recipes'
import { categoryHex } from '~~/shared/misc/category-colors'
import CategoryActions from '~/components/category/CategoryActions.vue'
import RecipeCard from '~/components/RecipeCard.vue'

definePageMeta({
  layout: 'dashboard',
})

// Not reactive on purpose: NuxtPage remounts this page for each category.
const categoryId = String(useRoute().params.categoryId)

const [{ data: categories }, { data: recipes }] = await Promise.all([
  useCategories(),
  useFetch<SerializedRecipe[]>('/api/recipes', {
    key: `recipes-category-${categoryId}`,
    query: { category: categoryId },
  }),
])

const category = computed(() => categories.value?.find(({ id }) => id === categoryId))

// Leave before refreshing, so this page never renders without its category.
async function onDeleted() {
  await navigateTo('/dashboard/collections')
  await refreshNuxtData()
}
</script>

<template>
  <div class="flex flex-col gap-6 py-6 px-6">
    <template v-if="category">
      <!-- Below sm a 40-character name leaves no room for the actions beside it. -->
      <header class="flex flex-col items-start gap-4 sm:flex-row sm:justify-between sm:gap-3">
        <div class="flex min-w-0 flex-col gap-1">
          <h1 class="flex items-start gap-3 text-4xl font-serif font-medium">
            <span class="mt-3 size-4 shrink-0 rounded-full" :style="{ backgroundColor: categoryHex(category.color) }" />
            <span class="min-w-0 break-words">{{ category.name }}</span>
          </h1>
          <p v-if="recipes" class="text-sm text-muted-foreground">
            {{ recipes.length }} {{ recipes.length === 1 ? 'recipe' : 'recipes' }}
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-1 max-sm:flex-row-reverse">
          <CategoryActions :category="category" @deleted="onDeleted" />
          <Button as-child>
            <NuxtLink :to="`/dashboard/new?category=${categoryId}`">
              Add recipe
            </NuxtLink>
          </Button>
        </div>
      </header>
      <template v-if="recipes">
        <div v-if="recipes.length === 0" class="flex flex-col gap-3 h-120 items-center justify-center">
          <p class="text-muted-foreground italic">
            No recipes
          </p>
          <Button as-child>
            <NuxtLink :to="`/dashboard/new?category=${categoryId}`">
              Add recipe
            </NuxtLink>
          </Button>
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <NuxtLink v-for="recipe in recipes" :key="recipe.id" :to="`/dashboard/${recipe.id}`">
            <RecipeCard :recipe />
          </NuxtLink>
        </div>
      </template>
    </template>
    <div v-else-if="categories" class="flex flex-col gap-3 h-120 items-center justify-center">
      <p class="text-muted-foreground italic">
        Category not found
      </p>
      <Button as-child>
        <NuxtLink to="/dashboard/collections">
          See all categories
        </NuxtLink>
      </Button>
    </div>
  </div>
</template>
