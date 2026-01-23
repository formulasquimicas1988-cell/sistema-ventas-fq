// ============================================
// 📄 ARCHIVO: ventas.controller.ts
// 📋 PROPÓSITO: Lógica de negocio para ventas
// ============================================

import { Request, Response } from 'express';
import { pool } from '../config/database.config';
import { Venta, CrearVentaDTO, ActualizarVentaDTO, ResumenVentas } from '../types';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

// ========================================
// Obtener ventas por mes
// ========================================
export const obtenerVentasPorMes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { anio, mes } = req.query;
    
    if (!anio || !mes) {
      res.status(400).json({
        success: false,
        message: 'Año y mes son obligatorios'
      });
      return;
    }
    
  const [rows] = await pool.query<RowDataPacket[]>(
  `SELECT 
    v.*,
    COALESCE(c.nombre, 'FACTURA ANULADA / SIN CLIENTE') as cliente_nombre,
    ve.nombre as vendedor_nombre
   FROM ventas v
   LEFT JOIN clientes c ON v.cliente_id = c.id
   LEFT JOIN vendedores ve ON v.vendedor_id = ve.id
   WHERE YEAR(v.fecha) = ? AND MONTH(v.fecha) = ?
   ORDER BY v.fecha DESC, v.numero_factura DESC`,
  [anio, mes]
);

    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener ventas por mes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ventas'
    });
  }
};


// ============================================
// 🔍 BÚSQUEDA AVANZADA CON FILTROS
// ============================================
export const busquedaAvanzada = async (req: Request, res: Response) => {
  try {
    const {
      // Información básica
      numero_factura,
      fecha_desde,
      fecha_hasta,
      cliente,
      vendedor_id,
      tipo_venta,
      estatus,
      
      // Pago
      condicion_pago,
      forma_pago,
      banco,
      
      // Montos - Rangos
      gravado_min,
      gravado_max,
      impuesto_min,
      impuesto_max,
      exento_min,
      exento_max,
      monto_exonerado_min,
      monto_exonerado_max,
      total_min,
      total_max,
      
      // Información adicional
      numero_recibo,
      orden_compra,
      pre_compromiso,
      compromiso,
      devengado,
      f01,
      exonerado,
      retencion,
    } = req.query;

    // Construir la consulta dinámica
    let query = `
      SELECT 
        v.*,
        c.nombre as cliente_nombre,
        ve.nombre as vendedor_nombre
      FROM ventas v
      LEFT JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN vendedores ve ON v.vendedor_id = ve.id
      WHERE 1=1
    `;

    const params: any[] = [];

    // REGLA ESPECIAL: Si NO se busca específicamente "ANULADA", excluir anuladas
    if (estatus !== 'ANULADA') {
      query += ` AND v.anulada = 0`;
    }

    // Número de factura
    if (numero_factura) {
      query += ` AND v.numero_factura LIKE ?`;
      params.push(`%${numero_factura}%`);
    }

    // Rango de fechas
    if (fecha_desde) {
      query += ` AND v.fecha >= ?`;
      params.push(fecha_desde);
    }
    if (fecha_hasta) {
      query += ` AND v.fecha <= ?`;
      params.push(fecha_hasta);
    }

    // Cliente
    if (cliente) {
      query += ` AND c.nombre LIKE ?`;
      params.push(`%${cliente}%`);
    }

    // Vendedor
    if (vendedor_id) {
      query += ` AND v.vendedor_id = ?`;
      params.push(vendedor_id);
    }

    // Tipo de venta
    if (tipo_venta) {
      query += ` AND v.tipo_venta = ?`;
      params.push(tipo_venta);
    }

    // Estatus
    if (estatus) {
      if (estatus === 'ANULADA') {
        query += ` AND v.anulada = 1`;
      } else {
        query += ` AND v.estatus = ?`;
        params.push(estatus);
      }
    }

    // Condición de pago (solo si NO es anulada)
    if (condicion_pago && estatus !== 'ANULADA') {
      query += ` AND v.condicion_pago = ?`;
      params.push(condicion_pago);
    }

    // Forma de pago (solo si NO es anulada)
    if (forma_pago && estatus !== 'ANULADA') {
      query += ` AND v.forma_pago = ?`;
      params.push(forma_pago);
    }

    // Banco (solo si NO es anulada)
    if (banco && estatus !== 'ANULADA') {
      query += ` AND v.banco = ?`;
      params.push(banco);
    }

    // Rangos de montos (solo si NO es anulada)
    if (estatus !== 'ANULADA') {
      if (gravado_min) {
        query += ` AND v.gravado >= ?`;
        params.push(gravado_min);
      }
      if (gravado_max) {
        query += ` AND v.gravado <= ?`;
        params.push(gravado_max);
      }

      if (impuesto_min) {
        query += ` AND v.impuesto >= ?`;
        params.push(impuesto_min);
      }
      if (impuesto_max) {
        query += ` AND v.impuesto <= ?`;
        params.push(impuesto_max);
      }

      if (exento_min) {
        query += ` AND v.exento >= ?`;
        params.push(exento_min);
      }
      if (exento_max) {
        query += ` AND v.exento <= ?`;
        params.push(exento_max);
      }

      if (monto_exonerado_min) {
        query += ` AND v.monto_exonerado >= ?`;
        params.push(monto_exonerado_min);
      }
      if (monto_exonerado_max) {
        query += ` AND v.monto_exonerado <= ?`;
        params.push(monto_exonerado_max);
      }

      if (total_min) {
        query += ` AND v.total >= ?`;
        params.push(total_min);
      }
      if (total_max) {
        query += ` AND v.total <= ?`;
        params.push(total_max);
      }
    }

    // Información adicional (solo si NO es anulada)
    if (estatus !== 'ANULADA') {
      if (numero_recibo) {
        query += ` AND v.numero_recibo = ?`;
        params.push(numero_recibo);
      }

      if (orden_compra) {
        query += ` AND v.orden_compra = ?`;
        params.push(orden_compra);
      }

      if (pre_compromiso) {
        query += ` AND v.pre_compromiso = ?`;
        params.push(pre_compromiso);
      }

      if (compromiso) {
        query += ` AND v.compromiso = ?`;
        params.push(compromiso);
      }

      if (devengado) {
        query += ` AND v.devengado = ?`;
        params.push(devengado);
      }

      if (f01) {
        query += ` AND v.f01 = ?`;
        params.push(f01);
      }

      if (exonerado) {
        query += ` AND v.exonerado = ?`;
        params.push(exonerado);
      }

      if (retencion) {
        query += ` AND v.retencion = ?`;
        params.push(retencion);
      }
    }

    // Ordenar por fecha descendente
    query += ` ORDER BY v.fecha DESC, v.id DESC`;

    // Ejecutar consulta
    const [ventas] = await pool.query(query, params);

    res.json({
      success: true,
      data: ventas
    });

  } catch (error) {
    console.error('Error en búsqueda avanzada:', error);
    res.status(500).json({
      success: false,
      message: 'Error al realizar la búsqueda',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};

// ========================================
// Obtener resumen de ventas por mes (totales)
// ========================================
export const obtenerResumenPorMes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { anio, mes } = req.query;
    
    if (!anio || !mes) {
      res.status(400).json({
        success: false,
        message: 'Año y mes son obligatorios'
      });
      return;
    }
    
    // CAMBIO: Excluir ventas anuladas del resumen
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total_ventas,
        SUM(gravado) as total_gravado,
        SUM(impuesto) as total_impuesto,
        SUM(exento) as total_exento,
        SUM(subtotal) as total_subtotal,
        SUM(total) as total_general
       FROM ventas
       WHERE YEAR(fecha) = ? AND MONTH(fecha) = ? AND anulada = FALSE`,
      [anio, mes]
    );
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener resumen:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener resumen'
    });
  }
};

// ========================================
// Obtener venta por ID
// ========================================
export const obtenerVentaPorId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        v.*,
        c.nombre as cliente_nombre,
        c.rtn as cliente_rtn,
        c.telefono as cliente_telefono,
        ve.nombre as vendedor_nombre
       FROM ventas v
       LEFT JOIN clientes c ON v.cliente_id = c.id
       LEFT JOIN vendedores ve ON v.vendedor_id = ve.id
       WHERE v.id = ?`,
      [id]
    );
    
    if (rows.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
      return;
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error al obtener venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener venta'
    });
  }
};

// ========================================
// Obtener siguiente número de factura
// ========================================
export const obtenerSiguienteNumeroFactura = async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT numero_factura FROM ventas ORDER BY id DESC LIMIT 1'
    );
    
    let siguienteNumero = '000-001-01-00000001';
    
    if (rows.length > 0) {
      const ultimoNumero = rows[0].numero_factura;
      // Extraer el número final y sumarle 1
      const partes = ultimoNumero.split('-');
      if (partes.length === 4) {
        const numeroFinal = parseInt(partes[3]) + 1;
        siguienteNumero = `${partes[0]}-${partes[1]}-${partes[2]}-${numeroFinal.toString().padStart(8, '0')}`;
      }
    }
    
    res.json({
      success: true,
      data: siguienteNumero
    });
  } catch (error) {
    console.error('Error al obtener siguiente número de factura:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener siguiente número de factura'
    });
  }
};

// ========================================
// Crear venta
// ========================================
export const crearVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const ventaData: CrearVentaDTO = req.body;

    const esAnulada = Boolean(ventaData.anulada);
    const CLIENTE_ANULADA = 9999;

    // ✅ Siempre obligatorios
    if (!ventaData.fecha || !ventaData.numero_factura) {
      res.status(400).json({
        success: false,
        message: 'Fecha y número de factura son obligatorios'
      });
      return;
    }

    // ✅ Verificar que la factura no exista
    const [facturaExiste] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM ventas WHERE numero_factura = ?',
      [ventaData.numero_factura]
    );

    if (facturaExiste.length > 0) {
      res.status(400).json({
        success: false,
        message: 'El número de factura ya existe'
      });
      return;
    }

    // ==========================
// ✅ CASO: FACTURA ANULADA
// ==========================
if (esAnulada) {
  const gravado = 0;
  const impuesto = 0;
  const exento = 0;
  const subtotal = 0;
  const total = 0;

  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO ventas (
       fecha, numero_factura, cliente_id, vendedor_id, tipo_venta,
      gravado, impuesto, exento, monto_exonerado,  subtotal, total,
      estatus, condicion_pago, forma_pago, banco, referencia_pago, numero_recibo,
      orden_compra, pre_compromiso, compromiso, devengado,
      f01, exonerado, retencion, anulada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ventaData.fecha,
      ventaData.numero_factura,
      9999,              // cliente FACTURA ANULADA
      null,              // sin vendedor
      'OFICINA',         // OBLIGATORIO por la BD

      gravado,
      impuesto,
      exento,
        0,  // monto_exonerado
      subtotal,
      total,

      'PENDIENTE',       // NO usar "ANULADA" aquí
      'CONTADO',         // OBLIGATORIO
      null,
      null,
      null,
      null,

      null,
      null,
      null,
      null,
      null,
      null,
      null,
      true               // ← AQUÍ está la verdad: ES ANULADA
    ]
  );

  res.status(201).json({
    success: true,
    message: 'Factura anulada registrada exitosamente',
    data: { id: result.insertId }
  });
  return;
}

    // ==========================
    // ✅ CASO: VENTA NORMAL
    // ==========================
    if (!ventaData.cliente_id) {
      res.status(400).json({
        success: false,
        message: 'Cliente es obligatorio'
      });
      return;
    }

    const gravado = ventaData.gravado ?? 0;
const impuesto = ventaData.impuesto ?? 0;
const exento = ventaData.exento ?? 0;
const monto_exonerado = ventaData.monto_exonerado ?? 0;

const subtotal = gravado + exento + monto_exonerado;
const total = subtotal + impuesto;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO ventas (
        fecha, numero_factura, cliente_id, vendedor_id, tipo_venta,
        gravado, impuesto, exento, monto_exonerado, subtotal, total,
        estatus, condicion_pago, forma_pago, banco, referencia_pago, numero_recibo,
        orden_compra, pre_compromiso, compromiso, devengado, f01, exonerado, retencion, anulada
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ventaData.fecha,
        ventaData.numero_factura,
        ventaData.cliente_id,
        ventaData.vendedor_id || null,
        ventaData.tipo_venta,

        gravado,
        impuesto,
        exento,
         monto_exonerado,
        subtotal,
        total,

        ventaData.estatus,
        ventaData.condicion_pago,
        ventaData.forma_pago || null,
        ventaData.banco || null,
        ventaData.referencia_pago || null,
        ventaData.numero_recibo || null,

        ventaData.orden_compra || null,
        ventaData.pre_compromiso || null,
        ventaData.compromiso || null,
        ventaData.devengado || null,
        ventaData.f01 || null,
        ventaData.exonerado || null,
        ventaData.retencion || null,
        false
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Venta registrada exitosamente',
      data: { id: result.insertId, subtotal, total }
    });
  } catch (error) {
    console.error('Error al crear venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear venta'
    });
  }
};


// ========================================
// Actualizar venta
// ========================================
export const actualizarVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const ventaData: ActualizarVentaDTO = req.body;
    
    console.log('📥 Actualizando venta ID:', id);
    console.log('📥 Datos recibidos:', ventaData);
    
    // 🔧 FORZAR conversión a números
    const gravado = ventaData.gravado !== undefined ? parseFloat(String(ventaData.gravado)) : undefined;
    const impuesto = ventaData.impuesto !== undefined ? parseFloat(String(ventaData.impuesto)) : undefined;
    const exento = ventaData.exento !== undefined ? parseFloat(String(ventaData.exento)) : undefined;
    const monto_exonerado = ventaData.monto_exonerado !== undefined ? parseFloat(String(ventaData.monto_exonerado)) : 0;
    
    // Calcular subtotal y total SOLO si se proporcionaron valores
    let subtotal: number | undefined;
    let total: number | undefined;
    
    if (gravado !== undefined || exento !== undefined || monto_exonerado !== undefined || impuesto !== undefined) {
      const g = gravado ?? 0;
      const e = exento ?? 0;
      const me = monto_exonerado ?? 0;
      const i = impuesto ?? 0;
      
      subtotal = g + e + me;
      total = subtotal + i;
      
      console.log('🔢 Cálculos backend:', {
        gravado: g,
        exento: e,
        monto_exonerado: me,
        subtotal,
        impuesto: i,
        total
      });
    }
    
    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE ventas SET
        numero_factura = COALESCE(?, numero_factura),
        fecha = COALESCE(?, fecha),
        cliente_id = COALESCE(?, cliente_id),
        vendedor_id = ?,
        tipo_venta = COALESCE(?, tipo_venta),
        gravado = COALESCE(?, gravado),
        impuesto = COALESCE(?, impuesto),
        exento = COALESCE(?, exento),
        monto_exonerado = COALESCE(?, monto_exonerado),
        subtotal = COALESCE(?, subtotal),
        total = COALESCE(?, total),
        estatus = COALESCE(?, estatus),
        condicion_pago = COALESCE(?, condicion_pago),
        forma_pago = ?,
        banco = ?,
        referencia_pago = ?,
        numero_recibo = ?,
        orden_compra = ?,
        pre_compromiso = ?,
        compromiso = ?,
        devengado = ?,
        f01 = ?,
        exonerado = ?,
        retencion = ?
      WHERE id = ?`,
      [
        ventaData.numero_factura,
        ventaData.fecha,
        ventaData.cliente_id,
        ventaData.vendedor_id || null,
        ventaData.tipo_venta,
        gravado,
        impuesto,
        exento,
        monto_exonerado,
        subtotal,
        total,
        ventaData.estatus,
        ventaData.condicion_pago,
        ventaData.forma_pago || null,
        ventaData.banco || null,
        ventaData.referencia_pago || null,
        ventaData.numero_recibo || null,
        ventaData.orden_compra || null,
        ventaData.pre_compromiso || null,
        ventaData.compromiso || null,
        ventaData.devengado || null,
        ventaData.f01 || null,
        ventaData.exonerado || null,
        ventaData.retencion || null,
        id
      ]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
      return;
    }

    console.log('📊 Resultado del UPDATE:', result);
    console.log('📊 Filas afectadas:', result.affectedRows);
    console.log('📊 Filas cambiadas:', result.changedRows);
    
    console.log('✅ Venta actualizada correctamente');
    
    res.json({
      success: true,
      message: 'Venta actualizada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error al actualizar venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar venta'
    });
  }
};

// ========================================
// Eliminar venta
// ========================================
export const eliminarVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM ventas WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Venta eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar venta'
    });
  }
};

// ========================================
// Anular venta
// ========================================
export const anularVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE ventas SET anulada = TRUE, fecha_anulacion = NOW() WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Venta anulada exitosamente'
    });
  } catch (error) {
    console.error('Error al anular venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al anular venta'
    });
  }
};

// ========================================
// Reactivar venta (des-anular)
// ========================================
export const reactivarVenta = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE ventas SET anulada = FALSE, fecha_anulacion = NULL WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
      return;
    }
    
    res.json({
      success: true,
      message: 'Venta reactivada exitosamente'
    });
  } catch (error) {
    console.error('Error al reactivar venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al reactivar venta'
    });
  }
};
  

// Obtener estadísticas de ventas para el dashboard
export const getEstadisticasVentas = async (req: Request, res: Response) => {
  try {
    // Obtener año y mes de los query params (si no vienen, usar el actual)
    const year = req.query.year ? Number(req.query.year) : new Date().getFullYear();
    const month = req.query.month ? Number(req.query.month) : new Date().getMonth() + 1;

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total_ventas,
        SUM(total) as total_ventas_monto,
        COUNT(*) as ventas_mes_actual_count,
        SUM(total) as ventas_mes_actual,
        SUM(CASE WHEN anulada = TRUE THEN 1 ELSE 0 END) as ventas_anuladas
      FROM ventas
      WHERE MONTH(fecha) = ? AND YEAR(fecha) = ? AND anulada = FALSE`,
      [month, year]
    );
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener estadísticas de ventas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas de ventas' });
  }
};