<template>
  <div
    class="flex flex-col items-center justify-center text-center py-12 px-6"
    :class="wrapperClass"
  >
    <span class="text-5xl mb-4 select-none" role="img" :aria-label="title">{{ icon }}</span>
    <p class="text-t-primary font-semibold text-base mb-1">{{ title }}</p>
    <p v-if="description" class="text-t-muted text-sm max-w-xs">{{ description }}</p>
    <button
      v-if="actionLabel"
      @click="$emit('action')"
      class="mt-5 px-5 py-2.5 rounded-lg text-sm text-white font-medium transition-colors"
      style="background-color: var(--accent)"
    >
      {{ actionLabel }}
    </button>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  icon:         { type: String, default: '📭' },
  title:        { type: String, required: true },
  description:  { type: String, default: null },
  actionLabel:  { type: String, default: null },
  wrapperClass: { type: String, default: '' },
})
defineEmits(['action'])
</script>
