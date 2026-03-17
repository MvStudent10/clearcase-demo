<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-t-primary font-semibold text-lg">Todos los expedientes</h2>
        <p class="text-t-muted text-sm">{{ expedientesFiltrados.length }} resultados</p>
      </div>
      <button
        @click="modalAbierto = true"
        class="bg-accent hover:bg-accent-h text-white text-sm px-4 py-2 rounded-lg transition-colors font-medium"
      >
        + Nuevo expediente
      </button>
    </div>

    <!-- Modal -->
    <ModalNuevoExpediente
      v-model="modalAbierto"
      @created="agregarExpediente"
    />

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4 space-y-3">

      <!-- Fila 1 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          v-model="filtros.busqueda"
          placeholder="Buscar por cliente o número..."
          class="md:col-span-2 bg-input border border-elevated rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none focus:border-accent transition-colors"
        />
        <input
          v-model="filtros.numero"
          placeholder="Número EXP-2026-XXXX"
          class="bg-input border border-elevated rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none focus:border-accent transition-colors"
        />
      </div>

      <!-- Fila 2 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <select v-model="filtros.estado" class="bg-input border border-elevated rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none focus:border-accent">
          <option value="">Todos los estados</option>
          <option>Activo</option>
          <option>Urgente</option>
          <option>Por cerrar</option>
          <option>Suspendido</option>
          <option>Cerrado</option>
        </select>

        <select v-model="filtros.tipo" class="bg-input border border-elevated rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none focus:border-accent">
          <option value="">Todos los tipos</option>
          <option>Familiar</option>
          <option>Civil</option>
          <option>Mercantil</option>
          <option>Penal</option>
          <option>Laboral</option>
          <option>Administrativo</option>
        </select>

        <select v-model="filtros.etapa" class="bg-input border border-elevated rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none focus:border-accent">
          <option value="">Todas las etapas</option>
          <option>Demanda inicial</option>
          <option>En proceso</option>
          <option>Audiencia preliminar</option>
          <option>Audiencia</option>
          <option>Resolución</option>
          <option>Sentencia</option>
          <option>Cierre</option>
        </select>

        <SearchSelect
          v-model="filtros.abogado"
          :opciones="abogadosMock"
          placeholder="Todos los abogados"
          placeholder-vacio="Todos los abogados"
        />
      </div>

      <!-- Fila 3 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
        <div class="flex items-center gap-2">
          <label class="text-t-muted text-sm whitespace-nowrap">Apertura desde</label>
          <input
            v-model="filtros.fechaDesde"
            type="date"
            class="flex-1 bg-input border border-elevated rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none focus:border-accent"
          />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-t-muted text-sm whitespace-nowrap">hasta</label>
          <input
            v-model="filtros.fechaHasta"
            type="date"
            class="flex-1 bg-input border border-elevated rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none focus:border-accent"
          />
        </div>
        <div class="flex justify-end">
          <button
            @click="limpiarFiltros"
            class="text-t-muted hover:text-t-primary text-sm transition-colors px-3 py-2"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

    </div>

    <!-- Tabla -->
    <div class="bg-surface border border-elevated rounded-xl overflow-hidden">
      <table class="w-full">
        <thead>
          <tr class="border-b border-elevated">
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 cursor-pointer hover:text-t-secondary" @click="ordenar('numero')">
              EXPEDIENTE <span class="ml-1">{{ iconOrden('numero') }}</span>
            </th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 cursor-pointer hover:text-t-secondary" @click="ordenar('cliente')">
              CLIENTE <span class="ml-1">{{ iconOrden('cliente') }}</span>
            </th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">TIPO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ABOGADO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ETAPA</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ESTADO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 cursor-pointer hover:text-t-secondary" @click="ordenar('apertura')">
              APERTURA <span class="ml-1">{{ iconOrden('apertura') }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="expedientesFiltrados.length === 0">
            <td colspan="7" class="text-center text-t-muted py-12 text-sm">
              No se encontraron expedientes con los filtros aplicados
            </td>
          </tr>
          <tr
            v-for="exp in expedientesFiltrados"
            :key="exp.id"
            class="border-b border-elevated last:border-0 hover:bg-elevated cursor-pointer transition-colors"
            @click="$router.push({ name: 'expediente-detalle', params: { id: exp.id } })"
          >
            <td class="px-5 py-3">
              <span class="font-mono text-accent text-sm">{{ exp.numero }}</span>
            </td>
            <td class="px-5 py-3">
              <p class="text-t-primary text-sm">{{ exp.cliente }}</p>
            </td>
            <td class="px-5 py-3">
              <span class="text-t-secondary text-sm">{{ exp.tipo }}</span>
            </td>
            <td class="px-5 py-3">
              <span class="text-t-secondary text-sm">{{ exp.abogado }}</span>
            </td>
            <td class="px-5 py-3">
              <span class="text-t-secondary text-sm">{{ exp.etapa }}</span>
            </td>
            <td class="px-5 py-3">
              <StatusBadge :status="exp.estado" :custom-color="exp.estadoColor" />
            </td>
            <td class="px-5 py-3">
              <span class="text-t-muted text-sm">{{ exp.apertura }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ModalNuevoExpediente from '../../components/ModalNuevoExpediente.vue'
import SearchSelect from '../../components/SearchSelect.vue'
import StatusBadge  from '../../components/StatusBadge.vue'

const modalAbierto = ref(false)

const abogadosMock = ['Lic. Rodríguez', 'Lic. González', 'Lic. Méndez']

const filtros = ref({
  busqueda:   '',
  numero:     '',
  estado:     '',
  tipo:       '',
  etapa:      '',
  abogado:    '',
  fechaDesde: '',
  fechaHasta: '',
})

const ordenActual = ref({ campo: 'numero', asc: true })

const expedientes = ref([
  { id: 1,  numero: 'EXP-2026-0047', cliente: 'Roberto García',    tipo: 'Familiar',  abogado: 'Lic. Rodríguez', etapa: 'Demanda inicial',     estado: 'Activo',     estadoColor: '#16a34a', apertura: '2026-03-15' },
  { id: 2,  numero: 'EXP-2026-0041', cliente: 'Carlos Martínez',   tipo: 'Mercantil', abogado: 'Lic. González',  etapa: 'Audiencia',           estado: 'Urgente',    estadoColor: '#dc2626', apertura: '2026-02-02' },
  { id: 3,  numero: 'EXP-2026-0038', cliente: 'Patricia Sánchez',  tipo: 'Civil',     abogado: 'Lic. Rodríguez', etapa: 'En proceso',          estado: 'Activo',     estadoColor: '#16a34a', apertura: '2026-01-28' },
  { id: 4,  numero: 'EXP-2026-0031', cliente: 'Ana López',         tipo: 'Civil',     abogado: 'Lic. González',  etapa: 'Resolución',          estado: 'Por cerrar', estadoColor: '#d97706', apertura: '2026-01-10' },
  { id: 5,  numero: 'EXP-2026-0023', cliente: 'María Hernández',   tipo: 'Familiar',  abogado: 'Lic. Rodríguez', etapa: 'Audiencia preliminar', estado: 'Urgente',    estadoColor: '#dc2626', apertura: '2025-12-05' },
  { id: 6,  numero: 'EXP-2026-0018', cliente: 'Juan Torres',       tipo: 'Laboral',   abogado: 'Lic. González',  etapa: 'En proceso',          estado: 'Activo',     estadoColor: '#16a34a', apertura: '2025-11-20' },
  { id: 7,  numero: 'EXP-2026-0012', cliente: 'Sofía Ramírez',     tipo: 'Penal',     abogado: 'Lic. Rodríguez', etapa: 'Sentencia',           estado: 'Por cerrar', estadoColor: '#d97706', apertura: '2025-10-03' },
  { id: 8,  numero: 'EXP-2026-0009', cliente: 'Luis Pérez',        tipo: 'Familiar',  abogado: 'Lic. Méndez',    etapa: 'Cierre',              estado: 'Cerrado',    estadoColor: '#374151', apertura: '2025-09-15' },
  { id: 9,  numero: 'EXP-2026-0005', cliente: 'Carmen Flores',     tipo: 'Mercantil', abogado: 'Lic. González',  etapa: 'En proceso',          estado: 'Activo',     estadoColor: '#16a34a', apertura: '2025-08-20' },
  { id: 10, numero: 'EXP-2026-0003', cliente: 'Miguel Ángel Ruiz', tipo: 'Civil',     abogado: 'Lic. Méndez',    etapa: 'Demanda inicial',     estado: 'Suspendido', estadoColor: '#6b7280', apertura: '2025-07-10' },
])

function agregarExpediente(exp) {
  expedientes.value.unshift(exp)
}

const expedientesFiltrados = computed(() => {
  let resultado = expedientes.value.filter(exp => {
    const busq = filtros.value.busqueda.toLowerCase()
    if (busq && !exp.cliente.toLowerCase().includes(busq) && !exp.numero.toLowerCase().includes(busq)) return false
    if (filtros.value.numero    && !exp.numero.toLowerCase().includes(filtros.value.numero.toLowerCase())) return false
    if (filtros.value.estado    && exp.estado  !== filtros.value.estado)  return false
    if (filtros.value.tipo      && exp.tipo    !== filtros.value.tipo)    return false
    if (filtros.value.etapa     && exp.etapa   !== filtros.value.etapa)   return false
    if (filtros.value.abogado   && exp.abogado !== filtros.value.abogado) return false
    if (filtros.value.fechaDesde && exp.apertura < filtros.value.fechaDesde) return false
    if (filtros.value.fechaHasta && exp.apertura > filtros.value.fechaHasta) return false
    return true
  })

  resultado.sort((a, b) => {
    const campo = ordenActual.value.campo
    const asc   = ordenActual.value.asc
    if (a[campo] < b[campo]) return asc ? -1 : 1
    if (a[campo] > b[campo]) return asc ? 1 : -1
    return 0
  })

  return resultado
})

function ordenar(campo) {
  if (ordenActual.value.campo === campo) {
    ordenActual.value.asc = !ordenActual.value.asc
  } else {
    ordenActual.value.campo = campo
    ordenActual.value.asc   = true
  }
}

function iconOrden(campo) {
  if (ordenActual.value.campo !== campo) return '↕'
  return ordenActual.value.asc ? '↑' : '↓'
}

function limpiarFiltros() {
  filtros.value = { busqueda: '', numero: '', estado: '', tipo: '', etapa: '', abogado: '', fechaDesde: '', fechaHasta: '' }
}
</script>
