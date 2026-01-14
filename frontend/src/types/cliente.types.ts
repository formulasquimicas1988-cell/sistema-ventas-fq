// ============================================
// 📄 TIPOS: Cliente
// ============================================

// Tipo principal de Cliente
export interface Cliente {
  id: number;
  nombre: string;
  rtn: string;
  telefono: string;
  direccion: string;
  email: string;
  activo: boolean;
}

// Tipo para formularios de cliente (crear/editar)
export interface ClienteFormData {
  nombre: string;
  rtn: string;
  telefono: string;
  direccion: string;
  email: string;
  activo: boolean;
}

// Tipo para filtros de búsqueda
export interface ClienteFiltros {
  search: string;
  activo: string;
}

// Tipo para respuestas de la API (formato del backend)
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}