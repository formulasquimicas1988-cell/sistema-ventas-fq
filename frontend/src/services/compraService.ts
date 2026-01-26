import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001") + "/api";


export interface Compra {
  id?: number;
  fecha: string;
  numero_factura: string;
  proveedor_id: number;
  gravado: number;
  impuesto: number;
  exento: number;
  sub_total: number;
  total: number;
  mes: string;
  declaracion?: string;
  pagado: boolean;
  fecha_pago?: string | null;
  forma_pago: string;              // ⬅️ NUEVA LÍNEA
  referencia_pago?: string | null; // ⬅️ NUEVA LÍNEA
     banco?: string | null;  
  proveedor_nombre?: string;
  created_at?: string;
  updated_at?: string;
}

// Obtener todas las compras
export const getCompras = async (): Promise<Compra[]> => {
  const response = await axios.get(`${API_URL}/compras`);
  return response.data;
};

// Obtener compra por ID
export const getCompraById = async (id: number): Promise<Compra> => {
  const response = await axios.get(`${API_URL}/compras/${id}`);
  return response.data;
};

// Crear compra
export const createCompra = async (compra: Compra): Promise<any> => {
  const response = await axios.post(`${API_URL}/compras`, compra);
  return response.data;
};

// Actualizar compra
export const updateCompra = async (id: number, compra: Compra): Promise<any> => {
  const response = await axios.put(`${API_URL}/compras/${id}`, compra);
  return response.data;
};

// Eliminar compra
export const deleteCompra = async (id: number): Promise<any> => {
  const response = await axios.delete(`${API_URL}/compras/${id}`);
  return response.data;
};

// Obtener compras por mes
export const getComprasByMes = async (mes: string): Promise<Compra[]> => {
  const response = await axios.get(`${API_URL}/compras/mes/${mes}`);
  return response.data;
};

// Obtener compras pendientes de pago
export const getComprasPendientes = async (): Promise<Compra[]> => {
  const response = await axios.get(`${API_URL}/compras/pendientes`);
  return response.data;
};

// Obtener estadísticas para el dashboard
export const getEstadisticasCompras = async (year?: number, month?: number): Promise<any> => {
  const params = new URLSearchParams();
  if (year) params.append('year', year.toString());
  if (month) params.append('month', month.toString());
  
  const response = await axios.get(`${API_URL}/compras/estadisticas?${params.toString()}`);
  return response.data;
};