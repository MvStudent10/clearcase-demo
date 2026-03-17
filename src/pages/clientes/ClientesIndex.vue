<template>
  <div class="space-y-6">

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-t-primary font-semibold text-lg">Gestión de Clientes</h2>
        <p class="text-t-muted text-sm">{{ clientesFiltrados.length }} clientes</p>
      </div>
      <button @click="abrirModalCliente()" class="px-4 py-2 rounded-lg text-sm text-white font-medium transition-colors" style="background-color: var(--accent)">
        + Nuevo cliente
      </button>
    </div>

    <!-- Filtros -->
    <div class="bg-surface border border-elevated rounded-xl p-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input v-model="filtros.busqueda" placeholder="Buscar por nombre o RFC..."
          class="md:col-span-2 bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }" />
        <input v-model="filtros.ciudad" placeholder="Ciudad / Municipio"
          class="bg-input rounded-lg px-4 py-2 text-t-primary text-sm placeholder-t-muted focus:outline-none"
          :style="{ border: '1px solid var(--border)' }" />
        <select v-model="filtros.estado" class="bg-input rounded-lg px-3 py-2 text-t-secondary text-sm focus:outline-none" :style="{ border: '1px solid var(--border)' }">
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>
      </div>
    </div>

    <!-- Tabla -->
    <div class="bg-surface border border-elevated rounded-xl overflow-hidden">
      <table class="w-full">
        <thead>
          <tr style="border-bottom: 1px solid var(--border)">
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">CLIENTE</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden md:table-cell">RFC</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden lg:table-cell">TELÉFONO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3 hidden lg:table-cell">CIUDAD</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">EXPEDIENTES</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ESTADO</th>
            <th class="text-left text-t-muted text-xs font-medium px-5 py-3">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="clientesFiltrados.length === 0">
            <td colspan="7" class="text-center text-t-muted py-12 text-sm">No se encontraron clientes</td>
          </tr>
          <tr
            v-for="cliente in clientesFiltrados"
            :key="cliente.id"
            class="transition-colors hover:bg-elevated cursor-pointer"
            style="border-bottom: 1px solid var(--border)"
            @click="verDetalle(cliente)"
          >
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style="background-color: var(--accent)">
                  {{ cliente.nombre[0] }}
                </div>
                <div>
                  <p class="text-t-primary text-sm font-medium">{{ cliente.nombre }} {{ cliente.apellido_paterno }} {{ cliente.apellido_materno }}</p>
                  <p class="text-t-muted text-xs">{{ cliente.email }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3 hidden md:table-cell">
              <span class="text-t-secondary text-sm font-mono">{{ cliente.rfc ?? '—' }}</span>
            </td>
            <td class="px-5 py-3 hidden lg:table-cell">
              <span class="text-t-secondary text-sm">{{ cliente.telefono ?? '—' }}</span>
            </td>
            <td class="px-5 py-3 hidden lg:table-cell">
              <span class="text-t-muted text-sm">{{ cliente.ciudad ?? '—' }}</span>
            </td>
            <td class="px-5 py-3">
              <div class="flex items-center gap-2">
                <span class="text-t-primary text-sm font-medium">{{ cliente.expedientes }}</span>
                <span class="text-t-muted text-xs">caso{{ cliente.expedientes !== 1 ? 's' : '' }}</span>
              </div>
            </td>
            <td class="px-5 py-3">
              <StatusBadge :status="cliente.activo ? 'Activo' : 'Inactivo'" />
            </td>
            <td class="px-5 py-3">
              <div class="flex gap-2" @click.stop>
                <button @click="abrirModalCliente(cliente)" class="text-xs px-2.5 py-1.5 rounded-lg transition-colors text-t-secondary hover:bg-elevated border" :style="{ borderColor: 'var(--border)' }">
                  ✏️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal nuevo/editar cliente -->
    <ModalCliente
      v-model="modalClienteAbierto"
      :cliente="clienteSeleccionado"
      @guardado="onClienteGuardado"
    />

    <!-- Vista detalle -->
    <ClienteDetalle
      v-if="clienteDetalle"
      :cliente="clienteDetalle"
      @cerrar="clienteDetalle = null"
      @editar="abrirModalCliente"
    />

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ModalCliente   from '../../components/clientes/ModalCliente.vue'
import ClienteDetalle from '../../components/clientes/ClienteDetalle.vue'
import StatusBadge    from '../../components/StatusBadge.vue'

const modalClienteAbierto = ref(false)
const clienteSeleccionado = ref(null)
const clienteDetalle      = ref(null)

const filtros = ref({ busqueda: '', ciudad: '', estado: '' })

const clientes = ref([
  { id: 1, nombre: 'María',    apellido_paterno: 'Hernández', apellido_materno: 'Pérez',    email: 'maria.hernandez@gmail.com',  telefono: '993 567 8901', rfc: 'HEPM750630HTC', ciudad: 'Villahermosa', domicilio: 'Calle Nacajuca 45, Col. Atasta', expedientes: 2, activo: true,  notas: [{ id: 1, texto: 'Cliente muy puntual con los pagos.', autor: 'Lic. Rodríguez', fecha: '10 Ene 2026' }] },
  { id: 2, nombre: 'Carlos',   apellido_paterno: 'Martínez',  apellido_materno: 'Ruiz',     email: 'carlos.mtz@hotmail.com',     telefono: '993 234 5678', rfc: 'MARC760908HTC', ciudad: 'Villahermosa', domicilio: 'Av. Méndez 210, Col. Tamulté',  expedientes: 1, activo: true,  notas: [] },
  { id: 3, nombre: 'Patricia', apellido_paterno: 'Sánchez',   apellido_materno: 'Torres',   email: 'patricia.sanchez@gmail.com', telefono: '993 345 6789', rfc: 'SATP900115MTC', ciudad: 'Cárdenas',     domicilio: 'Blvd. Adolfo Ruiz 88',          expedientes: 1, activo: true,  notas: [{ id: 2, texto: 'Prefiere ser contactada por WhatsApp.', autor: 'Recepción', fecha: '05 Feb 2026' }] },
  { id: 4, nombre: 'Ana',      apellido_paterno: 'López',     apellido_materno: 'Hernández',email: 'ana.lopez@empresa.mx',       telefono: '993 456 7890', rfc: 'LOHA881201MTC', ciudad: 'Villahermosa', domicilio: 'Periférico Carlos Pellicer 1200', expedientes: 1, activo: true,  notas: [] },
  { id: 5, nombre: 'Roberto',  apellido_paterno: 'García',    apellido_materno: 'López',    email: 'roberto.garcia@gmail.com',   telefono: '993 123 4567', rfc: 'GALR850312HTC', ciudad: 'Villahermosa', domicilio: 'Calle Ignacio Zaragoza 33',      expedientes: 1, activo: true,  notas: [] },
  { id: 6, nombre: 'Juan',     apellido_paterno: 'Torres',    apellido_materno: 'Mendoza',  email: 'juan.torres@yahoo.com',      telefono: '993 678 9012', rfc: 'TOMJ820422HTC', ciudad: 'Paraíso',      domicilio: 'Calle Hidalgo 55, Centro',       expedientes: 1, activo: true,  notas: [] },
  { id: 7, nombre: 'Sofía',    apellido_paterno: 'Ramírez',   apellido_materno: 'Castillo', email: 'sofia.ramirez@gmail.com',    telefono: '993 789 0123', rfc: 'RACS950210MTC', ciudad: 'Villahermosa', domicilio: 'Col. Jardines de Villahermosa',  expedientes: 1, activo: false, notas: [{ id: 3, texto: 'Caso cerrado. Pendiente liquidación final.', autor: 'Lic. González', fecha: '20 Feb 2026' }] },
  { id: 8, nombre: 'Luis',     apellido_paterno: 'Pérez',     apellido_materno: 'González', email: 'luis.perez@empresa.com',     telefono: '993 890 1234', rfc: 'PEGL780615HTC', ciudad: 'Comalcalco',   domicilio: 'Av. Revolucionaria 78',          expedientes: 1, activo: false, notas: [] },
])

const clientesFiltrados = computed(() => {
  return clientes.value.filter(c => {
    const q = filtros.value.busqueda.toLowerCase()
    if (q && !`${c.nombre} ${c.apellido_paterno} ${c.apellido_materno ?? ''}`.toLowerCase().includes(q) && !(c.rfc ?? '').toLowerCase().includes(q)) return false
    if (filtros.value.ciudad && !(c.ciudad ?? '').toLowerCase().includes(filtros.value.ciudad.toLowerCase())) return false
    if (filtros.value.estado === 'activo'   && !c.activo) return false
    if (filtros.value.estado === 'inactivo' &&  c.activo) return false
    return true
  })
})

function abrirModalCliente(cliente = null) {
  clienteSeleccionado.value = cliente
  modalClienteAbierto.value = true
}

function verDetalle(cliente) {
  clienteDetalle.value = cliente
}

function onClienteGuardado(data) {
  if (data.id) {
    const idx = clientes.value.findIndex(c => c.id === data.id)
    if (idx !== -1) clientes.value[idx] = { ...clientes.value[idx], ...data }
  } else {
    clientes.value.unshift({ ...data, id: Date.now(), expedientes: 0, activo: true, notas: [] })
  }
}
</script>