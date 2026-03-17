<template>
  <div class="space-y-6">

    <!-- Botón volver -->
    <button
      @click="$router.push({ name: 'expedientes' })"
      class="flex items-center gap-2 text-t-secondary hover:text-t-primary text-sm transition-colors"
    >
      ← Volver a expedientes
    </button>

    <!-- Header del expediente -->
    <div class="bg-surface border border-elevated rounded-xl p-5 md:p-6">
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-elevated flex-shrink-0">📁</div>
          <div>
            <div class="flex flex-wrap items-center gap-3 mb-1">
              <h1 class="text-t-primary font-bold text-xl font-mono">{{ expediente.numero }}</h1>
              <span class="text-xs px-2.5 py-1 rounded-full font-medium" :style="{ backgroundColor: expediente.estadoColor + '22', color: expediente.estadoColor }">
                {{ expediente.estado }}
              </span>
            </div>
            <p class="text-t-secondary text-sm">{{ expediente.tipo }} · {{ expediente.juzgado }}</p>
            <p class="text-t-muted text-xs mt-1">Apertura: {{ expediente.apertura }} · Titular: {{ expediente.abogado }}</p>
          </div>
        </div>
        <div class="flex gap-2 flex-shrink-0">
          <button @click="modalEditar = true" class="px-3 py-2 rounded-lg text-sm text-t-secondary transition-colors hover:bg-elevated border" style="border-color: var(--border)">
            ✏️ Editar
          </button>
          <button class="px-3 py-2 rounded-lg text-sm text-white transition-colors" style="background-color: var(--accent)">
            📄 Exportar PDF
          </button>
        </div>
      </div>

      <!-- Info rápida -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5" style="border-top: 1px solid var(--border)">
        <div>
          <p class="text-t-muted text-xs mb-1">Cliente</p>
          <p class="text-t-primary text-sm font-medium">{{ expediente.cliente }}</p>
        </div>
        <div>
          <p class="text-t-muted text-xs mb-1">Contraparte</p>
          <p class="text-t-primary text-sm font-medium">{{ expediente.contraparte }}</p>
          <p class="text-t-muted text-xs">{{ expediente.contraparteTipo }}</p>
        </div>
        <div>
          <p class="text-t-muted text-xs mb-1">Etapa actual</p>
          <p class="text-t-primary text-sm font-medium">{{ expediente.etapa }}</p>
        </div>
        <div>
          <p class="text-t-muted text-xs mb-1">Colaboradores</p>
          <div class="flex -space-x-2">
            <div v-for="col in expediente.colaboradores" :key="col" class="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-surface" style="background-color: var(--accent)">
              {{ col[0] }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="bg-surface border border-elevated rounded-xl overflow-hidden">

      <!-- Tab headers — scroll horizontal en móvil -->
      <div class="flex overflow-x-auto" style="border-bottom: 1px solid var(--border)">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="tabActivo = tab.id"
          class="flex items-center gap-2 px-4 md:px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0"
          :style="tabActivo === tab.id
            ? { color: 'var(--accent)', borderBottom: '2px solid var(--accent)', marginBottom: '-1px' }
            : { color: 'var(--text-muted)' }"
        >
          <span>{{ tab.icon }}</span>
          <span class="hidden sm:inline">{{ tab.label }}</span>
          <span
            v-if="tab.count"
            class="text-xs px-1.5 py-0.5 rounded-full"
            :style="tabActivo === tab.id
              ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }
              : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }"
          >{{ tab.count }}</span>
        </button>
      </div>

      <!-- Tab content -->
      <div class="p-4 md:p-6">
        <TabGeneral      v-if="tabActivo === 'general'"         :expediente="expediente" />
        <TabDocumentos   v-if="tabActivo === 'administrativo'"  categoria="administrativo" :documentos="documentosPorCategoria('administrativo')" @abrir="abrirDocumento" />
        <TabDocumentos   v-if="tabActivo === 'prueba'"          categoria="prueba"         :documentos="documentosPorCategoria('prueba')"         @abrir="abrirDocumento" />
        <TabDocumentos   v-if="tabActivo === 'promocion'"       categoria="promocion"      :documentos="documentosPorCategoria('promocion')"      @abrir="abrirDocumento" />
        <TabDocumentos   v-if="tabActivo === 'acuerdo'"         categoria="acuerdo"        :documentos="documentosPorCategoria('acuerdo')"        @abrir="abrirDocumento" />
        <TabDocumentos   v-if="tabActivo === 'control_interno'" categoria="control_interno" :documentos="documentosPorCategoria('control_interno')" @abrir="abrirDocumento" />
        <TabHistorial    v-if="tabActivo === 'historial'"       :historial="expediente.historial" @agregar="modalHistorial = true" />
      </div>
    </div>

    <!-- Modales -->
    <ModalVerDocumento
      v-model="modalVerDoc"
      :documento="docSeleccionado"
      @verVersiones="d => { docSeleccionado = d; modalVersiones = true }"
      @verificar="d => { docSeleccionado = d; modalVerificar = true }"
    />

    <ModalVersiones
      v-model="modalVersiones"
      :documento="docSeleccionado"
      @subirVersion="modalVersiones = false"
    />

    <ModalVerificarDocumento
      v-model="modalVerificar"
      :documento="docSeleccionado"
      @confirmado="onVerificado"
    />

    <ModalFirmarDocumento
      v-model="modalFirmar"
      :documento="docSeleccionado"
      @firmado="onFirmado"
    />

    <ModalAgregarHistorial
      v-model="modalHistorial"
      @agregado="onHistorialAgregado"
    />

    <ModalEditarExpediente
      v-model="modalEditar"
      :expediente="expediente"
      @guardado="onExpedienteGuardado"
    />

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import TabGeneral              from '../../components/expediente/TabGeneral.vue'
import TabDocumentos           from '../../components/expediente/TabDocumentos.vue'
import TabHistorial            from '../../components/expediente/TabHistorial.vue'
import ModalVerDocumento       from '../../components/expediente/ModalVerDocumento.vue'
import ModalVersiones          from '../../components/expediente/ModalVersiones.vue'
import ModalVerificarDocumento from '../../components/expediente/ModalVerificarDocumento.vue'
import ModalFirmarDocumento    from '../../components/expediente/ModalFirmarDocumento.vue'
import ModalAgregarHistorial   from '../../components/expediente/ModalAgregarHistorial.vue'
import ModalEditarExpediente   from '../../components/expediente/ModalEditarExpediente.vue'

const tabActivo      = ref('general')
const docSeleccionado = ref(null)

// Modales
const modalVerDoc   = ref(false)
const modalVersiones = ref(false)
const modalVerificar = ref(false)
const modalFirmar   = ref(false)
const modalHistorial = ref(false)
const modalEditar   = ref(false)

function abrirDocumento(doc) {
  docSeleccionado.value = doc
  modalVerDoc.value = true
}

function onVerificado({ accion, motivo }) {
  // Mock — Etapa 4 llama a la API
  console.log('Verificado:', accion, motivo)
}

function onFirmado(doc) {
  console.log('Firmado:', doc.nombre)
}

function onHistorialAgregado(entrada) {
  expediente.value.historial.unshift(entrada)
}

function onExpedienteGuardado(data) {
  Object.assign(expediente.value, data)
}

const tabs = [
  { id: 'general',         icon: '📋', label: 'General' },
  { id: 'administrativo',  icon: '📝', label: 'Docs. Admin',   count: 2 },
  { id: 'prueba',          icon: '🔍', label: 'Pruebas',       count: 5 },
  { id: 'promocion',       icon: '⚖️', label: 'Promociones',   count: 3 },
  { id: 'acuerdo',         icon: '🏛️', label: 'Acuerdos',      count: 4 },
  { id: 'control_interno', icon: '🔒', label: 'Control',       count: 1 },
  { id: 'historial',       icon: '📅', label: 'Historial',     count: 8 },
]

const expediente = ref({
  numero: 'EXP-2026-0023', estado: 'Urgente', estadoColor: '#dc2626',
  tipo: 'Familiar', juzgado: 'Juzgado 2do Familiar — Villahermosa',
  apertura: '05 Dic 2025', abogado: 'Lic. Rodríguez',
  cliente: 'María Hernández Pérez', contraparte: 'José Luis García Torres',
  contraparteTipo: 'Persona física', etapa: 'Audiencia preliminar',
  colaboradores: ['R', 'G', 'M'],
  historial: [
    { id: 1, fecha: '15 Mar 2026', usuario: 'Lic. Rodríguez', descripcion: 'Audiencia preliminar programada para el 20 de marzo a las 10:00 AM.', visibleCliente: true },
    { id: 2, fecha: '10 Mar 2026', usuario: 'Lic. González',  descripcion: 'Se presentó escrito de contestación a la demanda.', visibleCliente: false },
    { id: 3, fecha: '02 Mar 2026', usuario: 'Lic. Rodríguez', descripcion: 'Juzgado admitió la demanda y giró citatorio a la contraparte.', visibleCliente: true },
    { id: 4, fecha: '20 Feb 2026', usuario: 'Lic. Rodríguez', descripcion: 'Se presentó demanda inicial ante el Juzgado 2do Familiar.', visibleCliente: true },
    { id: 5, fecha: '05 Dic 2025', usuario: 'Recepción',       descripcion: 'Expediente aperturado. Cliente firmó contrato de honorarios.', visibleCliente: false },
  ],
})

const documentosMock = [
  { id: 1,  nombre: 'Contrato de honorarios',         categoria: 'administrativo', estado: 'Verificado',         fecha: '05 Dic 2025', autor: 'Recepción',      tipo: 'pdf',  versiones: 1 },
  { id: 2,  nombre: 'Poder notarial amplio',           categoria: 'administrativo', estado: 'Verificado',         fecha: '05 Dic 2025', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 3,  nombre: 'Acta de matrimonio',              categoria: 'prueba',         estado: 'Verificado',         fecha: '06 Dic 2025', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 4,  nombre: 'Acta de nacimiento hijos',        categoria: 'prueba',         estado: 'Verificado',         fecha: '06 Dic 2025', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 5,  nombre: 'Escritura de casa familiar',      categoria: 'prueba',         estado: 'Pendiente revisión', fecha: '10 Dic 2025', autor: 'Asistente',      tipo: 'pdf',  versiones: 1 },
  { id: 6,  nombre: 'Estados de cuenta bancarios',    categoria: 'prueba',         estado: 'Falta firma',        fecha: '15 Ene 2026', autor: 'Lic. González',  tipo: 'xlsx', versiones: 2 },
  { id: 7,  nombre: 'Peritaje valuación inmueble',     categoria: 'prueba',         estado: 'Pendiente revisión', fecha: '20 Ene 2026', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 8,  nombre: 'Demanda inicial',                 categoria: 'promocion',      estado: 'Verificado',         fecha: '20 Feb 2026', autor: 'Lic. Rodríguez', tipo: 'docx', versiones: 3 },
  { id: 9,  nombre: 'Escrito ofrecimiento pruebas',   categoria: 'promocion',      estado: 'Verificado',         fecha: '05 Mar 2026', autor: 'Lic. Rodríguez', tipo: 'docx', versiones: 2 },
  { id: 10, nombre: 'Escrito ampliación demanda',      categoria: 'promocion',      estado: 'Pendiente revisión', fecha: '12 Mar 2026', autor: 'Lic. González',  tipo: 'docx', versiones: 1 },
  { id: 11, nombre: 'Auto admisorio de demanda',       categoria: 'acuerdo',        estado: 'Verificado',         fecha: '02 Mar 2026', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 12, nombre: 'Citatorio a contraparte',         categoria: 'acuerdo',        estado: 'Verificado',         fecha: '02 Mar 2026', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 13, nombre: 'Notificación audiencia',          categoria: 'acuerdo',        estado: 'Verificado',         fecha: '10 Mar 2026', autor: 'Lic. González',  tipo: 'pdf',  versiones: 1 },
  { id: 14, nombre: 'Acuerdo admisión de pruebas',     categoria: 'acuerdo',        estado: 'Pendiente revisión', fecha: '14 Mar 2026', autor: 'Lic. Rodríguez', tipo: 'pdf',  versiones: 1 },
  { id: 15, nombre: 'Notas de estrategia legal',       categoria: 'control_interno',estado: 'Verificado',         fecha: '05 Dic 2025', autor: 'Lic. Rodríguez', tipo: 'docx', versiones: 4 },
]

function documentosPorCategoria(cat) {
  return documentosMock.filter(d => d.categoria === cat)
}
</script>
