<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-t-primary font-semibold text-lg">Gestión Documental</h2>
        <p class="text-t-muted text-sm">{{ documentosFiltrados.length }} documentos · {{ pendientesVerificacion }} pendientes de verificación</p>
      </div>
      <button @click="modalSubir = true" class="px-4 py-2 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
        ⬆️ Subir documento
      </button>
    </div>

    <!-- Alertas de seguridad -->
    <div v-if="alertasSeguridad.length" class="space-y-2">
      <div
        v-for="alerta in alertasSeguridad"
        :key="alerta.id"
        class="flex items-start gap-3 p-4 rounded-xl"
        style="background-color: var(--alert-bg); border: 1px solid var(--alert-border)"
      >
        <span class="text-lg flex-shrink-0">{{ alerta.icono }}</span>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold" style="color: var(--alert-text)">{{ alerta.titulo }}</p>
          <p class="text-xs mt-0.5" style="color: var(--alert-sub)">{{ alerta.descripcion }}</p>
        </div>
        <button @click="dismissAlerta(alerta.id)" class="text-xs flex-shrink-0" style="color: var(--alert-sub)">✕</button>
      </div>
    </div>

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          v-model="filtros.busqueda"
          placeholder="Buscar por nombre de documento..."
          class="lg:col-span-2 bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }"
        />
        <select v-model="filtros.categoria" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todas las categorías</option>
          <option value="administrativo">Documentos administrativos</option>
          <option value="prueba">Pruebas</option>
          <option value="promocion">Promociones</option>
          <option value="acuerdo">Acuerdos</option>
          <option value="control_interno">Control interno</option>
        </select>
        <select v-model="filtros.estado" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos los estados</option>
          <option value="Pendiente revisión">Pendiente revisión</option>
          <option value="Verificado">Verificado</option>
          <option value="Falta firma">Falta firma</option>
          <option value="Rechazado">Rechazado</option>
        </select>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
        <SearchSelect
          v-model="filtros.expediente"
          :opciones="expedientesMock"
          placeholder="Filtrar por expediente"
        />
        <SearchSelect
          v-model="filtros.abogado"
          :opciones="abogadosMock"
          placeholder="Filtrar por abogado"
        />
        <div class="flex gap-2">
          <input v-model="filtros.fechaDesde" type="date" class="flex-1 bg-input rounded-lg px-3 py-2 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          <input v-model="filtros.fechaHasta" type="date" class="flex-1 bg-input rounded-lg px-3 py-2 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
        </div>
      </div>
      <!-- Chips de filtros activos -->
      <div v-if="filtrosActivos.length" class="flex flex-wrap gap-2 mt-3 pt-3" style="border-top: 1px solid var(--border)">
        <span class="text-t-muted text-xs self-center">Filtros activos:</span>
        <button
          v-for="f in filtrosActivos"
          :key="f.key"
          @click="limpiarFiltro(f.key)"
          class="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-colors"
          style="background-color: var(--accent-soft); color: var(--accent)"
        >
          {{ f.label }} ✕
        </button>
        <button @click="limpiarTodosFiltros" class="text-xs text-t-muted hover:text-t-primary transition-colors ml-1">
          Limpiar todo
        </button>
      </div>
    </div>

    <!-- Métricas rápidas -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div v-for="m in metricas" :key="m.label" class="bg-surface border border-elevated rounded-xl p-4">
        <p class="text-2xl font-bold" :style="{ color: m.color }">{{ m.valor }}</p>
        <p class="text-t-muted text-xs mt-1">{{ m.label }}</p>
      </div>
    </div>

    <!-- Tabla de documentos -->
    <div class="bg-surface border border-elevated rounded-xl overflow-hidden">
      <table class="w-full">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); background-color: var(--bg-elevated)">
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">DOCUMENTO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden md:table-cell">EXPEDIENTE</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden lg:table-cell">CATEGORÍA</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ESTADO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden lg:table-cell">SUBIDO POR</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden md:table-cell">FECHA</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="documentosFiltrados.length === 0">
            <td colspan="7" class="py-12">
              <EmptyState icon="📄" title="Sin documentos" description="No hay documentos con los filtros aplicados" />
            </td>
          </tr>
          <tr
            v-for="doc in documentosFiltrados"
            :key="doc.id"
            class="transition-colors hover:bg-elevated cursor-pointer"
            style="border-bottom: 1px solid var(--border)"
            @click="abrirDocumento(doc)"
          >
            <!-- Nombre + tipo -->
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0" :style="{ backgroundColor: tipoColor(doc.tipo) + '22' }">
                  {{ tipoIcono(doc.tipo) }}
                </div>
                <div>
                  <p class="text-t-primary text-sm font-medium truncate max-w-48">{{ doc.nombre }}</p>
                  <div class="flex items-center gap-1.5 mt-0.5">
                    <span class="text-xs font-bold uppercase" :style="{ color: tipoColor(doc.tipo) }">.{{ doc.tipo }}</span>
                    <span v-if="doc.versiones > 1" class="text-t-muted text-xs">· {{ doc.versiones }} versiones</span>
                    <span v-if="doc.firmado" class="text-xs" style="color: #16a34a">· ✍️ Firmado</span>
                  </div>
                </div>
              </div>
            </td>
            <!-- Expediente -->
            <td class="px-5 py-3 hidden md:table-cell">
              <span class="text-xs font-mono px-2 py-1 rounded" style="background-color: var(--accent-soft); color: var(--accent)">
                {{ doc.expediente }}
              </span>
            </td>
            <!-- Categoría -->
            <td class="px-5 py-3 hidden lg:table-cell">
              <span class="text-t-secondary text-xs">{{ categoriaLabel(doc.categoria) }}</span>
            </td>
            <!-- Estado -->
            <td class="px-5 py-3">
              <StatusBadge :status="doc.estado" />
            </td>
            <!-- Abogado -->
            <td class="px-5 py-3 hidden lg:table-cell">
              <span class="text-t-secondary text-xs">{{ doc.subidoPor }}</span>
            </td>
            <!-- Fecha -->
            <td class="px-5 py-3 hidden md:table-cell">
              <span class="text-t-muted text-xs">{{ doc.fecha }}</span>
            </td>
            <!-- Acciones -->
            <td class="px-5 py-3" @click.stop>
              <div class="flex items-center gap-1">
                <button
                  @click="abrirDocumento(doc)"
                  class="p-1.5 rounded-lg text-t-muted hover:text-t-primary hover:bg-elevated transition-colors"
                  title="Ver documento"
                >👁️</button>
                <button
                  v-if="doc.estado === 'Pendiente revisión'"
                  @click="docSeleccionado = doc; modalVerificar = true"
                  class="p-1.5 rounded-lg transition-colors"
                  style="color: #16a34a"
                  title="Verificar"
                >✅</button>
                <button
                  @click="docSeleccionado = doc; modalVersiones = true"
                  class="p-1.5 rounded-lg text-t-muted hover:text-t-primary hover:bg-elevated transition-colors"
                  title="Ver versiones"
                >🕐</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal subir documento con seguridad -->
    <ModalSubirDocumento
      v-model="modalSubir"
      @subido="onDocumentoSubido"
    />

    <!-- Modales reutilizados del expediente -->
    <ModalVerDocumento
      v-model="modalVerDoc"
      :documento="docSeleccionado"
      @verVersiones="d => { docSeleccionado = d; modalVersiones = true }"
      @verificar="d => { docSeleccionado = d; modalVerificar = true }"
    />

    <ModalVersiones
      v-model="modalVersiones"
      :documento="docSeleccionado"
    />

    <ModalVerificarDocumento
      v-model="modalVerificar"
      :documento="docSeleccionado"
      @confirmado="onVerificado"
    />

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import SearchSelect            from '../../components/SearchSelect.vue'
import StatusBadge             from '../../components/StatusBadge.vue'
import EmptyState              from '../../components/EmptyState.vue'
import ModalSubirDocumento     from '../../components/documentos/ModalSubirDocumento.vue'
import ModalVerDocumento       from '../../components/expediente/ModalVerDocumento.vue'
import ModalVersiones          from '../../components/expediente/ModalVersiones.vue'
import ModalVerificarDocumento from '../../components/expediente/ModalVerificarDocumento.vue'

// Estado modales
const modalSubir    = ref(false)
const modalVerDoc   = ref(false)
const modalVersiones = ref(false)
const modalVerificar = ref(false)
const docSeleccionado = ref(null)

// Filtros
const filtros = ref({
  busqueda: '', categoria: '', estado: '',
  expediente: null, abogado: null,
  fechaDesde: '', fechaHasta: '',
})

// Mock data
const expedientesMock = [
  'EXP-2026-0047','EXP-2026-0041','EXP-2026-0038',
  'EXP-2026-0031','EXP-2026-0023','EXP-2026-0018',
]
const abogadosMock = ['Lic. Rodríguez','Lic. González','Lic. Méndez']

// Alertas de seguridad mock
const alertasSeguridad = ref([
  { id: 1, icono: '⚠️', titulo: '3 documentos pendientes de verificación llevan más de 7 días', descripcion: 'Revisar: Escritura de casa familiar, Estados de cuenta bancarios, Peritaje valuación inmueble' },
  { id: 2, icono: '🔴', titulo: '1 documento rechazado sin acción en 3 días', descripcion: 'Escrito ampliación demanda — EXP-2026-0023 · Rechazado por Lic. Rodríguez el 12 Mar 2026' },
])

function dismissAlerta(id) {
  alertasSeguridad.value = alertasSeguridad.value.filter(a => a.id !== id)
}

const documentos = ref([
  { id: 1,  nombre: 'Contrato de honorarios',          expediente: 'EXP-2026-0023', categoria: 'administrativo', tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Recepción',      fecha: '05 Dic 2025', versiones: 1, firmado: true  },
  { id: 2,  nombre: 'Poder notarial amplio',            expediente: 'EXP-2026-0023', categoria: 'administrativo', tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '05 Dic 2025', versiones: 1, firmado: false },
  { id: 3,  nombre: 'Acta de matrimonio',               expediente: 'EXP-2026-0023', categoria: 'prueba',         tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '06 Dic 2025', versiones: 1, firmado: false },
  { id: 4,  nombre: 'Escritura de casa familiar',       expediente: 'EXP-2026-0023', categoria: 'prueba',         tipo: 'pdf',  estado: 'Pendiente revisión', subidoPor: 'Asistente',      fecha: '10 Dic 2025', versiones: 1, firmado: false },
  { id: 5,  nombre: 'Estados de cuenta bancarios',      expediente: 'EXP-2026-0023', categoria: 'prueba',         tipo: 'xlsx', estado: 'Pendiente revisión', subidoPor: 'Lic. González',  fecha: '15 Ene 2026', versiones: 2, firmado: false },
  { id: 6,  nombre: 'Peritaje valuación inmueble',      expediente: 'EXP-2026-0023', categoria: 'prueba',         tipo: 'pdf',  estado: 'Pendiente revisión', subidoPor: 'Lic. Rodríguez', fecha: '20 Ene 2026', versiones: 1, firmado: false },
  { id: 7,  nombre: 'Demanda inicial',                  expediente: 'EXP-2026-0023', categoria: 'promocion',      tipo: 'docx', estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '20 Feb 2026', versiones: 3, firmado: true  },
  { id: 8,  nombre: 'Escrito ofrecimiento pruebas',     expediente: 'EXP-2026-0023', categoria: 'promocion',      tipo: 'docx', estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '05 Mar 2026', versiones: 2, firmado: false },
  { id: 9,  nombre: 'Escrito ampliación demanda',       expediente: 'EXP-2026-0023', categoria: 'promocion',      tipo: 'docx', estado: 'Rechazado',          subidoPor: 'Lic. González',  fecha: '12 Mar 2026', versiones: 1, firmado: false },
  { id: 10, nombre: 'Auto admisorio de demanda',        expediente: 'EXP-2026-0023', categoria: 'acuerdo',        tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '02 Mar 2026', versiones: 1, firmado: false },
  { id: 11, nombre: 'Contrato de honorarios',           expediente: 'EXP-2026-0041', categoria: 'administrativo', tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Recepción',      fecha: '10 Ene 2026', versiones: 1, firmado: true  },
  { id: 12, nombre: 'Demanda mercantil',                expediente: 'EXP-2026-0041', categoria: 'promocion',      tipo: 'docx', estado: 'Falta firma',        subidoPor: 'Lic. González',  fecha: '15 Ene 2026', versiones: 2, firmado: false },
  { id: 13, nombre: 'Contrato de arrendamiento',        expediente: 'EXP-2026-0038', categoria: 'prueba',         tipo: 'pdf',  estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '05 Feb 2026', versiones: 1, firmado: false },
  { id: 14, nombre: 'Notas de estrategia legal',        expediente: 'EXP-2026-0023', categoria: 'control_interno',tipo: 'docx', estado: 'Verificado',         subidoPor: 'Lic. Rodríguez', fecha: '05 Dic 2025', versiones: 4, firmado: false },
])

const documentosFiltrados = computed(() => {
  return documentos.value.filter(d => {
    const q = filtros.value.busqueda.toLowerCase()
    if (q && !d.nombre.toLowerCase().includes(q))                  return false
    if (filtros.value.categoria && d.categoria !== filtros.value.categoria) return false
    if (filtros.value.estado    && d.estado    !== filtros.value.estado)    return false
    if (filtros.value.expediente && d.expediente !== filtros.value.expediente) return false
    if (filtros.value.abogado  && d.subidoPor  !== filtros.value.abogado)   return false
    if (filtros.value.fechaDesde && d.fecha < filtros.value.fechaDesde)     return false
    if (filtros.value.fechaHasta && d.fecha > filtros.value.fechaHasta)     return false
    return true
  })
})

const pendientesVerificacion = computed(() =>
  documentos.value.filter(d => d.estado === 'Pendiente revisión').length
)

const metricas = computed(() => [
  { label: 'Total documentos',       valor: documentos.value.length,                                                   color: 'var(--text-primary)' },
  { label: 'Pendientes verificación', valor: documentos.value.filter(d => d.estado === 'Pendiente revisión').length,   color: '#d97706' },
  { label: 'Rechazados',             valor: documentos.value.filter(d => d.estado === 'Rechazado').length,             color: '#dc2626' },
  { label: 'Firmados digitalmente',  valor: documentos.value.filter(d => d.firmado).length,                           color: '#16a34a' },
])

// Chips filtros activos
const filtrosActivos = computed(() => {
  const activos = []
  if (filtros.value.busqueda)    activos.push({ key: 'busqueda',   label: `"${filtros.value.busqueda}"` })
  if (filtros.value.categoria)   activos.push({ key: 'categoria',  label: categoriaLabel(filtros.value.categoria) })
  if (filtros.value.estado)      activos.push({ key: 'estado',     label: filtros.value.estado })
  if (filtros.value.expediente)  activos.push({ key: 'expediente', label: filtros.value.expediente })
  if (filtros.value.abogado)     activos.push({ key: 'abogado',    label: filtros.value.abogado })
  if (filtros.value.fechaDesde)  activos.push({ key: 'fechaDesde', label: `Desde ${filtros.value.fechaDesde}` })
  if (filtros.value.fechaHasta)  activos.push({ key: 'fechaHasta', label: `Hasta ${filtros.value.fechaHasta}` })
  return activos
})

function limpiarFiltro(key) { filtros.value[key] = key === 'expediente' || key === 'abogado' ? null : '' }
function limpiarTodosFiltros() {
  filtros.value = { busqueda: '', categoria: '', estado: '', expediente: null, abogado: null, fechaDesde: '', fechaHasta: '' }
}

function abrirDocumento(doc) {
  docSeleccionado.value = doc
  modalVerDoc.value = true
}

function onVerificado({ accion }) {
  const doc = documentos.value.find(d => d.id === docSeleccionado.value?.id)
  if (doc) doc.estado = accion === 'verificar' ? 'Verificado' : 'Rechazado'
}

function onDocumentoSubido(doc) {
  documentos.value.unshift({ ...doc, id: Date.now(), versiones: 1, firmado: false })
}

// Helpers
function tipoIcono(tipo) {
  return { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊', jpg: '🖼️', png: '🖼️' }[tipo] ?? '📎'
}
function tipoColor(tipo) {
  return { pdf: '#dc2626', docx: '#2563eb', doc: '#2563eb', xlsx: '#16a34a', xls: '#16a34a', jpg: '#d97706', png: '#d97706' }[tipo] ?? '#6b7280'
}
function categoriaLabel(cat) {
  return { administrativo: 'Administrativo', prueba: 'Pruebas', promocion: 'Promociones', acuerdo: 'Acuerdos', control_interno: 'Control interno' }[cat] ?? cat
}
</script>
