import { pool } from '../config/database.config';

export const crearClienteFacturaAnulada = async (): Promise<void> => {
  try {
    console.log('🌱 Verificando cliente especial para facturas anuladas...');

    // Verificar si ya existe
    const [rows]: any = await pool.query(
      'SELECT id FROM clientes WHERE id = 9999'
    );

    if (rows.length > 0) {
      console.log('✅ Cliente especial ya existe (ID: 9999)');
      return;
    }

    // Crear cliente especial
    await pool.query(
      `INSERT INTO clientes (id, nombre, rtn, direccion, telefono, activo) 
       VALUES (9999, 'FACTURA ANULADA', NULL, 'Sistema', NULL, 0)`
    );

    console.log('✅ Cliente especial creado automáticamente (ID: 9999)');
  } catch (error) {
    console.error('❌ Error al crear cliente especial:', error);
  }
};