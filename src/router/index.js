import { createRouter, createWebHistory } from 'vue-router'

// Layouts
import AuthLayout   from '../layouts/AuthLayout.vue'
import AppLayout    from '../layouts/AppLayout.vue'

// Auth
import Login        from '../pages/auth/Login.vue'

// App
import Dashboard    from '../pages/Dashboard.vue'
import Expedientes       from '../pages/expedientes/ExpedientesIndex.vue'
import ExpedienteDetalle from '../pages/expedientes/ExpedienteDetalle.vue'
import Clientes     from '../pages/clientes/ClientesIndex.vue'
import Documentos   from '../pages/documentos/DocumentosIndex.vue'
import Agenda       from '../pages/agenda/AgendaIndex.vue'
import Usuarios     from '../pages/usuarios/UsuariosIndex.vue'
import Configuracion from '../pages/Configuracion.vue'

const routes = [
  // ── Auth ─────────────────────────────────────────────
  {
    path: '/login',
    component: AuthLayout,
    children: [
      { path: '', name: 'login', component: Login },
    ]
  },

  // ── App (requiere autenticación) ──────────────────────
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '',            name: 'dashboard',   component: Dashboard   },
      { path: 'expedientes',     name: 'expedientes',      component: Expedientes       },
      { path: 'expedientes/:id', name: 'expediente-detalle', component: ExpedienteDetalle },
      { path: 'clientes',    name: 'clientes',    component: Clientes    },
      { path: 'documentos',  name: 'documentos',  component: Documentos  },
      { path: 'agenda',      name: 'agenda',      component: Agenda      },
      { path: 'usuarios',    name: 'usuarios',    component: Usuarios    },
      { path: 'configuracion', name: 'configuracion', component: Configuracion },
    ]
  },

  // ── 404 ───────────────────────────────────────────────
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Guard de autenticación (mock por ahora — Etapa 4 conecta con Sanctum)
router.beforeEach((to) => {
  const isAuthenticated = localStorage.getItem('clearcase_mock_auth')
  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'login' }
  }
})

export default router
