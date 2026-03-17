<template>
  <div class="space-y-4">

    <!-- Resumen semáforo — actúan como filtros -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <button
        v-for="s in semaforo"
        :key="s.estado"
        @click="toggleFiltroEstado(s.estado)"
        class="rounded-xl p-4 text-center transition-all"
        :style="{
          backgroundColor: s.color + '15',
          border: filtros.estado === s.estado
            ? `2px solid ${s.color}`
            : `1px solid ${s.color}44`,
          transform: filtros.estado === s.estado ? 'scale(1.03)' : 'scale(1)',
          boxShadow: filtros.estado === s.estado ? `0 0 0 3px ${s.color}22` : 'none',
        }"
      >
        <p class="text-2xl font-bold" :style="{ color: s.color }">{{ s.count }}</p>
        <p class="text-xs mt-1 font-medium" :style="{ color: s.color }">{{ s.label }}</p>
        <p v-if="filtros.estado === s.estado" class="text-xs mt-1 opacity-70" :style="{ color: s.color }">✓ Filtro activo</p>
      </button>
    </div>

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input v-model="filtros.busqueda" placeholder="Buscar plazo o expediente..."
          class="bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }" />
        <select v-model="filtros.tipo" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos los tipos</option>
          <option>Apelación</option>
          <option>Contestación de demanda</option>
          <option>Recurso de revisión</option>
          <option>Ofrecimiento de pruebas</option>
          <option>Amparo directo</option>
          <option>Amparo indirecto</option>
          <option>Otro</option>
        </select>
      </div>
      <!-- Indicador de filtro activo -->
      <div v-if="filtros.estado" class="flex items-center gap-2 mt-2">
        <span class="text-xs text-t-muted">Filtrando por:</span>
        <span class="text-xs px-2 py-0.5 rounded-full font-medium" :style="{ backgroundColor: estadoColor(filtros.estado) + '22', color: estadoColor(filtros.estado) }">
          {{ estadoLabel(filtros.estado) }}
        </span>
        <button @click="filtros.estado = ''" class="text-xs text-t-muted hover:text-t-primary transition-colors ml-1">✕ Quitar filtro</button>
      </div>
    </div>

    <!-- Lista -->
    <div class="space-y-3">
      <div v-if="plazosFiltrados.length === 0" class="text-center py-12 bg-surface border border-elevated rounded-xl">
        <p class="text-4xl mb-3">⏳</p>
        <p class="text-t-secondary font-medium">Sin plazos</p>
      </div>

      <div
        v-for="plazo in plazosFiltrados"
        :key="plazo.id"
        class="bg-surface border rounded-xl p-5 transition-colors"
        :style="{ borderColor: estadoColor(plazo.estado) + (plazo.estado === 'vencido' || plazo.estado === 'proximo' ? '66' : '33') }"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <!-- Semáforo -->
            <div class="w-3 h-3 rounded-full flex-shrink-0 mt-1.5" :style="{ backgroundColor: estadoColor(plazo.estado) }"></div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1">
                <p class="text-t-primary font-semibold text-sm">{{ plazo.tipo }}</p>
                <span class="text-xs px-2 py-0.5 rounded-full font-medium" :style="{ backgroundColor: estadoColor(plazo.estado) + '22', color: estadoColor(plazo.estado) }">
                  {{ estadoLabel(plazo.estado) }}
                </span>
              </div>
              <p v-if="plazo.descripcion" class="text-t-secondary text-sm mb-2">{{ plazo.descripcion }}</p>
              <div class="flex flex-wrap gap-4 text-xs text-t-muted">
                <span>📁 {{ plazo.expediente }}</span>
                <span>👤 {{ plazo.responsable }}</span>
                <span>📅 Notificado: {{ formatFecha(plazo.fechaNotificacion) }}</span>
                <span>⏱ {{ plazo.dias }} días {{ plazo.tipoConteo === 'habiles' ? 'hábiles' : 'naturales' }}</span>
              </div>
            </div>
          </div>

          <!-- Fecha límite -->
          <div class="text-right flex-shrink-0">
            <p class="text-xs text-t-muted mb-1">Fecha límite</p>
            <p class="font-bold text-sm" :style="{ color: estadoColor(plazo.estado) }">{{ formatFecha(plazo.fechaLimite) }}</p>
            <p v-if="plazo.estado !== 'cumplido'" class="text-xs mt-0.5" :style="{ color: estadoColor(plazo.estado) }">
              {{ diasRestantes(plazo.fechaLimite) }}
            </p>
          </div>
        </div>

        <!-- Acciones -->
        <div class="flex gap-2 mt-4 pt-4" style="border-top: 1px solid var(--border)">
          <button v-if="plazo.estado !== 'cumplido'" @click="$emit('cumplir', plazo.id)"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style="background-color: #16a34a22; color: #16a34a; border: 1px solid #16a34a44">
            ✅ Marcar cumplido
          </button>
          <button v-if="plazo.estado !== 'cumplido'" @click="$emit('editar', plazo)"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-t-secondary hover:bg-elevated transition-colors border"
            :style="{ borderColor: 'var(--border)' }">
            ✏️ Editar
          </button>
          <button @click="$emit('eliminar', plazo.id)"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors border ml-auto"
            style="border-color: #dc262644; color: #dc2626">
            🗑 Eliminar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({ plazos: Array })
defineEmits(['editar', 'cumplir', 'eliminar'])

const filtros = ref({ busqueda: '', estado: '', tipo: '' })

const semaforo = computed(() => [
  { estado: 'vencido',  label: 'Vencidos',          color: '#dc2626', count: props.plazos.filter(p => p.estado === 'vencido').length },
  { estado: 'proximo',  label: 'Próximos a vencer',  color: '#d97706', count: props.plazos.filter(p => p.estado === 'proximo').length },
  { estado: 'vigente',  label: 'Vigentes',            color: '#2563eb', count: props.plazos.filter(p => p.estado === 'vigente').length },
  { estado: 'cumplido', label: 'Cumplidos',           color: '#16a34a', count: props.plazos.filter(p => p.estado === 'cumplido').length },
])

const plazosFiltrados = computed(() => {
  return props.plazos.filter(p => {
    const q = filtros.value.busqueda.toLowerCase()
    if (q && !p.tipo.toLowerCase().includes(q) && !p.expediente.toLowerCase().includes(q)) return false
    if (filtros.value.estado && p.estado !== filtros.value.estado) return false
    if (filtros.value.tipo   && p.tipo   !== filtros.value.tipo)   return false
    return true
  }).sort((a, b) => {
    const orden = { vencido: 0, proximo: 1, vigente: 2, cumplido: 3 }
    return (orden[a.estado] ?? 4) - (orden[b.estado] ?? 4)
  })
})

function toggleFiltroEstado(estado) {
  filtros.value.estado = filtros.value.estado === estado ? '' : estado
}

function estadoColor(e) {
  return { vigente: '#2563eb', proximo: '#d97706', vencido: '#dc2626', cumplido: '#16a34a' }[e] ?? '#6b7280'
}
function estadoLabel(e) {
  return { vigente: 'Vigente', proximo: '⚠️ Próximo a vencer', vencido: '🔴 Vencido', cumplido: '✅ Cumplido' }[e] ?? e
}
function formatFecha(f) {
  return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}
function diasRestantes(fechaLimite) {
  const hoy  = new Date(); hoy.setHours(0,0,0,0)
  const fin  = new Date(fechaLimite + 'T12:00:00')
  const diff = Math.round((fin - hoy) / 86400000)
  if (diff < 0)  return `Venció hace ${Math.abs(diff)} día${Math.abs(diff) !== 1 ? 's' : ''}`
  if (diff === 0) return 'Vence hoy'
  return `${diff} día${diff !== 1 ? 's' : ''} restante${diff !== 1 ? 's' : ''}`
}
</script>