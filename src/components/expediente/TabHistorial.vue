<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between">
      <p class="text-t-secondary text-sm">{{ historial.length }} entradas en el historial</p>
      <button
        @click="$emit('agregar')"
        class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white transition-colors"
        style="background-color: var(--accent)"
      >
        + Agregar actualización
      </button>
    </div>

    <!-- Línea de tiempo -->
    <div class="relative">
      <div class="absolute left-4 top-0 bottom-0 w-0.5" style="background-color: var(--border)"></div>
      <div class="space-y-4">
        <div v-for="entrada in historial" :key="entrada.id" class="relative flex gap-4 pl-10">
          <div class="absolute left-2.5 top-3 w-3 h-3 rounded-full ring-4" :style="{ backgroundColor: 'var(--accent)', outlineColor: 'var(--bg-surface)' }"></div>
          <div class="flex-1 rounded-xl p-4" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
            <div class="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div class="flex items-center gap-2">
                <span class="text-t-muted text-xs">{{ entrada.fecha }}</span>
                <span class="text-t-muted text-xs">·</span>
                <span class="text-t-secondary text-xs font-medium">{{ entrada.usuario }}</span>
              </div>
              <span
                class="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                :style="entrada.visibleCliente
                  ? { backgroundColor: '#16a34a22', color: '#16a34a' }
                  : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }"
              >
                {{ entrada.visibleCliente ? '👁️ Visible al cliente' : '🔒 Solo interno' }}
              </span>
            </div>
            <p class="text-t-primary text-sm">{{ entrada.descripcion }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({ historial: Array })
defineEmits(['agregar'])
</script>
