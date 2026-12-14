<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { ListboxItem } from 'reka-ui'
import { useCommand } from '@/components/ui/command'

const props = defineProps<{
  existingNames: string[]
}>()

const emit = defineEmits<{
  create: [name: string]
}>()

// The row is a bare ListboxItem because a CommandItem is hidden when it does not
// match the search.
const { filterState } = useCommand()

const newName = computed(() => {
  const search = filterState.search.trim()
  const taken = props.existingNames.some(name => name.toLowerCase() === search.toLowerCase())
  return taken ? '' : search
})

function onSelect(event: Event) {
  // Keeps the row's own value out of the selected categories.
  event.preventDefault()
  emit('create', newName.value)
}
</script>

<template>
  <ListboxItem
    value="create-category"
    class="flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-semibold text-primary outline-hidden data-[highlighted]:bg-accent"
    @select="onSelect"
  >
    <Plus class="size-4 shrink-0" />
    <span class="truncate">{{ newName ? `Create “${newName}”` : "New category" }}</span>
  </ListboxItem>
</template>
