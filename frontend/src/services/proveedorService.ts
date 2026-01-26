import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE}/api`;


export interface Proveedor {
  id?: number;
  nombre: string;
  rtn?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  activo?: boolean;
  created_at?: string;
  updated_at?: string;
}

// Obtener todos los proveedores
export const getProveedores = async (): Promise<Proveedor[]> => {
  const response = await axios.get(`${API_URL}/proveedores`);
  return response.data;
};

// Buscar proveedores (búsqueda en tiempo real)
export const searchProveedores = async (query: string): Promise<Proveedor[]> => {
  const response = await axios.get(`${API_URL}/proveedores/search`, {
    params: { q: query }
  });
  return response.data;
};

// Obtener proveedor por ID
export const getProveedorById = async (id: number): Promise<Proveedor> => {
  const response = await axios.get(`${API_URL}/proveedores/${id}`);
  return response.data;
};

// Crear proveedor
export const createProveedor = async (proveedor: Proveedor): Promise<any> => {
  const response = await axios.post(`${API_URL}/proveedores`, proveedor);
  return response.data;
};

// Actualizar proveedor
export const updateProveedor = async (id: number, proveedor: Proveedor): Promise<any> => {
  const response = await axios.put(`${API_URL}/proveedores/${id}`, proveedor);
  return response.data;
};

// Eliminar proveedor
export const deleteProveedor = async (id: number): Promise<any> => {
  const response = await axios.delete(`${API_URL}/proveedores/${id}`);
  return response.data;
};