<script setup lang="ts">
import type { CategorySummary } from '~~/shared/schemas/categories'
import { Check, ChevronsUpDown, X } from '@lucide/vue'
import { categoryHex } from '~~/shared/misc/category-colors'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import CategoryDialog from './CategoryDialog.vue'
import CategoryLabel from './CategoryLabel.vue'
import CategoryPickerCreateItem from './CategoryPickerCreateItem.vue'

const props = defineProps<{
  id?: string
}>()

const categoryIds = defineModel<string[]>({ required: true })

const { data: categories } = useCategories()

const open = ref(false)
const creating = ref(false)
const newName = ref('')

const selected = computed(() =>
  (categories.value ?? []).filter(category => categoryIds.value.includes(category.id)),
)

const names = computed(() => (categories.value ?? []).map(category => category.name))

function toggle(id: string) {
  categoryIds.value = categoryIds.value.includes(id)
    ? categoryIds.value.filter(categoryId => categoryId !== id)
    : [...categoryIds.value, id]
}

function startCreate(name: string) {
  newName.value = name
  open.value = false
  creating.value = true
}

function onCreated(category: CategorySummary) {
  categoryIds.value = [...categoryIds.value, category.id]
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button
          :id="props.id"
          type="button"
          variant="outline"
          role="combobox"
          :aria-expanded="open"
          class="w-full justify-between bg-white px-3 font-normal text-muted-foreground"
        >
          Search or add categories
          <ChevronsUpDown class="size-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" class="w-(--reka-popover-trigger-width) p-0">
        <Command :model-value="categoryIds" multiple>
          <CommandInput placeholder="Search categories" />
          <CommandList>
            <CommandGroup v-if="categories?.length">
              <!-- The model is written here, not by Command, so that it stays a
                   plain string[] for the recipe form. -->
              <CommandItem
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
                @select="(event) => { event.preventDefault(); toggle(category.id) }"
              >
                <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: categoryHex(category.color) }" />
                <span class="truncate">{{ category.name }}</span>
                <Check v-if="categoryIds.includes(category.id)" class="ml-auto size-4 text-primary" />
              </CommandItem>
            </CommandGroup>
            <div class="border-t p-1 first:border-t-0">
              <CategoryPickerCreateItem :existing-names="names" @create="startCreate" />
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>

    <ul v-if="selected.length > 0" class="flex flex-wrap gap-1.5" aria-label="Selected categories">
      <li v-for="category in selected" :key="category.id" class="min-w-0">
        <CategoryLabel :category="category" class="py-1">
          <button
            type="button"
            :aria-label="`Remove ${category.name}`"
            class="relative -mr-1 rounded-full p-0.5 outline-none after:absolute after:-inset-1.5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            @click="toggle(category.id)"
          >
            <X class="size-3" />
          </button>
        </CategoryLabel>
      </li>
    </ul>

    <CategoryDialog v-model:open="creating" :initial-name="newName" @saved="onCreated" />
  </div>
</template>
