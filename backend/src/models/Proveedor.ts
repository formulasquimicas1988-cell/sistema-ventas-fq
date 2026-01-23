import { pool } from '../config/database.config';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export interface IProveedor {
  id?: number;
  nombre: string;
  rtn?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  activo?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class Proveedor {
  // Obtener todos los proveedores activos
  static async getAll(): Promise<IProveedor[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM proveedores WHERE activo = true ORDER BY nombre ASC'
    );
    return rows as IProveedor[];
  }

  // Buscar proveedores por nombre (búsqueda en tiempo real)
  static async search(searchTerm: string): Promise<IProveedor[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM proveedores WHERE activo = true AND nombre LIKE ? ORDER BY nombre ASC',
      [`%${searchTerm}%`]
    );
    return rows as IProveedor[];
  }

  // Obtener proveedor por ID
  static async getById(id: number): Promise<IProveedor | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM proveedores WHERE id = ?',
      [id]
    );
    return rows.length > 0 ? (rows[0] as IProveedor) : null;
  }

  // Crear nuevo proveedor
  static async create(proveedor: IProveedor): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO proveedores (nombre, rtn, telefono, correo, direccion) VALUES (?, ?, ?, ?, ?)',
      [proveedor.nombre, proveedor.rtn, proveedor.telefono, proveedor.correo, proveedor.direccion]
    );
    return result.insertId;
  }

  // Actualizar proveedor
  static async update(id: number, proveedor: IProveedor): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE proveedores SET nombre = ?, rtn = ?, telefono = ?, correo = ?, direccion = ? WHERE id = ?',
      [proveedor.nombre, proveedor.rtn, proveedor.telefono, proveedor.correo, proveedor.direccion, id]
    );
    return result.affectedRows > 0;
  }

  // Desactivar proveedor (borrado lógico)
  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE proveedores SET activo = false WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}