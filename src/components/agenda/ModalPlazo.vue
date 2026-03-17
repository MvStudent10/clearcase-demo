<template>
  <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color:rgba(0,0,0,0.8)" @click.self="$emit('update:modelValue', false)">
    <div class="w-full max-w-lg rounded-2xl" style="background-color:var(--bg-surface);border:1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom:1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">{{ form.id ? 'Editar plazo' : 'Nuevo plazo procesal' }}</h3>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-4">

        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Tipo de plazo <span class="text-red-400">*</span></label>
          <select v-model="form.tipo" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}">
            <option value="">Seleccionar...</option>
            <option>Apelación</option>
            <option>Contestación de demanda</option>
            <option>Recurso de revisión</option>
            <option>Ofrecimiento de pruebas</option>
            <option>Amparo directo</option>
            <option>Amparo indirecto</option>
            <option>Otro</option>
          </select>
        </div>

        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Descripción</label>
          <input v-model="form.descripcion" placeholder="Detalle adicional del plazo..." class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{border:'1px solid var(--border)'}" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Expediente <span class="text-red-400">*</span></label>
            <SearchSelect
              v-model="form.expediente"
              :opciones="expedientes"
              placeholder="Buscar expediente"
              :nullable="false"
            />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Responsable</label>
            <SearchSelect
              v-model="form.responsable"
              :opciones="abogados"
              placeholder="Seleccionar abogado"
              :nullable="false"
            />
          </div>
        </div>

        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1">Fecha de notificación <span class="text-red-400">*</span></label>
          <input v-model="form.fechaNotificacion" type="date" @change="calcularFechaLimite" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}" />
          <p class="text-t-muted text-xs mt-1">Día en que el juzgado notificó — aquí empieza el conteo</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Días del plazo <span class="text-red-400">*</span></label>
            <input v-model.number="form.dias" type="number" min="1" max="365" placeholder="Ej. 15" @change="calcularFechaLimite" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{border:'1px solid var(--border)'}" />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Tipo de conteo <span class="text-red-400">*</span></label>
            <select v-model="form.tipoConteo" @change="calcularFechaLimite" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{border:'1px solid var(--border)'}">
              <option value="habiles">Días hábiles</option>
              <option value="naturales">Días naturales</option>
            </select>
          </div>
        </div>

        <!-- Fecha límite calculada -->
        <div v-if="form.fechaLimite" class="p-4 rounded-xl" style="background-color:var(--accent-soft);border:1px solid var(--accent)">
          <p class="text-xs font-medium mb-1" style="color:var(--accent)">📅 Fecha límite calculada automáticamente</p>
          <p class="text-t-primary font-bold text-lg">{{ formatFecha(form.fechaLimite) }}</p>
          <p class="text-t-muted text-xs mt-1">{{ form.dias }} días {{ form.tipoConteo === 'habiles' ? 'hábiles' : 'naturales' }} desde el {{ formatFecha(form.fechaNotificacion) }}</p>
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      </div>

      <div class="flex gap-3 px-5 py-4" style="border-top:1px solid var(--border)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated border" :style="{borderColor:'var(--border)'}">Cancelar</button>
        <button @click="guardar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color:var(--accent)">
          {{ form.id ? 'Guardar cambios' : 'Crear plazo' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import SearchSelect from '../SearchSelect.vue'

const props = defineProps({ modelValue: Boolean, plazo: Object })
const emit  = defineEmits(['update:modelValue', 'guardado'])

const expedientes = [
  'EXP-2026-0047', 'EXP-2026-0041', 'EXP-2026-0038',
  'EXP-2026-0031', 'EXP-2026-0023', 'EXP-2026-0018',
  'EXP-2026-0012', 'EXP-2026-0009', 'EXP-2026-0005', 'EXP-2026-0003',
]
const abogados = ['Lic. Rodríguez', 'Lic. González', 'Lic. Méndez']

const form  = ref({ id: null, tipo: '', descripcion: '', expediente: '', responsable: 'Lic. Rodríguez', fechaNotificacion: '', dias: null, tipoConteo: 'habiles', fechaLimite: '' })
const error = ref('')

watch([() => props.plazo, () => props.modelValue], () => {
  error.value = ''
  form.value = props.plazo
    ? { ...props.plazo }
    : { id: null, tipo: '', descripcion: '', expediente: '', responsable: 'Lic. Rodríguez', fechaNotificacion: new Date().toISOString().split('T')[0], dias: null, tipoConteo: 'habiles', fechaLimite: '' }
})

function calcularFechaLimite() {
  if (!form.value.fechaNotificacion || !form.value.dias || form.value.dias < 1) { form.value.fechaLimite = ''; return }
  const inicio = new Date(form.value.fechaNotificacion + 'T12:00:00')
  let fecha = new Date(inicio)
  if (form.value.tipoConteo === 'naturales') {
    fecha.setDate(fecha.getDate() + Number(form.value.dias))
  } else {
    // Días hábiles — excluye sábado (6) y domingo (0)
    let contados = 0
    while (contados < form.value.dias) {
      fecha.setDate(fecha.getDate() + 1)
      const dia = fecha.getDay()
      if (dia !== 0 && dia !== 6) contados++
    }
  }
  form.value.fechaLimite = fecha.toISOString().split('T')[0]
}

function formatFecha(f) {
  if (!f) return ''
  return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
}

function guardar() {
  error.value = ''
  if (!form.value.tipo)               { error.value = 'Selecciona el tipo de plazo.'; return }
  if (!form.value.expediente)         { error.value = 'Selecciona el expediente.'; return }
  if (!form.value.fechaNotificacion)  { error.value = 'La fecha de notificación es obligatoria.'; return }
  if (!form.value.dias || form.value.dias < 1) { error.value = 'Ingresa los días del plazo.'; return }
  if (!form.value.fechaLimite) calcularFechaLimite()
  emit('guardado', { ...form.value })
  emit('update:modelValue', false)
}
</script>