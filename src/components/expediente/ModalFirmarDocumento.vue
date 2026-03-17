<template>
  <div
    v-if="modelValue && documento"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-md rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">Firma digital</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <!-- Info -->
        <div class="p-3 rounded-lg" style="background-color: var(--bg-elevated)">
          <p class="text-t-muted text-xs mb-1">Firmando documento</p>
          <p class="text-t-primary text-sm font-medium">{{ documento.nombre }}</p>
          <p class="text-t-muted text-xs mt-1">La firma incluirá timestamp RFC 3161 certificado</p>
        </div>

        <!-- Advertencia -->
        <div class="p-3 rounded-lg" style="background-color: var(--alert-bg); border: 1px solid var(--alert-border)">
          <p class="text-sm font-medium mb-1" style="color: var(--alert-text)">⚠️ Acción irreversible</p>
          <p class="text-xs" style="color: var(--alert-sub)">Una firma digital no puede deshacerse. Asegúrate de que el documento es la versión final.</p>
        </div>

        <!-- Contraseña -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Confirma tu contraseña <span class="text-red-400">*</span></label>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••••••"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none"
            :style="{ border: '1px solid var(--border)' }"
          />
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4" style="border-top: 1px solid var(--border)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
          Cancelar
        </button>
        <button @click="firmar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
          ✍️ Firmar documento
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({ modelValue: Boolean, documento: Object })
const emit  = defineEmits(['update:modelValue', 'firmado'])

const password = ref('')
const error    = ref('')

function firmar() {
  error.value = ''
  if (!password.value) {
    error.value = 'Ingresa tu contraseña para confirmar la firma.'
    return
  }
  emit('firmado', props.documento)
  emit('update:modelValue', false)
  password.value = ''
}
</script>
