<template>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">

    <!-- Calendario compacto -->
    <div class="lg:col-span-1 bg-surface border border-elevated rounded-xl p-4">

      <!-- Navegación mes -->
      <div class="flex items-center justify-between mb-3">
        <button @click="mesAnterior" class="w-7 h-7 rounded-lg flex items-center justify-center text-t-secondary hover:bg-elevated transition-colors text-sm">←</button>
        <h3 class="text-t-primary font-semibold text-sm capitalize">{{ nombreMes }}</h3>
        <button @click="mesSiguiente" class="w-7 h-7 rounded-lg flex items-center justify-center text-t-secondary hover:bg-elevated transition-colors text-sm">→</button>
      </div>

      <!-- Días de la semana -->
      <div class="grid grid-cols-7 mb-1">
        <div v-for="dia in ['L','M','X','J','V','S','D']" :key="dia" class="text-center text-t-muted text-xs py-1">{{ dia }}</div>
      </div>

      <!-- Días del mes -->
      <div class="grid grid-cols-7 gap-0.5">
        <div v-for="n in primerDiaSemana" :key="'v'+n"></div>
        <button
          v-for="dia in diasDelMes"
          :key="dia"
          @click="seleccionarDia(dia)"
          class="relative flex flex-col items-center justify-center rounded-lg py-1 text-xs transition-all"
          :style="diaSeleccionado === fechaStr(dia)
            ? { backgroundColor: 'var(--accent)', color: 'white' }
            : esHoy(dia)
              ? { color: 'var(--accent)', fontWeight: '700' }
              : { color: 'var(--text-secondary)' }"
        >
          {{ dia }}
          <!-- Puntos de eventos (máx 3) -->
          <div class="flex gap-0.5 mt-0.5">
            <div
              v-for="(ev, i) in eventosDelDia(dia).slice(0, 3)"
              :key="i"
              class="w-1 h-1 rounded-full"
              :style="{ backgroundColor: diaSeleccionado === fechaStr(dia) ? 'rgba(255,255,255,0.8)' : urgenciaColor(ev.urgencia) }"
            ></div>
          </div>
        </button>
      </div>

      <!-- Leyenda urgencia -->
      <div class="flex flex-wrap gap-2 mt-3 pt-3" style="border-top: 1px solid var(--border)">
        <div v-for="u in urgencias" :key="u.id" class="flex items-center gap-1">
          <div class="w-2 h-2 rounded-full" :style="{ backgroundColor: u.color }"></div>
          <span class="text-t-muted text-xs">{{ u.label }}</span>
        </div>
      </div>
    </div>

    <!-- Panel derecho: eventos del día + próximos -->
    <div class="lg:col-span-2 space-y-4">

      <!-- Eventos del día seleccionado -->
      <div class="bg-surface border border-elevated rounded-xl p-4">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h4 class="text-t-primary font-semibold text-sm">
              {{ diaSeleccionado ? formatFechaCorta(diaSeleccionado) : 'Selecciona un día' }}
            </h4>
            <p v-if="diaSeleccionado" class="text-t-muted text-xs mt-0.5">{{ eventosDelDiaActual.length }} evento{{ eventosDelDiaActual.length !== 1 ? 's' : '' }}</p>
          </div>
          <button
            v-if="diaSeleccionado"
            @click="$emit('nuevo-evento', diaSeleccionado)"
            class="text-xs px-3 py-1.5 rounded-lg text-white transition-colors"
            style="background-color: var(--accent)"
          >
            + Agregar
          </button>
        </div>

        <div v-if="!diaSeleccionado" class="text-center py-8">
          <p class="text-3xl mb-2">👆</p>
          <p class="text-t-muted text-sm">Haz clic en un día del calendario</p>
        </div>

        <div v-else-if="eventosDelDiaActual.length === 0" class="text-center py-8">
          <p class="text-3xl mb-2">📅</p>
          <p class="text-t-muted text-sm">Sin eventos para este día</p>
          <button @click="$emit('nuevo-evento', diaSeleccionado)" class="mt-3 text-xs px-4 py-2 rounded-lg text-white" style="background-color: var(--accent)">
            Agregar evento
          </button>
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="ev in eventosDelDiaActual"
            :key="ev.id"
            class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-elevated"
            style="border: 1px solid var(--border)"
            @click="$emit('dia-click', diaSeleccionado)"
          >
            <div class="flex-shrink-0 text-center w-10">
              <p class="text-t-primary text-xs font-mono font-bold">{{ ev.hora }}</p>
            </div>
            <div class="w-0.5 h-8 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) }"></div>
            <div class="flex-1 min-w-0">
              <p class="text-t-primary text-sm font-medium truncate">{{ ev.titulo }}</p>
              <p class="text-t-muted text-xs">{{ ev.tipo }}{{ ev.expediente ? ' · ' + ev.expediente : '' }}</p>
            </div>
            <span v-if="ev.confirmado" class="text-green-500 text-xs flex-shrink-0">✓</span>
            <div v-else class="w-2 h-2 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) }"></div>
          </div>
        </div>
      </div>

      <!-- Próximos eventos -->
      <div class="bg-surface border border-elevated rounded-xl p-4">
        <h4 class="text-t-primary font-semibold text-sm mb-3">Próximos eventos</h4>
        <div class="space-y-2">
          <div
            v-for="ev in proximosEventos"
            :key="ev.id"
            class="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-elevated cursor-pointer"
            style="border: 1px solid var(--border)"
            @click="seleccionarDiaStr(ev.fecha)"
          >
            <div class="w-10 text-center flex-shrink-0">
              <p class="text-t-primary text-xs font-bold">{{ diaNum(ev.fecha) }}</p>
              <p class="text-t-muted text-xs uppercase">{{ mesCorto(ev.fecha) }}</p>
            </div>
            <div class="w-0.5 h-8 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) }"></div>
            <div class="flex-1 min-w-0">
              <p class="text-t-primary text-sm truncate">{{ ev.titulo }}</p>
              <p class="text-t-muted text-xs">{{ ev.hora }} · {{ ev.abogado }}</p>
            </div>
            <span class="text-xs px-2 py-0.5 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) + '22', color: urgenciaColor(ev.urgencia) }">
              {{ urgenciaLabel(ev.urgencia) }}
            </span>
          </div>
          <div v-if="proximosEventos.length === 0" class="text-center py-4">
            <p class="text-t-muted text-sm">No hay eventos próximos</p>
          </div>
        </div>
      </div>

      <!-- Nota Google Calendar -->
      <div class="rounded-xl p-3 flex items-center gap-3" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
        <span class="text-lg">📆</span>
        <div>
          <p class="text-t-secondary text-sm font-medium">Integración con Google Calendar</p>
          <p class="text-t-muted text-xs">Disponible en Etapa 4 — los eventos se sincronizarán automáticamente</p>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ eventos: Array })
defineEmits(['dia-click', 'nuevo-evento'])

const hoyDate      = new Date()
const hoyStr       = hoyDate.toISOString().split('T')[0]
const mesActual    = ref(hoyDate.getMonth())
const anioActual   = ref(hoyDate.getFullYear())
const diaSeleccionado = ref(hoyStr)

const urgencias = [
  { id: 'normal',     label: 'Normal',     color: '#6b7280' },
  { id: 'importante', label: 'Importante', color: '#2563eb' },
  { id: 'urgente',    label: 'Urgente',    color: '#d97706' },
  { id: 'critico',    label: 'Crítico',    color: '#dc2626' },
]

const nombreMes = computed(() =>
  new Date(anioActual.value, mesActual.value, 1)
    .toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
)

const diasDelMes = computed(() =>
  new Date(anioActual.value, mesActual.value + 1, 0).getDate()
)

const primerDiaSemana = computed(() => {
  const d = new Date(anioActual.value, mesActual.value, 1).getDay()
  return d === 0 ? 6 : d - 1
})

const eventosDelDiaActual = computed(() => {
  if (!diaSeleccionado.value) return []
  return props.eventos
    .filter(e => e.fecha === diaSeleccionado.value)
    .sort((a, b) => a.hora.localeCompare(b.hora))
})

const proximosEventos = computed(() => {
  return props.eventos
    .filter(e => e.fecha >= hoyStr)
    .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))
    .slice(0, 5)
})

function fechaStr(dia) {
  const m = String(mesActual.value + 1).padStart(2, '0')
  const d = String(dia).padStart(2, '0')
  return `${anioActual.value}-${m}-${d}`
}
function esHoy(dia)  { return fechaStr(dia) === hoyStr }
function eventosDelDia(dia) { return props.eventos.filter(e => e.fecha === fechaStr(dia)) }
function seleccionarDia(dia) { diaSeleccionado.value = fechaStr(dia) }
function seleccionarDiaStr(f) { diaSeleccionado.value = f }
function mesAnterior()  { if (mesActual.value === 0)  { mesActual.value = 11; anioActual.value-- } else mesActual.value-- }
function mesSiguiente() { if (mesActual.value === 11) { mesActual.value = 0;  anioActual.value++ } else mesActual.value++ }

function formatFechaCorta(f) {
  return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
}
function diaNum(f)   { return new Date(f + 'T12:00:00').getDate() }
function mesCorto(f) { return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { month: 'short' }) }
function urgenciaColor(u) { return { normal: '#6b7280', importante: '#2563eb', urgente: '#d97706', critico: '#dc2626' }[u] ?? '#6b7280' }
function urgenciaLabel(u) { return { normal: 'Normal', importante: 'Importante', urgente: 'Urgente', critico: 'Crítico' }[u] ?? u }
</script>