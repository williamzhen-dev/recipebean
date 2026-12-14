<script setup lang="ts">
import RecipeSearch from '~/components/RecipeSearch.vue'
import AppSidebar from '~/components/sidebar/AppSidebar.vue'
import MobileBottomNav from '~/components/sidebar/MobileBottomNav.vue'
import MobileTopBar from '~/components/sidebar/MobileTopBar.vue'

const { toggleSearch } = useRecipeSearch()

onKeyStroke('k', (e) => {
  if (e.metaKey || e.ctrlKey) {
    e.preventDefault()
    toggleSearch()
  }
})
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset class="pb-20 md:pb-0">
      <MobileTopBar />
      <slot />
    </SidebarInset>
    <MobileBottomNav />
    <RecipeSearch />
  </SidebarProvider>
</template>
