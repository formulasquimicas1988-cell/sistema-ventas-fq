// ============================================
// 📄 ARCHIVO: vendedores.routes.ts
// 📋 PROPÓSITO: Rutas para el módulo de vendedores
// ============================================

import { Router } from 'express';
import {
  obtenerVendedores,
  obtenerVendedoresActivos,
  crearVendedor,
  actualizarVendedor,
  eliminarVendedor
} from '../controllers/vendedores.controller';

const router = Router();

// GET /api/vendedores - Obtener todos los vendedores
router.get('/', obtenerVendedores);

// GET /api/vendedores/activos - Obtener vendedores activos
router.get('/activos', obtenerVendedoresActivos);

// POST /api/vendedores - Crear nuevo vendedor
router.post('/', crearVendedor);

// PUT /api/vendedores/:id - Actualizar vendedor
router.put('/:id', actualizarVendedor);

// DELETE /api/vendedores/:id - Desactivar vendedor
router.delete('/:id', eliminarVendedor);

export default router;