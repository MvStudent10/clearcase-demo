<template>
  <router-link
    :to="to"
    class="flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-colors relative group"
    :class="isActive
      ? 'bg-accent text-white'
      : 'text-t-secondary hover:text-t-primary hover:bg-elevated'"
  >
    <span class="text-base flex-shrink-0 w-5 text-center">{{ icon }}</span>

    <!-- Label — se oculta cuando está colapsado en desktop -->
    <span
      class="whitespace-nowrap overflow-hidden transition-all duration-300"
      :class="collapsed ? 'w-0 opacity-0 lg:hidden' : 'w-auto opacity-100'"
    >
      {{ label }}
    </span>

    <!-- Tooltip cuando está colapsado en desktop -->
    <div
      v-if="collapsed"
      class="absolute left-full ml-2 px-2 py-1 rounded-lg text-xs whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 hidden lg:block"
      style="background-color: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border)"
    >
      {{ label }}
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  to:        { type: String, required: true },
  icon:      { type: String, required: true },
  label:     { type: String, required: true },
  collapsed: { type: Boolean, default: false },
})

const route = useRoute()
const isActive = computed(() =>
  props.to === '/'
    ? route.path === '/'
    : route.path.startsWith(props.to)
)
</script>
