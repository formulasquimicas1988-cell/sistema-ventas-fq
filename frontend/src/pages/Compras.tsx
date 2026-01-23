import React, { useState, useEffect } from 'react';
import {
  getCompras,
  createCompra,
  updateCompra,
  deleteCompra,
  Compra
} from '../services/compraService';
import ProveedorSearch from '../components/ProveedorSearch';
import { Proveedor } from '../services/proveedorService';
import * as XLSX from 'xlsx';
import { useLocation, useNavigate } from 'react-router-dom';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const Compras: React.FC = () => {
  const [compras, setCompras] = useState<Compra[]>([]);
  const [comprasFiltradas, setComprasFiltradas] = useState<Compra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCompra, setEditingCompra] = useState<Compra | null>(null);
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);
  
  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedEstado, setSelectedEstado] = useState<string>('');

  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
  fecha: new Date().toISOString().split('T')[0],
  numero_factura: '',
  proveedor_id: 0,
  gravado: '',
  exento: '',
  mes: MESES[new Date().getMonth()],
  declaracion: MESES[new Date().getMonth()],
  pagado: false,
  fecha_pago: '',
  forma_pago: 'efectivo',    // ⬅️ NUEVA LÍNEA
  referencia_pago: '',     // ⬅️ NUEVA LÍNEA
  banco: '' 
});

  // Valores calculados automáticamente
  const [calculatedValues, setCalculatedValues] = useState({
    impuesto: 0,
    sub_total: 0,
    total: 0
  });

  // Cargar compras al montar el componente
  useEffect(() => {
    cargarCompras();
  }, []);

  // Detectar filtro de pendientes desde la URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const estadoParam = params.get('estado');
    
    console.log('🔗 Parámetro de URL detectado:', estadoParam);
    
    if (estadoParam === 'pendiente') {
      setSelectedEstado('pendiente');
      console.log('✅ Estado configurado a: pendiente');
    }
  }, [location.search]);

  // Filtrar compras cuando cambien los filtros
  useEffect(() => {
    filtrarCompras();
  }, [compras, searchTerm, selectedYear, selectedMonth, selectedEstado]);

  // Calcular automáticamente cuando cambien gravado o exento
  useEffect(() => {
    const gravado = Number(formData.gravado) || 0;
    const exento = Number(formData.exento) || 0;
    const impuesto = gravado * 0.15;
    const sub_total = gravado + exento;
    const total = sub_total + impuesto;

    setCalculatedValues({
      impuesto: Number(impuesto.toFixed(2)),
      sub_total: Number(sub_total.toFixed(2)),
      total: Number(total.toFixed(2))
    });
  }, [formData.gravado, formData.exento]);

  const cargarCompras = async () => {
    try {
      setIsLoading(true);
      const data = await getCompras();
      console.log('📦 Compras cargadas:', data);
      setCompras(data);
    } catch (error) {
      console.error('Error al cargar compras:', error);
      alert('Error al cargar compras');
    } finally {
      setIsLoading(false);
    }
  };

  const filtrarCompras = () => {
    let filtered = [...compras];

    console.log('🔍 INICIO DE FILTRADO');
    console.log('Total compras:', compras.length);
    console.log('selectedEstado:', selectedEstado);
    console.log('selectedYear:', selectedYear);
    console.log('selectedMonth:', selectedMonth);

    // Filtro por búsqueda rápida
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (compra) =>
          compra.numero_factura.toLowerCase().includes(term) ||
          compra.proveedor_nombre?.toLowerCase().includes(term)
      );
      console.log('Después de búsqueda rápida:', filtered.length);
    }

    // Filtro por año
    if (selectedYear) {
      filtered = filtered.filter((compra) => {
        const year = new Date(compra.fecha).getFullYear().toString();
        return year === selectedYear;
      });
      console.log('Después de filtro por año:', filtered.length);
    }

    // Filtro por mes
    if (selectedMonth) {
      filtered = filtered.filter((compra) => compra.mes === selectedMonth);
      console.log('Después de filtro por mes:', filtered.length);
    }

    // Filtro por estado de pago
    console.log('Antes del filtro de estado:', filtered.length);
    console.log('Compras antes del filtro:', filtered.map(c => ({ id: c.id, numero: c.numero_factura, pagado: c.pagado })));
    
   if (selectedEstado === 'pagado') {
      filtered = filtered.filter((compra) => Boolean(compra.pagado) === true);
      console.log('Filtrando PAGADAS');
    } else if (selectedEstado === 'pendiente') {
      filtered = filtered.filter((compra) => Boolean(compra.pagado) === false);
      console.log('Filtrando PENDIENTES');
    }
    
    console.log('Después del filtro de estado:', filtered.length);
    console.log('Compras filtradas:', filtered.map(c => ({ id: c.id, numero: c.numero_factura, pagado: c.pagado })));

    setComprasFiltradas(filtered);
  };

  const exportarAExcel = () => {
    const datosExcel = comprasFiltradas.map((compra) => ({
      Fecha: formatDate(compra.fecha),
      'N° Factura': compra.numero_factura,
      Proveedor: compra.proveedor_nombre,
      Gravado: compra.gravado,
      Impuesto: compra.impuesto,
      Exento: compra.exento,
      'Sub-Total': compra.sub_total,
      Total: compra.total,
      Mes: compra.mes,
      Declaración: compra.declaracion,
      Estado: compra.pagado ? 'Pagado' : 'Pendiente',
      'Fecha Pago': compra.fecha_pago ? formatDate(compra.fecha_pago) : '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Compras');

    const fileName = `Compras_${selectedYear}${selectedMonth ? '_' + selectedMonth : ''}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  // Obtener años únicos de las compras
  const getYearsFromCompras = (): string[] => {
    const years = compras.map((compra) => new Date(compra.fecha).getFullYear().toString());
    return Array.from(new Set(years)).sort((a, b) => Number(b) - Number(a));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked,
        fecha_pago: checked ? prev.fecha_pago : ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleProveedorSelect = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor);
    setFormData(prev => ({
      ...prev,
      proveedor_id: proveedor.id || 0
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!formData.fecha) {
      alert('La fecha es obligatoria');
      return;
    }
    if (!formData.numero_factura.trim()) {
      alert('El número de factura es obligatorio');
      return;
    }
    if (!formData.proveedor_id || formData.proveedor_id === 0) {
      alert('Debe seleccionar un proveedor');
      return;
    }
    if (formData.pagado && !formData.fecha_pago) {
      alert('Si la compra está pagada, debe ingresar la fecha de pago');
      return;
    }

    try {
     const compraData: Compra = {
  fecha: formData.fecha,
  numero_factura: formData.numero_factura,
  proveedor_id: formData.proveedor_id,
  gravado: Number(formData.gravado) || 0,
  exento: Number(formData.exento) || 0,
  impuesto: calculatedValues.impuesto,
  sub_total: calculatedValues.sub_total,
  total: calculatedValues.total,
  mes: formData.mes,
  declaracion: formData.declaracion,
  pagado: formData.pagado,
  fecha_pago: formData.pagado ? formData.fecha_pago : null,
  forma_pago: formData.forma_pago,           // ⬅️ NUEVA LÍNEA
  referencia_pago: formData.referencia_pago,  // ⬅️ NUEVA LÍNEA
  banco: formData.banco
};

      if (editingCompra) {
        await updateCompra(editingCompra.id!, compraData);
        alert('Compra actualizada exitosamente');
      } else {
        await createCompra(compraData);
        alert('Compra registrada exitosamente');
      }

      cargarCompras();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar compra:', error);
      alert('Error al guardar compra');
    }
  };

  const handleEdit = (compra: Compra) => {
  setEditingCompra(compra);
  setSelectedProveedor({
    id: compra.proveedor_id,
    nombre: compra.proveedor_nombre || ''
  });
  
  const fechaFormateada = compra.fecha.split('T')[0];
  const fechaPagoFormateada = compra.fecha_pago ? compra.fecha_pago.split('T')[0] : '';
  
  setFormData({
    fecha: fechaFormateada,
    numero_factura: compra.numero_factura,
    proveedor_id: compra.proveedor_id,
    gravado: compra.gravado.toString(),
    exento: compra.exento.toString(),
    mes: compra.mes,
    declaracion: compra.declaracion || '',
    pagado: compra.pagado,
    fecha_pago: fechaPagoFormateada,
    forma_pago: compra.forma_pago || 'efectivo',     // ⬅️ NUEVA LÍNEA
    referencia_pago: compra.referencia_pago || '',    // ⬅️ NUEVA LÍNEA
    banco: compra.banco || ''
  });
  setShowModal(true);
};

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de eliminar esta compra?')) {
      return;
    }

    try {
      await deleteCompra(id);
      alert('Compra eliminada exitosamente');
      cargarCompras();
    } catch (error) {
      console.error('Error al eliminar compra:', error);
      alert('Error al eliminar compra');
    }
  };

  const handleCloseModal = () => {
  setShowModal(false);
  setEditingCompra(null);
  setSelectedProveedor(null);
  setFormData({
    fecha: new Date().toISOString().split('T')[0],
    numero_factura: '',
    proveedor_id: 0,
    gravado: '',
    exento: '',
    mes: MESES[new Date().getMonth()],
    declaracion: MESES[new Date().getMonth()],
    pagado: false,
    fecha_pago: '',
    forma_pago: 'efectivo',    // ⬅️ NUEVA LÍNEA
    referencia_pago: '' ,        // ⬅️ NUEVA LÍNEA
     banco: ''
  });
};

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    
    try {
      const fechaSolo = dateString.split('T')[0];
      const [year, month, day] = fechaSolo.split('-');
      
      if (!year || !month || !day) {
        return dateString;
      }
      
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    } catch (error) {
      console.error('Error al formatear fecha:', dateString, error);
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const yearsAvailable = getYearsFromCompras();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Registro de Compras</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          + Nueva Compra
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        {/* Búsqueda rápida */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="🔍 Búsqueda rápida: factura o proveedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filtros avanzados */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <span>🔍 Búsqueda Avanzada</span>
            <svg
              className={`w-5 h-5 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <button
            onClick={exportarAExcel}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <span>📊 Exportar a Excel</span>
          </button>
        </div>

        {showAdvancedFilters && (
          <div className="mt-4 grid grid-cols-3 gap-4">
            {/* Filtro por Año */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">📅 Año</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los años</option>
                {yearsAvailable.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro por Mes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">📆 Mes</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los meses</option>
                {MESES.map((mes) => (
                  <option key={mes} value={mes}>
                    {mes}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro por Estado de Pago */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">💰 Estado de Pago</label>
              <select
                value={selectedEstado}
                onChange={(e) => setSelectedEstado(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todas</option>
                <option value="pagado">Pagadas</option>
                <option value="pendiente">Pendientes</option>
              </select>
            </div>
          </div>
        )}

        {/* Resumen de filtros */}
        {(searchTerm || selectedYear || selectedMonth || selectedEstado) && (
          <div className="mt-4 text-sm text-gray-600">
            Mostrando {comprasFiltradas.length} de {compras.length} compras
            {selectedYear && ` • Año: ${selectedYear}`}
            {selectedMonth && ` • Mes: ${selectedMonth}`}
            {selectedEstado && ` • Estado: ${selectedEstado === 'pagado' ? 'Pagadas' : 'Pendientes'}`}
          </div>
        )}
      </div>

      {/* Tabla de compras */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">N° Factura</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proveedor</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Gravado</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Impuesto</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Exento</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Sub-Total</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {comprasFiltradas.map((compra) => (
              <tr key={compra.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm">{formatDate(compra.fecha)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">{compra.numero_factura}</td>
                <td className="px-4 py-3 text-sm">{compra.proveedor_nombre}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(compra.gravado)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(compra.impuesto)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(compra.exento)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatCurrency(compra.sub_total)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold">{formatCurrency(compra.total)}</td>
                <td className="px-4 py-3 whitespace-nowrap text-center">
                  {compra.pagado ? (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Pagado
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Pendiente
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-medium">
                  <button
                    onClick={() => handleEdit(compra)}
                    className="text-blue-600 hover:text-blue-900 mr-3"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(compra.id!)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {comprasFiltradas.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            {searchTerm || selectedYear || selectedMonth || selectedEstado
              ? 'No se encontraron compras con los filtros aplicados'
              : 'No hay compras registradas'}
          </div>
        )}
      </div>

      {/* Modal de formulario - RESTO DEL CÓDIGO IGUAL... */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 my-8">
            <h2 className="text-2xl font-bold mb-6">
              {editingCompra ? 'Editar Compra' : 'Nueva Compra'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                {/* Fecha */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    name="fecha"
                    value={formData.fecha}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Número de Factura */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    N° de Factura *
                  </label>
                  <input
                    type="text"
                    name="numero_factura"
                    value={formData.numero_factura}
                    onChange={handleInputChange}
                    required
                    placeholder="000-000-00-00000000"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Proveedor (búsqueda en tiempo real) */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proveedor *
                  </label>
                  <ProveedorSearch
                    onSelect={handleProveedorSelect}
                    value={selectedProveedor?.nombre}
                  />
                </div>

                {/* Monto Gravado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monto Gravado (sin ISV)
                  </label>
                  <input
                    type="number"
                    name="gravado"
                    value={formData.gravado}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Monto Exento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monto Exento
                  </label>
                  <input
                    type="number"
                    name="exento"
                    value={formData.exento}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Impuesto (calculado automáticamente) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Impuesto (15% ISV)
                  </label>
                  <input
                    type="text"
                    value={formatCurrency(calculatedValues.impuesto)}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 font-semibold"
                  />
                </div>

                {/* Sub-Total (calculado automáticamente) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sub-Total
                  </label>
                  <input
                    type="text"
                    value={formatCurrency(calculatedValues.sub_total)}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 font-semibold"
                  />
                </div>

                {/* Total (calculado automáticamente) */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    TOTAL
                  </label>
                  <input
                    type="text"
                    value={formatCurrency(calculatedValues.total)}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-blue-50 text-blue-900 font-bold text-lg"
                  />
                </div>

                {/* Mes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mes
                  </label>
                  <select
                    name="mes"
                    value={formData.mes}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {MESES.map(mes => (
                      <option key={mes} value={mes}>{mes}</option>
                    ))}
                  </select>
                </div>

                {/* Declaración */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Declaración
                  </label>
                  <select
                    name="declaracion"
                    value={formData.declaracion}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {MESES.map(mes => (
                      <option key={mes} value={mes}>{mes}</option>
                    ))}
                  </select>
                </div>

             {/* Estado de pago */}
                <div className="col-span-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="pagado"
                      checked={formData.pagado}
                      onChange={handleInputChange}
                      className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Compra pagada
                    </span>
                  </label>
                </div>

                {/* Forma de Pago */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Forma de Pago *
                  </label>
                  <select
                    name="forma_pago"
                    value={formData.forma_pago}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="efectivo">💵 Efectivo</option>
                    <option value="transferencia">🏦 Transferencia</option>
                    <option value="cheque">📝 Cheque</option>
                    <option value="credito">💳 Crédito</option>
                  </select>
                </div>

                {/* Banco - Solo si es transferencia o cheque */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Banco
                    {(formData.forma_pago === 'transferencia' || formData.forma_pago === 'cheque') && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </label>
                  <select
                    name="banco"
                    value={formData.banco}
                    onChange={handleInputChange}
                    disabled={formData.forma_pago === 'efectivo' || formData.forma_pago === 'credito'}
                    required={formData.forma_pago === 'transferencia' || formData.forma_pago === 'cheque'}
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      (formData.forma_pago === 'efectivo' || formData.forma_pago === 'credito') 
                        ? 'bg-gray-100 cursor-not-allowed' 
                        : ''
                    }`}
                  >
                    <option value="">Seleccionar banco...</option>
                    <option value="BAC">🏦 BAC</option>
                    <option value="Atlántida">🏦 Atlántida</option>
                    <option value="Ficohsa">🏦 Ficohsa</option>
                    <option value="BanPaís">🏦 BanPaís</option>
                    <option value="Occidente">🏦 Occidente</option>
                    <option value="Cuscatlán">🏦 Cuscatlán</option>
                  </select>
                </div>

                {/* Referencia de Pago - Solo si es transferencia o cheque */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Referencia de Pago
                    {(formData.forma_pago === 'transferencia' || formData.forma_pago === 'cheque') && (
                      <span className="text-gray-500 font-normal text-xs ml-2">
                        (Número de {formData.forma_pago === 'transferencia' ? 'transferencia' : 'cheque'})
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    name="referencia_pago"
                    value={formData.referencia_pago}
                    onChange={handleInputChange}
                    disabled={formData.forma_pago === 'efectivo' || formData.forma_pago === 'credito'}
                    placeholder={
                      formData.forma_pago === 'transferencia' 
                        ? 'Ej: TRF-123456' 
                        : formData.forma_pago === 'cheque'
                        ? 'Ej: CHQ-001'
                        : 'No aplica'
                    }
                    className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      (formData.forma_pago === 'efectivo' || formData.forma_pago === 'credito') 
                        ? 'bg-gray-100 cursor-not-allowed' 
                        : ''
                    }`}
                  />
                </div>

                {/* Fecha de pago (solo si está pagado) */}
                {formData.pagado && (
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fecha de Pago *
                    </label>
                    <input
                      type="date"
                      name="fecha_pago"
                      value={formData.fecha_pago}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                >
                  {editingCompra ? 'Actualizar' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Compras;