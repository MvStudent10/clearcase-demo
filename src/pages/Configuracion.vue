<template>
  <div class="space-y-8 max-w-4xl">

    <div>
      <h2 class="text-t-primary font-semibold text-lg">Configuración</h2>
      <p class="text-t-muted text-sm mt-1">Personaliza tu experiencia en ClearCase</p>
    </div>

    <!-- Temas -->
    <div class="bg-surface border border-elevated rounded-xl p-6">
      <h3 class="text-t-primary font-semibold mb-1">Apariencia</h3>
      <p class="text-t-muted text-sm mb-5">El tema se guarda por usuario y se aplica en todos tus dispositivos.</p>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <button
          v-for="(tema, id) in temas"
          :key="id"
          @click="themeStore.aplicarTema(id)"
          class="relative rounded-xl border-2 p-4 text-left transition-all"
          :style="themeStore.temaActivo === id
            ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 3px var(--accent-soft)' }
            : { borderColor: 'var(--border)' }"
        >
          <div class="flex gap-1.5 mb-3">
            <div v-for="(color, i) in tema.preview" :key="i" class="w-6 h-6 rounded-full border border-white/10" :style="{ backgroundColor: color }"></div>
          </div>
          <p class="text-t-primary font-medium text-sm">{{ tema.nombre }}</p>
          <p class="text-t-muted text-xs mt-0.5">{{ tema.descripcion }}</p>
          <div v-if="themeStore.temaActivo === id" class="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs" style="background-color: var(--accent)">✓</div>
        </button>
      </div>
    </div>

    <!-- Juzgados — solo Admin -->
    <div class="bg-surface border border-elevated rounded-xl p-6">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-t-primary font-semibold">Catálogo de Juzgados</h3>
          <p class="text-t-muted text-sm mt-0.5">Solo visible para Administradores</p>
        </div>
        <button
          @click="abrirModalJuzgado()"
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white transition-colors"
          style="background-color: var(--accent)"
        >
          + Agregar juzgado
        </button>
      </div>

      <!-- Buscador -->
      <input
        v-model="busquedaJuzgado"
        placeholder="Buscar juzgado..."
        class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none mb-4 transition-colors"
        :style="{ border: '1px solid var(--border)' }"
      />

      <!-- Lista -->
      <div class="space-y-2">
        <div
          v-for="juzgado in juzgadosFiltrados"
          :key="juzgado.id"
          class="flex items-center justify-between p-4 rounded-xl transition-colors"
          :style="{ border: '1px solid var(--border)', opacity: juzgado.activo ? '1' : '0.5' }"
        >
          <div class="flex items-start gap-3">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 bg-elevated">🏛️</div>
            <div>
              <div class="flex items-center gap-2">
                <p class="text-t-primary text-sm font-medium">{{ juzgado.nombre }}</p>
                <span v-if="!juzgado.activo" class="text-xs px-2 py-0.5 rounded-full" style="background-color: var(--bg-elevated); color: var(--text-muted)">Inactivo</span>
              </div>
              <p class="text-t-muted text-xs mt-0.5">{{ juzgado.tipo }} · {{ juzgado.ciudad }}</p>
              <p v-if="juzgado.juezTitular" class="text-t-muted text-xs">Juez: {{ juzgado.juezTitular }}</p>
            </div>
          </div>
          <div class="flex gap-2 flex-shrink-0">
            <button
              @click="abrirModalJuzgado(juzgado)"
              class="px-3 py-1.5 rounded-lg text-xs text-t-secondary hover:bg-elevated transition-colors border"
              :style="{ borderColor: 'var(--border)' }"
            >
              ✏️ Editar
            </button>
            <button
              @click="toggleJuzgado(juzgado)"
              class="px-3 py-1.5 rounded-lg text-xs transition-colors border"
              :style="juzgado.activo
                ? { borderColor: '#dc262644', color: '#dc2626' }
                : { borderColor: '#16a34a44', color: '#16a34a' }"
            >
              {{ juzgado.activo ? '🚫 Desactivar' : '✅ Activar' }}
            </button>
          </div>
        </div>

        <div v-if="juzgadosFiltrados.length === 0" class="text-center py-8">
          <p class="text-t-muted text-sm">No se encontraron juzgados</p>
        </div>
      </div>
    </div>

    <!-- Perfil -->
    <div class="bg-surface border border-elevated rounded-xl p-6">
      <h3 class="text-t-primary font-semibold mb-1">Perfil</h3>
      <p class="text-t-muted text-sm mb-5">Información de tu cuenta.</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="text-t-secondary text-sm block mb-1">Nombre</label>
          <input value="Manuel Vázquez" disabled class="w-full bg-input rounded-lg px-4 py-2 text-t-primary text-sm opacity-60 cursor-not-allowed" :style="{ border: '1px solid var(--border)' }" />
        </div>
        <div>
          <label class="text-t-secondary text-sm block mb-1">Rol</label>
          <input value="Administrador" disabled class="w-full bg-input rounded-lg px-4 py-2 text-t-primary text-sm opacity-60 cursor-not-allowed" :style="{ border: '1px solid var(--border)' }" />
        </div>
      </div>
      <p class="text-t-muted text-xs mt-3">Para cambiar tu información contacta al Administrador del sistema.</p>
    </div>

    <!-- Modal Juzgado -->
    <div
      v-if="modalJuzgado"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background-color: rgba(0,0,0,0.8)"
      @click.self="modalJuzgado = false"
    >
      <div class="w-full max-w-lg rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

        <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--border)">
          <h3 class="text-t-primary font-semibold">{{ juzgadoForm.id ? 'Editar juzgado' : 'Nuevo juzgado' }}</h3>
          <button @click="modalJuzgado = false" class="text-t-muted hover:text-t-primary w-8 h-8 flex items-center justify-center rounded-lg hover:bg-elevated">✕</button>
        </div>

        <div class="p-5 space-y-4">
          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Nombre del juzgado <span class="text-red-400">*</span></label>
            <input v-model="juzgadoForm.nombre" placeholder="Juzgado 1ro Civil — Villahermosa" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-t-secondary text-sm font-medium block mb-1">Tipo <span class="text-red-400">*</span></label>
              <select v-model="juzgadoForm.tipo" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
                <option value="">Seleccionar...</option>
                <option>Civil</option><option>Familiar</option><option>Mercantil</option>
                <option>Penal</option><option>Laboral</option><option>Administrativo</option>
              </select>
            </div>
            <div>
              <label class="text-t-secondary text-sm font-medium block mb-1">Ciudad / Municipio <span class="text-red-400">*</span></label>
              <input v-model="juzgadoForm.ciudad" placeholder="Villahermosa" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
            </div>
          </div>

          <div>
            <label class="text-t-secondary text-sm font-medium block mb-1">Dirección</label>
            <input v-model="juzgadoForm.direccion" placeholder="Av. Paseo Tabasco 1504, Centro..." class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="text-t-secondary text-sm font-medium block mb-1">Teléfono</label>
              <input v-model="juzgadoForm.telefono" placeholder="993 123 4567" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
            </div>
            <div>
              <label class="text-t-secondary text-sm font-medium block mb-1">Juez titular</label>
              <input v-model="juzgadoForm.juezTitular" placeholder="Dr. Ramírez López" class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none" :style="{ border: '1px solid var(--border)' }" />
            </div>
          </div>

          <p v-if="errorJuzgado" class="text-red-400 text-sm">{{ errorJuzgado }}</p>
        </div>

        <div class="flex gap-3 px-5 py-4" style="border-top: 1px solid var(--border)">
          <button @click="modalJuzgado = false" class="flex-1 py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" :style="{ borderColor: 'var(--border)' }">
            Cancelar
          </button>
          <button @click="guardarJuzgado" class="flex-1 py-2.5 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
            {{ juzgadoForm.id ? 'Guardar cambios' : 'Agregar juzgado' }}
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useThemeStore, temas } from '../stores/themeStore'

const themeStore = useThemeStore()

// ── Juzgados ──────────────────────────────────────────────
const busquedaJuzgado = ref('')
const modalJuzgado    = ref(false)
const errorJuzgado    = ref('')

const juzgadoForm = ref({
  id: null, nombre: '', tipo: '', ciudad: '',
  direccion: '', telefono: '', juezTitular: '', activo: true,
})

const juzgados = ref([
  { id: 1, nombre: 'Juzgado 1ro Civil',          tipo: 'Civil',     ciudad: 'Villahermosa', direccion: 'Av. Paseo Tabasco 1504', telefono: '993 310 0001', juezTitular: 'Dr. Ramírez López',    activo: true  },
  { id: 2, nombre: 'Juzgado 2do Familiar',        tipo: 'Familiar',  ciudad: 'Villahermosa', direccion: 'Calle Constitución 201', telefono: '993 310 0002', juezTitular: 'Dra. Méndez Torres',   activo: true  },
  { id: 3, nombre: 'Juzgado 3ro Mercantil',       tipo: 'Mercantil', ciudad: 'Villahermosa', direccion: 'Blvd. Ruiz Cortines 800', telefono: '993 310 0003', juezTitular: 'Lic. Sánchez Ruiz',   activo: true  },
  { id: 4, nombre: 'Juzgado Penal de Guardia',    tipo: 'Penal',     ciudad: 'Villahermosa', direccion: 'Av. 27 de Febrero 320',  telefono: '993 310 0004', juezTitular: 'Dr. García Morales',   activo: true  },
  { id: 5, nombre: 'Juzgado Laboral Federal',     tipo: 'Laboral',   ciudad: 'Villahermosa', direccion: 'Calle Juárez 150',       telefono: '993 310 0005', juezTitular: 'Dra. López Hernández', activo: false },
])

const juzgadosFiltrados = computed(() => {
  const q = busquedaJuzgado.value.toLowerCase()
  if (!q) return juzgados.value
  return juzgados.value.filter(j =>
    j.nombre.toLowerCase().includes(q) ||
    j.tipo.toLowerCase().includes(q) ||
    j.ciudad.toLowerCase().includes(q) ||
    (j.juezTitular && j.juezTitular.toLowerCase().includes(q))
  )
})

function abrirModalJuzgado(juzgado = null) {
  errorJuzgado.value = ''
  if (juzgado) {
    juzgadoForm.value = { ...juzgado }
  } else {
    juzgadoForm.value = { id: null, nombre: '', tipo: '', ciudad: '', direccion: '', telefono: '', juezTitular: '', activo: true }
  }
  modalJuzgado.value = true
}

function guardarJuzgado() {
  errorJuzgado.value = ''
  if (!juzgadoForm.value.nombre.trim()) { errorJuzgado.value = 'El nombre del juzgado es obligatorio.'; return }
  if (!juzgadoForm.value.tipo)          { errorJuzgado.value = 'Selecciona el tipo de juzgado.'; return }
  if (!juzgadoForm.value.ciudad.trim()) { errorJuzgado.value = 'La ciudad es obligatoria.'; return }

  if (juzgadoForm.value.id) {
    // Editar
    const idx = juzgados.value.findIndex(j => j.id === juzgadoForm.value.id)
    if (idx !== -1) juzgados.value[idx] = { ...juzgadoForm.value }
  } else {
    // Nuevo
    juzgados.value.push({ ...juzgadoForm.value, id: Date.now() })
  }
  modalJuzgado.value = false
}

function toggleJuzgado(juzgado) {
  juzgado.activo = !juzgado.activo
}
</script>