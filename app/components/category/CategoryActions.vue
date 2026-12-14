<script setup lang="ts">
import type { CategorySummary } from '~~/shared/schemas/categories'
import { Ellipsis, Pencil, Trash2 } from '@lucide/vue'
import CategoryDialog from './CategoryDialog.vue'

const props = defineProps<{
  category: CategorySummary
}>()

// The parent refreshes the data: the category's own page has to leave first, or
// it would flash "not found" on the way out.
const emit = defineEmits<{
  deleted: []
}>()

const editing = ref(false)
const confirmingDelete = ref(false)
const deleting = ref(false)
const error = ref<string | null>(null)

watch(confirmingDelete, (isOpen) => {
  if (isOpen)
    error.value = null
})

async function onDelete() {
  if (deleting.value)
    return

  deleting.value = true
  error.value = null

  try {
    await $fetch(`/api/categories/${props.category.id}`, { method: 'DELETE' })
    confirmingDelete.value = false
    emit('deleted')
  }
  catch {
    error.value = 'That category could not be deleted. Please try again.'
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button type="button" variant="ghost" size="icon" :aria-label="`Options for ${props.category.name}`">
          <Ellipsis :size="18" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem @select="editing = true">
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" @select="confirmingDelete = true">
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>

    <!-- Siblings of the menu, not children: the menu unmounts its content as it
         closes and would take an open dialog with it. -->
    <CategoryDialog v-model:open="editing" :category="props.category" />

    <Dialog v-model:open="confirmingDelete">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this category?</DialogTitle>
          <DialogDescription>
            “{{ props.category.name }}” will be removed permanently. The recipes in it stay in your cookbook.
          </DialogDescription>
        </DialogHeader>
        <p v-if="error" class="rounded-lg border border-destructive/50 bg-destructive/5 py-3 px-4 text-sm text-destructive">
          {{ error }}
        </p>
        <DialogFooter>
          <DialogClose as-child>
            <Button type="button" variant="outline" :disabled="deleting">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" variant="destructive" :disabled="deleting" @click="onDelete">
            {{ deleting ? "Deleting…" : "Delete category" }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
