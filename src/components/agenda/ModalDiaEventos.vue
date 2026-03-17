<template>
  <div v-if="modelValue && fecha" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color:rgba(0,0,0,0.8)" @click.self="$emit('update:modelValue', false)">
    <div class="w-full max-w-lg rounded-2xl" style="background-color:var(--bg-surface);border:1px solid var(--border)">

      <div class="flex items-center justify-between px-5 py-4" style="border-bottom:1px solid var(--border)">
        <div>
          <h3 class="text-t-primary font-semibold">Eventos del día</h3>
          <p class="text-t-muted text-xs mt-0.5 capitalize">{{ formatFecha(fecha) }}</p>
        </div>
        <div class="flex gap-2">
          <button @click="$emit('nuevo', fecha)" class="px-3 py-1.5 rounded-lg text-xs text-white" style="background-color:var(--accent)">+ Agregar</button>
          <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
        </div>
      </div>

      <div class="p-5">
        <div v-if="eventos.length" class="space-y-3">
          <div
            v-for="ev in eventosSorted"
            :key="ev.id"
            class="flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-colors hover:bg-elevated"
            style="border:1px solid var(--border)"
            @click="$emit('editar', ev)"
          >
            <div class="w-1 h-12 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) }"></div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-0.5">
                <p class="text-t-primary text-sm font-medium truncate">{{ ev.titulo }}</p>
                <span v-if="ev.confirmado" class="text-green-500 text-xs flex-shrink-0">✓ Confirmado</span>
              </div>
              <p class="text-t-muted text-xs">{{ ev.hora }} · {{ ev.tipo }} · {{ ev.abogado }}</p>
            </div>
            <span class="text-xs px-2 py-1 rounded-full flex-shrink-0" :style="{ backgroundColor: urgenciaColor(ev.urgencia) + '22', color: urgenciaColor(ev.urgencia) }">
              {{ urgenciaLabel(ev.urgencia) }}
            </span>
          </div>
        </div>
        <div v-else class="text-center py-10">
          <p class="text-4xl mb-3">📅</p>
          <p class="text-t-secondary font-medium">Sin eventos este día</p>
          <button @click="$emit('nuevo', fecha)" class="mt-4 px-4 py-2 rounded-lg text-sm text-white" style="background-color:var(--accent)">
            Agregar primer evento
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ modelValue: Boolean, fecha: String, eventos: Array })
defineEmits(['update:modelValue', 'nuevo', 'editar'])

const eventosSorted = computed(() =>
  [...(props.eventos ?? [])].sort((a, b) => a.hora.localeCompare(b.hora))
)

function formatFecha(f) {
  return new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
function urgenciaColor(u) {
  return { normal: '#6b7280', importante: '#2563eb', urgente: '#d97706', critico: '#dc2626' }[u] ?? '#6b7280'
}
function urgenciaLabel(u) {
  return { normal: 'Normal', importante: 'Importante', urgente: 'Urgente', critico: 'Crítico' }[u] ?? u
}
</script>
