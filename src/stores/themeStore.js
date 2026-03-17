import { defineStore } from 'pinia'
import { ref } from 'vue'

export const temas = {
  obsidian: {
    id: 'obsidian',
    nombre: 'Obsidian',
    descripcion: 'Oscuro total con acentos morados',
    preview: ['#030712', '#111827', '#6366f1'],
    vars: {
      '--bg-base':        '#030712',
      '--bg-surface':     '#111827',
      '--bg-elevated':    '#1f2937',
      '--bg-input':       '#1f2937',
      '--border':         '#374151',
      '--border-focus':   '#6366f1',
      '--text-primary':   '#f9fafb',
      '--text-secondary': '#d1d5db',
      '--text-muted':     '#6b7280',
      '--accent':         '#6366f1',
      '--accent-hover':   '#4f46e5',
      '--accent-soft':    '#6366f122',
      '--alert-bg':       '#450a0a',
      '--alert-border':   '#991b1b',
      '--alert-text':     '#fca5a5',
      '--alert-sub':      '#f87171',
    }
  },
  slate: {
    id: 'slate',
    nombre: 'Slate',
    descripcion: 'Oscuro azulado, tonos suaves',
    preview: ['#0f172a', '#1e293b', '#3b82f6'],
    vars: {
      '--bg-base':        '#0f172a',
      '--bg-surface':     '#1e293b',
      '--bg-elevated':    '#334155',
      '--bg-input':       '#334155',
      '--border':         '#475569',
      '--border-focus':   '#3b82f6',
      '--text-primary':   '#f1f5f9',
      '--text-secondary': '#cbd5e1',
      '--text-muted':     '#64748b',
      '--accent':         '#3b82f6',
      '--accent-hover':   '#2563eb',
      '--accent-soft':    '#3b82f622',
      '--alert-bg':       '#450a0a',
      '--alert-border':   '#991b1b',
      '--alert-text':     '#fca5a5',
      '--alert-sub':      '#f87171',
    }
  },
  arctic: {
    id: 'arctic',
    nombre: 'Arctic',
    descripcion: 'Claro limpio, profesional',
    preview: ['#f1f5f9', '#ffffff', '#6366f1'],
    vars: {
      '--bg-base':        '#f1f5f9',
      '--bg-surface':     '#ffffff',
      '--bg-elevated':    '#e2e8f0',
      '--bg-input':       '#f8fafc',
      '--border':         '#94a3b8',
      '--border-focus':   '#6366f1',
      '--text-primary':   '#0f172a',
      '--text-secondary': '#1e293b',
      '--text-muted':     '#475569',
      '--accent':         '#6366f1',
      '--accent-hover':   '#4f46e5',
      '--accent-soft':    '#6366f115',
      '--alert-bg':       '#fee2e2',
      '--alert-border':   '#fca5a5',
      '--alert-text':     '#991b1b',
      '--alert-sub':      '#b91c1c',
    }
  },
  sand: {
    id: 'sand',
    nombre: 'Sand',
    descripcion: 'Claro cálido, acogedor',
    preview: ['#f5f0e8', '#fefce8', '#b45309'],
    vars: {
      '--bg-base':        '#f5f0e8',
      '--bg-surface':     '#fffbeb',
      '--bg-elevated':    '#e7ddd0',
      '--bg-input':       '#faf8f3',
      '--border':         '#a8956e',
      '--border-focus':   '#b45309',
      '--text-primary':   '#1c1917',
      '--text-secondary': '#292524',
      '--text-muted':     '#57534e',
      '--accent':         '#b45309',
      '--accent-hover':   '#92400e',
      '--accent-soft':    '#b4530915',
      '--alert-bg':       '#fef2f2',
      '--alert-border':   '#fca5a5',
      '--alert-text':     '#991b1b',
      '--alert-sub':      '#b91c1c',
    }
  },
  aurora: {
    id: 'aurora',
    nombre: 'Aurora',
    descripcion: 'Oscuro con acentos esmeralda y cyan',
    preview: ['#030f0f', '#0d1f1f', '#10b981'],
    vars: {
      '--bg-base':        '#030f0f',
      '--bg-surface':     '#0d1f1f',
      '--bg-elevated':    '#134e4a',
      '--bg-input':       '#0d2d2a',
      '--border':         '#1f6b66',
      '--border-focus':   '#10b981',
      '--text-primary':   '#ecfdf5',
      '--text-secondary': '#d1fae5',
      '--text-muted':     '#6ee7b7',
      '--accent':         '#10b981',
      '--accent-hover':   '#059669',
      '--accent-soft':    '#10b98122',
      '--alert-bg':       '#450a0a',
      '--alert-border':   '#991b1b',
      '--alert-text':     '#fca5a5',
      '--alert-sub':      '#f87171',
    }
  },
  crimson: {
    id: 'crimson',
    nombre: 'Crimson',
    descripcion: 'Oscuro elegante, rojo y dorado',
    preview: ['#0c0a09', '#1c1917', '#dc2626'],
    vars: {
      '--bg-base':        '#0c0a09',
      '--bg-surface':     '#1c1917',
      '--bg-elevated':    '#292524',
      '--bg-input':       '#292524',
      '--border':         '#44403c',
      '--border-focus':   '#dc2626',
      '--text-primary':   '#fef2f2',
      '--text-secondary': '#fecaca',
      '--text-muted':     '#a8a29e',
      '--accent':         '#dc2626',
      '--accent-hover':   '#b91c1c',
      '--accent-soft':    '#dc262622',
      '--alert-bg':       '#3b0000',
      '--alert-border':   '#7f1d1d',
      '--alert-text':     '#fca5a5',
      '--alert-sub':      '#f87171',
    }
  },
}

export const useThemeStore = defineStore('theme', () => {
  const temaActivo = ref(localStorage.getItem('clearcase_tema') ?? 'obsidian')

  function aplicarTema(id) {
    const tema = temas[id]
    if (!tema) return
    temaActivo.value = id
    const root = document.documentElement
    Object.entries(tema.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
    localStorage.setItem('clearcase_tema', id)
  }

  // Aplicar al iniciar
  aplicarTema(temaActivo.value)

  return { temaActivo, aplicarTema, temas }
})