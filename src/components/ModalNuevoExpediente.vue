<template>
  <!-- Overlay -->
  <div
    v-if="modelValue"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.7)"
    @click.self="$emit('update:modelValue', false)"
  >
    <!-- Modal -->
    <div
      class="w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
      style="background-color: var(--bg-surface); border: 1px solid var(--border)"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4" style="border-bottom: 1px solid var(--border)">
        <div>
          <h2 class="text-t-primary font-semibold text-lg">Nuevo expediente</h2>
          <p class="text-t-muted text-sm mt-0.5">El número se genera automáticamente</p>
        </div>
        <button
          @click="$emit('update:modelValue', false)"
          class="text-t-muted hover:text-t-primary transition-colors text-xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated"
        >
          ✕
        </button>
      </div>

      <!-- Formulario -->
      <div class="px-6 py-5 space-y-5">

        <!-- Cliente -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">
            Cliente <span class="text-red-400">*</span>
          </label>

          <!-- Búsqueda de cliente -->
          <div class="relative">
            <input
              v-model="clienteBusqueda"
              @input="buscarCliente"
              @focus="mostrarSugerencias = true"
              placeholder="Buscar cliente por nombre o RFC..."
              class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors"
              :style="{ border: '1px solid var(--border)' }"
            />

            <!-- Sugerencias -->
            <div
              v-if="mostrarSugerencias && clientesFiltrados.length"
              class="absolute top-full left-0 right-0 mt-1 rounded-lg shadow-xl z-10 overflow-hidden"
              style="background-color: var(--bg-surface); border: 1px solid var(--border)"
            >
              <button
                v-for="cliente in clientesFiltrados"
                :key="cliente.id"
                @click="seleccionarCliente(cliente)"
                class="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-elevated"
              >
                <p class="text-t-primary font-medium">{{ cliente.nombre }}</p>
                <p class="text-t-muted text-xs">{{ cliente.rfc ?? 'Sin RFC' }} · {{ cliente.telefono }}</p>
              </button>
              <button
                @click="crearNuevoCliente"
                class="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-elevated"
                style="border-top: 1px solid var(--border)"
              >
                <p class="font-medium" style="color: var(--accent)">+ Crear nuevo cliente "{{ clienteBusqueda }}"</p>
              </button>
            </div>
          </div>

          <!-- Cliente seleccionado -->
          <div
            v-if="form.cliente"
            class="mt-2 flex items-center justify-between rounded-lg px-3 py-2"
            style="background-color: var(--accent-soft); border: 1px solid var(--accent)"
          >
            <div>
              <p class="text-t-primary text-sm font-medium">{{ form.cliente.nombre }}</p>
              <p class="text-t-muted text-xs">{{ form.cliente.rfc ?? 'Sin RFC' }}</p>
            </div>
            <button @click="form.cliente = null; clienteBusqueda = ''" class="text-t-muted hover:text-t-primary text-xs">
              Cambiar
            </button>
          </div>
        </div>

        <!-- Tipo de caso + Abogado titular -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">
              Tipo de caso <span class="text-red-400">*</span>
            </label>
            <select
              v-model="form.tipo"
              class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none transition-colors"
              :style="{ border: '1px solid var(--border)' }"
            >
              <option value="">Seleccionar tipo...</option>
              <option>Civil</option>
              <option>Familiar</option>
              <option>Mercantil</option>
              <option>Penal</option>
              <option>Laboral</option>
              <option>Administrativo</option>
            </select>
          </div>

          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">
              Abogado titular <span class="text-red-400">*</span>
            </label>
            <SearchSelect
              v-model="form.abogado"
              :opciones="abogados"
              placeholder="Seleccionar abogado"
              :nullable="false"
            />
          </div>
        </div>

        <!-- Fecha de apertura + Etapa inicial -->
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">
              Fecha de apertura <span class="text-red-400">*</span>
            </label>
            <input
              v-model="form.fechaApertura"
              type="date"
              class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none transition-colors"
              :style="{ border: '1px solid var(--border)' }"
            />
          </div>

          <div>
            <label class="text-t-secondary text-sm font-medium block mb-2">Etapa inicial</label>
            <select
              v-model="form.etapa"
              class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none transition-colors"
              :style="{ border: '1px solid var(--border)' }"
            >
              <option value="">Sin etapa asignada</option>
              <option>Demanda inicial</option>
              <option>En proceso</option>
              <option>Audiencia preliminar</option>
              <option>Audiencia</option>
              <option>Resolución</option>
              <option>Sentencia</option>
            </select>
          </div>
        </div>

        <!-- Descripción inicial -->
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-2">Descripción inicial</label>
          <textarea
            v-model="form.descripcion"
            placeholder="Describe brevemente el caso y sus antecedentes relevantes..."
            rows="3"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors resize-none"
            :style="{ border: '1px solid var(--border)' }"
          ></textarea>
          <p class="text-t-muted text-xs mt-1">Esta descripción quedará como primera entrada en el historial del expediente.</p>
        </div>

        <!-- Errores -->
        <div v-if="errores.length" class="rounded-lg px-4 py-3" style="background-color: var(--alert-bg); border: 1px solid var(--alert-border)">
          <p v-for="e in errores" :key="e" class="text-sm" :style="{ color: 'var(--alert-text)' }">• {{ e }}</p>
        </div>

      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between px-6 py-4" style="border-top: 1px solid var(--border)">
        <p class="text-t-muted text-xs">Los campos con <span class="text-red-400">*</span> son obligatorios</p>
        <div class="flex gap-3">
          <button
            @click="$emit('update:modelValue', false)"
            class="px-4 py-2 rounded-lg text-sm text-t-secondary transition-colors hover:bg-elevated"
          >
            Cancelar
          </button>
          <button
            @click="guardar"
            class="px-5 py-2 rounded-lg text-sm text-white font-medium transition-colors"
            style="background-color: var(--accent)"
            @mouseover="e => e.target.style.backgroundColor = 'var(--accent-hover)'"
            @mouseleave="e => e.target.style.backgroundColor = 'var(--accent)'"
          >
            Crear expediente
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import SearchSelect from './SearchSelect.vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'created'])

const abogados = ['Lic. Rodríguez', 'Lic. González', 'Lic. Méndez']

// Mock clientes
const clientesMock = [
  { id: 1, nombre: 'Roberto García López',    rfc: 'GALR850312',  telefono: '993 123 4567' },
  { id: 2, nombre: 'Carlos Martínez Ruiz',    rfc: 'MARC760908',  telefono: '993 234 5678' },
  { id: 3, nombre: 'Patricia Sánchez Torres', rfc: 'SATP900115',  telefono: '993 345 6789' },
  { id: 4, nombre: 'Ana López Hernández',     rfc: 'LOHA881201',  telefono: '993 456 7890' },
  { id: 5, nombre: 'María Hernández Pérez',   rfc: 'HEPM750630',  telefono: '993 567 8901' },
  { id: 6, nombre: 'Juan Torres Mendoza',     rfc: 'TOMJ820422',  telefono: '993 678 9012' },
]

const clienteBusqueda   = ref('')
const mostrarSugerencias = ref(false)
const errores            = ref([])

const form = ref({
  cliente:       null,
  tipo:          '',
  abogado:       '',
  fechaApertura: new Date().toISOString().split('T')[0],
  etapa:         '',
  descripcion:   '',
})

const clientesFiltrados = computed(() => {
  if (!clienteBusqueda.value.trim()) return clientesMock.slice(0, 5)
  const q = clienteBusqueda.value.toLowerCase()
  return clientesMock.filter(c =>
    c.nombre.toLowerCase().includes(q) ||
    (c.rfc && c.rfc.toLowerCase().includes(q))
  )
})

function buscarCliente() {
  mostrarSugerencias.value = true
}

function seleccionarCliente(cliente) {
  form.value.cliente   = cliente
  clienteBusqueda.value = cliente.nombre
  mostrarSugerencias.value = false
}

function crearNuevoCliente() {
  // Mock — en Etapa 4 abre modal de nuevo cliente
  const nuevo = { id: Date.now(), nombre: clienteBusqueda.value, rfc: null, telefono: 'Sin teléfono' }
  seleccionarCliente(nuevo)
}

function guardar() {
  errores.value = []
  if (!form.value.cliente)       errores.value.push('Selecciona o crea un cliente.')
  if (!form.value.tipo)          errores.value.push('Selecciona el tipo de caso.')
  if (!form.value.abogado)       errores.value.push('Selecciona el abogado titular.')
  if (!form.value.fechaApertura) errores.value.push('Indica la fecha de apertura.')
  if (errores.value.length) return

  // Mock — en Etapa 4 llama a la API
  const nuevoExp = {
    id:       Date.now(),
    numero:   `EXP-2026-${String(Math.floor(Math.random() * 99) + 48).padStart(4, '0')}`,
    cliente:  form.value.cliente.nombre,
    tipo:     form.value.tipo,
    abogado:  form.value.abogado,
    etapa:    form.value.etapa || 'Demanda inicial',
    estado:   'Activo',
    estadoColor: '#16a34a',
    apertura: form.value.fechaApertura,
  }

  emit('created', nuevoExp)
  emit('update:modelValue', false)
  resetForm()
}

function resetForm() {
  form.value = { cliente: null, tipo: '', abogado: '', fechaApertura: new Date().toISOString().split('T')[0], etapa: '', descripcion: '' }
  clienteBusqueda.value    = ''
  mostrarSugerencias.value = false
  errores.value            = []
}
</script>