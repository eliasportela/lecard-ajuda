<template>
  <Teleport to="body">
    <dialog ref="dialog" class="confirm-dialog__panel article-order-dialog" :aria-labelledby="titleId" @cancel.prevent="close">
      <h2 :id="titleId">Ordenar artigos</h2>
      <p>{{ category.title }}</p>
      <p v-if="loading" role="status">Carregando artigos…</p>
      <template v-else-if="items.length">
        <p v-if="items.length > 1" class="article-order-dialog__hint">Arraste os artigos ou use as setas do teclado na alça de cada artigo.</p>
        <ol class="article-order-dialog__list">
          <li
            v-for="(article, index) in items"
            :key="article.id"
            :class="{ 'is-drop-target': dropTargetId === article.id }"
            @dragover="allowDrop($event, article.id)"
            @drop.prevent="dropArticle(index)"
          >
            <button
              class="drag-handle"
              type="button"
              :draggable="canReorder"
              :disabled="!canReorder"
              :aria-label="`Mover ${article.title}. Posição ${index + 1} de ${items.length}.`"
              @dragstart="startDrag($event, article.id)"
              @dragend="endDrag"
              @keydown.up.prevent="moveWithKeyboard($event, index, index - 1)"
              @keydown.down.prevent="moveWithKeyboard($event, index, index + 1)"
            ><GripVertical /></button>
            <span class="article-order-dialog__article-title">{{ article.title }}</span>
            <small>{{ statusLabels[article.status] }}</small>
          </li>
        </ol>
      </template>
      <p v-else-if="!error">Esta categoria ainda não tem artigos.</p>
      <p v-if="error" class="confirm-dialog__error" role="alert">{{ error }}</p>
      <div class="confirm-dialog__actions">
        <button type="button" class="btn btn--secondary" autofocus :disabled="saving" @click="close">Cancelar</button>
        <button v-if="needsReload" type="button" class="btn" @click="loadArticles">Recarregar artigos</button>
        <button v-else type="button" class="btn" :disabled="!canReorder || !changed" @click="saveOrder">
          {{ saving ? 'Salvando…' : 'Salvar ordem' }}
        </button>
      </div>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { GripVertical } from '@lucide/vue'

const props = defineProps<{ category: { id: number; title: string } }>()
const emit = defineEmits<{ close: [] }>()
const statusLabels = { DRAFT: 'Rascunho', PUBLISHED: 'Publicado', ARCHIVED: 'Arquivado' }
type Article = { id: number; title: string; status: keyof typeof statusLabels }

const { showToast } = useAppToast()
const dialog = ref<HTMLDialogElement>()
const titleId = useId()
const endpoint = `/api/sections/${props.category.id}/article-order`
const items = ref<Article[]>([])
const originalIds = ref<number[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const needsReload = ref(false)
const draggedId = ref<number | null>(null)
const dropTargetId = ref<number | null>(null)
const canReorder = computed(() => !loading.value && !saving.value && !needsReload.value && items.value.length > 1)
const changed = computed(() => items.value.some((article, index) => article.id !== originalIds.value[index]))

onMounted(() => {
  dialog.value?.showModal()
  void loadArticles()
})

function close() {
  if (saving.value) return
  dialog.value?.close()
  emit('close')
}

async function loadArticles() {
  loading.value = true
  error.value = ''
  needsReload.value = false
  try {
    items.value = await $fetch<Article[]>(endpoint)
    originalIds.value = items.value.map(article => article.id)
  } catch {
    needsReload.value = true
    error.value = 'Não foi possível carregar os artigos.'
  } finally {
    loading.value = false
  }
}

function startDrag(event: DragEvent, id: number) {
  if (!canReorder.value || !event.dataTransfer) {
    event.preventDefault()
    return
  }
  draggedId.value = id
  event.dataTransfer.setData('text/plain', String(id))
  event.dataTransfer.effectAllowed = 'move'
}

function allowDrop(event: DragEvent, id: number) {
  if (draggedId.value === null) return
  event.preventDefault()
  dropTargetId.value = id === draggedId.value ? null : id
}

function dropArticle(index: number) {
  moveArticle(items.value.findIndex(article => article.id === draggedId.value), index)
  endDrag()
}

function endDrag() {
  draggedId.value = null
  dropTargetId.value = null
}

async function moveWithKeyboard(event: KeyboardEvent, from: number, to: number) {
  const handle = event.currentTarget as HTMLButtonElement
  moveArticle(from, to)
  await nextTick()
  handle.focus()
}

function moveArticle(from: number, to: number) {
  if (!canReorder.value || from < 0 || from === to || to < 0 || to >= items.value.length) return
  const [article] = items.value.splice(from, 1)
  items.value.splice(to, 0, article!)
}

async function saveOrder() {
  if (!canReorder.value || !changed.value) return
  saving.value = true
  error.value = ''
  try {
    await $fetch(endpoint, { method: 'PUT', body: { ids: items.value.map(article => article.id) } })
  } catch (cause) {
    needsReload.value = (cause as { statusCode?: number })?.statusCode === 409
    error.value = needsReload.value
      ? 'Os artigos da categoria mudaram. Recarregue a lista para ordenar novamente.'
      : 'Não foi possível salvar a ordem dos artigos. Tente novamente.'
    return
  } finally {
    saving.value = false
  }
  showToast('Ordem dos artigos salva.')
  close()
}
</script>

<style scoped>
.article-order-dialog {
  width: min(560px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  text-align: left;
}

.article-order-dialog::backdrop {
  background: rgba(15, 23, 42, .48);
}

.article-order-dialog__list {
  display: grid;
  gap: 6px;
  max-height: min(44dvh, 400px);
  margin: 16px 0 0;
  padding: 4px;
  overflow-y: auto;
  list-style: none;
}

.article-order-dialog__list li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 6px 10px 6px 6px;
  border: 1px solid #e3e8ef;
  border-radius: 8px;
}

.article-order-dialog__list li.is-drop-target {
  border-color: var(--brand);
  background: #fff4f9;
}

.article-order-dialog__article-title {
  overflow-wrap: anywhere;
  color: #263448;
}

.article-order-dialog__list small {
  color: #536176;
}

.article-order-dialog .confirm-dialog__actions {
  flex-wrap: wrap;
  justify-content: flex-end;
}
</style>
