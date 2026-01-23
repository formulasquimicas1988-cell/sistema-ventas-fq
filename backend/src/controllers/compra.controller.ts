import { Request, Response } from 'express';
import { Compra } from '../models/Compra';
import { pool } from '../config/database.config';  // 👈 AGREGAR ESTA LÍNEA
import { RowDataPacket } from 'mysql2';  

// Obtener todas las compras
export const getCompras = async (req: Request, res: Response) => {
  try {
    const compras = await Compra.getAll();
    res.json(compras);
  } catch (error) {
    console.error('Error al obtener compras:', error);
    res.status(500).json({ message: 'Error al obtener compras' });
  }
};

// Obtener compra por ID
export const getCompraById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const compra = await Compra.getById(Number(id));
    
    if (!compra) {
      return res.status(404).json({ message: 'Compra no encontrada' });
    }
    
    res.json(compra);
  } catch (error) {
    console.error('Error al obtener compra:', error);
    res.status(500).json({ message: 'Error al obtener compra' });
  }
};

// Crear nueva compra
export const createCompra = async (req: Request, res: Response) => {
  try {
    const compraData = req.body;
    
    // Validaciones básicas
    if (!compraData.fecha || !compraData.numero_factura || !compraData.proveedor_id) {
      return res.status(400).json({ 
        message: 'Fecha, número de factura y proveedor son requeridos' 
      });
    }
    
    // Calcular el impuesto automáticamente (15% del gravado)
    const gravado = Number(compraData.gravado) || 0;
    const exento = Number(compraData.exento) || 0;
    const impuesto = gravado * 0.15;
    const sub_total = gravado + exento;
    const total = sub_total + impuesto;
    
    // Asegurar que los valores sean números
    const compraConCalculos = {
      ...compraData,
      gravado,
      exento,
      impuesto: Number(impuesto.toFixed(2)),
      sub_total: Number(sub_total.toFixed(2)),
      total: Number(total.toFixed(2)),
      pagado: compraData.pagado || false,
      fecha_pago: compraData.pagado && compraData.fecha_pago ? compraData.fecha_pago : null,
      forma_pago: compraData.forma_pago || 'efectivo',              // ⬅️ NUEVA LÍNEA
      referencia_pago: compraData.referencia_pago || null,           // ⬅️ NUEVA LÍNEA
      banco: compraData.banco || null  
      
    };
    
    const id = await Compra.create(compraConCalculos);
    res.status(201).json({ message: 'Compra creada exitosamente', id });
  } catch (error) {
    console.error('Error al crear compra:', error);
    res.status(500).json({ message: 'Error al crear compra' });
  }
};

// Actualizar compra
export const updateCompra = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const compraData = req.body;
    
    // Validaciones básicas
    if (!compraData.fecha || !compraData.numero_factura || !compraData.proveedor_id) {
      return res.status(400).json({ 
        message: 'Fecha, número de factura y proveedor son requeridos' 
      });
    }
    
    // Recalcular valores
    const gravado = Number(compraData.gravado) || 0;
    const exento = Number(compraData.exento) || 0;
    const impuesto = gravado * 0.15;
    const sub_total = gravado + exento;
    const total = sub_total + impuesto;
    
    const compraConCalculos = {
      ...compraData,
      gravado,
      exento,
      impuesto: Number(impuesto.toFixed(2)),
      sub_total: Number(sub_total.toFixed(2)),
      total: Number(total.toFixed(2)),
      fecha_pago: compraData.pagado && compraData.fecha_pago ? compraData.fecha_pago : null,
      forma_pago: compraData.forma_pago || 'efectivo',              // ⬅️ NUEVA LÍNEA
      referencia_pago: compraData.referencia_pago || null   ,
        banco: compraData.banco || null         // ⬅️ NUEVA LÍNEA
    };
    
    const updated = await Compra.update(Number(id), compraConCalculos);
    
    if (!updated) {
      return res.status(404).json({ message: 'Compra no encontrada' });
    }
    
    res.json({ message: 'Compra actualizada exitosamente' });
  } catch (error) {
    console.error('Error al actualizar compra:', error);
    res.status(500).json({ message: 'Error al actualizar compra' });
  }
};

// Eliminar compra
export const deleteCompra = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await Compra.delete(Number(id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Compra no encontrada' });
    }
    
    res.json({ message: 'Compra eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar compra:', error);
    res.status(500).json({ message: 'Error al eliminar compra' });
  }
};

// Obtener compras por mes
export const getComprasByMes = async (req: Request, res: Response) => {
  try {
    const { mes } = req.params;
    const compras = await Compra.getByMes(mes);
    res.json(compras);
  } catch (error) {
    console.error('Error al obtener compras por mes:', error);
    res.status(500).json({ message: 'Error al obtener compras por mes' });
  }
};

// Obtener compras pendientes de pago
export const getComprasPendientes = async (req: Request, res: Response) => {
  try {
    const compras = await Compra.getPendientesPago();
    res.json(compras);
  } catch (error) {
    console.error('Error al obtener compras pendientes:', error);
    res.status(500).json({ message: 'Error al obtener compras pendientes' });
  }
};

// Obtener estadísticas de compras para el dashboard
export const getEstadisticas = async (req: Request, res: Response) => {
  try {
    // Obtener año y mes de los query params (si no vienen, usar el actual)
    const year = req.query.year ? Number(req.query.year) : new Date().getFullYear();
    const month = req.query.month ? Number(req.query.month) : new Date().getMonth() + 1;

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total_compras,
        SUM(CASE WHEN pagado = false OR pagado = 0 THEN 1 ELSE 0 END) as compras_pendientes,
        SUM(CASE WHEN pagado = false OR pagado = 0 THEN total ELSE 0 END) as monto_pendiente,
        SUM(total) as total_compras_monto,
        SUM(total) as compras_mes_actual,
        COUNT(*) as compras_mes_actual_count
      FROM compras
      WHERE MONTH(fecha) = ? AND YEAR(fecha) = ?`,
      [month, year]
    );
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};