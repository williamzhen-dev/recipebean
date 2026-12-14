<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { categoryHex } from '~~/shared/misc/category-colors'
import CategoryDialog from '~/components/category/CategoryDialog.vue'

const { data: categories } = useCategories()

const creating = ref(false)
</script>

<template>
  <SidebarGroup class="group-data-[collapsible=icon]:hidden">
    <div class="flex items-center justify-between">
      <SidebarGroupLabel class="uppercase text-muted-foreground font-bold tracking-[0.08em]">
        Categories
      </SidebarGroupLabel>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        class="text-muted-foreground"
        aria-label="Add category"
        @click="creating = true"
      >
        <Plus class="size-4" />
      </Button>
    </div>
    <SidebarGroupContent v-if="categories?.length">
      <SidebarMenu>
        <SidebarMenuItem v-for="category in categories" :key="category.id">
          <SidebarMenuButton as-child>
            <!-- Blush rather than coral when current: the dot has to stay visible. -->
            <NuxtLink
              :to="`/dashboard/collections/${category.id}`"
              class="text-muted-foreground font-semibold hover:bg-accent! hover:text-muted-foreground!"
              active-class="bg-accent text-foreground! hover:text-foreground!"
            >
              <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: categoryHex(category.color) }" />
              <span class="truncate">{{ category.name }}</span>
            </NuxtLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
    <CategoryDialog v-model:open="creating" />
  </SidebarGroup>
</template>
