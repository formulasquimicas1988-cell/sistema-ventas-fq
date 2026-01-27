// ============================================
// 📄 ARCHIVO: ListaVentas.tsx
// 📋 PROPÓSITO: Página principal del módulo de ventas
// 🏢 EMPRESA: Fórmulas Químicas (FQ)
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ventasService } from '../services/api.service';
import { HONDURAS_CONFIG, formatearMoneda, formatearFecha } from '../config/honduras.config';
import toast from 'react-hot-toast';
import logoFQ from '../assets/images/logoh.png';
import BuscadorAvanzado, { type FiltrosBusqueda } from '../components/BuscadorAvanzado';
import { vendedoresService } from '../services/api.service';
import { exportarVentasAExcel } from '../utils/exportarExcel';

interface Venta {
  id: number;
  numero_guia: number | null;
  fecha: string;
  numero_factura: string;
  cliente_id: number;
  cliente_nombre: string;
  vendedor_id: number | null;
  vendedor_nombre: string | null;
  tipo_venta: string;
  gravado: string | number;
  impuesto: string | number;
  exento: string | number;
  monto_exonerado?: string | number;
  subtotal: string | number;
  total: string | number;
  estatus: string;
  condicion_pago: string;
  forma_pago: string | null;
  banco: string | null;
  referencia_pago: string | null;
  numero_recibo: string | null;
  orden_compra: string | null;
  pre_compromiso: string | null;
  compromiso: string | null;
  devengado: string | null;
  f01: string | null;
  exonerado: string | null;
  retencion: string | null;
  anulada: number;
  fecha_anulacion: string | null;
  created_at: string;
  updated_at: string;
}

interface ResumenVentas {
  total_ventas: number;
  total_gravado: number;
  total_impuesto: number;
  total_exento: number;
  total_subtotal: number;
  total_general: number;
}

const ListaVentas = () => {
  const navigate = useNavigate();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [resumen, setResumen] = useState<ResumenVentas | null>(null);
  const [loading, setLoading] = useState(true);
  const [vendedores, setVendedores] = useState<{ id: number; nombre: string }[]>([]);
  const [filtrosAvanzados, setFiltrosAvanzados] = useState<FiltrosBusqueda | null>(null);
  
  // Fecha actual para el selector
  const fechaActual = new Date();
  const [anioSeleccionado, setAnioSeleccionado] = useState(fechaActual.getFullYear());
  const [mesSeleccionado, setMesSeleccionado] = useState(fechaActual.getMonth() + 1);
  
  // Búsqueda
  const [busqueda, setBusqueda] = useState('');

  // Cargar vendedores al iniciar
  useEffect(() => {
    cargarVendedores();
  }, []);

  // Cargar ventas cuando cambia el mes/año
  useEffect(() => {
    cargarVentas();
  }, [anioSeleccionado, mesSeleccionado]);

  const cargarVendedores = async () => {
    try {
      const response = await vendedoresService.obtenerActivos();
      const vendedoresData = response.data || response || [];
      setVendedores(Array.isArray(vendedoresData) ? vendedoresData : []);
    } catch (error) {
      console.error('Error al cargar vendedores:', error);
    }
  };

  const cargarVentas = async () => {
    try {
      setLoading(true);
      
      // Cargar ventas del mes
      const responseVentas = await ventasService.obtenerPorMes(anioSeleccionado, mesSeleccionado);
      setVentas(responseVentas.data || []);
      
      // Cargar resumen del mes
      const responseResumen = await ventasService.obtenerResumen(anioSeleccionado, mesSeleccionado);
      setResumen(responseResumen.data || null);
        
    } catch (error) {
      console.error('Error al cargar ventas:', error);
      toast.error('Error al cargar las ventas');
    } finally {
      setLoading(false);
    }
  };

  const handleAnular = async (id: number, anulada: boolean) => {
    const accion = anulada ? 'reactivar' : 'anular';
    const mensaje = anulada ? '¿Desea reactivar esta venta?' : '¿Desea anular esta venta?';
    
    if (!window.confirm(mensaje)) return;
    
    try {
      if (anulada) {
        await ventasService.reactivar(id);
        toast.success('Venta reactivada exitosamente');
      } else {
        await ventasService.anular(id);
        toast.success('Venta anulada exitosamente');
      }
      
      cargarVentas();
    } catch (error) {
      console.error(`Error al ${accion} venta:`, error);
      toast.error(`Error al ${accion} la venta`);
    }
  };

// Filtrar ventas por búsqueda simple
const ventasFiltradas = ventas.filter(venta => {
  // Si NO hay búsqueda, mostrar todas (incluyendo anuladas)
  if (!busqueda) return true;

  // ❌ Si hay búsqueda, EXCLUIR facturas anuladas
  if (Boolean(venta.anulada)) return false;

  const searchLower = busqueda.toLowerCase();
  return (
    venta.numero_factura.toLowerCase().includes(searchLower) ||
    venta.cliente_nombre.toLowerCase().includes(searchLower) ||
    venta.estatus.toLowerCase().includes(searchLower) ||
    (venta.vendedor_nombre && venta.vendedor_nombre.toLowerCase().includes(searchLower))
  );
});

  // Manejar búsqueda avanzada
  const handleBusquedaAvanzada = async (filtros: FiltrosBusqueda) => {
    try {
      setLoading(true);
      setFiltrosAvanzados(filtros);
      
      const response = await ventasService.busquedaAvanzada(filtros);
      setVentas(response.data || []);
      
      toast.success(`${response.data?.length || 0} ventas encontradas`);
    } catch (error) {
      console.error('Error en búsqueda avanzada:', error);
      toast.error('Error al buscar ventas');
    } finally {
      setLoading(false);
    }
  };

  // Limpiar búsqueda avanzada
  const handleLimpiarFiltros = () => {
    setFiltrosAvanzados(null);
    cargarVentas();
    toast.success('Filtros limpiados');
  };





// Exportar a Excel
const handleExportarExcel = () => {
  if (ventas.length === 0) {
    toast.error('No hay ventas para exportar');
    return;
  }

  // Determinar nombre del archivo según filtros
  let nombreArchivo = '';
  
  if (filtrosAvanzados) {
    nombreArchivo = 'Ventas_Filtradas';
  } else {
    const mesNombreExport = meses.find(m => m.valor === mesSeleccionado)?.nombre || '';
    nombreArchivo = `Ventas_${mesNombreExport}_${anioSeleccionado}`;
  }

  // Exportar
  exportarVentasAExcel(ventas as any, nombreArchivo);
  
  toast.success(`✅ ${ventas.length} ventas exportadas a Excel`);
};







  // Lista de años
  const anios = Array.from({ length: 7 }, (_, i) => fechaActual.getFullYear() - 5 + i);
  
  // Meses
  const meses = [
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
    { valor: 12, nombre: 'Diciembre' },
  ];

  const mesNombre = meses.find(m => m.valor === mesSeleccionado)?.nombre || '';

  // Calcular totales de las ventas filtradas
  const totales = ventasFiltradas.reduce(
    (acc, venta) => {
      if (!Boolean(venta.anulada)) {
        acc.gravado += Number(venta.gravado || 0);
        acc.impuesto += Number(venta.impuesto || 0);
        acc.exento += Number(venta.exento || 0);
        acc.monto_exonerado += Number(venta.monto_exonerado || 0);
        acc.subtotal += Number(venta.subtotal || 0);
        acc.total += Number(venta.total || 0);
      }
      return acc;
    },
    { gravado: 0, impuesto: 0, exento: 0, monto_exonerado: 0, subtotal: 0, total: 0 }
  );

  // Color según estatus
  const getEstatusColor = (estatus: string, anulada: boolean) => {
    if (anulada) {
      return 'bg-gray-100 text-gray-600 ring-1 ring-gray-400/30 font-semibold';
    }
    
    switch (estatus) {
      case 'PAGADO':
        return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 font-semibold';
      case 'PENDIENTE':
        return 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20 font-semibold';
      case 'VENCIDO':
        return 'bg-red-50 text-red-700 ring-1 ring-red-600/30 font-semibold';
      default:
        return 'bg-gray-50 text-gray-700 ring-1 ring-gray-600/20 font-semibold';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={logoFQ} 
                alt="Fórmulas Químicas" 
                style={{ height: '100px' }}
              />
              <div className="border-l border-gray-300 pl-3 ml-1">
                <h1 className="text-xl font-bold text-gray-900">
                  Sistema de Gestión
                </h1>
                <p className="text-sm text-gray-600">Módulo de Ventas</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/ventas/nueva')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              + Nueva Venta
            </button>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
      {/* Selectores de fecha y exportación */}
<div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="flex flex-wrap items-center gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📅 Año
        </label>
        <select
          value={anioSeleccionado}
          onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
          className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {anios.map(anio => (
            <option key={anio} value={anio}>{anio}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          📅 Mes
        </label>
        <select
          value={mesSeleccionado}
          onChange={(e) => setMesSeleccionado(Number(e.target.value))}
          className="block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {meses.map(mes => (
            <option key={mes.valor} value={mes.valor}>{mes.nombre}</option>
          ))}
        </select>
      </div>
    </div>

    {/* Botón de exportación */}
    <button
      onClick={handleExportarExcel}
      disabled={ventas.length === 0}
      className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
    >
      <svg 
        className="w-5 h-5" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
        />
      </svg>
      Exportar a Excel
    </button>
  </div>
</div>

        

        {/* Panel de resumen */}
        {resumen && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 mb-6 text-white">
            <h2 className="text-xl font-bold mb-4">
              💰 Resumen de {mesNombre} {anioSeleccionado} ({resumen.total_ventas} ventas)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Gravado</p>
                <p className="text-2xl font-bold">{formatearMoneda(Number(resumen.total_gravado))}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Impuesto</p>
                <p className="text-2xl font-bold">{formatearMoneda(Number(resumen.total_impuesto))}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Exento</p>
                <p className="text-2xl font-bold">{formatearMoneda(Number(resumen.total_exento))}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <p className="text-sm opacity-90">Subtotal</p>
                <p className="text-2xl font-bold">{formatearMoneda(Number(resumen.total_subtotal))}</p>
              </div>
              <div className="bg-white/20 rounded-lg p-4">
                <p className="text-sm opacity-90">TOTAL</p>
                <p className="text-3xl font-bold">{formatearMoneda(Number(resumen.total_general))}</p>
              </div>
            </div>
          </div>
        )}

        {/* Búsqueda Simple */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <input
            type="text"
            placeholder="🔍 Búsqueda rápida: factura, cliente, vendedor o estatus..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Búsqueda Avanzada */}
        <BuscadorAvanzado
          onBuscar={handleBusquedaAvanzada}
          onLimpiar={handleLimpiarFiltros}
          vendedores={vendedores}
        />

        {/* Tabla de ventas */}
      {/* Tabla de ventas con scroll doble */}
<div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
  
  {/* SCROLL HORIZONTAL SUPERIOR */}
  <div 
    className="overflow-x-auto border-b border-gray-200"
    style={{ height: '20px' }}
    onScroll={(e) => {
      const target = e.target as HTMLDivElement;
      const tablaAbajo = document.getElementById('tabla-contenido');
      if (tablaAbajo) {
        tablaAbajo.scrollLeft = target.scrollLeft;
      }
    }}
  >
    <div style={{ width: '1400px', height: '1px' }}></div>
  </div>

  {/* CONTENEDOR CON BOTONES LATERALES */}
  <div className="flex">
    
    {/* TABLA CON SCROLL ABAJO */}
    <div 
      id="tabla-contenido"
      className="overflow-x-auto flex-1"
      onScroll={(e) => {
        const target = e.target as HTMLDivElement;
        const scrollArriba = target.parentElement?.previousElementSibling as HTMLDivElement;
        if (scrollArriba) {
          scrollArriba.scrollLeft = target.scrollLeft;
        }
      }}
    >
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Fecha
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              N° Factura
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Cliente
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Vendedor
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Gravado
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Impuesto
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Exento
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              M. Exonerado
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Subtotal
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Total
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estatus
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {ventasFiltradas.map((venta) => (
            <tr 
              key={venta.id} 
              className={`hover:bg-gray-50 ${Boolean(venta.anulada) ? 'bg-gray-50 opacity-60' : ''}`}
            >
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                {formatearFecha(venta.fecha)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                {venta.numero_factura}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {Boolean(venta.anulada) ? (
                  <span className="text-gray-400">-</span>
                ) : (
                  venta.cliente_nombre
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                {Boolean(venta.anulada) ? (
                  <span className="text-gray-400">-</span>
                ) : (
                  venta.vendedor_nombre || '-'
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.gravado))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.impuesto))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.exento))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.monto_exonerado || 0))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.subtotal))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900 text-right">
                <span className={Boolean(venta.anulada) ? 'line-through text-gray-400' : ''}>
                  {formatearMoneda(Number(venta.total))}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className={`inline-flex px-3 py-1 text-xs rounded-full ${
                  getEstatusColor(venta.estatus, Boolean(venta.anulada))
                }`}>
                  {Boolean(venta.anulada) ? 'ANULADA' : venta.estatus}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/ventas/${venta.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    👁️ Ver
                  </button>
                  {Boolean(venta.anulada) ? (
                    <button
                      onClick={() => handleAnular(venta.id, true)}
                      className="text-green-600 hover:text-green-800 font-medium"
                    >
                      ↻ Reactivar
                    </button>
                  ) : (
                    <button
                      onClick={() => handleAnular(venta.id, false)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      ✕ Anular
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          
          {/* FILA DE TOTALES */}
          {ventasFiltradas.length > 0 && (
            <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold border-t-4 border-blue-800">
              <td colSpan={4} className="px-4 py-5 text-base text-white text-right uppercase tracking-wider">
                💰 TOTALES DEL MES:
              </td>
              <td className="px-4 py-5 text-base text-white text-right">
                {formatearMoneda(totales.gravado)}
              </td>
              <td className="px-4 py-5 text-base text-white text-right">
                {formatearMoneda(totales.impuesto)}
              </td>
              <td className="px-4 py-5 text-base text-white text-right">
                {formatearMoneda(totales.exento)}
              </td>
              <td className="px-4 py-5 text-base text-white text-right">
                {formatearMoneda(totales.monto_exonerado)}
              </td>
              <td className="px-4 py-5 text-base text-white text-right">
                {formatearMoneda(totales.subtotal)}
              </td>
              <td className="px-4 py-5 text-2xl text-white text-right font-extrabold">
                {formatearMoneda(totales.total)}
              </td>
              <td colSpan={2} className="px-4 py-5"></td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {/* BOTONES LATERALES PARA SCROLL VERTICAL */}
    <div className="flex flex-col justify-center gap-2 px-2 bg-gray-50 border-l border-gray-200">
      <button
        onClick={() => {
          const tabla = document.getElementById('tabla-contenido');
          if (tabla) {
            tabla.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-md"
        title="Ir al inicio"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
      
      <button
        onClick={() => {
          const tabla = document.getElementById('tabla-contenido');
          if (tabla) {
            tabla.scrollTo({ top: tabla.scrollHeight, behavior: 'smooth' });
          }
        }}
        className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-md"
        title="Ir al final"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </button>
    </div>

  </div>
</div>

        {/* Footer info */}
        <div className="mt-4 text-center text-sm text-gray-500">
          Mostrando {ventasFiltradas.length} de {ventas.length} ventas
        </div>
      </div>
    </div>
  );
};

export default ListaVentas;