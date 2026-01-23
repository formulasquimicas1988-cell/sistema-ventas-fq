import { Request, Response } from 'express';
import { Proveedor } from '../models/Proveedor';

// Obtener todos los proveedores
export const getProveedores = async (req: Request, res: Response) => {
  try {
    const proveedores = await Proveedor.getAll();
    res.json(proveedores);
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ message: 'Error al obtener proveedores' });
  }
};

// Buscar proveedores (búsqueda en tiempo real)
export const searchProveedores = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ message: 'Parámetro de búsqueda requerido' });
    }
    const proveedores = await Proveedor.search(q);
    res.json(proveedores);
  } catch (error) {
    console.error('Error al buscar proveedores:', error);
    res.status(500).json({ message: 'Error al buscar proveedores' });
  }
};

// Obtener proveedor por ID
export const getProveedorById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const proveedor = await Proveedor.getById(Number(id));
    
    if (!proveedor) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    res.json(proveedor);
  } catch (error) {
    console.error('Error al obtener proveedor:', error);
    res.status(500).json({ message: 'Error al obtener proveedor' });
  }
};

// Crear nuevo proveedor
export const createProveedor = async (req: Request, res: Response) => {
  try {
    const proveedorData = req.body;
    
    // Validación básica
    if (!proveedorData.nombre) {
      return res.status(400).json({ message: 'El nombre del proveedor es requerido' });
    }
    
    const id = await Proveedor.create(proveedorData);
    res.status(201).json({ message: 'Proveedor creado exitosamente', id });
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    res.status(500).json({ message: 'Error al crear proveedor' });
  }
};

// Actualizar proveedor
export const updateProveedor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const proveedorData = req.body;
    
    // Validación básica
    if (!proveedorData.nombre) {
      return res.status(400).json({ message: 'El nombre del proveedor es requerido' });
    }
    
    const updated = await Proveedor.update(Number(id), proveedorData);
    
    if (!updated) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    res.json({ message: 'Proveedor actualizado exitosamente' });
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    res.status(500).json({ message: 'Error al actualizar proveedor' });
  }
};

// Eliminar proveedor (borrado lógico)
export const deleteProveedor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await Proveedor.delete(Number(id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }
    
    res.json({ message: 'Proveedor eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    res.status(500).json({ message: 'Error al eliminar proveedor' });
  }
};