// ============================================
// 📄 ARCHIVO: server.ts
// 📋 PROPÓSITO: Servidor principal del backend
// 🏢 EMPRESA: Fórmulas Químicas (FQ)
// ============================================

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { verificarConexion } from './config/database.config';
import { crearClienteFacturaAnulada } from './seeders/clienteFacturaAnulada.seeder';

// Importar rutas
import vendedoresRoutes from './routes/vendedores.routes';
import clientesRoutes from './routes/clientes.routes';
import ventasRoutes from './routes/ventas.routes';
import proveedorRoutes from './routes/proveedor.routes';     // 👈 NUEVO
import compraRoutes from './routes/compra.routes';           // 👈 NUEVO

// Configurar variables de entorno
dotenv.config();

// Crear aplicación Express
const app: Application = express();
const PORT = process.env.PORT || 3001;

// ========================================
// MIDDLEWARES
// ========================================

// CORS - Permitir peticiones desde el frontend
app.use(cors({
 origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// JSON Parser - Para poder recibir datos en formato JSON
app.use(express.json());

// URL Encoded - Para formularios
app.use(express.urlencoded({ extended: true }));

// ========================================
// RUTAS
// ========================================

// Ruta raíz - Verificación del servidor
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: '🧪 API Sistema de Ventas - Fórmulas Químicas',
    version: '1.0.0',
    endpoints: {
      vendedores: '/api/vendedores',
      clientes: '/api/clientes',
      ventas: '/api/ventas',
      proveedores: '/api/proveedores',    // 👈 NUEVO
      compras: '/api/compras'             // 👈 NUEVO
    }
  });
});

// Rutas de la API
app.use('/api/vendedores', vendedoresRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/proveedores', proveedorRoutes);    // 👈 NUEVO
app.use('/api/compras', compraRoutes);           // 👈 NUEVO

// Middleware para rutas no encontradas (404)
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.url}`
  });
});

// ========================================
// INICIAR SERVIDOR
// ========================================

const iniciarServidor = async () => {
  try {
    // Verificar conexión a la base de datos
    const conexionExitosa = await verificarConexion();
    
    if (!conexionExitosa) {
      console.error('❌ No se pudo conectar a la base de datos. Deteniendo servidor...');
      process.exit(1);
    }


    // 👇 EJECUTAR SEEDERS
    await crearClienteFacturaAnulada();
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('\n========================================');
      console.log('🧪 SISTEMA DE VENTAS - FÓRMULAS QUÍMICAS');
      console.log('========================================');
      console.log(`✅ Servidor corriendo en: http://localhost:${PORT}`);
      console.log(`✅ Base de datos: Conectada`);
      console.log(`✅ Zona horaria: Honduras (UTC-6)`);
      console.log('========================================\n');
    });
    
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Ejecutar servidor
iniciarServidor();