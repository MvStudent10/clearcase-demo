/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./resources/**/*.blade.php",
    "./resources/**/*.js",
    "./resources/**/*.vue",
  ],
  theme: {
    extend: {
      colors: {
        // Colores del tema — usan variables CSS, cambian automáticamente
        'base':       'var(--bg-base)',
        'surface':    'var(--bg-surface)',
        'elevated':   'var(--bg-elevated)',
        'input':      'var(--bg-input)',
        'accent':     'var(--accent)',
        'accent-h':   'var(--accent-hover)',
        'accent-s':   'var(--accent-soft)',
        't-primary':  'var(--text-primary)',
        't-secondary':'var(--text-secondary)',
        't-muted':    'var(--text-muted)',
        'brd':        'var(--border)',

        // Colores fijos — estados y urgencias (no cambian con el tema)
        estado: {
          activo:      '#16a34a',
          proceso:     '#2563eb',
          urgente:     '#dc2626',
          porCerrar:   '#d97706',
          suspendido:  '#6b7280',
          cerrado:     '#374151',
        },
        urgencia: {
          normal:      '#6b7280',
          importante:  '#2563eb',
          urgente:     '#d97706',
          critico:     '#dc2626',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}