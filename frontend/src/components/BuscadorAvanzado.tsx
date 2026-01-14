// ============================================
// 📄 ARCHIVO: BuscadorAvanzado.tsx
// 📋 PROPÓSITO: Búsqueda avanzada con todos los filtros
// ============================================

import { useState } from 'react';

interface FiltrosBusqueda {
  numero_factura: string;
  fecha_desde: string;
  fecha_hasta: string;
  cliente: string;
  vendedor_id: string;
  tipo_venta: string;
  estatus: string;
  condicion_pago: string;
  forma_pago: string;
  banco: string;
  
  // Montos - Rangos
  gravado_min: string;
  gravado_max: string;
  impuesto_min: string;
  impuesto_max: string;
  exento_min: string;
  exento_max: string;
  monto_exonerado_min: string;
  monto_exonerado_max: string;
  total_min: string;
  total_max: string;
  
  numero_recibo: string;
  orden_compra: string;
  pre_compromiso: string;
  compromiso: string;
  devengado: string;
  f01: string;
  exonerado: string;
  retencion: string;
}

interface BuscadorAvanzadoProps {
  onBuscar: (filtros: FiltrosBusqueda) => void;
  onLimpiar: () => void;
  vendedores: { id: number; nombre: string }[];
}

export default function BuscadorAvanzado({ onBuscar, onLimpiar, vendedores }: BuscadorAvanzadoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({
    numero_factura: '',
    fecha_desde: '',
    fecha_hasta: '',
    cliente: '',
    vendedor_id: '',
    tipo_venta: '',
    estatus: '',
    condicion_pago: '',
    forma_pago: '',
    banco: '',
    gravado_min: '',
    gravado_max: '',
    impuesto_min: '',
    impuesto_max: '',
    exento_min: '',
    exento_max: '',
    monto_exonerado_min: '',
    monto_exonerado_max: '',
    total_min: '',
    total_max: '',
    numero_recibo: '',
    orden_compra: '',
    pre_compromiso: '',
    compromiso: '',
    devengado: '',
    f01: '',
    exonerado: '',
    retencion: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  const handleBuscar = () => {
    onBuscar(filtros);
    setIsOpen(false);
  };

  const handleLimpiar = () => {
    setFiltros({
      numero_factura: '',
      fecha_desde: '',
      fecha_hasta: '',
      cliente: '',
      vendedor_id: '',
      tipo_venta: '',
      estatus: '',
      condicion_pago: '',
      forma_pago: '',
      banco: '',
      gravado_min: '',
      gravado_max: '',
      impuesto_min: '',
      impuesto_max: '',
      exento_min: '',
      exento_max: '',
      monto_exonerado_min: '',
      monto_exonerado_max: '',
      total_min: '',
      total_max: '',
      numero_recibo: '',
      orden_compra: '',
      pre_compromiso: '',
      compromiso: '',
      devengado: '',
      f01: '',
      exonerado: '',
      retencion: '',
    });
    onLimpiar();
  };

  // Contar filtros activos
  const filtrosActivos = Object.values(filtros).filter(v => v !== '').length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
      {/* Botón para desplegar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🔍</span>
          <span className="font-medium text-gray-900">Búsqueda Avanzada</span>
          {filtrosActivos > 0 && (
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-semibold">
              {filtrosActivos} filtro{filtrosActivos !== 1 ? 's' : ''} activo{filtrosActivos !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <svg
          className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Panel desplegable */}
      {isOpen && (
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          {/* Sección 1: Información Básica */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">
              📋 Información Básica
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Número de Factura
                </label>
                <input
                  type="text"
                  name="numero_factura"
                  value={filtros.numero_factura}
                  onChange={handleChange}
                  placeholder="000-001-01-00000001"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Fecha Desde
                </label>
                <input
                  type="date"
                  name="fecha_desde"
                  value={filtros.fecha_desde}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  name="fecha_hasta"
                  value={filtros.fecha_hasta}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Cliente (nombre)
                </label>
                <input
                  type="text"
                  name="cliente"
                  value={filtros.cliente}
                  onChange={handleChange}
                  placeholder="Buscar por nombre..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Vendedor
                </label>
                <select
                  name="vendedor_id"
                  value={filtros.vendedor_id}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  {vendedores.map(v => (
                    <option key={v.id} value={v.id}>{v.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Tipo de Venta
                </label>
                <select
                  name="tipo_venta"
                  value={filtros.tipo_venta}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="OFICINA">OFICINA</option>
                  <option value="ESTADO">ESTADO</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sección 2: Estatus y Pago */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">
              💳 Estatus y Forma de Pago
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Estatus
                </label>
                <select
                  name="estatus"
                  value={filtros.estatus}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="PAGADO">PAGADO</option>
                  <option value="PENDIENTE">PENDIENTE</option>
                  <option value="VENCIDO">VENCIDO</option>
                  <option value="ANULADA">ANULADA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Condición de Pago
                </label>
                <select
                  name="condicion_pago"
                  value={filtros.condicion_pago}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todas</option>
                  <option value="CONTADO">CONTADO</option>
                  <option value="CREDITO 30">CRÉDITO 30</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Forma de Pago
                </label>
                <select
                  name="forma_pago"
                  value={filtros.forma_pago}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todas</option>
                  <option value="EFECTIVO">EFECTIVO</option>
                  <option value="CHEQUE">CHEQUE</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Banco
                </label>
                <select
                  name="banco"
                  value={filtros.banco}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="BAC">BAC</option>
                  <option value="Occidente">Occidente</option>
                  <option value="Atlántida">Atlántida</option>
                  <option value="Ficohsa">Ficohsa</option>
                  <option value="Cuscatlán">Cuscatlán</option>
                  <option value="BanPais">BanPais</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sección 3: Montos (Rangos) */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">
              💰 Montos (Rangos)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Gravado */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Gravado Mín
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="gravado_min"
                  value={filtros.gravado_min}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Gravado Máx
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="gravado_max"
                  value={filtros.gravado_max}
                  onChange={handleChange}
                  placeholder="999999.99"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Impuesto */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Impuesto Mín
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="impuesto_min"
                  value={filtros.impuesto_min}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Impuesto Máx
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="impuesto_max"
                  value={filtros.impuesto_max}
                  onChange={handleChange}
                  placeholder="999999.99"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Exento */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Exento Mín
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="exento_min"
                  value={filtros.exento_min}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Exento Máx
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="exento_max"
                  value={filtros.exento_max}
                  onChange={handleChange}
                  placeholder="999999.99"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Monto Exonerado */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Monto Exonerado Mín
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="monto_exonerado_min"
                  value={filtros.monto_exonerado_min}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Monto Exonerado Máx
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="monto_exonerado_max"
                  value={filtros.monto_exonerado_max}
                  onChange={handleChange}
                  placeholder="999999.99"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Total */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Total Mín
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="total_min"
                  value={filtros.total_min}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Total Máx
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="total_max"
                  value={filtros.total_max}
                  onChange={handleChange}
                  placeholder="999999.99"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Sección 4: Información Adicional */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">
              📎 Información Adicional
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  N° Recibo
                </label>
                <input
                  type="text"
                  name="numero_recibo"
                  value={filtros.numero_recibo}
                  onChange={handleChange}
                  placeholder="REC-001"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Orden de Compra
                </label>
                <input
                  type="text"
                  name="orden_compra"
                  value={filtros.orden_compra}
                  onChange={handleChange}
                  placeholder="OC-2025-001"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Pre-Compromiso
                </label>
                <input
                  type="text"
                  name="pre_compromiso"
                  value={filtros.pre_compromiso}
                  onChange={handleChange}
                  placeholder="12345"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Compromiso
                </label>
                <input
                  type="text"
                  name="compromiso"
                  value={filtros.compromiso}
                  onChange={handleChange}
                  placeholder="54321"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Devengado
                </label>
                <input
                  type="text"
                  name="devengado"
                  value={filtros.devengado}
                  onChange={handleChange}
                  placeholder="98765"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  F-01
                </label>
                <select
                  name="f01"
                  value={filtros.f01}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="SI">SÍ</option>
                  <option value="NO">NO</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Exonerado
                </label>
                <select
                  name="exonerado"
                  value={filtros.exonerado}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="SI">SÍ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Retención
                </label>
                <select
                  name="retencion"
                  value={filtros.retencion}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="SI">SÍ</option>
                </select>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              onClick={handleLimpiar}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Limpiar Filtros
            </button>
            <button
              onClick={handleBuscar}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              🔍 Buscar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export {type FiltrosBusqueda};