<template>
  <div class="shell">
    <header class="topbar">
      <NuxtLink class="brand" to="/">
        <img src="~/assets/img/logo-lecard-horizontal.png" alt="LeCard">
        <span class="brand__slash">/</span><span>Central de Ajuda</span>
      </NuxtLink>
      <label v-if="!isHome && activeSpace" class="global-search">
        <Search class="public-icon" />
        <input ref="searchInput" type="search" placeholder="Pergunte ou busque uma resposta..." :aria-label="`Buscar em ${activeSpace.name}`" @keyup.enter="search">
        <kbd>⌘ K</kbd>
      </label>
      <div class="topbar-actions">
        <nav class="topbar-links" aria-label="Links da LeCard">
          <a href="https://portal.lecard.app" target="_blank" rel="noopener noreferrer">Portal</a>
          <a href="https://api.whatsapp.com/send/?phone=5516994533763&amp;text=Iniciar+atendimento&amp;type=phone_number&amp;app_absent=0" target="_blank" rel="noopener noreferrer">Suporte</a>
        </nav>
        <div class="social-links" aria-label="Redes sociais da LeCard">
          <a href="https://www.instagram.com/lecard.app" target="_blank" rel="noopener noreferrer" aria-label="Instagram da LeCard" title="Instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" class="social-icon-dot" /></svg>
          </a>
          <a href="https://www.youtube.com/@sistemalecard" target="_blank" rel="noopener noreferrer" aria-label="YouTube da LeCard" title="YouTube">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 6.5a2.8 2.8 0 0 0-2-2C17.7 4 12 4 12 4s-5.7 0-7.4.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .6 5.5 2.8 2.8 0 0 0 2 2C6.3 20 12 20 12 20s5.7 0 7.4-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.6-5.5Z" /><path d="m10 9 5 3-5 3Z" class="social-icon-play" /></svg>
          </a>
        </div>
      </div>
      <button class="mobile-menu" type="button" aria-label="Abrir menu" @click="openMenu"><Menu class="public-icon" /></button>
    </header>
    <nav v-if="spaces.length" class="space-nav" aria-label="Espaços da Central de Ajuda">
      <NuxtLink
        v-for="space in spaces"
        :key="space.id"
        :to="spaceLink(space)"
        :class="{ 'is-active': space.slug === activeSpace?.slug }"
        :aria-current="space.slug === activeSpace?.slug ? (isHome && route.params.space ? 'page' : 'location') : undefined"
      >
        {{ space.name }}
      </NuxtLink>
    </nav>
    <main :class="{ 'public-home-background': isHome }"><slot /></main>
  </div>
</template>

<script setup lang="ts">
import { Menu, Search } from '@lucide/vue'
const route = useRoute()
const searchInput = ref<HTMLInputElement>()
const { data } = await useFetch('/api/public/navigation')
const spaces = computed(() => data.value?.navigation ?? [])
const isHome = computed(() => route.name === 'index')
const isArticleOrCategory = computed(() => Boolean(route.params.article || route.params.category))
const activeSpace = computed(() => {
  const slug = route.params.space || (route.path === '/busca' ? route.query.space : undefined)
  return slug ? spaces.value.find(space => space.slug === slug) : spaces.value[0]
})

function spaceLink(space: { slug: string; sections: { slug: string }[] }) {
  const firstCategory = space.sections[0]
  return isArticleOrCategory.value && firstCategory
    ? `/${space.slug}/categoria/${firstCategory.slug}`
    : `/${space.slug}`
}

function search(event: KeyboardEvent) {
  const q = (event.target as HTMLInputElement).value.trim()
  if (q && activeSpace.value) navigateTo({ path: '/busca', query: { q, space: activeSpace.value.slug } })
}

watch(() => activeSpace.value?.slug, () => {
  if (searchInput.value) searchInput.value.value = ''
})

function openMenu() {
  window.dispatchEvent(new CustomEvent('public-menu-open'))
}

function shortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchInput.value?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', shortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
</script>

<style scoped>
.shell:has(> .space-nav) {
  --space-nav-height: 46px;
  grid-template-rows: var(--topbar-height) var(--space-nav-height) 1fr;
}

.shell:has(> .space-nav) > .topbar {
  border-bottom: 0;
}

.space-nav {
  position: sticky;
  top: var(--topbar-height);
  z-index: 19;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  padding-inline: var(--public-gutter);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: #fff;
}

.space-nav a {
  display: flex;
  align-items: center;
  flex: none;
  padding: 4px 10px;
  border-radius: 8px;
  color: #4f4a51;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.25;
}

.space-nav a:hover,
.space-nav a.is-active {
  background: #f1f1f3;
  color: #171717;
}

</style>
