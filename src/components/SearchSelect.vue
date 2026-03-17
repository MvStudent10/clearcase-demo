<template>
  <div ref="wrapper" class="relative">
    <!-- Trigger -->
    <div
      class="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 cursor-pointer"
      :style="{ border: `1px solid ${abierto ? 'var(--border-focus)' : 'var(--border)'}`, backgroundColor: 'var(--bg-input)' }"
      @mousedown.prevent="toggleAbrir"
    >
      <span v-if="valorSeleccionado" class="text-t-primary text-sm flex-1 truncate">{{ labelSeleccionado }}</span>
      <span v-else class="text-t-muted text-sm flex-1">{{ placeholder }}</span>
      <span class="text-t-muted text-xs flex-shrink-0" :style="{ display:'inline-block', transform: abierto ? 'rotate(180deg)':'rotate(0)', transition:'transform .2s' }">▼</span>
    </div>

    <!-- Dropdown montado en body — escapa cualquier overflow/stacking context -->
    <Teleport to="body">
      <div
        v-if="abierto"
        :style="{
          position: 'fixed',
          top:    pos.top  + 'px',
          left:   pos.left + 'px',
          width:  pos.width + 'px',
          zIndex: '2147483647',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
        }"
      >
        <!-- Buscador -->
        <div style="padding:8px; border-bottom:1px solid var(--border)">
          <input
            ref="inputBusqueda"
            v-model="busqueda"
            placeholder="Buscar..."
            style="width:100%; border-radius:8px; padding:6px 12px; font-size:13px; outline:none;"
            :style="{ backgroundColor:'var(--bg-input)', border:'1px solid var(--border)', color:'var(--text-primary)' }"
            @keydown.escape.stop="cerrar"
            @keydown.down.prevent="moverAbajo"
            @keydown.up.prevent="moverArriba"
            @keydown.enter.prevent="seleccionarActivo"
          />
        </div>

        <!-- Opciones -->
        <div style="max-height:192px; overflow-y:auto;">
          <div
            v-if="nullable"
            @mousedown.prevent="seleccionar(null)"
            style="padding:9px 16px; font-size:13px; cursor:pointer;"
            :style="!valorSeleccionado
              ? { color:'var(--accent)', fontWeight:'600', backgroundColor:'var(--accent-soft)' }
              : { color:'var(--text-muted)' }"
            class="hover:bg-elevated"
          >{{ placeholderVacio }}</div>

          <div
            v-for="(op, idx) in opcionesFiltradas"
            :key="getKey(op)"
            @mousedown.prevent="seleccionar(op)"
            style="padding:9px 16px; font-size:13px; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"
            :style="[
              getKey(op) === valorSeleccionado
                ? { color:'var(--accent)', fontWeight:'600', backgroundColor:'var(--accent-soft)' }
                : { color:'var(--text-primary)' },
              indiceActivo === idx ? { backgroundColor:'var(--bg-elevated)' } : {}
            ]"
            class="hover:bg-elevated"
          >
            {{ getLabel(op) }}
            <span v-if="getSubLabel(op)" style="display:block; font-size:11px; color:var(--text-muted);">{{ getSubLabel(op) }}</span>
          </div>

          <div v-if="opcionesFiltradas.length === 0" style="padding:14px; text-align:center; font-size:13px; color:var(--text-muted);">
            Sin resultados para "{{ busqueda }}"
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue:       { default: null },
  opciones:         { type: Array,   default: () => [] },
  placeholder:      { type: String,  default: 'Seleccionar...' },
  placeholderVacio: { type: String,  default: 'Sin selección' },
  nullable:         { type: Boolean, default: true },
  keyField:         { type: String,  default: null },
  labelField:       { type: String,  default: null },
  subLabelField:    { type: String,  default: null },
})

const emit          = defineEmits(['update:modelValue'])
const abierto       = ref(false)
const busqueda      = ref('')
const indiceActivo  = ref(-1)
const wrapper       = ref(null)
const inputBusqueda = ref(null)
const pos           = ref({ top: 0, left: 0, width: 200 })

const valorSeleccionado = computed(() => props.modelValue)

const labelSeleccionado = computed(() => {
  if (!valorSeleccionado.value) return ''
  const op = props.opciones.find(o => getKey(o) === valorSeleccionado.value)
  return op ? getLabel(op) : String(valorSeleccionado.value)
})

const opcionesFiltradas = computed(() => {
  const q = busqueda.value.trim().toLowerCase()
  if (!q) return props.opciones
  return props.opciones.filter(o =>
    getLabel(o).toLowerCase().includes(q) ||
    (getSubLabel(o) ?? '').toLowerCase().includes(q)
  )
})

function getKey(o)      { return props.keyField     ? o[props.keyField]     : o }
function getLabel(o)    { return props.labelField    ? o[props.labelField]   : String(o) }
function getSubLabel(o) { return props.subLabelField ? o[props.subLabelField]: null }

function calcularPos() {
  if (!wrapper.value) return
  const r = wrapper.value.getBoundingClientRect()
  const dropH = Math.min(260, props.opciones.length * 38 + 55)
  const abreArriba = window.innerHeight - r.bottom < dropH && r.top > dropH
  pos.value = { top: abreArriba ? r.top - dropH - 4 : r.bottom + 4, left: r.left, width: r.width }
}

function toggleAbrir() { abierto.value ? cerrar() : abrir() }

function abrir() {
  calcularPos()
  abierto.value = true
  busqueda.value = ''
  indiceActivo.value = -1
  nextTick(() => inputBusqueda.value?.focus())
}

function cerrar() { abierto.value = false; busqueda.value = '' }

function seleccionar(op) {
  emit('update:modelValue', op ? getKey(op) : null)
  cerrar()
}

function moverAbajo()  { indiceActivo.value = Math.min(indiceActivo.value + 1, opcionesFiltradas.value.length - 1) }
function moverArriba() { indiceActivo.value = Math.max(indiceActivo.value - 1, -1) }
function seleccionarActivo() { if (opcionesFiltradas.value[indiceActivo.value]) seleccionar(opcionesFiltradas.value[indiceActivo.value]) }

// Usar mousedown en lugar de click para cerrar — se dispara antes del blur del input
function onMousedown(e) {
  if (abierto.value && wrapper.value && !wrapper.value.contains(e.target)) cerrar()
}

function onScrollResize() { if (abierto.value) calcularPos() }

onMounted(() => {
  document.addEventListener('mousedown', onMousedown, true)
  window.addEventListener('scroll', onScrollResize, true)
  window.addEventListener('resize', onScrollResize)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', onMousedown, true)
  window.removeEventListener('scroll', onScrollResize, true)
  window.removeEventListener('resize', onScrollResize)
})
</script>