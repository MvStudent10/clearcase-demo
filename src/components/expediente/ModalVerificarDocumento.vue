<template>
  <div
    v-if="modelValue && documento"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-md rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">Verificar documento</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <!-- Info documento -->
        <div class="p-3 rounded-lg flex items-center gap-3" style="background-color: var(--bg-elevated)">
          <span class="text-2xl">{{ tipoIcono(documento.tipo) }}</span>
          <div>
            <p class="text-t-primary text-sm font-medium">{{ documento.nombre }}</p>
            <p class="text-t-muted text-xs">{{ documento.autor }} · {{ documento.fecha }}</p>
          </div>
        </div>

        <!-- Acción -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Acción</label>
          <div class="grid grid-cols-2 gap-3">
            <button
              @click="accion = 'verificar'"
              class="py-3 rounded-xl text-sm font-medium transition-all border-2"
              :style="accion === 'verificar'
                ? { borderColor: '#16a34a', backgroundColor: '#16a34a22', color: '#16a34a' }
                : { borderColor: 'var(--border)', color: 'var(--text-secondary)' }"
            >
              ✅ Verificar
            </button>
            <button
              @click="accion = 'rechazar'"
              class="py-3 rounded-xl text-sm font-medium transition-all border-2"
              :style="accion === 'rechazar'
                ? { borderColor: '#dc2626', backgroundColor: '#dc262622', color: '#dc2626' }
                : { borderColor: 'var(--border)', color: 'var(--text-secondary)' }"
            >
              ❌ Rechazar
            </button>
          </div>
        </div>

        <!-- Motivo (solo al rechazar) -->
        <div v-if="accion === 'rechazar'">
          <label class="text-t-secondary text-sm font-medium block mb-2">Motivo del rechazo <span class="text-red-400">*</span></label>
          <textarea
            v-model="motivo"
            placeholder="Describe el motivo del rechazo para que el usuario pueda corregirlo..."
            rows="3"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none resize-none"
            :style="{ border: '1px solid var(--border)' }"
          ></textarea>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4" style="border-top: 1px solid var(--border)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
          Cancelar
        </button>
        <button
          @click="confirmar"
          class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium transition-colors"
          :style="{ backgroundColor: accion === 'rechazar' ? '#dc2626' : '#16a34a' }"
        >
          {{ accion === 'rechazar' ? 'Rechazar' : 'Verificar' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ modelValue: Boolean, documento: Object })
const emit  = defineEmits(['update:modelValue', 'confirmado'])

const accion = ref('verificar')
const motivo = ref('')
const error  = ref('')

function tipoIcono(tipo) {
  const map = { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊' }
  return map[tipo] ?? '📎'
}

function confirmar() {
  error.value = ''
  if (accion.value === 'rechazar' && !motivo.value.trim()) {
    error.value = 'Ingresa el motivo del rechazo.'
    return
  }
  emit('confirmado', { accion: accion.value, motivo: motivo.value })
  emit('update:modelValue', false)
  accion.value = 'verificar'
  motivo.value = ''
}
</script>
