<script setup lang="ts">
import type { CategorySummary } from '~~/shared/schemas/categories'
import CategoryForm from './CategoryForm.vue'

const props = defineProps<{
  category?: CategorySummary
  initialName?: string
}>()

const emit = defineEmits<{
  saved: [category: CategorySummary]
}>()

const open = defineModel<boolean>('open', { required: true })

function onSaved(category: CategorySummary) {
  open.value = false
  emit('saved', category)
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="font-serif text-2xl">
          {{ props.category ? "Edit category" : "New category" }}
        </DialogTitle>
        <DialogDescription>
          {{ props.category ? "Change its name or color." : "Name it and pick a color." }}
        </DialogDescription>
      </DialogHeader>
      <CategoryForm :category="props.category" :initial-name="props.initialName" @saved="onSaved" />
    </DialogContent>
  </Dialog>
</template>
