<template>
  <ModalBase
    :model-value="modelValue"
    :title="`Permisos — ${usuario?.nombre ?? ''} ${usuario?.apellidos ?? ''}`"
    :subtitle="usuario?.rol"
    size="lg"
    confirm-label="Guardar permisos"
    @update:model-value="$emit('update:modelValue', $event)"
    @confirm="guardar"
  >
    <div class="space-y-4">

      <!-- Aviso Admin -->
      <div v-if="usuario?.rol === 'Administrador'" class="p-3 rounded-lg text-sm" style="background-color: var(--accent-soft); border: 1px solid var(--accent); color: var(--accent)">
        Los Administradores tienen acceso total y sus permisos no pueden modificarse.
      </div>

      <!-- Tabla de permisos -->
      <div v-else class="rounded-xl overflow-hidden" style="border: 1px solid var(--border)">
        <table class="w-full">
          <thead>
            <tr style="background-color: var(--bg-elevated); border-bottom: 1px solid var(--border)">
              <th class="text-left text-t-muted text-xs font-medium px-4 py-3">MÓDULO</th>
              <th v-for="accion in acciones" :key="accion" class="text-center text-t-muted text-xs font-medium px-3 py-3">
                {{ accion.toUpperCase() }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="modulo in modulos"
              :key="modulo"
              class="transition-colors hover:bg-elevated"
              style="border-bottom: 1px solid var(--border)"
            >
              <td class="px-4 py-3">
                <p class="text-t-primary text-sm font-medium">{{ modulo }}</p>
                <p class="text-t-muted text-xs">{{ descripcionModulo(modulo) }}</p>
              </td>
              <td v-for="accion in acciones" :key="accion" class="text-center px-3 py-3">
                <button
                  @click="togglePermiso(modulo, accion)"
                  :disabled="modulo === 'Usuarios' || modulo === 'Configuración'"
                  class="w-6 h-6 rounded-md flex items-center justify-center mx-auto transition-all"
                  :style="permisos[modulo]?.[accion]
                    ? { backgroundColor: 'var(--accent)', color: 'white' }
                    : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)' }"
                >
                  <span v-if="permisos[modulo]?.[accion]" class="text-xs">✓</span>
                  <span v-else class="text-xs">—</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Leyenda -->
      <div class="flex flex-wrap gap-4 text-xs text-t-muted">
        <span>✓ <strong class="text-t-secondary">Ver</strong> — consultar registros</span>
        <span>✓ <strong class="text-t-secondary">Crear</strong> — agregar nuevos registros</span>
        <span>✓ <strong class="text-t-secondary">Editar</strong> — modificar registros existentes</span>
        <span>✓ <strong class="text-t-secondary">Eliminar</strong> — desactivar o eliminar registros</span>
      </div>

    </div>
  </ModalBase>
</template>

<script setup>
import { ref, watch } from 'vue'
import ModalBase from '../ModalBase.vue'

const props = defineProps({ modelValue: Boolean, usuario: Object })
const emit  = defineEmits(['update:modelValue', 'guardado'])

const modulos = ['Expedientes', 'Documentos', 'Clientes', 'Agenda', 'Usuarios', 'Configuración']
const acciones = ['ver', 'crear', 'editar', 'eliminar']

const descripcionesModulo = {
  'Expedientes':   'Casos legales del despacho',
  'Documentos':    'Archivos vinculados a expedientes',
  'Clientes':      'Directorio de clientes',
  'Agenda':        'Eventos, citas y plazos procesales',
  'Usuarios':      'Solo Administrador',
  'Configuración': 'Solo Administrador',
}

function descripcionModulo(m) { return descripcionesModulo[m] ?? '' }

const permisos = ref({})

watch(() => props.usuario, (u) => {
  if (u) permisos.value = JSON.parse(JSON.stringify(u.permisos ?? {}))
}, { immediate: true })

function togglePermiso(modulo, accion) {
  if (!permisos.value[modulo]) permisos.value[modulo] = {}
  // Lógica encadenada: no puedes crear sin ver, no puedes editar sin ver, etc.
  const p = permisos.value[modulo]
  if (accion === 'ver' && p.ver) {
    // Quitar ver quita todo
    p.ver = p.crear = p.editar = p.eliminar = false
  } else if ((accion === 'crear' || accion === 'editar' || accion === 'eliminar') && !p.ver) {
    // Dar crear/editar/eliminar activa ver automáticamente
    p.ver = true
    p[accion] = true
  } else {
    p[accion] = !p[accion]
  }
}

function guardar() {
  emit('guardado', { id: props.usuario?.id, permisos: permisos.value })
  emit('update:modelValue', false)
}
</script>