// ============================================
// 📄 ARCHIVO: App.tsx
// 📋 PROPÓSITO: Aplicación principal con rutas
// ============================================

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ListaVentas from './pages/ListaVentas';
import DetallesVenta from './pages/DetallesVenta';
import NuevaVenta from './pages/NuevaVenta';
import ListaClientes from './pages/ListaClientes';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Notificaciones */}
        <Toaster position="top-right" />

        <Layout>  
        
        {/* Rutas */}

        <Routes>
          <Route path="/" element={<ListaVentas />} />
          <Route path="/ventas" element={<ListaVentas />} />
          <Route path="/ventas/nueva" element={<NuevaVenta />} />
          <Route path="/ventas/:id" element={<DetallesVenta />} />
          <Route path="/clientes" element={<ListaClientes />} />
          
        </Routes>
            </Layout>
      </div>
    </Router>
  );
}

export default App;