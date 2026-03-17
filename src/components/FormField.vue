<template>
  <div :class="wrapperClass">
    <!-- Label -->
    <label
      v-if="label"
      class="text-t-secondary text-sm font-medium block mb-1.5"
      :for="fieldId"
    >
      {{ label }}
      <span v-if="required" class="text-red-400 ml-0.5">*</span>
      <span v-if="optional" class="text-t-muted text-xs font-normal ml-1">(opcional)</span>
    </label>

    <!-- Input -->
    <input
      v-if="type !== 'select' && type !== 'textarea'"
      :id="fieldId"
      v-model="internalValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      class="w-full rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors"
      :class="[
        mono ? 'font-mono' : '',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
        error ? 'border-red-500' : '',
      ]"
      :style="{
        backgroundColor: 'var(--bg-input)',
        border: `1px solid ${error ? '#ef4444' : 'var(--border)'}`,
      }"
      @focus="e => !error && (e.target.style.borderColor = 'var(--border-focus)')"
      @blur="e  => !error && (e.target.style.borderColor = 'var(--border)')"
    />

    <!-- Textarea -->
    <textarea
      v-else-if="type === 'textarea'"
      :id="fieldId"
      v-model="internalValue"
      :placeholder="placeholder"
      :rows="rows"
      :disabled="disabled"
      class="w-full rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors resize-none"
      :class="[disabled ? 'opacity-50 cursor-not-allowed' : '', error ? 'border-red-500' : '']"
      :style="{
        backgroundColor: 'var(--bg-input)',
        border: `1px solid ${error ? '#ef4444' : 'var(--border)'}`,
      }"
      @focus="e => !error && (e.target.style.borderColor = 'var(--border-focus)')"
      @blur="e  => !error && (e.target.style.borderColor = 'var(--border)')"
    ></textarea>

    <!-- Select -->
    <select
      v-else-if="type === 'select'"
      :id="fieldId"
      v-model="internalValue"
      :disabled="disabled"
      class="w-full rounded-lg px-3 py-2.5 text-t-primary text-sm focus:outline-none transition-colors"
      :class="[disabled ? 'opacity-50 cursor-not-allowed' : '']"
      :style="{
        backgroundColor: 'var(--bg-input)',
        border: `1px solid ${error ? '#ef4444' : 'var(--border)'}`,
      }"
    >
      <slot />
    </select>

    <!-- Slot personalizado (para SearchSelect u otros) -->
    <slot name="input" />

    <!-- Hint -->
    <p v-if="hint && !error" class="text-t-muted text-xs mt-1">{{ hint }}</p>

    <!-- Error -->
    <p v-if="error" class="text-red-400 text-xs mt-1 flex items-center gap-1">
      <span>⚠</span> {{ error }}
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue:   { default: '' },
  label:        { type: String,  default: null },
  type:         { type: String,  default: 'text' },
  placeholder:  { type: String,  default: '' },
  hint:         { type: String,  default: null },
  error:        { type: String,  default: null },
  required:     { type: Boolean, default: false },
  optional:     { type: Boolean, default: false },
  disabled:     { type: Boolean, default: false },
  readonly:     { type: Boolean, default: false },
  mono:         { type: Boolean, default: false },
  rows:         { type: Number,  default: 3 },
  wrapperClass: { type: String,  default: '' },
})

const emit = defineEmits(['update:modelValue'])

const fieldId = computed(() =>
  props.label ? props.label.toLowerCase().replace(/\s+/g, '-') : Math.random().toString(36).slice(2)
)

const internalValue = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})
</script>
