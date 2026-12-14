<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { CategorySummary } from '~~/shared/schemas/categories'
import { categoryHex } from '~~/shared/misc/category-colors'
import { cn } from '~/lib/utils'

const props = defineProps<{
  category: CategorySummary
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <span :class="cn('inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border bg-white px-2 py-0.5 text-xs font-semibold text-muted-foreground', props.class)">
    <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: categoryHex(props.category.color) }" />
    <span class="truncate">{{ props.category.name }}</span>
    <slot />
  </span>
</template>
