<template>
  <div class="flex items-center justify-between py-2" style="border-bottom: 1px solid var(--border)">
    <span class="text-t-muted text-sm">{{ label }}</span>
    <span
      class="text-sm font-medium"
      :class="mono ? 'font-mono' : ''"
      :style="color ? { color: color } : { color: 'var(--text-primary)' }"
    >
      {{ value }}
    </span>
  </div>
</template>

<script setup>
defineProps({
  label: String,
  value: String,
  mono:  { type: Boolean, default: false },
  color: { type: String, default: null },
})
</script>
