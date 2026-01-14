// ============================================
// 📄 ARCHIVO: NuevaVenta.tsx
// 📋 PROPÓSITO: Formulario para crear nueva venta
// ============================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ventasService, vendedoresService } from '../services/api.service';
import { formatearMoneda } from '../config/honduras.config';
import toast from 'react-hot-toast';
import ClienteSearch from '../components/ClienteSearch';
import { CLIENTE_FACTURA_ANULADA } from '../config/constants';  // AGREGAR

interface Vendedor {
  id: number;
  nombre: string;
}

const NuevaVenta = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [vendedores, setVendedores] = useState<Vendedor[]>([]);
  const [siguienteFactura, setSiguienteFactura] = useState('');

  // Datos del formulario
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    numero_factura: '',
    cliente_id: '', // Vacío por defecto
    vendedor_id: '',
    tipo_venta: 'OFICINA',
    gravado: '',
    impuesto: '',
    exento: '',
    monto_exonerado: '',  // ← AGREGAR
    estatus: 'PENDIENTE',
    condicion_pago: 'CONTADO',
    forma_pago: '',
    banco: '',
    referencia_pago: '',
    numero_recibo: '',
    orden_compra: '',
    pre_compromiso: '',
    compromiso: '',
    devengado: '',
    f01: '',
    exonerado: '',
    retencion: '',
    anulada: false,
  });

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

 const cargarDatosIniciales = async () => {
  try {
    // Cargar vendedores activos
    const respVendedores = await vendedoresService.obtenerActivos();
    const vendedoresData = respVendedores.data || respVendedores || [];
    setVendedores(Array.isArray(vendedoresData) ? vendedoresData : []);

    // Obtener siguiente número de factura
    const respFactura = await ventasService.obtenerSiguienteFactura();
    const siguiente = respFactura.data || respFactura || '';
    setSiguienteFactura(siguiente);
    setFormData(prev => ({ ...prev, numero_factura: siguiente }));
  } catch (error) {
    console.error('Error al cargar datos:', error);
    toast.error('Error al cargar datos iniciales');
  }
};

  // Calcular subtotal y total automáticamente
 const calcularTotales = (gravado: number, impuesto: number, exento: number, monto_exonerado: number) => {
  const subtotal = gravado + exento + monto_exonerado;
  const total = subtotal + impuesto;
  return { subtotal, total };
};

  // Manejar cambios en inputs
const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
};

// Validar solo números (sin decimales)
const handleNumeroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  if (value === '' || /^\d+$/.test(value)) {
    setFormData(prev => ({ ...prev, [name]: value }));
  }
};

// Manejar cambios en montos y calcular impuesto
const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  const numValue = value === '' ? 0 : parseFloat(value) || 0;
  
  setFormData(prev => {
    const nuevo = { ...prev, [name]: value };
    
    // Si cambió el gravado, calcular impuesto automáticamente (15%)
    if (name === 'gravado') {
      const impuestoCalculado = parseFloat((numValue * 0.15).toFixed(2));
      nuevo.impuesto = String(impuestoCalculado);
    }
    
    return nuevo;
  });
};


  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!formData.fecha || !formData.numero_factura) {
      toast.error('Fecha y número de factura son obligatorios');
      return;
    }

    try {
      setLoading(true);

      // Si está anulada, enviar datos mínimos
      if (formData.anulada) {
      const datosVentaAnulada = {
  fecha: formData.fecha,
  numero_factura: formData.numero_factura,
  cliente_id: CLIENTE_FACTURA_ANULADA,
          tipo_venta: 'OFICINA' as const,
          gravado: 0,
          impuesto: 0,
          exento: 0,
          subtotal: 0,
          total: 0,
          estatus: 'PENDIENTE' as const,
          condicion_pago: 'CONTADO' as const,
          anulada: true,
        };

        await ventasService.crear(datosVentaAnulada);
        toast.success('Factura anulada registrada exitosamente');
        navigate('/ventas');
        return;
      }

      // Si NO está anulada, validar campos adicionales
      if (!formData.cliente_id || !formData.tipo_venta) {
        toast.error('Cliente y tipo de venta son obligatorios');
        return;
      }

     const gravado = parseFloat(formData.gravado) || 0;
const impuesto = parseFloat(formData.impuesto) || 0;
const exento = parseFloat(formData.exento) || 0;
const monto_exonerado = parseFloat(formData.monto_exonerado) || 0;

if (gravado === 0 && exento === 0 && monto_exonerado === 0) {
  toast.error('Debe ingresar al menos un monto');
  return;
}

      // Validar banco si es cheque o transferencia
      if ((formData.forma_pago === 'CHEQUE' || formData.forma_pago === 'TRANSFERENCIA') && !formData.banco) {
        toast.error('Debe seleccionar un banco');
        return;
      }

      const { subtotal, total } = calcularTotales(gravado, impuesto, exento, monto_exonerado);


      const datosVenta = {
        fecha: formData.fecha,
        numero_factura: formData.numero_factura,
        cliente_id: parseInt(formData.cliente_id),
        vendedor_id: formData.vendedor_id ? parseInt(formData.vendedor_id) : undefined,
        tipo_venta: formData.tipo_venta,
        gravado,
        impuesto,
        exento,
        monto_exonerado,
        subtotal,
        total,
        estatus: formData.estatus,
        condicion_pago: formData.condicion_pago,
        forma_pago: formData.forma_pago || undefined,
        banco: formData.banco || undefined,
        referencia_pago: formData.referencia_pago || undefined,
        numero_recibo: formData.numero_recibo || undefined,
        orden_compra: formData.orden_compra || undefined,
        pre_compromiso: formData.pre_compromiso || undefined,
        compromiso: formData.compromiso || undefined,
        devengado: formData.devengado || undefined,
        f01: formData.f01 || undefined,
        exonerado: formData.exonerado || undefined,
        retencion: formData.retencion || undefined,
        anulada: false,
      };

      await ventasService.crear(datosVenta);
      toast.success('Venta creada exitosamente');
      navigate('/ventas');

    } catch (error: any) {
      console.error('Error al crear venta:', error);
      const mensaje = error.response?.data?.message || 'Error al crear la venta';
      toast.error(mensaje);
    } finally {
      setLoading(false);
    }
  };

const totales = calcularTotales(
  parseFloat(formData.gravado) || 0,
  parseFloat(formData.impuesto) || 0,
  parseFloat(formData.exento) || 0,
  parseFloat(formData.monto_exonerado) || 0
);

  const bancos = ['BAC', 'Occidente', 'Atlántida', 'Ficohsa', 'Cuscatlán', 'BanPais'];
  const esAnulada = formData.anulada;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Nueva Venta</h1>
              <p className="text-sm text-gray-600 mt-1">Registrar una nueva factura de venta</p>
            </div>
            <button
              onClick={() => navigate('/ventas')}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              ← Volver
            </button>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          
          {/* Sección 1: Información Básica */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
              📋 Información Básica
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha *
                </label>
                <input
                  type="date"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  N° Factura *
                </label>
                <input
                  type="text"
                  name="numero_factura"
                  value={formData.numero_factura}
                  onChange={handleChange}
                  required
                  placeholder={siguienteFactura}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Sugerido: {siguienteFactura}</p>
              </div>

           
            </div>
          </div>

          {/* ⚠️ CHECKBOX DE ANULACIÓN */}
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="anulada"
                checked={formData.anulada}
                onChange={(e) => setFormData(prev => ({ ...prev, anulada: e.target.checked }))}
                className="mt-1 h-5 w-5 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <div className="flex-1">
                <label htmlFor="anulada" className="block text-sm font-semibold text-red-900 cursor-pointer">
                  ⚠️ Marcar esta factura como ANULADA
                </label>
                <p className="text-xs text-red-700 mt-1">
                  Si marcas esta opción, solo se guardarán la fecha y número de factura. 
                  Los demás campos no serán necesarios. La factura NO contará en los totales.
                </p>
              </div>
            </div>
          </div>

          {/* RESTO DEL FORMULARIO - Solo si NO está anulada */}
          {!esAnulada && (
            <>
              {/* Sección 2: Cliente, Vendedor y Tipo */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
                  👥 Cliente, Vendedor y Tipo de Venta
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cliente *
                    </label>
                    <ClienteSearch
                      required
                      value={formData.cliente_id}
                      onSelect={(clienteId) => setFormData(prev => ({ ...prev, cliente_id: clienteId }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vendedor
                    </label>
                    <select
                      name="vendedor_id"
                      value={formData.vendedor_id}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccione un vendedor</option>
                      {vendedores.map(vendedor => (
                        <option key={vendedor.id} value={vendedor.id}>
                          {vendedor.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Venta *
                    </label>
                    <select
                      name="tipo_venta"
                      value={formData.tipo_venta}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="OFICINA">OFICINA</option>
                      <option value="ESTADO">ESTADO</option>
                    </select>
                  </div>
                </div>
              </div>

             {/* Sección 3: Montos */}
<div className="mb-8">
  <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
    💰 Montos
  </h2>
  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Gravado
      </label>
      <input
        type="number"
        step="0.01"
        name="gravado"
        value={formData.gravado}
        onChange={handleMontoChange}
        placeholder="0.00"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Impuesto (15%)
      </label>
      <input
        type="number"
        step="0.01"
        name="impuesto"
        value={formData.impuesto}
        readOnly
        disabled
        placeholder="Se calcula automáticamente"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Exento
      </label>
      <input
        type="number"
        step="0.01"
        name="exento"
        value={formData.exento}
        onChange={handleChange}
        placeholder="0.00"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Monto Exonerado
      </label>
      <input
        type="number"
        step="0.01"
        name="monto_exonerado"
        value={formData.monto_exonerado}
        onChange={handleChange}
        placeholder="0.00"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
    </div>
  </div>

  {/* Resumen de totales */}
  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
      <div>
        <span className="text-gray-600">Subtotal:</span>
        <p className="font-semibold">{formatearMoneda(totales.subtotal)}</p>
      </div>
      <div>
        <span className="text-gray-600">Impuesto:</span>
        <p className="font-semibold">{formatearMoneda(parseFloat(formData.impuesto) || 0)}</p>
      </div>
      <div className="md:col-span-2">
        <span className="text-gray-600">TOTAL:</span>
        <p className="text-xl font-bold text-blue-600">{formatearMoneda(totales.total)}</p>
      </div>
    </div>
  </div>
</div>
              {/* Sección 4: Información de Pago */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
                  💳 Información de Pago
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estatus *
                    </label>
                    <select
                      name="estatus"
                      value={formData.estatus}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="PAGADO">PAGADO</option>
                      <option value="PENDIENTE">PENDIENTE</option>
                      <option value="VENCIDO">VENCIDO</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Condición de Pago *
                    </label>
                    <select
                      name="condicion_pago"
                      value={formData.condicion_pago}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="CONTADO">CONTADO</option>
                      <option value="CREDITO 30">CRÉDITO 30</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Forma de Pago *
                    </label>
                    <select
                      name="forma_pago"
                      value={formData.forma_pago}
                      onChange={handleChange}
                      
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccione forma de pago</option>
<option value="EFECTIVO">EFECTIVO</option>
<option value="CHEQUE">CHEQUE</option>
<option value="TRANSFERENCIA">TRANSFERENCIA</option>

                    </select>
                  </div>
                </div>

                {/* Banco y referencia solo si es CHEQUE o TRANSFERENCIA */}
                {(formData.forma_pago === 'CHEQUE' || formData.forma_pago === 'TRANSFERENCIA') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Banco *
                      </label>
                      <select
                        name="banco"
                        value={formData.banco}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">Seleccione un banco</option>
                        {bancos.map(banco => (
                          <option key={banco} value={banco}>{banco}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        N° de Referencia / Cheque
                      </label>
                      <input
                        type="text"
                        name="referencia_pago"
                        value={formData.referencia_pago}
                        onChange={handleChange}
                        placeholder="Ingrese número de referencia"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    N° Recibo
                  </label>
                  <input
                    type="text"
                    name="numero_recibo"
                    value={formData.numero_recibo}
                    onChange={handleChange}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Sección 5: Información Adicional - SOLO PARA VENTAS ESTADO */}
{formData.tipo_venta === 'ESTADO' && (
  <div className="mb-8">
    <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
      📎 Información Adicional (Solo para ventas ESTADO)
    </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Orden de Compra
                    </label>
                    <input
                      type="text"
                      name="orden_compra"
                      value={formData.orden_compra}
                      onChange={handleChange}
                      placeholder="Ej: OC-2025-001"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pre-Compromiso (solo números)
                    </label>
                    <input
                      type="text"
                      name="pre_compromiso"
                      value={formData.pre_compromiso}
                      onChange={handleNumeroChange}
                      placeholder="12345"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Compromiso (solo números)
                    </label>
                    <input
                      type="text"
                      name="compromiso"
                      value={formData.compromiso}
                      onChange={handleNumeroChange}
                      placeholder="54321"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Devengado (solo números)
                    </label>
                    <input
                      type="text"
                      name="devengado"
                      value={formData.devengado}
                      onChange={handleNumeroChange}
                      placeholder="98765"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      F-01
                    </label>
                    <select
                      name="f01"
                      value={formData.f01}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Seleccione</option>
                      <option value="SI">SÍ</option>
                      <option value="NO">NO</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Exonerado
                    </label>
                    <select
                      name="exonerado"
                      value={formData.exonerado}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Vacío</option>
                      <option value="SI">SÍ</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Retención
                    </label>
                    <select
                      name="retencion"
                      value={formData.retencion}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Vacío</option>
                      <option value="SI">SÍ</option>
                    </select>
                  </div>
                </div>
              </div>
              )}
            </>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate('/ventas')}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Guardando...' : esAnulada ? 'Guardar Factura Anulada' : 'Guardar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NuevaVenta;