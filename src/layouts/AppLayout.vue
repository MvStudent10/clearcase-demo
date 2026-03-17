<template>
  <div class="min-h-screen flex" style="background-color: var(--bg-base)">

    <!-- Overlay móvil -->
    <div
      v-if="sidebarAbierto"
      class="fixed inset-0 z-20 bg-black/50 lg:hidden"
      @click="sidebarAbierto = false"
    ></div>

    <!-- Sidebar -->
    <aside
      class="fixed h-full z-30 flex flex-col transition-all duration-300 overflow-hidden"
      :class="[
        // Móvil: entra/sale desde la izquierda
        sidebarAbierto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        // Desktop: colapsa/expande con hover
        sidebarExpandido ? 'w-64' : 'lg:w-16 w-64'
      ]"
      style="background-color: var(--bg-surface); border-right: 1px solid var(--border)"
      @mouseenter="expandirSidebar"
      @mouseleave="iniciarColapse"
    >

      <!-- Logo -->
      <div class="px-3 py-4 flex items-center gap-3 flex-shrink-0" style="border-bottom: 1px solid var(--border)">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold text-sm" style="background-color: var(--accent)">
          CC
        </div>
        <div class="overflow-hidden transition-all duration-300" :class="sidebarExpandido ? 'opacity-100 w-auto' : 'opacity-0 w-0 lg:hidden'">
          <p class="font-semibold text-sm whitespace-nowrap" style="color: var(--text-primary)">ClearCase</p>
          <p class="text-xs whitespace-nowrap" style="color: var(--text-muted)">García y Gallegos</p>
        </div>
      </div>

      <!-- Navegación -->
      <nav class="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        <NavItem to="/"              icon="📊" label="Dashboard"    :collapsed="!sidebarExpandido" />
        <NavItem to="/expedientes"   icon="📁" label="Expedientes"  :collapsed="!sidebarExpandido" />
        <NavItem to="/documentos"    icon="📄" label="Documentos"   :collapsed="!sidebarExpandido" />
        <NavItem to="/clientes"      icon="👥" label="Clientes"     :collapsed="!sidebarExpandido" />
        <NavItem to="/agenda"        icon="📅" label="Agenda"       :collapsed="!sidebarExpandido" />
        <NavItem to="/usuarios"      icon="⚙️" label="Usuarios"     :collapsed="!sidebarExpandido" />
        <NavItem to="/configuracion" icon="🎨" label="Configuración" :collapsed="!sidebarExpandido" />
      </nav>

      <!-- Usuario -->
      <div class="px-2 py-3 flex-shrink-0" style="border-top: 1px solid var(--border)">
        <div class="flex items-center gap-3 px-1">
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style="background-color: var(--accent)">
            MA
          </div>
          <div class="overflow-hidden transition-all duration-300 flex-1" :class="sidebarExpandido ? 'opacity-100 w-auto' : 'opacity-0 w-0 lg:hidden'">
            <p class="text-sm font-medium truncate whitespace-nowrap" style="color: var(--text-primary)">Manuel Vázquez</p>
            <p class="text-xs whitespace-nowrap" style="color: var(--text-muted)">Administrador</p>
          </div>
          <button
            v-if="sidebarExpandido"
            @click="logout"
            class="text-xs transition-colors flex-shrink-0"
            style="color: var(--text-muted)"
            @mouseover="e => e.target.style.color='#ef4444'"
            @mouseleave="e => e.target.style.color='var(--text-muted)'"
          >
            Salir
          </button>
        </div>
      </div>
    </aside>

    <!-- Contenido principal -->
    <div
      class="flex-1 flex flex-col min-h-screen transition-all duration-300"
      :class="sidebarExpandido ? 'lg:ml-64' : 'lg:ml-16'"
    >

      <!-- Header -->
      <header
        class="px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-10"
        style="background-color: var(--bg-surface); border-bottom: 1px solid var(--border)"
      >
        <div class="flex items-center gap-3">
          <!-- Hamburguesa móvil -->
          <button
            class="lg:hidden text-xl w-8 h-8 flex items-center justify-center rounded-lg transition-colors"
            style="color: var(--text-secondary)"
            @click="sidebarAbierto = !sidebarAbierto"
          >
            ☰
          </button>
          <h1 class="font-semibold text-base md:text-lg" style="color: var(--text-primary)">{{ pageTitle }}</h1>
        </div>
        <div class="flex items-center gap-3">
          <button class="relative transition-colors" style="color: var(--text-secondary)">
            <span class="text-xl">🔔</span>
            <span class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">3</span>
          </button>
        </div>
      </header>

      <!-- Vista actual -->
      <main class="flex-1 p-4 md:p-6">
        <router-view />
      </main>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useThemeStore } from '../stores/themeStore'
import NavItem from '../components/NavItem.vue'

const route      = useRoute()
const router     = useRouter()
const themeStore = useThemeStore()

onMounted(() => themeStore.aplicarTema(themeStore.temaActivo))

// Sidebar state
const sidebarExpandido = ref(false)
const sidebarAbierto   = ref(false) // móvil
let colapseTimer = null

function expandirSidebar() {
  clearTimeout(colapseTimer)
  sidebarExpandido.value = true
}

function iniciarColapse() {
  colapseTimer = setTimeout(() => {
    sidebarExpandido.value = false
  }, 300) // delay 300ms antes de colapsar
}

onUnmounted(() => clearTimeout(colapseTimer))

const titles = {
  dashboard:     'Dashboard',
  expedientes:   'Gestión de Expedientes',
  'expediente-detalle': 'Detalle de Expediente',
  documentos:    'Gestión Documental',
  clientes:      'Gestión de Clientes',
  agenda:        'Agenda y Alertas',
  usuarios:      'Control de Usuarios',
  configuracion: 'Configuración',
}

const pageTitle = computed(() => titles[route.name] ?? 'ClearCase')

function logout() {
  localStorage.removeItem('clearcase_mock_auth')
  router.push({ name: 'login' })
}
</script>
