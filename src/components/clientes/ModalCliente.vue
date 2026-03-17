<template>
  <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color: rgba(0,0,0,0.8)" @click.self="$emit('update:modelValue', false)">
    <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4 sticky top-0" style="border-bottom: 1px solid var(--border); background-color: var(--bg-surface)">
        <h3 class="text-t-primary font-semibold">{{ form.id ? 'Editar cliente' : 'Nuevo cliente' }}</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">

        <!-- Nombre -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Nombre(s) <span class="text-red-400">*</span></label>
          <input v-model="form.nombre" placeholder="Carlos" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
        </div>

        <!-- Apellidos normalizados -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Apellido paterno <span class="text-red-400">*</span></label>
            <input v-model="form.apellido_paterno" placeholder="Rodríguez" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Apellido materno</label>
            <input v-model="form.apellido_materno" placeholder="López" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>
        </div>

        <!-- Contacto -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Teléfono</label>
            <input v-model="form.telefono" placeholder="993 123 4567" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">RFC</label>
            <input v-model="form.rfc" placeholder="HEPM750630HTC" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none font-mono" :style="{ border: '1px solid var(--border)' }" />
          </div>
        </div>

        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Correo electrónico</label>
          <input v-model="form.email" type="email" placeholder="cliente@correo.com" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
        </div>

        <!-- Domicilio normalizado -->
        <div>
          <p class="text-t-secondary text-sm font-medium mb-3">Domicilio</p>
          <div class="space-y-3">
            <div class="grid grid-cols-3 gap-3">
              <div class="col-span-2">
                <label class="text-t-muted text-xs block mb-1">Calle</label>
                <input v-model="form.calle" placeholder="Av. Paseo Tabasco" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
              <div>
                <label class="text-t-muted text-xs block mb-1">Núm. exterior</label>
                <input v-model="form.num_exterior" placeholder="1504" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-t-muted text-xs block mb-1">Núm. interior</label>
                <input v-model="form.num_interior" placeholder="Depto. 3B" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
              <div>
                <label class="text-t-muted text-xs block mb-1">Colonia</label>
                <input v-model="form.colonia" placeholder="Col. Atasta" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
            </div>
            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="text-t-muted text-xs block mb-1">Municipio</label>
                <input v-model="form.municipio" placeholder="Villahermosa" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
              <div>
                <label class="text-t-muted text-xs block mb-1">Estado</label>
                <input v-model="form.estado_republica" placeholder="Tabasco" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
              </div>
              <div>
                <label class="text-t-muted text-xs block mb-1">C.P.</label>
                <input v-model="form.codigo_postal" placeholder="86000" maxlength="5" class="w-full bg-input rounded-lg px-3 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none font-mono" :style="{ border: '1px solid var(--border)' }" />
              </div>
            </div>
          </div>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4 sticky bottom-0" style="border-top: 1px solid var(--border); background-color: var(--bg-surface)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" :style="{ borderColor: 'var(--border)' }">Cancelar</button>
        <button @click="guardar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
          {{ form.id ? 'Guardar cambios' : 'Crear cliente' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({ modelValue: Boolean, cliente: Object })
const emit  = defineEmits(['update:modelValue', 'guardado'])

const form  = ref({
  id: null, nombre: '', apellido_paterno: '', apellido_materno: '',
  telefono: '', rfc: '', email: '',
  calle: '', num_exterior: '', num_interior: '', colonia: '',
  municipio: '', estado_republica: '', codigo_postal: '',
})
const error = ref('')

watch(() => props.cliente, (c) => {
  error.value = ''
  form.value = c ? { ...c } : {
    id: null, nombre: '', apellido_paterno: '', apellido_materno: '',
    telefono: '', rfc: '', email: '',
    calle: '', num_exterior: '', num_interior: '', colonia: '',
    municipio: '', estado_republica: '', codigo_postal: '',
  }
}, { immediate: true })

function guardar() {
  error.value = ''
  if (!form.value.nombre.trim())           { error.value = 'El nombre es obligatorio.'; return }
  if (!form.value.apellido_paterno.trim()) { error.value = 'El apellido paterno es obligatorio.'; return }
  emit('guardado', { ...form.value })
  emit('update:modelValue', false)
}
</script>