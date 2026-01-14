// ============================================
// 📄 COMPONENTE: Layout
// ============================================

import React from 'react';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      
      {/* El contenido ocupa todo el ancho, el sidebar se superpone */}
      <main className="min-h-screen">
        {children}
      </main>
    </div>
  );
};

export default Layout;