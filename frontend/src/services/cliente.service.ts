// ============================================
// 📄 SERVICIO: Cliente API
// ============================================

import axios from 'axios';
import { Cliente,   ClienteFormData,  ApiResponse } from '../types/cliente.types';

// URL base de la API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const clienteService = {
  /**
   * Obtener todos los clientes
   */
  async getAll(): Promise<Cliente[]> {
    try {
      const response = await axios.get<ApiResponse<Cliente[]>>(`${API_URL}/clientes`);
      return response.data.data || [];
    } catch (error) {
      console.error('Error al obtener clientes:', error);
      throw error;
    }
  },

  /**
   * Obtener un cliente por ID
   */
  async getById(id: number): Promise<Cliente> {
    try {
      const response = await axios.get<ApiResponse<Cliente>>(`${API_URL}/clientes/${id}`);
      if (!response.data.data) {
        throw new Error('Cliente no encontrado');
      }
      return response.data.data;
    } catch (error) {
      console.error('Error al obtener cliente:', error);
      throw error;
    }
  },

  /**
   * Crear un nuevo cliente
   */
  async create(data: ClienteFormData): Promise<ApiResponse<Cliente>> {
    try {
      const response = await axios.post<ApiResponse<Cliente>>(`${API_URL}/clientes`, data);
      return response.data;
    } catch (error) {
      console.error('Error al crear cliente:', error);
      throw error;
    }
  },

  /**
   * Actualizar un cliente existente
   */
  async update(id: number, data: ClienteFormData): Promise<ApiResponse<void>> {
    try {
      const response = await axios.put<ApiResponse<void>>(`${API_URL}/clientes/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar cliente:', error);
      throw error;
    }
  },

  /**
   * Desactivar un cliente (soft delete)
   */
  async delete(id: number): Promise<ApiResponse<void>> {
    try {
      const response = await axios.delete<ApiResponse<void>>(`${API_URL}/clientes/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      throw error;
    }
  }
};