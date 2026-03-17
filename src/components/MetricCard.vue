<template>
  <div class="bg-surface border border-elevated rounded-xl p-5">
    <div class="flex items-center justify-between mb-3">
      <span class="text-2xl">{{ icon }}</span>
      <span class="text-xs text-t-muted bg-elevated px-2 py-1 rounded-full">{{ delta }}</span>
    </div>
    <p class="text-3xl font-bold text-t-primary">{{ value }}</p>
    <p class="text-t-muted text-sm mt-1">{{ label }}</p>
  </div>
</template>

<script setup>
defineProps({
  label: String,
  value: String,
  icon:  String,
  delta: String,
})
</script>