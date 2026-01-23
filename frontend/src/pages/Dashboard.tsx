import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEstadisticasCompras, getComprasPendientes, Compra } from '../services/compraService';
import { ventasService } from '../services/api.service';

const MESES = [
  { valor: 1, nombre: 'Enero' },
  { valor: 2, nombre: 'Febrero' },
  { valor: 3, nombre: 'Marzo' },
  { valor: 4, nombre: 'Abril' },
  { valor: 5, nombre: 'Mayo' },
  { valor: 6, nombre: 'Junio' },
  { valor: 7, nombre: 'Julio' },
  { valor: 8, nombre: 'Agosto' },
  { valor: 9, nombre: 'Septiembre' },
  { valor: 10, nombre: 'Octubre' },
  { valor: 11, nombre: 'Noviembre' },
  { valor: 12, nombre: 'Diciembre' }
];

interface EstadisticasCompras {
  total_compras: number;
  compras_pendientes: number;
  monto_pendiente: number;
  total_compras_monto: number;
  compras_mes_actual: number;
  compras_mes_actual_count: number;
}

interface EstadisticasVentas {
  total_ventas: number;
  total_ventas_monto: number;
  ventas_mes_actual: number;
  ventas_mes_actual_count: number;
  ventas_anuladas: number;
}

const Dashboard: React.FC = () => {
  const [estadisticasCompras, setEstadisticasCompras] = useState<EstadisticasCompras | null>(null);
  const [comprasPendientes, setComprasPendientes] = useState<Compra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [estadisticasVentas, setEstadisticasVentas] = useState<EstadisticasVentas | null>(null);
  
  // Estados para los filtros de año y mes
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);

  // Generar lista de años (desde 2020 hasta el año actual + 1)
  const years = Array.from(
    { length: new Date().getFullYear() - 2020 + 2 },
    (_, i) => 2020 + i
  ).reverse();

  useEffect(() => {
    cargarDatos();
  }, [selectedYear, selectedMonth]); // Recargar cuando cambie año o mes

  const cargarDatos = async () => {
    try {
      setIsLoading(true);
      const [estadisticasC, pendientes, estadisticasV] = await Promise.all([
        getEstadisticasCompras(selectedYear, selectedMonth),
        getComprasPendientes(),
        ventasService.obtenerEstadisticas(selectedYear, selectedMonth)
      ]);
      
      setEstadisticasCompras(estadisticasC);
      setComprasPendientes(pendientes);
      setEstadisticasVentas(estadisticasV);
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL'
    }).format(value || 0);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      const fechaSolo = dateString.split('T')[0];
      const [year, month, day] = fechaSolo.split('-');
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const getDiasAtraso = (fecha: string): number => {
    const fechaCompra = new Date(fecha);
    const hoy = new Date();
    const diferencia = hoy.getTime() - fechaCompra.getTime();
    return Math.floor(diferencia / (1000 * 60 * 60 * 24));
  };

  const getNombreMes = (mes: number): string => {
    return MESES.find(m => m.valor === mes)?.nombre || '';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header con filtros */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Vista general de tu negocio</p>
        </div>
        
        {/* Selectores de Año y Mes */}
        <div className="flex items-center gap-4 bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">📅 Año:</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">📆 Mes:</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {MESES.map((mes) => (
                <option key={mes.valor} value={mes.valor}>{mes.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Indicador del período seleccionado */}
      <div className="mb-6 text-center">
        <span className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-medium">
          📊 Mostrando estadísticas de {getNombreMes(selectedMonth)} {selectedYear}
        </span>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Compras del Mes */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Compras del Mes</p>
              <p className="text-3xl font-bold mt-2">
                {formatCurrency(estadisticasCompras?.compras_mes_actual || 0)}
              </p>
              <p className="text-blue-100 text-xs mt-1">
                {estadisticasCompras?.compras_mes_actual_count || 0} compras
              </p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <span className="text-4xl">🛒</span>
            </div>
          </div>
        </div>

        {/* Compras Pendientes */}
        <Link 
          to="/compras?estado=pendiente" 
          className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg shadow-lg p-6 text-white hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm font-medium">Compras Pendientes</p>
              <p className="text-3xl font-bold mt-2">
                {estadisticasCompras?.compras_pendientes || 0}
              </p>
              <p className="text-yellow-100 text-xs mt-1">
                {formatCurrency(estadisticasCompras?.monto_pendiente || 0)}
              </p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <span className="text-4xl">⚠️</span>
            </div>
          </div>
        </Link>

        {/* Total Compras */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Compras</p>
              <p className="text-3xl font-bold mt-2">
                {estadisticasCompras?.total_compras || 0}
              </p>
              <p className="text-green-100 text-xs mt-1">
                {formatCurrency(estadisticasCompras?.total_compras_monto || 0)}
              </p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <span className="text-4xl">📦</span>
            </div>
          </div>
        </div>

        {/* Ventas del Mes */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Ventas del Mes</p>
              <p className="text-3xl font-bold mt-2">
                {formatCurrency(estadisticasVentas?.ventas_mes_actual || 0)}
              </p>
              <p className="text-purple-100 text-xs mt-1">
                {estadisticasVentas?.ventas_mes_actual_count || 0} ventas
              </p>
            </div>
            <div className="bg-white/20 rounded-full p-3">
              <span className="text-4xl">💰</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Compras Pendientes */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            ⚠️ Compras Pendientes de Pago
          </h2>
          <Link
            to="/compras?estado=pendiente"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Ver todas →
          </Link>
        </div>

        {comprasPendientes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">N° Factura</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Proveedor</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Monto</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Días</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Alerta</th>
                </tr>
              </thead>
              <tbody>
                {comprasPendientes.slice(0, 5).map((compra) => {
                  const diasAtraso = getDiasAtraso(compra.fecha);
                  const esUrgente = diasAtraso > 30;
                  
                  return (
                    <tr key={compra.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">{formatDate(compra.fecha)}</td>
                      <td className="py-3 px-4 text-sm font-medium">{compra.numero_factura}</td>
                      <td className="py-3 px-4 text-sm">{compra.proveedor_nombre}</td>
                      <td className="py-3 px-4 text-sm text-right font-semibold">
                        {formatCurrency(compra.total)}
                      </td>
                      <td className="py-3 px-4 text-sm text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          esUrgente ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {diasAtraso} días
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {esUrgente && <span className="text-2xl">🔴</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {comprasPendientes.length > 5 && (
              <div className="mt-4 text-center text-gray-600">
                Y {comprasPendientes.length - 5} más...
                <Link to="/compras?estado=pendiente" className="text-blue-600 hover:text-blue-700 ml-2">
                  Ver todas
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <span className="text-6xl mb-4 block">✅</span>
            <p className="text-xl font-semibold">¡Excelente!</p>
            <p>No tienes compras pendientes de pago</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;