// ============================================
// 📄 ARCHIVO: vendedores.controller.ts
// 📋 PROPÓSITO: Lógica de negocio para vendedores
// ============================================

import { Request, Response } from 'express';
import { pool } from '../config/database.config';
import { Vendedor, CrearVendedorDTO } from '../types';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// ========================================
// Obtener todos los vendedores
// ========================================
export const obtenerVendedores = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM vendedores ORDER BY nombre ASC'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener vendedores:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener vendedores'
    });
  }
};

// ========================================
// Obtener vendedores activos
// ========================================
export const obtenerVendedoresActivos = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM vendedores WHERE activo = TRUE ORDER BY nombre ASC'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener vendedores activos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener vendedores activos'
    });
  }
};

// ========================================
// Crear vendedor
// ========================================
export const crearVendedor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nombre, activo = true }: CrearVendedorDTO = req.body;
    
    // Validaciones
    if (!nombre || nombre.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'El nombre del vendedor es obligatorio'
      });
      return;
    }
    
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO vendedores (nombre, activo) VALUES (?, ?)',
      [nombre.trim(), activo]
    );
    
    res.status(201).json({
      success: true,
      message: 'Vendedor creado exitosamente',
      data: {
        id: result.insertId,
        nombre,
        activo
      }
    });
  } catch (error) {
    console.error('Error al crear vendedor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear vendedor'
    });
  }
};

// ========================================
// Actualizar vendedor
// ========================================
export const actualizarVendedor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { nombre, activo }: Partial<Vendedor> = req.body;
    
    if (!nombre || nombre.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'El nombre del vendedor es obligatorio'
      });
      return;
    }
    
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE vendedores SET nombre = ?, activo = ? WHERE id = ?',
      [nombre.trim(), activo, id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Vendedor no encontrado'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Vendedor actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar vendedor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar vendedor'
    });
  }
};

// ========================================
// Eliminar vendedor (soft delete - cambiar activo a false)
// ========================================
export const eliminarVendedor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE vendedores SET activo = FALSE WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Vendedor no encontrado'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Vendedor desactivado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar vendedor:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar vendedor'
    });
  }
};