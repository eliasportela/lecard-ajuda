type ContentSpace = { id: number; name: string; slug: string }

export function useAdminContentSpace(spaces: () => ContentSpace[] | undefined) {
  const route = useRoute()
  const selectedSpace = computed(() => {
    const available = spaces() || []
    return available.find(space => space.slug === route.query.espaco) ?? available[0]
  })
  const spaceSlug = computed({
    get: () => selectedSpace.value?.slug ?? '',
    set: slug => { void navigateTo({ path: route.path, query: { ...route.query, espaco: slug } }) }
  })

  function spaceLink(path: string, slug = spaceSlug.value) {
    return { path, query: slug ? { espaco: slug } : {} }
  }

  return { selectedSpace, spaceSlug, spaceLink }
}
