import { Router } from 'express';
import {
  getCompras,
  getCompraById,
  createCompra,
  updateCompra,
  deleteCompra,
  getComprasByMes,
  getComprasPendientes,
  getEstadisticas  // 👈 NUEVO
} from '../controllers/compra.controller';

const router = Router();

// Rutas de compras
router.get('/estadisticas', getEstadisticas);           // 👈 NUEVO (debe ir antes de '/:id')
router.get('/', getCompras);
router.get('/pendientes', getComprasPendientes);
router.get('/mes/:mes', getComprasByMes);
router.get('/:id', getCompraById);
router.post('/', createCompra);
router.put('/:id', updateCompra);
router.delete('/:id', deleteCompra);

           

export default router;