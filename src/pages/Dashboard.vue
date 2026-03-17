<template>
  <div class="space-y-6">

    <!-- Alertas críticas del día -->
    <div v-if="alertasCriticas.length" class="rounded-xl p-4" :style="{ backgroundColor: 'var(--alert-bg)', border: '1px solid var(--alert-border)' }">
      <div class="flex items-center gap-2 mb-3">
        <span class="text-lg">🚨</span>
        <h3 class="font-semibold text-sm" :style="{ color: 'var(--alert-text)' }">Alertas críticas — Requieren confirmación</h3>
      </div>
      <div class="space-y-2">
        <div
          v-for="alerta in alertasCriticas"
          :key="alerta.id"
          class="flex items-center justify-between rounded-lg px-4 py-2.5"
          :style="{ backgroundColor: 'var(--alert-border)22' }"
        >
          <div>
            <p class="text-sm font-medium" :style="{ color: 'var(--alert-text)' }">{{ alerta.titulo }}</p>
            <p class="text-xs" :style="{ color: 'var(--alert-sub)' }">{{ alerta.expediente }} · {{ alerta.hora }}</p>
          </div>
          <button class="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded-lg transition-colors font-medium">
            Confirmar
          </button>
        </div>
      </div>
    </div>

    <!-- Métricas -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <MetricCard
        v-for="m in metricas"
        :key="m.label"
        :label="m.label"
        :value="m.value"
        :icon="m.icon"
        :delta="m.delta"
      />
    </div>

    <!-- Fila: Actividad reciente + Casos urgentes -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

      <!-- Actividad reciente -->
      <div class="lg:col-span-2 bg-surface border border-elevated rounded-xl p-5">
        <h3 class="text-t-primary font-semibold text-sm mb-4">Actividad reciente</h3>
        <div class="space-y-3">
          <div
            v-for="item in actividad"
            :key="item.id"
            class="flex items-start gap-3 pb-3 border-b border-elevated last:border-0 last:pb-0"
          >
            <div class="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-sm flex-shrink-0">
              {{ item.icon }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-t-secondary text-sm">{{ item.descripcion }}</p>
              <p class="text-t-muted text-xs mt-0.5">{{ item.usuario }} · {{ item.tiempo }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Casos urgentes -->
      <div class="bg-surface border border-elevated rounded-xl p-5">
        <h3 class="text-t-primary font-semibold text-sm mb-4">Requieren atención</h3>
        <div class="space-y-3">
          <div
            v-for="caso in casosUrgentes"
            :key="caso.id"
            class="p-3 rounded-lg bg-elevated cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-mono text-t-muted">{{ caso.numero }}</span>
              <span
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="urgenciaClass(caso.urgencia)"
              >
                {{ caso.urgencia }}
              </span>
            </div>
            <p class="text-t-primary text-sm font-medium truncate">{{ caso.cliente }}</p>
            <p class="text-t-muted text-xs mt-0.5">{{ caso.tipo }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Distribución por tipo -->
    <div class="bg-surface border border-elevated rounded-xl p-5">
      <h3 class="text-t-primary font-semibold text-sm mb-4">Distribución por tipo de caso</h3>
      <div class="space-y-3">
        <div v-for="tipo in distribucion" :key="tipo.nombre" class="flex items-center gap-3">
          <span class="text-t-secondary text-sm w-24 flex-shrink-0">{{ tipo.nombre }}</span>
          <div class="flex-1 bg-elevated rounded-full h-2">
            <div
              class="h-2 rounded-full transition-all"
              :class="tipo.color"
              :style="{ width: tipo.porcentaje + '%' }"
            ></div>
          </div>
          <span class="text-t-muted text-sm w-8 text-right">{{ tipo.total }}</span>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import MetricCard from '../components/MetricCard.vue'

const alertasCriticas = [
  { id: 1, titulo: 'Audiencia preliminar — Caso Hernández', expediente: 'EXP-2026-0023', hora: 'Hoy 10:00 AM' },
  { id: 2, titulo: 'Vencimiento de contrato — Caso Martínez', expediente: 'EXP-2026-0041', hora: 'Hoy 12:00 PM' },
]

const metricas = [
  { label: 'Casos activos',      value: '47',  icon: '📁', delta: '+3 este mes' },
  { label: 'Cerrados este mes',  value: '8',   icon: '✅', delta: '+2 vs mes ant.' },
  { label: 'Alertas pendientes', value: '12',  icon: '🔔', delta: '3 críticas' },
  { label: 'Documentos',         value: '284', icon: '📄', delta: '+18 esta semana' },
]

const actividad = [
  { id: 1, icon: '📁', descripcion: 'Expediente EXP-2026-0047 creado — Caso García Divorcio', usuario: 'Lic. Rodríguez', tiempo: 'Hace 5 min' },
  { id: 2, icon: '📄', descripcion: 'Documento verificado — Acta de matrimonio EXP-2026-0041', usuario: 'Lic. González', tiempo: 'Hace 23 min' },
  { id: 3, icon: '📅', descripcion: 'Audiencia agendada — EXP-2026-0023 para el 20 de Marzo', usuario: 'Lic. Rodríguez', tiempo: 'Hace 1 hora' },
  { id: 4, icon: '👥', descripcion: 'Cliente registrado — Roberto Méndez Torres', usuario: 'Recepción', tiempo: 'Hace 2 horas' },
  { id: 5, icon: '📄', descripcion: 'Nueva versión de contrato — EXP-2026-0038 v3', usuario: 'Lic. González', tiempo: 'Hace 3 horas' },
]

const casosUrgentes = [
  { id: 1, numero: 'EXP-2026-0023', cliente: 'María Hernández', tipo: 'Familiar',  urgencia: 'Crítico' },
  { id: 2, numero: 'EXP-2026-0041', cliente: 'Carlos Martínez', tipo: 'Mercantil', urgencia: 'Urgente' },
  { id: 3, numero: 'EXP-2026-0031', cliente: 'Ana López',       tipo: 'Civil',     urgencia: 'Importante' },
]

const distribucion = [
  { nombre: 'Familiar',  total: 18, porcentaje: 38, color: 'bg-accent' },
  { nombre: 'Civil',     total: 12, porcentaje: 26, color: 'bg-blue-500' },
  { nombre: 'Mercantil', total: 9,  porcentaje: 19, color: 'bg-green-500' },
  { nombre: 'Penal',     total: 5,  porcentaje: 11, color: 'bg-yellow-500' },
  { nombre: 'Laboral',   total: 3,  porcentaje: 6,  color: 'bg-red-500' },
]

function urgenciaClass(urgencia) {
  const map = {
    'Crítico':    'bg-red-900 text-red-300',
    'Urgente':    'bg-orange-900 text-orange-300',
    'Importante': 'bg-blue-900 text-blue-300',
    'Normal':     'bg-gray-700 text-gray-300',
  }
  return map[urgencia] ?? 'bg-gray-700 text-gray-300'
}
</script>