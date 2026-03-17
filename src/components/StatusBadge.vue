<template>
  <span
    class="inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium"
    :style="badgeStyle"
  >
    <span v-if="dot" class="w-1.5 h-1.5 rounded-full mr-1.5" :style="{ backgroundColor: color }"></span>
    {{ label ?? status }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
  label:  { type: String, default: null },
  dot:    { type: Boolean, default: false },
  // Override manual de color (opcional)
  customColor: { type: String, default: null },
})

// Mapa centralizado de estados del sistema
const statusMap = {
  // Expedientes
  'Activo':              { color: '#16a34a' },
  'Urgente':             { color: '#dc2626' },
  'Por cerrar':          { color: '#d97706' },
  'Suspendido':          { color: '#6b7280' },
  'Cerrado':             { color: '#374151' },
  'En proceso':          { color: '#2563eb' },

  // Documentos
  'Verificado':          { color: '#16a34a' },
  'Pendiente revisión':  { color: '#d97706' },
  'Falta firma':         { color: '#2563eb' },
  'Rechazado':           { color: '#dc2626' },

  // Plazos
  'vigente':             { color: '#2563eb' },
  'proximo':             { color: '#d97706' },
  'vencido':             { color: '#dc2626' },
  'cumplido':            { color: '#16a34a' },

  // Usuarios
  'Administrador':       { color: '#6366f1' },
  'Abogado':             { color: '#2563eb' },
  'Asistente':           { color: '#d97706' },
  'Recepción':           { color: '#16a34a' },

  // Urgencias agenda
  'normal':              { color: '#6b7280' },
  'importante':          { color: '#2563eb' },
  'urgente':             { color: '#d97706' },
  'critico':             { color: '#dc2626' },

  // Genérico
  'Activo (usuario)':    { color: '#16a34a' },
  'Inactivo':            { color: '#6b7280' },
}

const color = computed(() =>
  props.customColor ?? statusMap[props.status]?.color ?? '#6b7280'
)

const badgeStyle = computed(() => ({
  backgroundColor: color.value + '22',
  color:           color.value,
}))
</script>
