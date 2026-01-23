import { Router } from 'express';
import {
  getProveedores,
  searchProveedores,
  getProveedorById,
  createProveedor,
  updateProveedor,
  deleteProveedor
} from '../controllers/proveedor.controller';

const router = Router();

// Rutas de proveedores
router.get('/', getProveedores);                    // Obtener todos
router.get('/search', searchProveedores);           // Búsqueda en tiempo real
router.get('/:id', getProveedorById);               // Obtener por ID
router.post('/', createProveedor);                  // Crear nuevo
router.put('/:id', updateProveedor);                // Actualizar
router.delete('/:id', deleteProveedor);             // Eliminar

export default router;