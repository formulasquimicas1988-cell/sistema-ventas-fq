// ============================================
// 📄 PÁGINA: Lista de Clientes
// ============================================

import React, { useState, useEffect } from 'react';
import { Cliente, ClienteFormData, ClienteFiltros } from '../types/cliente.types';
import { clienteService } from '../services/cliente.service';
import ClienteModal from '../components/ClienteModal';

const ListaClientes: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState<ClienteFiltros>({
    search: '',
    activo: 'all'
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [modalTitle, setModalTitle] = useState('');

  const cargarClientes = async () => {
    try {
      setLoading(true);
      const data = await clienteService.getAll();
      setClientes(data);
      aplicarFiltros(data, filtros);
    } catch (error: any) {
      console.error('Error al cargar clientes:', error);
      alert('❌ Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = (data: Cliente[], filtrosActuales: ClienteFiltros) => {
  let resultado = [...data];

  // ❌ EXCLUIR cliente especial de facturas anuladas (ID 9999)
  resultado = resultado.filter(cliente => cliente.id !== 9999);

  if (filtrosActuales.search) {
    const search = filtrosActuales.search.toLowerCase();
    resultado = resultado.filter(cliente =>
      cliente.nombre.toLowerCase().includes(search) ||
      cliente.rtn?.toLowerCase().includes(search) ||
      cliente.telefono?.toLowerCase().includes(search) ||
      cliente.email?.toLowerCase().includes(search)
    );
  }

  if (filtrosActuales.activo !== 'all') {
    const esActivo = filtrosActuales.activo === 'true';
    resultado = resultado.filter(cliente => cliente.activo === esActivo);
  }

  setClientesFiltrados(resultado);
};

  useEffect(() => {
    cargarClientes();
  }, []);

  useEffect(() => {
    aplicarFiltros(clientes, filtros);
  }, [filtros, clientes]);

  const handleNuevoCliente = () => {
    setClienteEditando(null);
    setModalTitle('Nuevo Cliente');
    setIsModalOpen(true);
  };

  const handleEditarCliente = (cliente: Cliente) => {
    setClienteEditando(cliente);
    setModalTitle('Editar Cliente');
    setIsModalOpen(true);
  };

  const handleGuardarCliente = async (data: ClienteFormData) => {
    try {
      if (clienteEditando) {
        await clienteService.update(clienteEditando.id, data);
        alert('✅ Cliente actualizado exitosamente');
      } else {
        await clienteService.create(data);
        alert('✅ Cliente creado exitosamente');
      }
      cargarClientes();
    } catch (error: any) {
      const mensaje = error.response?.data?.message || 'Error al guardar cliente';
      alert(`❌ ${mensaje}`);
      throw error;
    }
  };

  const handleDesactivarCliente = async (cliente: Cliente) => {
    if (!confirm(`⚠️ ¿Desactivar el cliente "${cliente.nombre}"?`)) return;

    try {
      await clienteService.delete(cliente.id);
      alert('✅ Cliente desactivado exitosamente');
      cargarClientes();
    } catch (error: any) {
      const mensaje = error.response?.data?.message || 'Error al desactivar cliente';
      alert(`❌ ${mensaje}`);
    }
  };

  const handleLimpiarFiltros = () => {
    setFiltros({ search: '', activo: 'all' });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Gestión de Clientes</h1>
              <p className="text-gray-600 mt-1">Administra la información de tus clientes</p>
            </div>
            <button
              onClick={handleNuevoCliente}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 shadow-md"
            >
              <span className="text-xl">+</span>
              Nuevo Cliente
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Buscar cliente
              </label>
              <input
                type="text"
                placeholder="Buscar por nombre, RTN, teléfono o email..."
                value={filtros.search}
                onChange={(e) => setFiltros({ ...filtros, search: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={filtros.activo}
                  onChange={(e) => setFiltros({ ...filtros, activo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos</option>
                  <option value="true">Activos</option>
                  <option value="false">Inactivos</option>
                </select>
              </div>

              <button
                onClick={handleLimpiarFiltros}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition self-end"
                title="Limpiar filtros"
              >
                🔄
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Cargando clientes...</p>
            </div>
          ) : clientesFiltrados.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No se encontraron clientes</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      RTN
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Contacto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {clientesFiltrados.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {cliente.nombre}
                        </div>
                        {cliente.direccion && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            📍 {cliente.direccion}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {cliente.rtn || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {cliente.telefono || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {cliente.email || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            cliente.activo
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {cliente.activo ? '✓ Activo' : '✗ Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => handleEditarCliente(cliente)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Editar"
                          >
                            ✏️
                          </button>
                          {cliente.activo && (
                            <button
                              onClick={() => handleDesactivarCliente(cliente)}
                              className="text-red-600 hover:text-red-900"
                              title="Desactivar"
                            >
                              🔒
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && clientesFiltrados.length > 0 && (
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-700">
                Total: <span className="font-semibold text-blue-600">{clientesFiltrados.length}</span>
              </p>
            </div>
          )}
        </div>
      </div>

      <ClienteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleGuardarCliente}
        cliente={clienteEditando}
        title={modalTitle}
      />
    </div>
  );
};

export default ListaClientes;