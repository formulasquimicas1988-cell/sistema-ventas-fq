import React, { useState, useEffect } from 'react';
import { searchProveedores, Proveedor } from '../services/proveedorService';

interface ProveedorSearchProps {
  onSelect: (proveedor: Proveedor) => void;
  value?: string;
  disabled?: boolean;
}

const ProveedorSearch: React.FC<ProveedorSearchProps> = ({ onSelect, value, disabled }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);

 // Sincronizar con el valor externo si existe
useEffect(() => {
  if (value && !selectedProveedor) {
    setSearchTerm(value);
    // 👇 NO mostrar el dropdown automáticamente
    setShowDropdown(false);
  }
}, [value, selectedProveedor]);

 // Búsqueda en tiempo real
useEffect(() => {
  const buscarProveedores = async () => {
    if (searchTerm.trim().length < 2) {
      setProveedores([]);
      setShowDropdown(false);  // 👈 Cerrar dropdown si el texto es muy corto
      return;
    }

    setIsLoading(true);
    try {
      const resultados = await searchProveedores(searchTerm);
      setProveedores(resultados);
      // 👇 Solo mostrar dropdown si el usuario está escribiendo activamente
      // No si es un valor pre-cargado
      if (document.activeElement?.getAttribute('type') === 'text') {
        setShowDropdown(true);
      }
    } catch (error) {
      console.error('Error al buscar proveedores:', error);
      setProveedores([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce: esperar 300ms después de que el usuario deje de escribir
  const timeoutId = setTimeout(buscarProveedores, 300);
  return () => clearTimeout(timeoutId);
}, [searchTerm]);

  const handleSelect = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor);
    setSearchTerm(proveedor.nombre);
    setShowDropdown(false);
    onSelect(proveedor);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setSearchTerm(value);
  
  // Si el usuario borra el campo, limpiar la selección
  if (value === '') {
    setSelectedProveedor(null);
    setProveedores([]);
    setShowDropdown(false);
  }
};

  return (
    <div className="relative">
      <input
        type="text"
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={() => {
          if (proveedores.length > 0) {
            setShowDropdown(true);
          }
        }}
        placeholder="Buscar proveedor..."
        disabled={disabled}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
      />

      {isLoading && (
        <div className="absolute right-3 top-3">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
        </div>
      )}

      {showDropdown && proveedores.length > 0 && !disabled && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {proveedores.map((proveedor) => (
            <div
              key={proveedor.id}
              onClick={() => handleSelect(proveedor)}
              className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-gray-900">{proveedor.nombre}</div>
              {proveedor.rtn && (
                <div className="text-sm text-gray-600">RTN: {proveedor.rtn}</div>
              )}
              {proveedor.telefono && (
                <div className="text-sm text-gray-500">Tel: {proveedor.telefono}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {showDropdown && proveedores.length === 0 && searchTerm.length >= 2 && !isLoading && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-center text-gray-500">
          No se encontraron proveedores
        </div>
      )}
    </div>
  );
};

export default ProveedorSearch;