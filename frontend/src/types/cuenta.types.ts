// ============================================
// 📄 ARCHIVO: cuenta.types.ts
// 📋 PROPÓSITO: Tipos TypeScript para cuentas contables
// ============================================

// Tipos de cuentas contables
export type TipoCuenta = 'ACTIVO' | 'PASIVO' | 'CAPITAL' | 'INGRESO' | 'GASTO';

// Naturaleza de la cuenta (para saber si aumenta con débito o crédito)
export type NaturalezaCuenta = 'DEUDORA' | 'ACREEDORA';

// Nivel jerárquico de la cuenta
export type NivelCuenta = 1 | 2 | 3 | 4 | 5;

// Interface principal de una cuenta contable
export interface Cuenta {
  id?: number;                    // ID autogenerado por la BD
  codigo: string;                 // Código de la cuenta (ej: "1101")
  nombre: string;                 // Nombre de la cuenta (ej: "Caja General")
  tipo: TipoCuenta;              // Tipo de cuenta
  naturaleza: NaturalezaCuenta;  // Naturaleza
  nivel: NivelCuenta;            // Nivel jerárquico
  cuentaPadreId?: number | null; // ID de la cuenta padre (null si es nivel 1)
  activa: boolean;               // Si está activa o no
  descripcion?: string;          // Descripción opcional
  createdAt?: Date;              // Fecha de creación
  updatedAt?: Date;              // Fecha de actualización
}

// Interface para crear una nueva cuenta (sin ID)
export interface CrearCuentaDTO {
  codigo: string;
  nombre: string;
  tipo: TipoCuenta;
  naturaleza: NaturalezaCuenta;
  nivel: NivelCuenta;
  cuentaPadreId?: number | null;
  activa?: boolean;
  descripcion?: string;
}

// Interface para actualizar una cuenta
export interface ActualizarCuentaDTO {
  nombre?: string;
  activa?: boolean;
  descripcion?: string;
}