<template>
  <ModalBase
    :model-value="modelValue"
    title="Subir documento"
    subtitle="El archivo se cifrará automáticamente al guardarse"
    size="md"
    confirm-label="Subir documento"
    :loading="subiendo"
    @update:model-value="$emit('update:modelValue', $event)"
    @confirm="subirDocumento"
  >
    <div class="space-y-4">

      <!-- Zona drag & drop -->
      <div
        class="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all"
        :style="{
          borderColor: arrastando ? 'var(--accent)' : error.archivo ? '#ef4444' : 'var(--border)',
          backgroundColor: arrastando ? 'var(--accent-soft)' : 'transparent',
        }"
        @dragover.prevent="arrastando = true"
        @dragleave="arrastando = false"
        @drop.prevent="soltarArchivo"
        @click="$refs.inputArchivo.click()"
      >
        <div v-if="!archivo">
          <p class="text-4xl mb-3">📎</p>
          <p class="text-t-primary text-sm font-medium">Arrastra tu archivo aquí</p>
          <p class="text-t-muted text-xs mt-1">o haz clic para buscar en tu computadora</p>
          <div class="flex flex-wrap justify-center gap-2 mt-3">
            <span v-for="ext in extensionesPermitidas" :key="ext" class="text-xs px-2 py-0.5 rounded" style="background-color: var(--bg-elevated); color: var(--text-muted)">
              .{{ ext }}
            </span>
          </div>
          <p class="text-t-muted text-xs mt-2">Máximo 50 MB por archivo</p>
        </div>
        <div v-else class="space-y-2">
          <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mx-auto" :style="{ backgroundColor: tipoColor(archivoExtension) + '22' }">
            {{ tipoIcono(archivoExtension) }}
          </div>
          <p class="text-t-primary text-sm font-medium">{{ archivo.name }}</p>
          <p class="text-t-muted text-xs">{{ formatBytes(archivo.size) }}</p>
          <button @click.stop="archivo = null" class="text-xs text-red-400 hover:text-red-500 transition-colors">✕ Quitar</button>
        </div>
        <input ref="inputArchivo" type="file" class="hidden" @change="seleccionarArchivo" :accept="acceptAttr" />
      </div>
      <p v-if="error.archivo" class="text-red-400 text-xs flex items-center gap-1">⚠ {{ error.archivo }}</p>

      <!-- Validaciones de seguridad visibles -->
      <div v-if="archivo" class="space-y-1.5">
        <p class="text-t-muted text-xs font-medium mb-2">Verificaciones de seguridad</p>
        <div v-for="check in checksSeguridad" :key="check.id" class="flex items-center gap-2">
          <span class="text-sm flex-shrink-0">
            {{ check.estado === 'ok' ? '✅' : check.estado === 'error' ? '❌' : '⏳' }}
          </span>
          <span class="text-xs" :class="check.estado === 'error' ? 'text-red-400' : 'text-t-secondary'">
            {{ check.label }}
          </span>
        </div>
      </div>

      <!-- Nombre del documento -->
      <FormField
        v-model="form.nombre"
        label="Nombre del documento"
        required
        placeholder="Ej. Contrato de arrendamiento 2026"
        :error="error.nombre"
        hint="Nombre descriptivo — no tiene que ser igual al nombre del archivo"
      />

      <!-- Expediente + Categoría -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1.5">
            Expediente <span class="text-red-400">*</span>
          </label>
          <SearchSelect
            v-model="form.expediente"
            :opciones="expedientesMock"
            placeholder="Buscar expediente"
            :nullable="false"
          />
          <p v-if="error.expediente" class="text-red-400 text-xs mt-1">⚠ {{ error.expediente }}</p>
        </div>
        <div>
          <label class="text-t-secondary text-sm font-medium block mb-1.5">
            Categoría <span class="text-red-400">*</span>
          </label>
          <select v-model="form.categoria" class="w-full bg-input rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none" :style="{ border: `1px solid ${error.categoria ? '#ef4444' : 'var(--border)'}` }">
            <option value="">Seleccionar...</option>
            <option value="administrativo">Administrativo</option>
            <option value="prueba">Prueba</option>
            <option value="promocion">Promoción</option>
            <option value="acuerdo">Acuerdo</option>
            <option value="control_interno">Control interno</option>
          </select>
          <p v-if="error.categoria" class="text-red-400 text-xs mt-1">⚠ {{ error.categoria }}</p>
        </div>
      </div>

      <!-- Descripción -->
      <FormField
        v-model="form.descripcion"
        label="Descripción"
        type="textarea"
        :rows="2"
        placeholder="Describe brevemente el contenido del documento..."
        hint="Opcional — visible internamente y en LegalHub si se marca como visible al cliente"
      />

      <!-- Visible al cliente -->
      <div
        class="flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all"
        :style="form.visibleCliente
          ? { backgroundColor: 'var(--accent-soft)', border: '1px solid var(--accent)' }
          : { backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }"
        @click="form.visibleCliente = !form.visibleCliente"
      >
        <div>
          <p class="text-t-primary text-sm font-medium">👁️ Visible al cliente en LegalHub</p>
          <p class="text-t-muted text-xs mt-0.5">El cliente podrá descargar este documento desde su portal</p>
        </div>
        <div
          class="w-10 h-6 rounded-full transition-all flex-shrink-0"
          :style="form.visibleCliente
            ? { backgroundColor: 'var(--accent)' }
            : { backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border)' }"
        >
          <div class="w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5"
            :style="{ transform: form.visibleCliente ? 'translateX(18px)' : 'translateX(2px)' }"
          ></div>
        </div>
      </div>

      <!-- Nota de seguridad -->
      <div class="p-3 rounded-lg text-xs" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
        <p class="text-t-secondary font-medium mb-1">🔒 Seguridad del archivo</p>
        <ul class="text-t-muted space-y-0.5">
          <li>• El archivo se cifra con AES-256 antes de almacenarse</li>
          <li>• Se calcula un hash SHA-256 para verificar integridad futura</li>
          <li>• Solo accesible a través de controlador autenticado</li>
          <li>• Nunca se almacena en carpetas públicas del servidor</li>
        </ul>
      </div>

    </div>
  </ModalBase>
</template>

<script setup>
import { ref, computed } from 'vue'
import ModalBase    from '../ModalBase.vue'
import FormField    from '../FormField.vue'
import SearchSelect from '../SearchSelect.vue'

const props = defineProps({ modelValue: Boolean })
const emit  = defineEmits(['update:modelValue', 'subido'])

const archivo    = ref(null)
const arrastando = ref(false)
const subiendo   = ref(false)
const inputArchivo = ref(null)

const extensionesPermitidas = ['pdf', 'docx', 'doc', 'xlsx', 'xls', 'jpg', 'png', 'tiff']
const maxBytes = 50 * 1024 * 1024 // 50 MB

const acceptAttr = extensionesPermitidas.map(e => `.${e}`).join(',')

const expedientesMock = [
  'EXP-2026-0047','EXP-2026-0041','EXP-2026-0038',
  'EXP-2026-0031','EXP-2026-0023','EXP-2026-0018',
]

const form = ref({
  nombre: '', expediente: null, categoria: '',
  descripcion: '', visibleCliente: false,
})

const error = ref({ archivo: '', nombre: '', expediente: '', categoria: '' })

// Checks de seguridad visuales al seleccionar archivo
const checksSeguridad = computed(() => {
  if (!archivo.value) return []
  const ext = archivo.value.name.split('.').pop().toLowerCase()
  const tamanoOk = archivo.value.size <= maxBytes
  const tipoOk   = extensionesPermitidas.includes(ext)
  const nombreOk = !/[<>:"/\\|?*]/.test(archivo.value.name)
  return [
    { id: 1, label: `Tipo de archivo permitido (.${ext})`,             estado: tipoOk   ? 'ok' : 'error' },
    { id: 2, label: `Tamaño dentro del límite (${formatBytes(archivo.value.size)})`, estado: tamanoOk ? 'ok' : 'error' },
    { id: 3, label: 'Nombre de archivo sin caracteres peligrosos',     estado: nombreOk ? 'ok' : 'error' },
    { id: 4, label: 'Verificación de MIME real (se ejecuta en servidor en Etapa 4)', estado: 'ok' },
    { id: 5, label: 'Hash SHA-256 se calculará al subir',              estado: 'ok' },
    { id: 6, label: 'Cifrado AES-256 se aplicará al almacenar',        estado: 'ok' },
  ]
})

const archivoExtension = computed(() =>
  archivo.value ? archivo.value.name.split('.').pop().toLowerCase() : ''
)

function validarArchivo(file) {
  error.value.archivo = ''
  if (!file) return false
  const ext = file.name.split('.').pop().toLowerCase()
  if (!extensionesPermitidas.includes(ext)) {
    error.value.archivo = `Tipo de archivo no permitido (.${ext}). Solo se aceptan: ${extensionesPermitidas.join(', ')}`
    return false
  }
  if (file.size > maxBytes) {
    error.value.archivo = `El archivo supera el límite de 50 MB (${formatBytes(file.size)})`
    return false
  }
  if (/[<>:"/\\|?*]/.test(file.name)) {
    error.value.archivo = 'El nombre del archivo contiene caracteres no permitidos'
    return false
  }
  return true
}

function soltarArchivo(e) {
  arrastando.value = false
  const file = e.dataTransfer.files[0]
  if (file && validarArchivo(file)) {
    archivo.value = file
    if (!form.value.nombre) form.value.nombre = file.name.replace(/\.[^.]+$/, '')
  }
}

function seleccionarArchivo(e) {
  const file = e.target.files[0]
  if (file && validarArchivo(file)) {
    archivo.value = file
    if (!form.value.nombre) form.value.nombre = file.name.replace(/\.[^.]+$/, '')
  }
  e.target.value = ''
}

function subirDocumento() {
  // Resetear errores
  error.value = { archivo: '', nombre: '', expediente: '', categoria: '' }
  let valido = true

  if (!archivo.value)                 { error.value.archivo     = 'Selecciona un archivo.'; valido = false }
  if (!form.value.nombre.trim())      { error.value.nombre      = 'El nombre es obligatorio.'; valido = false }
  if (!form.value.expediente)         { error.value.expediente  = 'Selecciona el expediente.'; valido = false }
  if (!form.value.categoria)          { error.value.categoria   = 'Selecciona la categoría.'; valido = false }
  if (!valido) return

  // Mock subida — Etapa 4 conecta con API
  subiendo.value = true
  setTimeout(() => {
    emit('subido', {
      nombre:         form.value.nombre,
      expediente:     form.value.expediente,
      categoria:      form.value.categoria,
      descripcion:    form.value.descripcion,
      visibleCliente: form.value.visibleCliente,
      tipo:           archivoExtension.value,
      estado:         'Pendiente revisión',
      subidoPor:      'Lic. Rodríguez',
      fecha:          new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }),
    })
    subiendo.value = false
    emit('update:modelValue', false)
    resetForm()
  }, 1200)
}

function resetForm() {
  archivo.value = null
  form.value = { nombre: '', expediente: null, categoria: '', descripcion: '', visibleCliente: false }
  error.value  = { archivo: '', nombre: '', expediente: '', categoria: '' }
}

function formatBytes(bytes) {
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function tipoIcono(ext) {
  return { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊', jpg: '🖼️', png: '🖼️', tiff: '🖼️' }[ext] ?? '📎'
}
function tipoColor(ext) {
  return { pdf: '#dc2626', docx: '#2563eb', doc: '#2563eb', xlsx: '#16a34a', xls: '#16a34a', jpg: '#d97706', png: '#d97706', tiff: '#d97706' }[ext] ?? '#6b7280'
}
</script>
