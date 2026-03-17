<template>
  <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color:rgba(0,0,0,0.8)" @click.self="$emit('update:modelValue', false)">
    <div class="w-full max-w-lg rounded-2xl" style="background-color:var(--bg-surface);border:1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom:1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">{{ form.id ? 'Editar evento' : 'Nuevo evento' }}</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Título <span class="text-red-400">*</span></label>
          <input v-model="form.titulo" placeholder="Ej. Audiencia preliminar — EXP-2026-0023" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{border:'1px solid var(--border)'}" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Tipo <span class="text-red-400">*</span></label>
            <select v-model="form.tipo" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}">
              <option value="">Seleccionar...</option>
              <option>Cita</option><option>Audiencia</option>
              <option>Junta interna</option><option>Fecha límite</option><option>Vencimiento</option>
            </select>
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Urgencia <span class="text-red-400">*</span></label>
            <select v-model="form.urgencia" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}">
              <option value="normal">Normal</option>
              <option value="importante">Importante</option>
              <option value="urgente">Urgente</option>
              <option value="critico">Crítico</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Fecha <span class="text-red-400">*</span></label>
            <input v-model="form.fecha" type="date" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}" />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Hora</label>
            <input v-model="form.hora" type="time" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Expediente</label>
            <SearchSelect
              v-model="form.expediente"
              :opciones="expedientes"
              placeholder="Buscar expediente"
              placeholder-vacio="Sin expediente"
            />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Abogado</label>
            <SearchSelect
              v-model="form.abogado"
              :opciones="abogados"
              placeholder="Seleccionar abogado"
              :nullable="false"
            />
          </div>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4" style="border-top:1px solid var(--border)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated border" :style="{borderColor:'var(--border)'}">Cancelar</button>
        <button @click="guardar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color:var(--accent)">
          {{ form.id ? 'Guardar cambios' : 'Crear evento' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import SearchSelect from '../SearchSelect.vue'

const props = defineProps({ modelValue: Boolean, evento: Object, fechaInicial: String })
const emit  = defineEmits(['update:modelValue', 'guardado'])

// Mock data — en Etapa 4 se obtienen de la API
const expedientes = [
  'EXP-2026-0047', 'EXP-2026-0041', 'EXP-2026-0038',
  'EXP-2026-0031', 'EXP-2026-0023', 'EXP-2026-0018',
  'EXP-2026-0012', 'EXP-2026-0009', 'EXP-2026-0005', 'EXP-2026-0003',
]
const abogados = ['Lic. Rodríguez', 'Lic. González', 'Lic. Méndez']

const form  = ref({ id: null, titulo: '', tipo: '', urgencia: 'normal', fecha: '', hora: '09:00', expediente: null, abogado: 'Lic. Rodríguez' })
const error = ref('')

watch([() => props.evento, () => props.fechaInicial, () => props.modelValue], () => {
  error.value = ''
  if (props.evento) {
    form.value = { ...props.evento }
  } else {
    form.value = { id: null, titulo: '', tipo: '', urgencia: 'normal', fecha: props.fechaInicial ?? new Date().toISOString().split('T')[0], hora: '09:00', expediente: null, abogado: 'Lic. Rodríguez' }
  }
})

function guardar() {
  error.value = ''
  if (!form.value.titulo.trim()) { error.value = 'El título es obligatorio.'; return }
  if (!form.value.tipo)          { error.value = 'Selecciona el tipo de evento.'; return }
  if (!form.value.fecha)         { error.value = 'La fecha es obligatoria.'; return }
  emit('guardado', { ...form.value })
  emit('update:modelValue', false)
}
</script>
