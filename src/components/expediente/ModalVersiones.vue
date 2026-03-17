<template>
  <div
    v-if="modelValue && documento"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-2xl rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
        <div>
          <h3 class="text-t-primary font-semibold">Historial de versiones</h3>
          <p class="text-t-muted text-xs mt-0.5">{{ documento.nombre }}</p>
        </div>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <!-- Lista de versiones -->
      <div class="p-5 space-y-3 max-h-96 overflow-y-auto">
        <div
          v-for="version in versiones"
          :key="version.numero"
          class="flex items-center justify-between p-4 rounded-xl transition-colors hover:bg-elevated"
          style="border: 1px solid var(--border)"
        >
          <div class="flex items-center gap-4">
            <!-- Número de versión -->
            <div class="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0"
              :style="version.esActual
                ? { backgroundColor: 'var(--accent)', color: 'white' }
                : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }"
            >
              v{{ version.numero }}
            </div>
            <div>
              <div class="flex items-center gap-2">
                <p class="text-t-primary text-sm font-medium">Versión {{ version.numero }}</p>
                <span v-if="version.esActual" class="text-xs px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent)">
                  Actual
                </span>
              </div>
              <p class="text-t-muted text-xs mt-0.5">{{ version.autor }} · {{ version.fecha }}</p>
              <p v-if="version.comentario" class="text-t-secondary text-xs mt-1 italic">{{ version.comentario }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <span class="text-t-muted text-xs">{{ version.tamanio }}</span>
            <button class="px-3 py-1.5 rounded-lg text-xs text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
              ⬇️ Descargar
            </button>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="px-5 py-4 flex justify-between items-center" style="border-top: 1px solid var(--border)">
        <button @click="$emit('subirVersion')" class="px-4 py-2 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
          ⬆️ Subir nueva versión
        </button>
        <button @click="$emit('update:modelValue', false)" class="px-4 py-2 rounded-lg text-sm text-white" style="background-color: var(--accent)">
          Cerrar
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ modelValue: Boolean, documento: Object })
defineEmits(['update:modelValue', 'subirVersion'])

const versiones = computed(() => {
  if (!props.documento) return []
  const total = props.documento.versiones ?? 1
  return Array.from({ length: total }, (_, i) => ({
    numero:     total - i,
    esActual:   i === 0,
    autor:      i === 0 ? props.documento.autor : 'Lic. González',
    fecha:      i === 0 ? props.documento.fecha : `${10 - i} Mar 2026`,
    tamanio:    `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
    comentario: i === 0 ? 'Versión actual' : i === 1 ? 'Correcciones menores' : 'Versión inicial',
  }))
})
</script>
