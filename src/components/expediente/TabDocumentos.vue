<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-t-secondary text-sm">{{ documentos.length }} documento{{ documentos.length !== 1 ? 's' : '' }}</p>
      <div class="flex gap-2">
        <button @click="modalSubir = true" class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-white transition-colors" style="background-color: var(--accent)">
          ⬆️ Subir
        </button>
        <button class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors border text-t-secondary hover:bg-elevated" style="border-color: var(--border)">
          ☁️ OneDrive
        </button>
      </div>
    </div>

    <!-- Cards -->
    <div v-if="documentos.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="doc in documentos"
        :key="doc.id"
        class="rounded-xl p-4 transition-all hover:shadow-lg cursor-pointer group"
        style="background-color: var(--bg-elevated); border: 1px solid var(--border)"
        @click="$emit('abrir', doc)"
      >
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-center gap-2">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0" :style="{ backgroundColor: tipoColor(doc.tipo) + '22' }">
              {{ tipoIcono(doc.tipo) }}
            </div>
            <span class="text-xs font-bold uppercase px-2 py-1 rounded" :style="{ backgroundColor: tipoColor(doc.tipo) + '22', color: tipoColor(doc.tipo) }">
              .{{ doc.tipo }}
            </span>
          </div>
          <StatusBadge :status="doc.estado" />
        </div>
        <p class="text-t-primary text-sm font-medium leading-snug mb-1">{{ doc.nombre }}</p>
        <p class="text-t-muted text-xs">{{ doc.autor }} · {{ doc.fecha }}</p>
        <p v-if="doc.versiones > 1" class="text-t-muted text-xs mt-1">📄 {{ doc.versiones }} versiones</p>

        <!-- Acciones hover -->
        <div class="flex flex-wrap gap-1.5 mt-3 pt-3 opacity-0 group-hover:opacity-100 transition-opacity" style="border-top: 1px solid var(--border)">
          <button @click.stop="$emit('abrir', doc)" class="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-colors text-t-secondary hover:text-t-primary hover:bg-surface">
            👁️ <span>Ver</span>
          </button>
          <button @click.stop class="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-colors text-t-secondary hover:text-t-primary hover:bg-surface">
            ⬇️ <span>Descargar</span>
          </button>
          <button v-if="['docx','doc'].includes(doc.tipo)" @click.stop class="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-colors text-t-secondary hover:text-t-primary hover:bg-surface">
            ✏️ <span>Editar</span>
          </button>
          <button @click.stop="docParaVersiones = doc; modalVersionesLocal = true" class="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg transition-colors text-t-secondary hover:text-t-primary hover:bg-surface">
            🕐 <span>Versiones</span>
          </button>
        </div>
      </div>
    </div>

    <EmptyState
      v-else
      icon="📂"
      title="Sin documentos"
      description="Sube el primer documento a esta sección"
      action-label="Subir documento"
      @action="modalSubir = true"
    />

    <!-- Modal subir -->
    <div v-if="modalSubir" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color: rgba(0,0,0,0.7)" @click.self="modalSubir = false">
      <div class="w-full max-w-md rounded-2xl p-6" style="background-color: var(--bg-surface); border: 1px solid var(--border)">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-t-primary font-semibold">Subir documento</h3>
          <button @click="modalSubir = false" class="text-t-muted hover:text-t-primary">✕</button>
        </div>
        <div class="space-y-4">
          <input v-model="nuevoDoc.nombre" placeholder="Nombre del documento..." class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          <div
            class="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors"
            :style="{ borderColor: arrastando ? 'var(--accent)' : 'var(--border)', backgroundColor: arrastando ? 'var(--accent-soft)' : 'transparent' }"
            @dragover.prevent="arrastando = true"
            @dragleave="arrastando = false"
            @drop.prevent="soltarArchivo"
            @click="$refs.inputArchivo.click()"
          >
            <p class="text-3xl mb-2">📎</p>
            <p class="text-t-secondary text-sm font-medium">Arrastra tu archivo aquí</p>
            <p class="text-t-muted text-xs mt-1">o haz clic para buscar</p>
            <p class="text-t-muted text-xs mt-2">PDF, DOCX, XLSX, JPG, PNG · Máx. 50MB</p>
            <input ref="inputArchivo" type="file" class="hidden" @change="seleccionarArchivo" />
          </div>
          <p v-if="nuevoDoc.archivo" class="text-t-primary text-sm text-center">✅ {{ nuevoDoc.archivo }}</p>
          <button @click="modalSubir = false" class="w-full py-2.5 rounded-lg text-white text-sm font-medium" style="background-color: var(--accent)">
            Subir documento
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import StatusBadge from '../StatusBadge.vue'
import EmptyState  from '../EmptyState.vue'

defineProps({ categoria: String, documentos: Array })
defineEmits(['abrir'])

const modalSubir         = ref(false)
const arrastando         = ref(false)
const nuevoDoc           = ref({ nombre: '', archivo: null })

function tipoIcono(tipo) {
  return { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊', jpg: '🖼️', png: '🖼️' }[tipo] ?? '📎'
}
function tipoColor(tipo) {
  return { pdf: '#dc2626', docx: '#2563eb', doc: '#2563eb', xlsx: '#16a34a', xls: '#16a34a', jpg: '#d97706', png: '#d97706' }[tipo] ?? '#6b7280'
}
function estadoStyle(estado) {
  return {
    'Verificado':         { backgroundColor: '#16a34a22', color: '#16a34a' },
    'Pendiente revisión': { backgroundColor: '#d9770622', color: '#d97706' },
    'Falta firma':        { backgroundColor: '#2563eb22', color: '#2563eb' },
    'Rechazado':          { backgroundColor: '#dc262622', color: '#dc2626' },
  }[estado] ?? {}
}
function soltarArchivo(e) {
  arrastando.value = false
  const f = e.dataTransfer.files[0]
  if (f) nuevoDoc.value.archivo = f.name
}
function seleccionarArchivo(e) {
  const f = e.target.files[0]
  if (f) nuevoDoc.value.archivo = f.name
}
</script>
