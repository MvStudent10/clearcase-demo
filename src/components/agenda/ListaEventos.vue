<template>
  <div class="space-y-4">

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input v-model="filtros.busqueda" placeholder="Buscar evento..."
          class="md:col-span-2 bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }" />
        <select v-model="filtros.urgencia" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todas las urgencias</option>
          <option value="normal">Normal</option>
          <option value="importante">Importante</option>
          <option value="urgente">Urgente</option>
          <option value="critico">Crítico</option>
        </select>
        <select v-model="filtros.confirmado" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos</option>
          <option value="pendiente">Pendientes</option>
          <option value="confirmado">Confirmados</option>
        </select>
      </div>
    </div>

    <!-- Lista -->
    <div class="bg-surface border border-elevated rounded-xl overflow-hidden">
      <div v-if="eventosFiltrados.length === 0" class="text-center py-12">
        <p class="text-4xl mb-3">🗓️</p>
        <p class="text-t-secondary font-medium">Sin eventos</p>
        <p class="text-t-muted text-sm mt-1">No hay eventos con los filtros aplicados</p>
      </div>
      <div v-for="(grupo, fecha) in eventosAgrupados" :key="fecha">
        <!-- Encabezado de fecha -->
        <div class="px-5 py-2.5 flex items-center gap-3" style="border-bottom: 1px solid var(--border); background-color: var(--bg-elevated)">
          <span class="text-t-secondary text-xs font-semibold uppercase tracking-wide">{{ formatearFecha(fecha) }}</span>
          <span v-if="esPasado(fecha)" class="text-xs px-2 py-0.5 rounded-full" style="background-color: #6b728022; color: #6b7280">Pasado</span>
          <span v-else-if="esHoy(fecha)" class="text-xs px-2 py-0.5 rounded-full" style="background-color: var(--accent-soft); color: var(--accent)">Hoy</span>
        </div>
        <!-- Eventos del día -->
        <div v-for="ev in grupo" :key="ev.id" class="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-elevated" style="border-bottom: 1px solid var(--border)">
          <!-- Hora -->
          <div class="w-14 text-center flex-shrink-0">
            <p class="text-t-primary text-sm font-mono font-medium">{{ ev.hora }}</p>
          </div>
          <!-- Indicador urgencia -->
          <div class="w-1 h-12 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) }"></div>
          <!-- Info -->
          <div class="flex-1 min-w-0">
            <p class="text-t-primary text-sm font-medium truncate">{{ ev.titulo }}</p>
            <div class="flex flex-wrap items-center gap-2 mt-0.5">
              <span class="text-t-muted text-xs">{{ ev.tipo }}</span>
              <span v-if="ev.expediente" class="text-xs font-mono" style="color: var(--accent)">{{ ev.expediente }}</span>
              <span class="text-t-muted text-xs">· {{ ev.abogado }}</span>
            </div>
          </div>
          <!-- Badges -->
          <div class="flex items-center gap-2 flex-shrink-0">
            <span class="text-xs px-2 py-1 rounded-full font-medium hidden sm:inline" :style="{ backgroundColor: urgenciaColor(ev.urgencia) + '22', color: urgenciaColor(ev.urgencia) }">
              {{ urgenciaLabel(ev.urgencia) }}
            </span>
            <span v-if="ev.veces_pospuesto > 0" class="text-xs text-t-muted">↻{{ ev.veces_pospuesto }}</span>
          </div>
          <!-- Acciones -->
          <div class="flex gap-1 flex-shrink-0">
            <button v-if="!ev.confirmado" @click="$emit('confirmar', ev.id)" class="text-xs px-2.5 py-1.5 rounded-lg transition-colors border" style="border-color: #16a34a44; color: #16a34a">✓</button>
            <button @click="$emit('editar', ev)" class="text-xs px-2.5 py-1.5 rounded-lg text-t-secondary hover:bg-elevated transition-colors border" :style="{ borderColor: 'var(--border)' }">✏️</button>
            <button @click="$emit('eliminar', ev.id)" class="text-xs px-2.5 py-1.5 rounded-lg transition-colors border" style="border-color: #dc262644; color: #dc2626">🗑</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ eventos: Array })
defineEmits(['editar', 'eliminar', 'confirmar'])

const filtros = ref({ busqueda: '', urgencia: '', confirmado: '' })

const eventosFiltrados = computed(() => {
  return props.eventos.filter(e => {
    const q = filtros.value.busqueda.toLowerCase()
    if (q && !e.titulo.toLowerCase().includes(q)) return false
    if (filtros.value.urgencia  && e.urgencia !== filtros.value.urgencia) return false
    if (filtros.value.confirmado === 'pendiente'  &&  e.confirmado) return false
    if (filtros.value.confirmado === 'confirmado' && !e.confirmado) return false
    return true
  }).sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`))
})

const eventosAgrupados = computed(() => {
  const grupos = {}
  eventosFiltrados.value.forEach(e => {
    if (!grupos[e.fecha]) grupos[e.fecha] = []
    grupos[e.fecha].push(e)
  })
  return grupos
})

const hoyStr = new Date().toISOString().split('T')[0]

function esHoy(f)    { return f === hoyStr }
function esPasado(f) { return f < hoyStr }

function formatearFecha(f) {
  return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
}
function urgenciaColor(u) {
  return { normal: '#6b7280', importante: '#2563eb', urgente: '#d97706', critico: '#dc2626' }[u] ?? '#6b7280'
}
function urgenciaLabel(u) {
  return { normal: 'Normal', importante: 'Importante', urgente: 'Urgente', critico: 'Crítico' }[u] ?? u
}
</script>
