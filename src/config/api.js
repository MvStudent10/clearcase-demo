// ClearCase Frontend - Configuracion de API
// Cambia VITE_API_URL en .env para apuntar al servidor correcto

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1"
export const API_TIMEOUT  = 10000

export const ENDPOINTS = {
  LOGIN:       `${API_BASE_URL}/login`,
  LOGOUT:      `${API_BASE_URL}/logout`,
  MFA_VERIFY:  `${API_BASE_URL}/mfa/verify`,
  USUARIOS:    `${API_BASE_URL}/usuarios`,
  EXPEDIENTES: `${API_BASE_URL}/expedientes`,
  DOCUMENTOS:  `${API_BASE_URL}/documentos`,
  CLIENTES:    `${API_BASE_URL}/clientes`,
  EVENTOS:     `${API_BASE_URL}/eventos`,
  PLAZOS:      `${API_BASE_URL}/plazos`,
  JUZGADOS:    `${API_BASE_URL}/juzgados`,
  DASHBOARD:   `${API_BASE_URL}/dashboard/metricas`,
  TIPOS_CASO:  `${API_BASE_URL}/catalogos/tipos-caso`,
  ESTADOS:     `${API_BASE_URL}/catalogos/estados`,
  ETAPAS:      (id) => `${API_BASE_URL}/catalogos/etapas/${id}`,
}
