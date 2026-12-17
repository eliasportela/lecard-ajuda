<template>
  <div class="content-space-title">
    <p class="admin-page__kicker">Central de Ajuda</p>
    <h1>
      <button v-if="selectedSpace" type="button" class="content-space-title__trigger" aria-haspopup="dialog" @click="picker?.showModal()">
        {{ selectedSpace.name }} <ChevronDown aria-hidden="true" />
      </button>
      <template v-else>{{ title }}</template>
    </h1>
    <dialog v-if="spaces.length" ref="picker" class="content-space-picker" :aria-labelledby="headingId" @click.self="picker?.close()">
      <div class="content-space-picker__body">
        <header class="content-space-picker__header">
          <h2 :id="headingId">Selecionar espaço</h2>
          <button type="button" aria-label="Fechar" @click="picker?.close()"><X aria-hidden="true" /></button>
        </header>
        <ul>
          <li v-for="space in spaces" :key="space.slug">
            <button type="button" :aria-current="slug === space.slug ? 'true' : undefined" @click="selectSpace(space.slug)">
              {{ space.name }}
              <Check v-if="slug === space.slug" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { Check, ChevronDown, X } from '@lucide/vue'

const props = withDefaults(defineProps<{ spaces?: { name: string; slug: string }[]; title?: string }>(), {
  spaces: () => [],
  title: 'Conteúdo'
})
const slug = defineModel<string>()
const picker = ref<HTMLDialogElement | null>(null)
const headingId = useId()
const selectedSpace = computed(() => props.spaces.find(space => space.slug === slug.value))

function selectSpace(value: string) {
  if (value !== slug.value) slug.value = value
  picker.value?.close()
}
</script>

<style scoped>
.content-space-title { min-width: 0; }
.content-space-title h1 { font-size: 18px; }
.content-space-title__trigger { display: inline-flex; gap: 6px; align-items: center; padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; cursor: pointer; font: inherit; letter-spacing: inherit; text-align: left; }
.content-space-title__trigger:hover { color: var(--brand); }
.content-space-title__trigger svg, .content-space-picker svg { width: 18px; height: 18px; flex: none; }
.content-space-title__trigger:focus-visible, .content-space-picker button:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }

.content-space-picker { width: min(360px, calc(100% - 32px)); max-height: min(480px, calc(100% - 32px)); padding: 0; border: 1px solid #e3e9f0; border-radius: 14px; background: #fff; color: #263448; box-shadow: 0 14px 40px #26344833; }
.content-space-picker::backdrop { background: #18223655; }
.content-space-picker__body { padding: 16px; }
.content-space-picker__header { display: flex; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.content-space-picker__header h2 { margin: 0; font-size: 16px; }
.content-space-picker button { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 8px; border: 0; border-radius: 8px; background: transparent; color: inherit; cursor: pointer; font: inherit; text-align: left; }
.content-space-picker button:hover { background: #f0f3f7; }
.content-space-picker ul { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.content-space-picker li button { width: 100%; padding: 10px 12px; overflow-wrap: anywhere; font-size: 14px; }
.content-space-picker button[aria-current="true"] { background: #fff0f7; color: #5f0a35; font-weight: 650; }
</style>
