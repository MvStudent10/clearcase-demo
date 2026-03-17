<template>
  <div
    v-if="modelValue && documento"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.85)"
    @click.self="$emit('update:modelValue', false)"
  >
    <div class="w-full max-w-4xl max-h-[90vh] rounded-2xl flex flex-col" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 flex-shrink-0" style="border-bottom: 1px solid var(--border)">
        <div class="flex items-center gap-3">
          <span class="text-2xl">{{ tipoIcono(documento.tipo) }}</span>
          <div>
            <p class="text-t-primary font-semibold">{{ documento.nombre }}</p>
            <p class="text-t-muted text-xs">{{ documento.autor }} · {{ documento.fecha }} · v{{ documento.versiones }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs px-2 py-1 rounded-full" :style="estadoStyle(documento.estado)">{{ documento.estado }}</span>
          <button @click="$emit('update:modelValue', false)" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
        </div>
      </div>

      <!-- Preview -->
      <div class="flex-1 overflow-hidden flex items-center justify-center p-6 min-h-64">
        <!-- PDF -->
        <div v-if="documento.tipo === 'pdf'" class="w-full h-96 rounded-xl flex flex-col items-center justify-center gap-4" style="background-color: var(--bg-elevated); border: 2px dashed var(--border)">
          <span class="text-6xl">📄</span>
          <p class="text-t-primary font-medium">{{ documento.nombre }}</p>
          <p class="text-t-muted text-sm">Vista previa de PDF disponible en producción</p>
          <p class="text-t-muted text-xs">(Requiere backend — Etapa 4)</p>
        </div>
        <!-- DOCX -->
        <div v-else-if="['docx','doc'].includes(documento.tipo)" class="w-full h-96 rounded-xl flex flex-col items-center justify-center gap-4" style="background-color: var(--bg-elevated); border: 2px dashed var(--border)">
          <span class="text-6xl">📝</span>
          <p class="text-t-primary font-medium">{{ documento.nombre }}</p>
          <p class="text-t-muted text-sm">Documento Word — abre en Microsoft Word</p>
          <button class="px-4 py-2 rounded-lg text-white text-sm" style="background-color: var(--accent)">✏️ Abrir en Word</button>
        </div>
        <!-- Excel -->
        <div v-else-if="['xlsx','xls'].includes(documento.tipo)" class="w-full h-96 rounded-xl flex flex-col items-center justify-center gap-4" style="background-color: var(--bg-elevated); border: 2px dashed var(--border)">
          <span class="text-6xl">📊</span>
          <p class="text-t-primary font-medium">{{ documento.nombre }}</p>
          <p class="text-t-muted text-sm">Hoja de cálculo Excel</p>
        </div>
      </div>

      <!-- Footer con acciones -->
      <div class="flex items-center justify-between px-5 py-4 flex-shrink-0" style="border-top: 1px solid var(--border)">
        <div class="flex gap-2">
          <button @click="$emit('verVersiones', documento)" class="px-3 py-2 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
            🕐 Ver versiones ({{ documento.versiones }})
          </button>
        </div>
        <div class="flex gap-2">
          <button @click="$emit('verificar', documento)" class="px-3 py-2 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" style="border-color: var(--border)">
            ✅ Verificar
          </button>
          <button class="px-4 py-2 rounded-lg text-white text-sm transition-colors" style="background-color: var(--accent)">
            ⬇️ Descargar
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
defineProps({ modelValue: Boolean, documento: Object })
defineEmits(['update:modelValue', 'verVersiones', 'verificar'])

function tipoIcono(tipo) {
  const map = { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊', jpg: '🖼️', png: '🖼️' }
  return map[tipo] ?? '📎'
}
function estadoStyle(estado) {
  const map = {
    'Verificado':         { backgroundColor: '#16a34a22', color: '#16a34a' },
    'Pendiente revisión': { backgroundColor: '#d9770622', color: '#d97706' },
    'Falta firma':        { backgroundColor: '#2563eb22', color: '#2563eb' },
    'Rechazado':          { backgroundColor: '#dc262622', color: '#dc2626' },
  }
  return map[estado] ?? {}
}
</script>
