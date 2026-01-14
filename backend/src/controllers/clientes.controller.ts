// ============================================
// 📄 ARCHIVO: clientes.controller.ts
// 📋 PROPÓSITO: Lógica de negocio para clientes
// ============================================

import { Request, Response } from 'express';
import { pool } from '../config/database.config';
import { Cliente, CrearClienteDTO } from '../types';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// ========================================
// Obtener todos los clientes
// ========================================
export const obtenerClientes = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM clientes ORDER BY nombre ASC'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener clientes'
    });
  }
};

// ========================================
// Obtener clientes activos
// ========================================
export const obtenerClientesActivos = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM clientes WHERE activo = TRUE ORDER BY nombre ASC'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener clientes activos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener clientes activos'
    });
  }
};

// ========================================
// Obtener cliente por ID
// ========================================
export const obtenerClientePorId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM clientes WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
      return;
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener cliente'
    });
  }
};

// ========================================
// Crear cliente
// ========================================
export const crearCliente = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      nombre, 
      rtn, 
      telefono, 
      direccion, 
      email, 
      activo = true 
    }: CrearClienteDTO = req.body;
    
    // Validaciones
    if (!nombre || nombre.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'El nombre del cliente es obligatorio'
      });
      return;
    }
    
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO clientes (nombre, rtn, telefono, direccion, email, activo) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre.trim(), rtn, telefono, direccion, email, activo]
    );
    
    res.status(201).json({
      success: true,
      message: 'Cliente creado exitosamente',
      data: {
        id: result.insertId,
        nombre,
        rtn,
        telefono,
        direccion,
        email,
        activo
      }
    });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear cliente'
    });
  }
};

// ========================================
// Actualizar cliente
// ========================================
export const actualizarCliente = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { 
      nombre, 
      rtn, 
      telefono, 
      direccion, 
      email, 
      activo 
    }: Partial<Cliente> = req.body;
    
    if (!nombre || nombre.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'El nombre del cliente es obligatorio'
      });
      return;
    }
    
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE clientes 
       SET nombre = ?, rtn = ?, telefono = ?, direccion = ?, email = ?, activo = ? 
       WHERE id = ?`,
      [nombre.trim(), rtn, telefono, direccion, email, activo, id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Cliente actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar cliente'
    });
  }
};

// ========================================
// Eliminar cliente (soft delete)
// ========================================
export const eliminarCliente = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE clientes SET activo = FALSE WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Cliente no encontrado'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Cliente desactivado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar cliente'
    });
  }
};



// ========================================
// Buscar clientes (para búsqueda en tiempo real)
// GET /clientes/buscar?search=texto&limit=20
// ========================================
export const buscarClientes = async (req: Request, res: Response): Promise<void> => {
  try {
   const search = String(req.query.q || req.query.search || '').trim();
    const limit = Math.min(parseInt(String(req.query.limit || '20'), 10) || 20, 50);

    // CAMBIO: Si no hay texto de búsqueda, devolver array vacío
    if (search.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }

    // CAMBIO: Buscar solo si hay al menos 2 caracteres
    if (search.length < 1) {
      res.json({ success: true, data: [] });
      return;
    }

    const like = `%${search}%`;

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, nombre, rtn
       FROM clientes
       WHERE activo = 1
         AND (nombre LIKE ? OR rtn LIKE ?)
       ORDER BY nombre ASC
       LIMIT ?`,
      [like, like, limit]
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error buscando clientes:', error);
    res.status(500).json({ success: false, message: 'Error buscando clientes' });
  }
};