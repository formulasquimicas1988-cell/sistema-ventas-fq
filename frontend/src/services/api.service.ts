// ============================================
// 📄 ARCHIVO: api.service.ts
// 📋 PROPÓSITO: Servicios para comunicarse con el backend
// ============================================

import axios from 'axios';

const API_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================
// 📊 SERVICIOS DE VENTAS
// ============================================
export const ventasService = {
  obtenerTodas: async () => {
    const response = await api.get('/ventas');
    return response.data;
  },
  
  obtenerPorMes: async (año: number, mes: number) => {
    const response = await api.get(`/ventas/mes?anio=${año}&mes=${mes}`);
    return response.data;
  },
  
  obtenerResumen: async (año: number, mes: number) => {
    const response = await api.get(`/ventas/resumen?anio=${año}&mes=${mes}`);
    return response.data;
  },
  
  obtenerPorId: async (id: number) => {
    const response = await api.get(`/ventas/${id}`);
    return response.data;
  },
  
  obtenerSiguienteFactura: async () => {
    const response = await api.get('/ventas/siguiente-factura');
    return response.data;
  },
  
  busquedaAvanzada: async (filtros: any) => {
    const response = await api.get('/ventas/busqueda-avanzada', { params: filtros });
    return response.data;
  },
  
  crear: async (venta: any) => {
    const response = await api.post('/ventas', venta);
    return response.data;
  },
  
  actualizar: async (id: number, venta: any) => {
    const response = await api.put(`/ventas/${id}`, venta);
    return response.data;
  },
  
  eliminar: async (id: number) => {
    const response = await api.delete(`/ventas/${id}`);
    return response.data;
  },
  
  anular: async (id: number) => {
    const response = await api.put(`/ventas/${id}/anular`);
    return response.data;
  },
  
  reactivar: async (id: number) => {
    const response = await api.put(`/ventas/${id}/reactivar`);
    return response.data;
  },



obtenerEstadisticas: async (year?: number, month?: number) => {
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (month) params.append('month', month.toString());
  
  const response = await api.get(`/ventas/estadisticas?${params.toString()}`);
  return response.data;
},
};

// ============================================
// 👥 SERVICIOS DE CLIENTES
// ============================================
export const clientesService = {
  obtenerTodos: async () => {
    const response = await api.get('/clientes');
    return response.data;
  },
  
  obtenerActivos: async () => {
    const response = await api.get('/clientes/activos');
    return response.data;
  },
  
  buscar: async (termino: string) => {
    const response = await api.get('/clientes/buscar', {
      params: { q: termino }
    });
    return response.data;
  },
  
  obtenerPorId: async (id: number) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
  },
  
  crear: async (cliente: any) => {
    const response = await api.post('/clientes', cliente);
    return response.data;
  },
  
  actualizar: async (id: number, cliente: any) => {
    const response = await api.put(`/clientes/${id}`, cliente);
    return response.data;
  },
  
  eliminar: async (id: number) => {
    const response = await api.delete(`/clientes/${id}`);
    return response.data;
  },
};

// ============================================
// 🤝 SERVICIOS DE VENDEDORES
// ============================================
export const vendedoresService = {
  obtenerTodos: async () => {
    const response = await api.get('/vendedores');
    return response.data;
  },
  
  obtenerActivos: async () => {
    const response = await api.get('/vendedores/activos');
    return response.data;
  },
  
  crear: async (vendedor: any) => {
    const response = await api.post('/vendedores', vendedor);
    return response.data;
  },
  
  actualizar: async (id: number, vendedor: any) => {
    const response = await api.put(`/vendedores/${id}`, vendedor);
    return response.data;
  },
  
  eliminar: async (id: number) => {
    const response = await api.delete(`/vendedores/${id}`);
    return response.data;
  },
};

export default api;