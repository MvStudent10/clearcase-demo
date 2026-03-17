<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-t-primary font-semibold text-lg">Agenda y Alertas</h2>
        <p class="text-t-muted text-sm">{{ hoy }}</p>
      </div>
      <div class="flex gap-2">
        <button
          v-if="tabActivo === 'eventos'"
          @click="modalEvento = true; eventoEditar = null"
          class="px-4 py-2 rounded-lg text-sm text-white font-medium transition-colors"
          style="background-color: var(--accent)"
        >
          + Nuevo evento
        </button>
        <button
          v-if="tabActivo === 'plazos'"
          @click="modalPlazo = true; plazoEditar = null"
          class="px-4 py-2 rounded-lg text-sm text-white font-medium transition-colors"
          style="background-color: var(--accent)"
        >
          + Nuevo plazo
        </button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-1 p-1 rounded-xl w-fit" style="background-color: var(--bg-elevated)">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="tabActivo = tab.id"
        class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
        :style="tabActivo === tab.id
          ? { backgroundColor: 'var(--accent)', color: 'white' }
          : { color: 'var(--text-muted)' }"
      >
        {{ tab.icon }} {{ tab.label }}
        <span v-if="tab.badge" class="text-xs px-1.5 py-0.5 rounded-full" :style="tabActivo === tab.id ? 'background:rgba(255,255,255,0.2)' : 'background:var(--bg-surface); color:var(--text-muted)'">
          {{ tab.badge }}
        </span>
      </button>
    </div>

    <!-- Tab Calendario -->
    <div v-if="tabActivo === 'calendario'">
      <CalendarioAgenda :eventos="eventos" @dia-click="onDiaClick" @nuevo-evento="onNuevoEventoDia" />
    </div>

    <!-- Tab Eventos -->
    <div v-if="tabActivo === 'eventos'">
      <ListaEventos
        :eventos="eventos"
        @editar="onEditarEvento"
        @eliminar="onEliminarEvento"
        @confirmar="onConfirmarEvento"
      />
    </div>

    <!-- Tab Plazos -->
    <div v-if="tabActivo === 'plazos'">
      <ListaPlazos
        :plazos="plazos"
        @editar="onEditarPlazo"
        @cumplir="onCumplirPlazo"
        @eliminar="onEliminarPlazo"
      />
    </div>

    <!-- Modal Evento -->
    <ModalEvento
      v-model="modalEvento"
      :evento="eventoEditar"
      :fecha-inicial="fechaModalEvento"
      @guardado="onEventoGuardado"
    />

    <!-- Modal Plazo -->
    <ModalPlazo
      v-model="modalPlazo"
      :plazo="plazoEditar"
      @guardado="onPlazoGuardado"
    />

    <!-- Modal eventos del día -->
    <ModalDiaEventos
      v-model="modalDia"
      :fecha="diaSeleccionado"
      :eventos="eventosDia"
      @nuevo="onNuevoEventoDia"
      @editar="onEditarEvento"
    />

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import CalendarioAgenda from '../../components/agenda/CalendarioAgenda.vue'
import ListaEventos     from '../../components/agenda/ListaEventos.vue'
import ListaPlazos      from '../../components/agenda/ListaPlazos.vue'
import ModalEvento      from '../../components/agenda/ModalEvento.vue'
import ModalPlazo       from '../../components/agenda/ModalPlazo.vue'
import ModalDiaEventos  from '../../components/agenda/ModalDiaEventos.vue'

const tabActivo        = ref('calendario')
const modalEvento      = ref(false)
const modalPlazo       = ref(false)
const modalDia         = ref(false)
const eventoEditar     = ref(null)
const plazoEditar      = ref(null)
const diaSeleccionado  = ref(null)
const fechaModalEvento = ref(null)

const hoy = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

const tabs = computed(() => [
  { id: 'calendario', icon: '📅', label: 'Calendario' },
  { id: 'eventos',    icon: '🗓️', label: 'Eventos',  badge: eventos.value.filter(e => !e.confirmado).length || null },
  { id: 'plazos',     icon: '⏳', label: 'Plazos',   badge: plazos.value.filter(p => p.estado === 'proximo' || p.estado === 'vencido').length || null },
])

// ── Mock Eventos ──────────────────────────────────────────
const eventos = ref([
  { id: 1,  titulo: 'Audiencia preliminar — EXP-2026-0023', tipo: 'Audiencia',     urgencia: 'critico',    fecha: '2026-03-20', hora: '10:00',  expediente: 'EXP-2026-0023', abogado: 'Lic. Rodríguez', confirmado: false, veces_pospuesto: 0 },
  { id: 2,  titulo: 'Junta interna equipo legal',           tipo: 'Junta interna', urgencia: 'normal',     fecha: '2026-03-20', hora: '15:00',  expediente: null,             abogado: 'Lic. González',  confirmado: true,  veces_pospuesto: 0 },
  { id: 3,  titulo: 'Cita con cliente — EXP-2026-0041',    tipo: 'Cita',          urgencia: 'importante', fecha: '2026-03-21', hora: '09:30',  expediente: 'EXP-2026-0041', abogado: 'Lic. González',  confirmado: false, veces_pospuesto: 1 },
  { id: 4,  titulo: 'Audiencia final — EXP-2026-0031',     tipo: 'Audiencia',     urgencia: 'urgente',    fecha: '2026-03-22', hora: '11:00',  expediente: 'EXP-2026-0031', abogado: 'Lic. Rodríguez', confirmado: false, veces_pospuesto: 0 },
  { id: 5,  titulo: 'Entrega documentos juzgado',          tipo: 'Fecha límite',  urgencia: 'urgente',    fecha: '2026-03-23', hora: '12:00',  expediente: 'EXP-2026-0038', abogado: 'Lic. Méndez',    confirmado: false, veces_pospuesto: 0 },
  { id: 6,  titulo: 'Revisión estrategia — EXP-2026-0012', tipo: 'Junta interna', urgencia: 'normal',     fecha: '2026-03-25', hora: '16:00',  expediente: 'EXP-2026-0012', abogado: 'Lic. Rodríguez', confirmado: true,  veces_pospuesto: 0 },
  { id: 7,  titulo: 'Audiencia desahogo pruebas',          tipo: 'Audiencia',     urgencia: 'importante', fecha: '2026-03-27', hora: '10:00',  expediente: 'EXP-2026-0009', abogado: 'Lic. González',  confirmado: false, veces_pospuesto: 0 },
  { id: 8,  titulo: 'Vencimiento contrato arrendamiento',  tipo: 'Fecha límite',  urgencia: 'critico',    fecha: '2026-03-18', hora: '00:00',  expediente: 'EXP-2026-0041', abogado: 'Lic. González',  confirmado: false, veces_pospuesto: 2 },
])

// ── Mock Plazos ───────────────────────────────────────────
const plazos = ref([
  { id: 1, tipo: 'Contestación de demanda',  expediente: 'EXP-2026-0023', responsable: 'Lic. Rodríguez', fechaNotificacion: '2026-03-10', dias: 15, tipoConteo: 'habiles',   fechaLimite: '2026-03-31', estado: 'proximo',  descripcion: 'Plazo para contestar demanda de divorcio' },
  { id: 2, tipo: 'Recurso de revisión',      expediente: 'EXP-2026-0031', responsable: 'Lic. González',  fechaNotificacion: '2026-03-05', dias: 10, tipoConteo: 'habiles',   fechaLimite: '2026-03-19', estado: 'vencido',  descripcion: 'Recurso contra resolución de primera instancia' },
  { id: 3, tipo: 'Apelación',                expediente: 'EXP-2026-0038', responsable: 'Lic. Rodríguez', fechaNotificacion: '2026-03-12', dias: 9,  tipoConteo: 'habiles',   fechaLimite: '2026-03-25', estado: 'vigente',  descripcion: 'Apelación a sentencia interlocutoria' },
  { id: 4, tipo: 'Ofrecimiento de pruebas',  expediente: 'EXP-2026-0041', responsable: 'Lic. González',  fechaNotificacion: '2026-03-14', dias: 5,  tipoConteo: 'habiles',   fechaLimite: '2026-03-21', estado: 'proximo',  descripcion: 'Periodo probatorio abierto' },
  { id: 5, tipo: 'Amparo indirecto',         expediente: 'EXP-2026-0012', responsable: 'Lic. Rodríguez', fechaNotificacion: '2026-02-28', dias: 15, tipoConteo: 'naturales', fechaLimite: '2026-03-15', estado: 'cumplido', descripcion: 'Amparo contra acto de autoridad' },
])

const eventosDia = computed(() => {
  if (!diaSeleccionado.value) return []
  return eventos.value.filter(e => e.fecha === diaSeleccionado.value)
})

function onDiaClick(fecha) {
  diaSeleccionado.value = fecha
  modalDia.value = true
}

function onNuevoEventoDia(fecha) {
  fechaModalEvento.value = fecha
  modalDia.value  = false
  eventoEditar.value = null
  modalEvento.value = true
}

function onEditarEvento(evento) {
  eventoEditar.value = evento
  modalDia.value   = false
  modalEvento.value = true
}

function onEliminarEvento(id) {
  eventos.value = eventos.value.filter(e => e.id !== id)
}

function onConfirmarEvento(id) {
  const e = eventos.value.find(e => e.id === id)
  if (e) e.confirmado = true
}

function onEventoGuardado(data) {
  if (data.id) {
    const idx = eventos.value.findIndex(e => e.id === data.id)
    if (idx !== -1) eventos.value[idx] = { ...eventos.value[idx], ...data }
  } else {
    eventos.value.push({ ...data, id: Date.now(), confirmado: false, veces_pospuesto: 0 })
  }
}

function onEditarPlazo(plazo) {
  plazoEditar.value = plazo
  modalPlazo.value  = true
}

function onCumplirPlazo(id) {
  const p = plazos.value.find(p => p.id === id)
  if (p) p.estado = 'cumplido'
}

function onEliminarPlazo(id) {
  plazos.value = plazos.value.filter(p => p.id !== id)
}

function onPlazoGuardado(data) {
  if (data.id) {
    const idx = plazos.value.findIndex(p => p.id === data.id)
    if (idx !== -1) plazos.value[idx] = { ...plazos.value[idx], ...data }
  } else {
    plazos.value.unshift({ ...data, id: Date.now(), estado: 'vigente' })
  }
}
</script>
