<template>
  <div class="w-full max-w-md px-6">

    <!-- Logo -->
    <div class="text-center mb-8">
      <div class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style="background-color: var(--accent)">
        <span class="text-white font-bold text-2xl">CC</span>
      </div>
      <h1 class="text-t-primary text-2xl font-bold">ClearCase</h1>
      <p class="text-t-muted text-sm mt-1">García y Gallegos — Sistema Interno</p>
    </div>

    <!-- Formulario -->
    <div class="bg-surface rounded-2xl p-8" style="border: 1px solid var(--border)">
      <h2 class="text-t-primary font-semibold text-lg mb-6">Iniciar sesión</h2>

      <div class="space-y-4">
        <div>
          <label class="text-t-secondary text-sm block mb-1">Correo electrónico</label>
          <input
            v-model="form.email"
            type="email"
            placeholder="abogado@garcia.mx"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors"
            :style="{ border: '1px solid var(--border)' }"
            @focus="e => e.target.style.borderColor = 'var(--border-focus)'"
            @blur="e => e.target.style.borderColor = 'var(--border)'"
          />
        </div>

        <div>
          <label class="text-t-secondary text-sm block mb-1">Contraseña</label>
          <input
            v-model="form.password"
            type="password"
            placeholder="••••••••••••"
            class="w-full bg-input rounded-lg px-4 py-2.5 text-t-primary text-sm placeholder-t-muted focus:outline-none transition-colors"
            :style="{ border: '1px solid var(--border)' }"
            @focus="e => e.target.style.borderColor = 'var(--border-focus)'"
            @blur="e => e.target.style.borderColor = 'var(--border)'"
          />
        </div>

        <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>

        <button
          @click="login"
          class="w-full text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
          style="background-color: var(--accent)"
          @mouseover="e => e.target.style.backgroundColor = 'var(--accent-hover)'"
          @mouseleave="e => e.target.style.backgroundColor = 'var(--accent)'"
        >
          Entrar
        </button>
      </div>

      <p class="text-t-muted text-xs text-center mt-6">
        ¿Olvidaste tu contraseña? Contacta al Administrador.
      </p>
    </div>

    <p class="text-t-muted text-xs text-center mt-4 opacity-50">
      Demo: cualquier correo y contraseña
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const form  = ref({ email: '', password: '' })
const error = ref('')

function login() {
  if (!form.value.email || !form.value.password) {
    error.value = 'Ingresa tu correo y contraseña.'
    return
  }
  localStorage.setItem('clearcase_mock_auth', '1')
  router.push({ name: 'dashboard' })
}
</script>