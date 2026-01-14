import { Router } from 'express';
import {
  obtenerClientes,
  obtenerClientesActivos,
  obtenerClientePorId,
  buscarClientes,
  crearCliente,
  actualizarCliente,
  eliminarCliente
} from '../controllers/clientes.controller';

const router = Router();

// GET /api/clientes - Obtener todos los clientes
router.get('/', obtenerClientes);

// GET /api/clientes/activos - Obtener clientes activos
router.get('/activos', obtenerClientesActivos);

// GET /api/clientes/buscar?search=texto&limit=20
router.get('/buscar', buscarClientes);

// GET /api/clientes/:id - Obtener cliente por ID
router.get('/:id', obtenerClientePorId);

// POST /api/clientes - Crear nuevo cliente
router.post('/', crearCliente);

// PUT /api/clientes/:id - Actualizar cliente
router.put('/:id', actualizarCliente);

// DELETE /api/clientes/:id - Desactivar cliente
router.delete('/:id', eliminarCliente);

export default router;
