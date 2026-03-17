<template>
  <div
    v-if="modelValue && expediente"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4 sticky top-0" style="border-bottom: 1px solid var(--border); background-color: var(--bg-surface)">
        <div>
          <h3 class="text-t-primary font-semibold">Editar expediente</h3>
          <p class="text-t-muted text-xs mt-0.5 font-mono">{{ expediente.numero }}</p>
        </div>
        <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
      </div>

      <div class="p-5 space-y-5">

        <!-- Tipo + Juzgado -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Tipo de caso</label>
            <select v-model="form.tipo" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
              <option>Civil</option><option>Familiar</option><option>Mercantil</option>
              <option>Penal</option><option>Laboral</option><option>Administrativo</option>
            </select>
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Juzgado</label>
            <SearchSelect
              v-model="form.juzgado"
              :opciones="juzgados"
              placeholder="Buscar juzgado"
              placeholder-vacio="Sin juzgado asignado"
            />
          </div>
        </div>

        <!-- Contraparte -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Nombre de la contraparte</label>
            <input v-model="form.contraparte" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Tipo de contraparte</label>
            <select v-model="form.contraparteTipo" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
              <option value="Persona física">Persona física</option>
              <option value="Empresa">Empresa</option>
            </select>
          </div>
        </div>

        <!-- Abogado + Estado -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Abogado titular</label>
            <SearchSelect
              v-model="form.abogado"
              :opciones="abogados"
              placeholder="Seleccionar abogado"
              :nullable="false"
            />
          </div>
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Estado</label>
            <select v-model="form.estado" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
              <option>Activo</option><option>Urgente</option>
              <option>Por cerrar</option><option>Suspendido</option><option>Cerrado</option>
            </select>
          </div>
        </div>

        <!-- Etapa -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Etapa procesal actual</label>
          <select v-model="form.etapa" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
            <option>Demanda inicial</option><option>En proceso</option>
            <option>Audiencia preliminar</option><option>Audiencia</option>
            <option>Resolución</option><option>Sentencia</option><option>Cierre</option>
          </select>
        </div>

      </div>

      <div class="flex gap-3 px-5 py-4 sticky bottom-0" style="border-top: 1px solid var(--border); background-color: var(--bg-surface)">
        <button @click="$emit('update:modelValue', false)" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
          Cancelar
        </button>
        <button @click="guardar" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
          Guardar cambios
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import SearchSelect from '../SearchSelect.vue'

const props = defineProps({ modelValue: Boolean, expediente: Object })
const emit  = defineEmits(['update:modelValue', 'guardado'])

const abogados = ['Lic. Rodríguez', 'Lic. González', 'Lic. Méndez']
const juzgados = [
  'Juzgado 1ro Civil — Villahermosa',
  'Juzgado 2do Familiar — Villahermosa',
  'Juzgado 3ro Mercantil — Villahermosa',
  'Juzgado Penal de Guardia — Villahermosa',
  'Juzgado Laboral Federal — Villahermosa',
]

const form = ref({})

watch(() => props.expediente, (exp) => {
  if (exp) form.value = { ...exp }
}, { immediate: true })

function guardar() {
  emit('guardado', form.value)
  emit('update:modelValue', false)
}
</script>