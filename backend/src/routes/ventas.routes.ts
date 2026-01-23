// ============================================
// 📄 ARCHIVO: ventas.routes.ts
// 📋 PROPÓSITO: Rutas para el módulo de ventas
// ============================================

import { Router } from 'express';
import {
  obtenerVentasPorMes,
  obtenerResumenPorMes,
  obtenerVentaPorId,
  obtenerSiguienteNumeroFactura,
  crearVenta,
  actualizarVenta,
  eliminarVenta,
  anularVenta,
  reactivarVenta,
  busquedaAvanzada,
  getEstadisticasVentas 
} from '../controllers/ventas.controller';



const router = Router();
router.get('/estadisticas', getEstadisticasVentas);  

// Búsqueda avanzada (debe ir ANTES de /mes para evitar conflictos)
router.get('/busqueda-avanzada', busquedaAvanzada);  // ← AGREGAR ESTA LÍNEA

// GET /api/ventas/mes?anio=2025&mes=1 - Obtener ventas por mes
router.get('/mes', obtenerVentasPorMes);

// GET /api/ventas/resumen?anio=2025&mes=1 - Obtener resumen por mes
router.get('/resumen', obtenerResumenPorMes);

// GET /api/ventas/siguiente-factura - Obtener siguiente número de factura
router.get('/siguiente-factura', obtenerSiguienteNumeroFactura);

// GET /api/ventas/:id - Obtener venta por ID
router.get('/:id', obtenerVentaPorId);

// POST /api/ventas - Crear nueva venta
router.post('/', crearVenta);

// PUT /api/ventas/:id - Actualizar venta
router.put('/:id', actualizarVenta);

// DELETE /api/ventas/:id - Eliminar venta
router.delete('/:id', eliminarVenta);

// PUT /api/ventas/:id/anular - Anular venta
router.put('/:id/anular', anularVenta);

// PUT /api/ventas/:id/reactivar - Reactivar venta
router.put('/:id/reactivar', reactivarVenta)

export default router;