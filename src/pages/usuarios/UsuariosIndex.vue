<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-t-primary font-semibold text-lg">Control de Usuarios</h2>
        <p class="text-t-muted text-sm">{{ usuariosFiltrados.length }} usuarios registrados</p>
      </div>
      <button @click="abrirModal()" class="px-4 py-2 rounded-lg text-sm text-white font-medium" style="background-color: var(--accent)">
        + Nuevo usuario
      </button>
    </div>

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          v-model="filtros.busqueda"
          placeholder="Buscar por nombre o correo..."
          class="bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }"
        />
        <select v-model="filtros.rol" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos los roles</option>
          <option>Administrador</option>
          <option>Abogado</option>
          <option>Asistente</option>
          <option>Recepción</option>
        </select>
        <select v-model="filtros.estado" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
      </div>
    </div>

    <!-- Grid de tarjetas -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="usuario in usuariosFiltrados"
        :key="usuario.id"
        class="bg-surface border border-elevated rounded-xl p-5 transition-all"
        :style="!usuario.activo ? { opacity: '0.6' } : {}"
      >
        <!-- Avatar + info -->
        <div class="flex items-start gap-4 mb-4">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0 select-none"
            :style="{ backgroundColor: avatarColor(usuario.id) }"
          >
            {{ iniciales(usuario.nombre, usuario.apellidos) }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-t-primary font-semibold text-sm truncate">{{ usuario.nombre }} {{ usuario.apellido_paterno }} {{ usuario.apellido_materno }}</p>
            <p class="text-t-muted text-xs truncate mt-0.5">{{ usuario.email }}</p>
            <div class="flex flex-wrap items-center gap-1.5 mt-2">
              <StatusBadge :status="usuario.rol" />
              <StatusBadge :status="usuario.activo ? 'Activo' : 'Inactivo'" />
            </div>
          </div>
        </div>

        <!-- Detalles -->
        <div class="space-y-1.5 py-3" style="border-top: 1px solid var(--border); border-bottom: 1px solid var(--border)">
          <div class="flex items-center justify-between">
            <span class="text-t-muted text-xs">MFA</span>
            <span class="text-xs font-medium" :style="{ color: usuario.mfa ? '#16a34a' : '#d97706' }">
              {{ usuario.mfa ? '✅ Activado' : '⚠️ No activado' }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-t-muted text-xs">Último acceso</span>
            <span class="text-t-secondary text-xs">{{ usuario.ultimoLogin }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-t-muted text-xs">Expedientes asignados</span>
            <span class="text-t-secondary text-xs font-medium">{{ usuario.expedientes }}</span>
          </div>
        </div>

        <!-- Acciones -->
        <div class="flex gap-2 mt-4">
          <button
            @click="abrirModal(usuario)"
            class="flex-1 py-2 rounded-lg text-xs text-t-secondary hover:bg-elevated transition-colors border"
            :style="{ borderColor: 'var(--border)' }"
          >✏️ Editar</button>
          <button
            @click="abrirPermisos(usuario)"
            class="flex-1 py-2 rounded-lg text-xs text-t-secondary hover:bg-elevated transition-colors border"
            :style="{ borderColor: 'var(--border)' }"
          >🔑 Permisos</button>
          <button
            @click="toggleActivo(usuario)"
            class="py-2 px-3 rounded-lg text-xs transition-colors border"
            :style="usuario.activo
              ? { borderColor: '#dc262644', color: '#dc2626' }
              : { borderColor: '#16a34a44', color: '#16a34a' }"
          >{{ usuario.activo ? '🚫' : '✅' }}</button>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="usuariosFiltrados.length === 0" class="col-span-3">
        <EmptyState icon="👥" title="Sin usuarios" description="No hay usuarios con los filtros aplicados" />
      </div>
    </div>

    <!-- Modal usuario -->
    <ModalUsuario
      v-model="modalAbierto"
      :usuario="usuarioSeleccionado"
      @guardado="onGuardado"
    />

    <!-- Modal permisos -->
    <ModalPermisos
      v-model="modalPermisosAbierto"
      :usuario="usuarioSeleccionado"
      @guardado="onPermisosGuardados"
    />

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import StatusBadge    from '../../components/StatusBadge.vue'
import EmptyState     from '../../components/EmptyState.vue'
import ModalUsuario   from '../../components/usuarios/ModalUsuario.vue'
import ModalPermisos  from '../../components/usuarios/ModalPermisos.vue'

const modalAbierto         = ref(false)
const modalPermisosAbierto = ref(false)
const usuarioSeleccionado  = ref(null)
const filtros = ref({ busqueda: '', rol: '', estado: '' })

const usuarios = ref([
  { id: 1, nombre: 'Manuel',   apellido_paterno: 'Vázquez',   apellido_materno: 'Hernández', email: 'manuel.vazquez@garciaygallegos.mx',    rol: 'Administrador', activo: true,  mfa: true,  ultimoLogin: 'Hace 5 min',   expedientes: 0,  permisos: permisosPorRol('Administrador') },
  { id: 2, nombre: 'Carlos',   apellido_paterno: 'Rodríguez', apellido_materno: 'López',     email: 'carlos.rodriguez@garciaygallegos.mx', rol: 'Abogado',       activo: true,  mfa: true,  ultimoLogin: 'Hace 2 hrs',   expedientes: 12, permisos: permisosPorRol('Abogado') },
  { id: 3, nombre: 'Ana',      apellido_paterno: 'González',  apellido_materno: 'Martínez',  email: 'ana.gonzalez@garciaygallegos.mx',     rol: 'Abogado',       activo: true,  mfa: true,  ultimoLogin: 'Ayer 4:30 PM', expedientes: 8,  permisos: permisosPorRol('Abogado') },
  { id: 4, nombre: 'Patricia', apellido_paterno: 'Méndez',    apellido_materno: 'Torres',    email: 'patricia.mendez@garciaygallegos.mx',  rol: 'Abogado',       activo: true,  mfa: false, ultimoLogin: 'Hace 1 día',   expedientes: 5,  permisos: permisosPorRol('Abogado') },
  { id: 5, nombre: 'Sofía',    apellido_paterno: 'Ramírez',   apellido_materno: 'Cruz',      email: 'sofia.ramirez@garciaygallegos.mx',    rol: 'Asistente',     activo: true,  mfa: false, ultimoLogin: 'Hace 3 hrs',   expedientes: 0,  permisos: permisosPorRol('Asistente') },
  { id: 6, nombre: 'Jorge',    apellido_paterno: 'Herrera',   apellido_materno: 'Sánchez',   email: 'jorge.herrera@garciaygallegos.mx',    rol: 'Recepción',     activo: true,  mfa: false, ultimoLogin: 'Hoy 9:00 AM',  expedientes: 0,  permisos: permisosPorRol('Recepción') },
  { id: 7, nombre: 'Lucía',    apellido_paterno: 'Flores',    apellido_materno: 'Jiménez',   email: 'lucia.flores@garciaygallegos.mx',     rol: 'Asistente',     activo: false, mfa: false, ultimoLogin: 'Hace 1 mes',   expedientes: 0,  permisos: permisosPorRol('Asistente') },
])

const usuariosFiltrados = computed(() => {
  return usuarios.value.filter(u => {
    const q = filtros.value.busqueda.toLowerCase()
    if (q && !`${u.nombre} ${u.apellidos}`.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
    if (filtros.value.rol    && u.rol !== filtros.value.rol) return false
    if (filtros.value.estado === 'activo'   && !u.activo) return false
    if (filtros.value.estado === 'inactivo' &&  u.activo) return false
    return true
  })
})

function abrirModal(usuario = null) {
  usuarioSeleccionado.value = usuario
  modalAbierto.value = true
}

function abrirPermisos(usuario) {
  usuarioSeleccionado.value = usuario
  modalPermisosAbierto.value = true
}

function toggleActivo(usuario) {
  usuario.activo = !usuario.activo
}

function onGuardado(data) {
  if (data.id) {
    const idx = usuarios.value.findIndex(u => u.id === data.id)
    if (idx !== -1) usuarios.value[idx] = { ...usuarios.value[idx], ...data }
  } else {
    usuarios.value.push({ ...data, id: Date.now(), activo: true, mfa: false, ultimoLogin: 'Nunca', expedientes: 0, permisos: permisosPorRol(data.rol) })
  }
}

function onPermisosGuardados({ id, permisos }) {
  const u = usuarios.value.find(u => u.id === id)
  if (u) u.permisos = permisos
}

// Helpers
const colores = ['#6366f1','#2563eb','#16a34a','#d97706','#dc2626','#0891b2','#7c3aed','#db2777']
function avatarColor(id) { return colores[id % colores.length] }
function iniciales(nombre, apellido_paterno) {
  return `${nombre?.[0] ?? ''}${apellido_paterno?.[0] ?? ''}`.toUpperCase()
}

function permisosPorRol(rol) {
  const modulos = ['Expedientes', 'Documentos', 'Clientes', 'Agenda', 'Usuarios', 'Configuración']
  const matriz = {
    'Administrador': { ver: true,  crear: true,  editar: true,  eliminar: true  },
    'Abogado':       { ver: true,  crear: true,  editar: true,  eliminar: false },
    'Asistente':     { ver: true,  crear: true,  editar: false, eliminar: false },
    'Recepción':     { ver: true,  crear: false, editar: false, eliminar: false },
  }
  return modulos.reduce((acc, m) => {
    acc[m] = { ...matriz[rol] }
    // Usuarios y Configuración solo Admin
    if (m === 'Usuarios' || m === 'Configuración') {
      acc[m] = rol === 'Administrador'
        ? { ver: true, crear: true, editar: true, eliminar: true }
        : { ver: false, crear: false, editar: false, eliminar: false }
    }
    return acc
  }, {})
}
</script>