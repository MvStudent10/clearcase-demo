<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background-color: rgba(0,0,0,0.8)"
        @click.self="!persistent && $emit('update:modelValue', false)"
      >
        <div
          class="w-full rounded-2xl flex flex-col"
          :class="sizeClass"
          :style="{ maxHeight: '90vh', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }"
        >

          <!-- Header -->
          <div
            class="flex items-center justify-between px-5 py-4 flex-shrink-0 sticky top-0 rounded-t-2xl"
            style="border-bottom: 1px solid var(--border); background-color: var(--bg-surface)"
          >
            <div>
              <h3 class="text-t-primary font-semibold">{{ title }}</h3>
              <p v-if="subtitle" class="text-t-muted text-xs mt-0.5">{{ subtitle }}</p>
            </div>
            <button
              v-if="!persistent"
              @click="$emit('update:modelValue', false)"
              class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated transition-colors flex-shrink-0"
            >
              ✕
            </button>
          </div>

          <!-- Contenido con scroll -->
          <div class="flex-1 overflow-y-auto px-5 py-5">
            <slot />
          </div>

          <!-- Footer -->
          <div
            v-if="!hideFooter"
            class="flex items-center justify-between px-5 py-4 flex-shrink-0 sticky bottom-0 rounded-b-2xl"
            style="border-top: 1px solid var(--border); background-color: var(--bg-surface)"
          >
            <!-- Slot izquierdo (para notas como "campos obligatorios") -->
            <div class="text-t-muted text-xs">
              <slot name="footer-left">
                <span v-if="showRequired">Los campos con <span class="text-red-400">*</span> son obligatorios</span>
              </slot>
            </div>

            <!-- Acciones -->
            <div class="flex gap-3">
              <slot name="footer-actions">
                <button
                  @click="$emit('update:modelValue', false)"
                  class="px-4 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border"
                  :style="{ borderColor: 'var(--border)' }"
                >
                  {{ cancelLabel }}
                </button>
                <button
                  @click="$emit('confirm')"
                  class="px-5 py-2.5 rounded-lg text-sm text-white font-medium transition-colors"
                  :style="{ backgroundColor: confirmDanger ? '#dc2626' : 'var(--accent)' }"
                  :disabled="loading"
                >
                  <span v-if="loading">Guardando...</span>
                  <span v-else>{{ confirmLabel }}</span>
                </button>
              </slot>
            </div>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue:   { type: Boolean, default: false },
  title:        { type: String,  required: true },
  subtitle:     { type: String,  default: null },
  size:         { type: String,  default: 'md' },   // sm | md | lg | xl
  cancelLabel:  { type: String,  default: 'Cancelar' },
  confirmLabel: { type: String,  default: 'Guardar' },
  confirmDanger:{ type: Boolean, default: false },
  persistent:   { type: Boolean, default: false },  // no cierra al click fuera
  hideFooter:   { type: Boolean, default: false },
  showRequired: { type: Boolean, default: false },
  loading:      { type: Boolean, default: false },
})

defineEmits(['update:modelValue', 'confirm'])

const sizeClass = computed(() => ({
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}[props.size] ?? 'max-w-lg'))
</script>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.2s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
}
</style>
