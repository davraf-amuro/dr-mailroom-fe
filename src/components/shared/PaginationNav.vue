<script setup lang="ts">
import { useId } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

import BaseButton from './BaseButton.vue'

const props = defineProps<{
  page: number
  pages: number
  /** Nome di ciò che si sfoglia, per il nome accessibile: "Pagine dei mittenti". */
  label: string
  busy?: boolean
}>()

const emit = defineEmits<{ change: [page: number] }>()

const inputId = useId()

/** Salto diretto (Invio o uscita dalla casella): fuori intervallo → estremo, non un intero → nessun cambio. */
function jump(event: Event): void {
  const input = event.target as HTMLInputElement
  const text = input.value.trim()
  const target = /^\d+$/.test(text)
    ? Math.min(Math.max(1, Number(text)), Math.max(1, props.pages))
    : props.page
  input.value = String(target)
  if (target !== props.page) emit('change', target)
}
</script>

<template>
  <nav :aria-label="label" class="flex flex-wrap items-center justify-between gap-3">
    <BaseButton variant="secondary" :disabled="page <= 1 || busy" @click="emit('change', page - 1)">
      <template #icon><ChevronLeft :size="20" :stroke-width="1.75" aria-hidden="true" /></template>
      Precedente
    </BaseButton>
    <p class="flex items-center gap-2 font-mono tabular text-sm">
      <!-- Il valore di una casella non viene annunciato al cambio pagina: lo fa questo testo -->
      <span class="visually-hidden" aria-live="polite">Pagina {{ page }} di {{ pages }}</span>
      <label :for="inputId">Pagina</label>
      <input
        :id="inputId"
        :value="page"
        type="text"
        inputmode="numeric"
        autocomplete="off"
        enterkeyhint="go"
        :size="Math.max(3, String(pages).length)"
        :readonly="busy"
        class="min-h-11 rounded-full border border-control-border bg-surface px-3 text-center"
        @change="jump"
      />
      <span>di {{ pages }}</span>
    </p>
    <BaseButton
      variant="secondary"
      :disabled="page >= pages || busy"
      @click="emit('change', page + 1)"
    >
      Successiva
      <ChevronRight :size="20" :stroke-width="1.75" aria-hidden="true" />
    </BaseButton>
  </nav>
</template>
