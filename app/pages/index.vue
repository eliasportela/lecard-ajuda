<template>
  <div class="home-page">
    <div class="home-mobile-nav">
      <PublicSidebar :spaces="space ? [space] : []" :current-space="space?.slug" :open="menuOpen" @close="menuOpen = false" />
    </div>
    <article class="article article--home">
      <div class="hero">
        <div class="hero__content">
          <div class="hero__message">
            <span class="eyebrow">Bem-vindo à</span>
            <h1 v-if="space">{{ space.name }}</h1>
            <h1 v-else>Central de <em>Ajuda</em></h1>
            <p v-if="space?.description?.trim()">{{ space.description }}</p>
          </div>
          <form v-if="space" class="hero-search" @submit.prevent="submitSearch">
            <Search class="public-icon" />
            <input v-model="query" type="search" placeholder="Descreva sua dúvida..." aria-label="Pesquisar artigos">
            <button type="submit">Buscar</button>
          </form>
        </div>
      </div>
      <section v-if="categories.length" class="home-categories" aria-labelledby="home-categories-title">
        <div class="home-section-title">
          <h2 id="home-categories-title">Explore por categoria</h2>
        </div>
        <div class="home-category-grid">
          <NuxtLink
            v-for="category in categories"
            :key="category.id"
            class="home-category"
            :to="category.articles.length === 1 ? `/${space?.slug}/${category.articles[0]?.slug}` : `/${space?.slug}/categoria/${category.slug}`"
            :title="category.title"
          >
            <span class="home-category__icon"><CategoryIcon :name="category.icon" /></span>
            <strong>{{ category.title }}</strong>
            <small>{{ category.articles.length }} {{ category.articles.length === 1 ? 'artigo' : 'artigos' }}</small>
          </NuxtLink>
        </div>
      </section>
      <div v-else class="empty-public"><p>Nenhuma categoria publicada.</p></div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@lucide/vue'
definePageMeta({ path: '/:space?', key: route => route.path })

const route = useRoute()
const { data, error } = await useFetch('/api/public/navigation')
if (error.value) throw createError(error.value)
const space = computed(() => route.params.space
  ? data.value?.navigation.find(item => item.slug === route.params.space)
  : data.value?.navigation[0])

if (route.params.space && !space.value) {
  throw createError({ statusCode: 404, message: 'Espaço não encontrado' })
}
if (!route.params.space && space.value) {
  await navigateTo({ path: `/${space.value.slug}`, query: route.query, hash: route.hash }, { redirectCode: 302, replace: true })
}

const query = ref('')
const menuOpen = ref(false)
const categories = computed(() => space.value?.sections ?? [])
function submitSearch() {
  const q = query.value.trim()
  if (q && space.value) navigateTo({ path: '/busca', query: { q, space: space.value.slug } })
}
function openMenu() { menuOpen.value = true }
onMounted(() => window.addEventListener('public-menu-open', openMenu))
onBeforeUnmount(() => window.removeEventListener('public-menu-open', openMenu))
useSeoMeta({ description: 'Base de conhecimento LeCard' })
</script>
