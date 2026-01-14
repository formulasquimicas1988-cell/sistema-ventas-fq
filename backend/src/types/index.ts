// ============================================
// 📄 ARCHIVO: types/index.ts
// 📋 PROPÓSITO: Tipos TypeScript para el backend
// ============================================

// ========================================
// VENDEDORES
// ========================================
export interface Vendedor {
  id: number;
  nombre: string;
  activo: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CrearVendedorDTO {
  nombre: string;
  activo?: boolean;
}

// ========================================
// CLIENTES
// ========================================
export interface Cliente {
  id: number;
  nombre: string;
  rtn?: string;
  telefono?: string;
  direccion?: string;
  email?: string;
  activo: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface CrearClienteDTO {
  nombre: string;
  rtn?: string;
  telefono?: string;
  direccion?: string;
  email?: string;
  activo?: boolean;
}

// ========================================
// VENTAS
// ========================================
export type EstatusVenta = 'PAGADO' | 'PENDIENTE' | 'VENCIDO';
export type CondicionPago = 'CONTADO' | 'CREDITO 30';
export type FormaPago = 'EFECTIVO' | 'CHEQUE' | 'TRANSFERENCIA';

export interface Venta {
  id: number;
  fecha: Date | string;
  numero_factura: string;
  cliente_id: number;
  vendedor_id?: number;
  tipo_venta: 'ESTADO' | 'OFICINA';
  
  // Montos
  gravado: number;
  impuesto: number;
  exento: number;
  monto_exonerado: number;  // ← NUEVO
  subtotal: number;
  total: number;
  
  // Información de pago
  estatus: EstatusVenta;
  condicion_pago: CondicionPago;
  forma_pago?: FormaPago;
  banco?: string;
  referencia_pago?: string;
  numero_recibo?: string;
  
  // Información adicional
  orden_compra?: string;
  pre_compromiso?: string;
  compromiso?: string;
  devengado?: string;
  f01?: string;
  exonerado?: string;  // ← SI/vacío (se mantiene)
  retencion?: string;
  
  created_at?: Date;
  updated_at?: Date;

  // Anulación
  anulada?: boolean;
  fecha_anulacion?: Date;
  
  // Datos relacionados (para consultas con JOIN)
  cliente_nombre?: string;
  vendedor_nombre?: string;
}

export interface CrearVentaDTO {
  fecha: string;
  numero_factura: string;
  cliente_id: number;
  vendedor_id?: number;
  tipo_venta: 'ESTADO' | 'OFICINA';
  
  gravado: number;
  impuesto: number;
  exento: number;
  monto_exonerado?: number;  // ← NUEVO
  
  estatus: EstatusVenta;
  condicion_pago: CondicionPago;
  forma_pago?: FormaPago;
  banco?: string;
  referencia_pago?: string;
  numero_recibo?: string;
  
  orden_compra?: string;
  pre_compromiso?: string;
  compromiso?: string;
  devengado?: string;
  f01?: string;
  exonerado?: string;  // ← SI/vacío (se mantiene)
  retencion?: string;

  anulada?: boolean;
}

export interface ActualizarVentaDTO {
  numero_factura?: string;     // 👈 AGREGAR ESTE
  fecha?: string;
  cliente_id?: number;
  vendedor_id?: number;
  tipo_venta?: 'ESTADO' | 'OFICINA';  // 👈 AGREGAR ESTE
  
  gravado?: number;
  impuesto?: number;
  exento?: number;
  monto_exonerado?: number;
  
  estatus?: EstatusVenta;
  condicion_pago?: CondicionPago;
  forma_pago?: FormaPago;
  banco?: string;
  referencia_pago?: string;
  numero_recibo?: string;
  
  orden_compra?: string;
  pre_compromiso?: string;
  compromiso?: string;
  devengado?: string;
  f01?: string;
  exonerado?: string;
  retencion?: string;
}

// ========================================
// RESUMEN DE VENTAS (para totales por mes)
// ========================================
export interface ResumenVentas {
  total_ventas: number;
  total_gravado: number;
  total_impuesto: number;
  total_exento: number;
  total_monto_exonerado: number;  // ← NUEVO
  total_subtotal: number;
  total_general: number;
}