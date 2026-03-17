<template>
  <!-- Modal principal -->
  <ModalBase
    :model-value="modelValue && !modalCredenciales"
    :title="usuario ? 'Editar usuario' : 'Nuevo usuario'"
    :subtitle="usuario ? `${usuario.nombre} ${usuario.apellido_paterno}` : null"
    size="md"
    :confirm-label="usuario ? 'Guardar cambios' : 'Crear usuario'"
    show-required
    @update:model-value="$emit('update:modelValue', $event)"
    @confirm="guardar"
  >
    <div class="space-y-4">

      <!-- Nombre -->
      <div class="grid grid-cols-2 gap-4">
        <FormField v-model="form.nombre"           label="Nombre(s)"       required placeholder="Carlos" />
        <FormField v-model="form.apellido_paterno" label="Apellido paterno" required placeholder="Rodríguez" />
      </div>

      <!-- Apellido materno + teléfono -->
      <div class="grid grid-cols-2 gap-4">
        <FormField v-model="form.apellido_materno" label="Apellido materno" placeholder="López" />
        <FormField v-model="form.telefono"         label="Teléfono"         placeholder="993 123 4567" />
      </div>

      <!-- Rol -->
      <div>
        <label class="text-t-secondary text-sm font-medium block mb-1.5">
          Rol <span class="text-red-400">*</span>
        </label>
        <SearchSelect
          v-model="form.rol"
          :opciones="roles"
          placeholder="Seleccionar rol"
          :nullable="false"
        />
        <p v-if="form.rol" class="text-t-muted text-xs mt-1.5">{{ descripcionRol(form.rol) }}</p>
      </div>

      <!-- Preview correo generado -->
      <div v-if="form.nombre || form.apellido_paterno" class="p-3 rounded-xl" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
        <p class="text-t-muted text-xs mb-1">Correo corporativo que se generará</p>
        <p class="text-t-primary text-sm font-mono font-medium">{{ correoPreview }}</p>
        <p class="text-t-muted text-xs mt-1">El usuario recibirá una contraseña temporal generada automáticamente.</p>
      </div>

      <!-- Editar — advertencia contraseña -->
      <div v-if="usuario" class="p-3 rounded-lg text-xs" style="background-color: var(--alert-bg); border: 1px solid var(--alert-border); color: var(--alert-text)">
        ⚠️ Para restablecer la contraseña genera una nueva contraseña temporal desde el botón correspondiente.
      </div>

      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
    </div>
  </ModalBase>

  <!-- Modal credenciales generadas -->
  <div
    v-if="modalCredenciales"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    style="background-color: rgba(0,0,0,0.8)"
  >
    <div class="w-full max-w-md rounded-2xl" style="background-color: var(--bg-surface); border: 1px solid var(--border)">

      <div class="px-5 py-4" style="border-bottom: 1px solid var(--border)">
        <h3 class="text-t-primary font-semibold">✅ Usuario creado</h3>
        <p class="text-t-muted text-xs mt-0.5">Comparte estas credenciales con el usuario de forma segura</p>
      </div>

      <div class="p-5 space-y-4">
        <div class="p-3 rounded-lg text-xs" style="background-color: var(--alert-bg); border: 1px solid var(--alert-border); color: var(--alert-text)">
          ⚠️ Esta es la única vez que se mostrará la contraseña temporal. El usuario deberá cambiarla en su primer inicio de sesión.
        </div>

        <!-- Correo -->
        <div>
          <p class="text-t-muted text-xs mb-1.5">Correo corporativo</p>
          <div class="flex items-center gap-2 p-3 rounded-lg" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
            <p class="text-t-primary text-sm font-mono flex-1">{{ credenciales.email }}</p>
            <button @click="copiar(credenciales.email, 'email')" class="text-xs px-2.5 py-1 rounded-lg transition-colors flex-shrink-0" style="background-color: var(--accent-soft); color: var(--accent)">
              {{ copiado.email ? '✓ Copiado' : 'Copiar' }}
            </button>
          </div>
        </div>

        <!-- Contraseña -->
        <div>
          <p class="text-t-muted text-xs mb-1.5">Contraseña temporal</p>
          <div class="flex items-center gap-2 p-3 rounded-lg" style="background-color: var(--bg-elevated); border: 1px solid var(--border)">
            <p class="text-t-primary text-sm font-mono flex-1 tracking-widest">{{ credenciales.password }}</p>
            <button @click="copiar(credenciales.password, 'password')" class="text-xs px-2.5 py-1 rounded-lg transition-colors flex-shrink-0" style="background-color: var(--accent-soft); color: var(--accent)">
              {{ copiado.password ? '✓ Copiado' : 'Copiar' }}
            </button>
          </div>
        </div>

        <!-- Copiar todo -->
        <button @click="copiarTodo" class="w-full py-2.5 rounded-lg text-sm font-medium transition-colors" style="background-color: var(--accent); color: white">
          {{ copiado.todo ? '✓ Credenciales copiadas' : '📋 Copiar todo' }}
        </button>
      </div>

      <div class="px-5 py-4" style="border-top: 1px solid var(--border)">
        <button @click="cerrarCredenciales" class="w-full py-2.5 rounded-lg text-sm text-t-secondary hover:bg-elevated transition-colors border" :style="{ borderColor: 'var(--border)' }">
          Entendido — cerrar
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import ModalBase    from '../ModalBase.vue'
import FormField    from '../FormField.vue'
import SearchSelect from '../SearchSelect.vue'

const props = defineProps({ modelValue: Boolean, usuario: Object })
const emit  = defineEmits(['update:modelValue', 'guardado'])

const MAIL_DOMAIN = 'garciaygallegos.mx'
const roles = ['Administrador', 'Abogado', 'Asistente', 'Recepción']

const descripcionesRol = {
  'Administrador': 'Acceso total — gestión de usuarios y configuración',
  'Abogado':       'Gestión de expedientes, documentos, clientes y agenda',
  'Asistente':     'Ver y crear expedientes y documentos, sin eliminar',
  'Recepción':     'Solo consulta — sin edición ni eliminación',
}
function descripcionRol(r) { return descripcionesRol[r] ?? '' }

const form              = ref({ nombre: '', apellido_paterno: '', apellido_materno: '', telefono: '', rol: '' })
const error             = ref('')
const modalCredenciales = ref(false)
const credenciales      = ref({ email: '', password: '' })
const copiado           = ref({ email: false, password: false, todo: false })

watch([() => props.usuario, () => props.modelValue], () => {
  error.value = ''
  form.value = props.usuario
    ? {
        nombre:           props.usuario.nombre,
        apellido_paterno: props.usuario.apellido_paterno,
        apellido_materno: props.usuario.apellido_materno ?? '',
        telefono:         props.usuario.telefono ?? '',
        rol:              props.usuario.rol,
      }
    : { nombre: '', apellido_paterno: '', apellido_materno: '', telefono: '', rol: '' }
}, { immediate: true })

const correoPreview = computed(() => {
  const n = form.value.nombre.trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.')
  const a = form.value.apellido_paterno.trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ')[0]
  if (!n || !a) return `usuario@${MAIL_DOMAIN}`
  return `${n}.${a}@${MAIL_DOMAIN}`
})

function generarPassword() {
  const mayus  = 'ABCDEFGHJKMNPQRSTUVWXYZ'
  const nums   = '23456789'
  const simbs  = '!@#$%'
  const todos  = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'
  let pass = mayus[Math.floor(Math.random() * mayus.length)]
           + nums[Math.floor(Math.random() * nums.length)]
           + simbs[Math.floor(Math.random() * simbs.length)]
  for (let i = 0; i < 9; i++) pass += todos[Math.floor(Math.random() * todos.length)]
  return pass.split('').sort(() => Math.random() - 0.5).join('')
}

function guardar() {
  error.value = ''
  if (!form.value.nombre.trim())           { error.value = 'El nombre es obligatorio.'; return }
  if (!form.value.apellido_paterno.trim()) { error.value = 'El apellido paterno es obligatorio.'; return }
  if (!form.value.rol)                     { error.value = 'Selecciona un rol.'; return }

  const data = { ...form.value, id: props.usuario?.id ?? null }

  if (!props.usuario) {
    credenciales.value = { email: correoPreview.value, password: generarPassword() }
    data.email = credenciales.value.email
    copiado.value = { email: false, password: false, todo: false }
    modalCredenciales.value = true
  }

  emit('guardado', data)
  if (props.usuario) emit('update:modelValue', false)
}

function copiar(texto, campo) {
  navigator.clipboard.writeText(texto)
  copiado.value[campo] = true
  setTimeout(() => copiado.value[campo] = false, 2000)
}

function copiarTodo() {
  navigator.clipboard.writeText(`Correo: ${credenciales.value.email}\nContraseña temporal: ${credenciales.value.password}`)
  copiado.value.todo = true
  setTimeout(() => copiado.value.todo = false, 2000)
}

function cerrarCredenciales() {
  modalCredenciales.value = false
  emit('update:modelValue', false)
}
</script>