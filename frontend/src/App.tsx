import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import ListaVentas from './pages/ListaVentas';
import DetallesVenta from './pages/DetallesVenta';
import NuevaVenta from './pages/NuevaVenta';
import ListaClientes from './pages/ListaClientes';
import Proveedores from './pages/Proveedores';
import Compras from './pages/Compras';
import Dashboard from './pages/Dashboard';  // 👈 NUEVO



function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Toaster position="top-right" />
        <Layout>  
          <Routes>
            <Route path="/" element={<Dashboard />} />              {/* 👈 NUEVO - Ahora el dashboard es la página principal */}
            <Route path="/dashboard" element={<Dashboard />} />     {/* 👈 NUEVO */}
            <Route path="/ventas" element={<ListaVentas />} />
            <Route path="/ventas/nueva" element={<NuevaVenta />} />
            <Route path="/ventas/:id" element={<DetallesVenta />} />
            <Route path="/clientes" element={<ListaClientes />} />
            <Route path="/proveedores" element={<Proveedores />} />
            <Route path="/compras" element={<Compras />} />
          </Routes>
        </Layout>
      </div>
    </Router>
  );
}

export default App;