/** Open state of the one recipe search dialog, mounted in the dashboard layout. */
export function useRecipeSearch() {
  const open = useState('recipe-search-open', () => false)

  function openSearch() {
    open.value = true
  }

  function toggleSearch() {
    open.value = !open.value
  }

  return { open, openSearch, toggleSearch }
}
