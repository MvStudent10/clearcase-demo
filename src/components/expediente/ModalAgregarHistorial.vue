<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-lg rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">Agregar actualización al historial</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Descripción <span class="text-red-400">*</span></label>
          <textarea
            v-model="form.descripcion"
            placeholder="Describe el avance o novedad del caso..."
            rows="4"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none resize-none"
            :style="{ border: '1px solid var(--border)' }"
          ></textarea>
        </div>

        <!-- Visibilidad -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Visibilidad</label>
          <div class="grid grid-cols-2 gap-3">
            <button
              @click="form.visible = true"
              class="py-3 px-4 rounded-xl text-sm transition-all border-2 text-left"
              :style="form.visible
                ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                : { borderColor: 'var(--border)', color: 'var(--text-secondary)' }"
            >
              <p class="font-medium">👁️ Visible al cliente</p>
              <p class="text-xs mt-0.5 opacity-70">El cliente lo ve en LegalHub</p>
            </button>
            <button
              @click="form.visible = false"
              class="py-3 px-4 rounded-xl text-sm transition-all border-2 text-left"
              :style="!form.visible
                ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
                : { borderColor: 'var(--border)', color: 'var(--text-secondary)' }"
            >
              <p class="font-medium">🔒 Solo interno</p>
              <p class="text-xs mt-0.5 opacity-70">Solo el despacho lo ve</p>
            </button>
          </div>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4" style="border-top: 1px solid var(--border)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
          Cancelar
        </button>
        <button @click="guardar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
          Agregar al historial
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ modelValue: Boolean })
const emit  = defineEmits(['update:modelValue', 'agregado'])

const form  = ref({ descripcion: '', visible: true })
const error = ref('')

function guardar() {
  error.value = ''
  if (!form.value.descripcion.trim()) {
    error.value = 'Escribe una descripción del avance.'
    return
  }
  emit('agregado', {
    id:              Date.now(),
    fecha:           new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
    usuario:         'Lic. Rodríguez',
    descripcion:     form.value.descripcion,
    visibleCliente:  form.value.visible,
  })
  emit('update:modelValue', false)
  form.value = { descripcion: '', visible: true }
}
</script>
