<template>
  <!-- Panel lateral deslizable -->
  <div class="fixed inset-0 z-40 flex justify-end" style="background-color: rgba(0,0,0,0.5)" @click.self="$emit('cerrar')">
    <div class="w-full max-w-lg h-full overflow-y-auto flex flex-col" style="background-color: var(--bg-surface); border-left: 1px solid var(--border)">

      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 sticky top-0" style="border-bottom: 1px solid var(--border); background-color: var(--bg-surface)">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style="background-color: var(--accent)">
            {{ cliente.nombre[0] }}
          </div>
          <div>
            <p class="text-t-primary font-semibold">{{ cliente.nombre }} {{ cliente.apellidos }}</p>
            <span class="text-xs px-2 py-0.5 rounded-full"
              :style="cliente.activo ? { backgroundColor: '#16a34a22', color: '#16a34a' } : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }">
              {{ cliente.activo ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
        </div>
        <div class="flex gap-2">
          <button @click="$emit('editar', cliente)" class="px-3 py-1.5 rounded-lg text-xs text-t-secondary hover:bg-elevated border transition-colors" :style="{ borderColor: 'var(--border)' }">✏️ Editar</button>
          <button @click="$emit('cerrar')" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
        </div>
      </div>

      <div class="flex-1 p-5 space-y-6">

        <!-- Datos de contacto -->
        <div>
          <h4 class="text-t-primary font-semibold text-sm mb-3">Datos de contacto</h4>
          <div class="space-y-2 rounded-xl p-4" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
            <InfoRow label="RFC"        :value="cliente.rfc ?? 'No registrado'" :mono="!!cliente.rfc" />
            <InfoRow label="Teléfono"   :value="cliente.telefono ?? 'No registrado'" />
            <InfoRow label="Email"      :value="cliente.email ?? 'No registrado'" />
            <InfoRow label="Ciudad"     :value="cliente.ciudad ?? 'No registrado'" />
            <InfoRow label="Domicilio"  :value="cliente.domicilio ?? 'No registrado'" />
          </div>
        </div>

        <!-- Expedientes del cliente -->
        <div>
          <h4 class="text-t-primary font-semibold text-sm mb-3">Expedientes ({{ expedientesMock.length }})</h4>
          <div class="space-y-2">
            <div v-for="exp in expedientesMock" :key="exp.id" class="flex items-center justify-between p-3 rounded-xl transition-colors hover:bg-surface cursor-pointer" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
              <div>
                <p class="text-accent text-sm font-mono font-medium">{{ exp.numero }}</p>
                <p class="text-t-muted text-xs mt-0.5">{{ exp.tipo }} · {{ exp.abogado }}</p>
              </div>
              <span class="text-xs px-2.5 py-1 rounded-full font-medium" :style="{ backgroundColor: exp.estadoColor + '22', color: exp.estadoColor }">
                {{ exp.estado }}
              </span>
            </div>
            <div v-if="expedientesMock.length === 0" class="text-center py-6">
              <p class="text-t-muted text-sm">Sin expedientes registrados</p>
            </div>
          </div>
        </div>

        <!-- Notas internas -->
        <div>
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-t-primary font-semibold text-sm">Notas internas <span class="text-t-muted text-xs">(nunca visibles al cliente)</span></h4>
            <button @click="modalNota = true" class="text-xs px-3 py-1.5 rounded-lg text-white transition-colors" style="background-color: var(--accent)">+ Agregar</button>
          </div>
          <div class="space-y-2">
            <div v-for="nota in notasLocales" :key="nota.id" class="p-3 rounded-xl" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
              <p class="text-t-primary text-sm">{{ nota.texto }}</p>
              <p class="text-t-muted text-xs mt-1">{{ nota.autor }} · {{ nota.fecha }}</p>
            </div>
            <div v-if="notasLocales.length === 0" class="text-center py-6">
              <p class="text-t-muted text-sm">Sin notas internas</p>
            </div>
          </div>
        </div>

      </div>

      <!-- Modal agregar nota -->
      <div v-if="modalNota" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background-color: rgba(0,0,0,0.8)" @click.self="modalNota = false">
        <div class="w-full max-w-md rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">
          <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
            <h3 class="text-t-primary font-semibold">Nueva nota interna</h3>
            <button @click="modalNota = false" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
          </div>
          <div class="p-5 space-y-3">
            <div class="p-3 rounded-lg text-xs" style="background-color: var(--alert-bg); color: var(--alert-text); border: 1px solid var(--alert-border)">
              🔒 Esta nota es solo para el personal del despacho. El cliente nunca la verá.
            </div>
            <textarea v-model="nuevaNota" placeholder="Escribe la nota interna..." rows="4" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none resize-none" :style="{ border: '1px solid var(--border)' }"></textarea>
            <p v-if="errorNota" class="text-red-400 text-sm">{{ errorNota }}</p>
          </div>
          <div class="flex gap-3 px-5 py-4" style="border-top: 1px solid var(--border)">
            <button @click="modalNota = false" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated border" :style="{ borderColor: 'var(--border)' }">Cancelar</button>
            <button @click="guardarNota" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">Guardar nota</button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import InfoRow from '../InfoRow.vue'

const props = defineProps({ cliente: Object })
defineEmits(['cerrar', 'editar'])

const modalNota  = ref(false)
const nuevaNota  = ref('')
const errorNota  = ref('')
const notasLocales = ref([...(props.cliente.notas ?? [])])

const expedientesMock = computed(() => {
  const map = {
    1: [{ id: 1, numero: 'EXP-2026-0023', tipo: 'Familiar', abogado: 'Lic. Rodríguez', estado: 'Urgente', estadoColor: '#dc2626' }, { id: 5, numero: 'EXP-2026-0005', tipo: 'Mercantil', abogado: 'Lic. González', estado: 'Activo', estadoColor: '#16a34a' }],
    2: [{ id: 2, numero: 'EXP-2026-0041', tipo: 'Mercantil', abogado: 'Lic. González', estado: 'Urgente', estadoColor: '#dc2626' }],
    3: [{ id: 3, numero: 'EXP-2026-0038', tipo: 'Civil', abogado: 'Lic. Rodríguez', estado: 'Activo', estadoColor: '#16a34a' }],
  }
  return map[props.cliente.id] ?? []
})

function guardarNota() {
  errorNota.value = ''
  if (!nuevaNota.value.trim()) { errorNota.value = 'Escribe el contenido de la nota.'; return }
  notasLocales.value.unshift({
    id:     Date.now(),
    texto:  nuevaNota.value,
    autor:  'Lic. Rodríguez',
    fecha:  new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
  })
  nuevaNota.value = ''
  modalNota.value = false
}
</script>
