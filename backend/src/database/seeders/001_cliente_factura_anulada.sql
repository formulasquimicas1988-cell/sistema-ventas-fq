-- ============================================
-- SEEDER: Cliente especial para facturas anuladas
-- ============================================

INSERT INTO clientes (id, nombre, rtn, direccion, telefono, activo)
SELECT 9999, 'FACTURA ANULADA', NULL, 'Sistema', NULL, 0
WHERE NOT EXISTS (
  SELECT 1 FROM clientes WHERE id = 9999
);