import { pool } from '../config/database.config';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export interface ICompra {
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
  created_at?: Date;
  updated_at?: Date;
  // Datos del proveedor (para listados)
  proveedor_nombre?: string;
}

export class Compra {
  // Obtener todas las compras con información del proveedor
  static async getAll(): Promise<ICompra[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, p.nombre as proveedor_nombre 
       FROM compras c 
       INNER JOIN proveedores p ON c.proveedor_id = p.id 
       ORDER BY c.fecha DESC, c.id DESC`
    );
    return rows as ICompra[];
  }

  // Obtener compra por ID
  static async getById(id: number): Promise<ICompra | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, p.nombre as proveedor_nombre 
       FROM compras c 
       INNER JOIN proveedores p ON c.proveedor_id = p.id 
       WHERE c.id = ?`,
      [id]
    );
    return rows.length > 0 ? (rows[0] as ICompra) : null;
  }

  // Crear nueva compra
 static async create(compra: ICompra): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
   `INSERT INTO compras 
 (fecha, numero_factura, proveedor_id, gravado, impuesto, exento, sub_total, total, mes, declaracion, pagado, fecha_pago, forma_pago, referencia_pago, banco) 
 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      compra.fecha,
      compra.numero_factura,
      compra.proveedor_id,
      compra.gravado,
      compra.impuesto,
      compra.exento,
      compra.sub_total,
      compra.total,
      compra.mes,
      compra.declaracion,
      compra.pagado,
      compra.fecha_pago,
      compra.forma_pago,      // ⬅️ NUEVA LÍNEA
      compra.referencia_pago, // ⬅️ NUEVA LÍNEA
       compra.banco 
    ]
  );
  return result.insertId;
}

  // Actualizar compra
static async update(id: number, compra: ICompra): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
`UPDATE compras 
 SET fecha = ?, numero_factura = ?, proveedor_id = ?, gravado = ?, impuesto = ?, 
     exento = ?, sub_total = ?, total = ?, mes = ?, declaracion = ?, pagado = ?, fecha_pago = ?,
     forma_pago = ?, referencia_pago = ?, banco = ?
 WHERE id = ?`,
    [
      compra.fecha,
      compra.numero_factura,
      compra.proveedor_id,
      compra.gravado,
      compra.impuesto,
      compra.exento,
      compra.sub_total,
      compra.total,
      compra.mes,
      compra.declaracion,
      compra.pagado,
      compra.fecha_pago,
      compra.forma_pago,      // ⬅️ NUEVA LÍNEA
      compra.referencia_pago, // ⬅️ NUEVA LÍNEA
       compra.banco,
      id
    ]
  );
  return result.affectedRows > 0;
}
  // Eliminar compra
  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM compras WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // Filtrar por mes
  static async getByMes(mes: string): Promise<ICompra[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, p.nombre as proveedor_nombre 
       FROM compras c 
       INNER JOIN proveedores p ON c.proveedor_id = p.id 
       WHERE c.mes = ?
       ORDER BY c.fecha DESC`,
      [mes]
    );
    return rows as ICompra[];
  }

  // Obtener compras pendientes de pago
  static async getPendientesPago(): Promise<ICompra[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, p.nombre as proveedor_nombre 
       FROM compras c 
       INNER JOIN proveedores p ON c.proveedor_id = p.id 
       WHERE c.pagado = false
       ORDER BY c.fecha ASC`
    );
    return rows as ICompra[];
  }
}