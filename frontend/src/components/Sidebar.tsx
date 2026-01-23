// ============================================
// 📄 COMPONENTE: Sidebar Mejorado
// ============================================

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
 const [isOpen, setIsOpen] = useState(false);  // ⬅️ Cambiar true por false
  const location = useLocation();

  const menuItems = [
     { path: '/dashboard', icon: '📊', label: 'Dashboard' },
     { path: '/ventas', icon: '💵', label: 'Ventas' },
    { path: '/clientes', icon: '👥', label: 'Clientes' },
    { path: '/compras', icon: '🛒', label: 'Compras' },           // 👈 NUEVO
    { path: '/proveedores', icon: '🏭', label: 'Proveedores' },   // 👈 NUEVO
  ];

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <>
      {/* Botón flotante para abrir/cerrar - MEJORADO */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          fixed top-4 z-50 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg shadow-lg transition-all duration-300
          ${isOpen ? 'left-[260px]' : 'left-4'}
        `}
        title={isOpen ? 'Ocultar menú' : 'Mostrar menú'}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen bg-gradient-to-b from-blue-600 to-blue-700 text-white shadow-2xl z-40 
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64
        `}
      >
        {/* Header con gradiente */}
        <div className="p-6 border-b border-blue-500/30 bg-blue-700/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-2xl">🧪</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">FQ Sistema</h1>
              <p className="text-blue-200 text-xs">Contabilidad</p>
            </div>
          </div>
        </div>

        {/* Menú con mejor diseño */}
        <nav className="p-4 mt-2">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
               <Link
  to={item.path}
  onClick={() => setIsOpen(false)}  // ⬅️ AGREGAR ESTA LÍNEA
  className={`
    group flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200
    ${
      isActive(item.path)
        ? 'bg-white text-blue-600 shadow-lg scale-105'
        : 'text-blue-50 hover:bg-blue-500/30 hover:scale-105'
    }
  `}
>
                  <span className="text-2xl transition-transform group-hover:scale-110">
                    {item.icon}
                  </span>
                  <span className="font-semibold">{item.label}</span>
                  {isActive(item.path) && (
                    <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer elegante */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-500/30 bg-blue-700/30">
          <div className="text-center">
            <p className="text-blue-200 text-xs">© 2026 Fórmulas Químicas</p>
            <p className="text-blue-300 text-xs mt-1">Honduras 🇭🇳</p>
          </div>
        </div>
      </aside>

      {/* Overlay para el contenido cuando el sidebar está abierto */}
      <div
        className={`
          fixed inset-0 bg-black transition-opacity duration-300 z-30
          ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-0 pointer-events-none'}
        `}
      />
    </>
  );
};

export default Sidebar;