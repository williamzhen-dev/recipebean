<script setup lang="ts">
import { categoryHex } from '~~/shared/misc/category-colors'
import CategoryActions from '~/components/category/CategoryActions.vue'
import CategoryDialog from '~/components/category/CategoryDialog.vue'

definePageMeta({
  layout: 'dashboard',
})

const { data: categories } = await useCategories()

const creating = ref(false)
</script>

<template>
  <div class="flex flex-col gap-6 py-6 px-6">
    <header class="flex items-start justify-between">
      <div class="flex flex-col gap-1">
        <h1 class="text-4xl font-serif font-medium">
          Collections
        </h1>
        <p v-if="categories" class="text-sm text-muted-foreground">
          {{ categories.length }} {{ categories.length === 1 ? 'category' : 'categories' }}
        </p>
      </div>
      <Button type="button" @click="creating = true">
        Add category
      </Button>
    </header>
    <template v-if="categories">
      <div v-if="categories.length === 0" class="flex flex-col gap-3 h-120 items-center justify-center">
        <p class="text-muted-foreground italic">
          No categories
        </p>
        <Button type="button" @click="creating = true">
          Add category
        </Button>
      </div>
      <ul v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <!-- The link stretches over the card from inside it, so the menu can sit
             beside it instead of nesting a button in an anchor. -->
        <li
          v-for="category in categories"
          :key="category.id"
          class="relative flex items-start justify-between gap-2 rounded-xl border bg-white p-4 transition-colors hover:bg-accent has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50"
        >
          <div class="flex min-w-0 flex-col gap-1">
            <NuxtLink
              :to="`/dashboard/collections/${category.id}`"
              class="flex items-center gap-2.5 font-bold outline-none after:absolute after:inset-0"
            >
              <span class="size-3 shrink-0 rounded-full" :style="{ backgroundColor: categoryHex(category.color) }" />
              <span class="truncate">{{ category.name }}</span>
            </NuxtLink>
            <p class="text-sm text-muted-foreground">
              {{ category.recipeCount }} {{ category.recipeCount === 1 ? 'recipe' : 'recipes' }}
            </p>
          </div>
          <CategoryActions :category="category" class="relative z-10 -mr-2 -mt-1.5" @deleted="refreshNuxtData()" />
        </li>
      </ul>
    </template>

    <CategoryDialog v-model:open="creating" />
  </div>
</template>
